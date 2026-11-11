import { describe, expect, it, vi } from 'vitest';
import { ChatAdapter, ChatEvent, ChatRequest } from '../typings';
import { openAIAdapter } from './openAIAdapter';

const encoder = new TextEncoder();

const streamOf = (chunks: string[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      controller.close();
    },
  });

type FetchCall = { url: string; init: RequestInit };

const fakeFetch = (respond: () => Response) => {
  const calls: FetchCall[] = [];
  const fn = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  });
  return { fetch: fn as unknown as typeof fetch, calls };
};

/** A stream of OpenAI chunks, one `data:` line each */
const chunks = (items: (Record<string, unknown> | string)[]) => () =>
  new Response(streamOf(items.map((item) => `data: ${typeof item === 'string' ? item : JSON.stringify(item)}\n\n`)), {
    headers: { 'Content-Type': 'text/event-stream' },
  });

const json =
  (body: unknown, status = 200) =>
  () =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const delta = (value: Record<string, unknown>, finishReason: string | null = null) => ({
  id: 'chatcmpl-1',
  object: 'chat.completion.chunk',
  choices: [{ index: 0, delta: value, finish_reason: finishReason }],
});

const request = (overrides: Partial<ChatRequest> = {}): ChatRequest => ({
  content: 'Hello',
  history: [],
  ...overrides,
});

const run = async (adapter: ChatAdapter, req: ChatRequest = request()) => {
  const events: ChatEvent[] = [];
  await adapter.send(req, (event) => events.push(event), new AbortController().signal);
  return events;
};

describe('openAIAdapter request', () => {
  it('sends the system message, the history and the message, with stream true and without model', async () => {
    const { fetch, calls } = fakeFetch(chunks(['[DONE]']));
    await run(
      openAIAdapter({ url: '/api/llm/chat/completions', fetch, system: 'You are Fuzz' }),
      request({
        history: [
          { role: 'user', content: 'Q1' },
          { role: 'assistant', content: 'A1' },
        ],
      }),
    );
    const { url, init } = calls[0];
    expect(url).toBe('/api/llm/chat/completions');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('same-origin');
    expect((init.headers as Headers).get('content-type')).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({
      messages: [
        { role: 'system', content: 'You are Fuzz' },
        { role: 'user', content: 'Q1' },
        { role: 'assistant', content: 'A1' },
        { role: 'user', content: 'Hello' },
      ],
      stream: true,
    });
  });

  it('adds the model, the extra body, the headers and stream false', async () => {
    const { fetch, calls } = fakeFetch(json({ choices: [{ message: { content: 'x' } }] }));
    await run(
      openAIAdapter({
        url: '/llm',
        fetch,
        model: 'gpt-x',
        stream: false,
        extraBody: { temperature: 0.2, stream_options: { include_usage: true } },
        headers: async () => ({ Authorization: 'Bearer t' }),
        credentials: 'include',
      }),
    );
    const { init } = calls[0];
    expect(init.credentials).toBe('include');
    expect((init.headers as Headers).get('authorization')).toBe('Bearer t');
    expect(JSON.parse(init.body as string)).toEqual({
      model: 'gpt-x',
      messages: [{ role: 'user', content: 'Hello' }],
      stream: false,
      temperature: 0.2,
      stream_options: { include_usage: true },
    });
  });
});

describe('openAIAdapter stream', () => {
  it('emits start, the content, the usage and done on [DONE]', async () => {
    const { fetch } = fakeFetch(
      chunks([
        delta({ role: 'assistant', content: '' }),
        delta({ content: 'Hel' }),
        delta({ content: 'lo €' }),
        delta({}, 'stop'),
        { choices: [], usage: { prompt_tokens: 12, completion_tokens: 3, total_tokens: 15 } },
        '[DONE]',
      ]),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'Hel' },
      { type: 'delta', content: 'lo €' },
      { type: 'done', usage: { inputTokens: 12, outputTokens: 3 } },
    ]);
  });

  it('reads reasoning_content and reasoning, once per chunk', async () => {
    const { fetch } = fakeFetch(
      chunks([
        delta({ reasoning_content: 'Think ' }),
        delta({ reasoning: 'more' }),
        delta({ reasoning_content: 'both', reasoning: 'both' }),
        delta({ content: 'Answer' }),
        '[DONE]',
      ]),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'reasoning', content: 'Think ' },
      { type: 'reasoning', content: 'more' },
      { type: 'reasoning', content: 'both' },
      { type: 'delta', content: 'Answer' },
      { type: 'done' },
    ]);
  });

  it('accumulates the tool calls over the chunks and emits them as tool-request at the end', async () => {
    const { fetch } = fakeFetch(
      chunks([
        delta({
          tool_calls: [
            { index: 0, id: 'call_a', type: 'function', function: { name: 'get_site_health', arguments: '' } },
          ],
        }),
        delta({ tool_calls: [{ index: 0, function: { arguments: '{"site' } }] }),
        delta({
          tool_calls: [
            { index: 0, function: { arguments: 'Id":"s1"}' } },
            { index: 1, type: 'function', function: { name: 'search_docs', arguments: '{bad' } },
          ],
        }),
        delta({ tool_calls: [{ index: 2, function: { name: 'no_args' } }] }),
        delta({}, 'tool_calls'),
        '[DONE]',
      ]),
    );
    const events = await run(openAIAdapter({ url: '/llm', fetch }));
    expect(events).toHaveLength(5);
    expect(events[0]).toEqual({ type: 'start' });
    expect(events[1]).toEqual({
      type: 'tool-request',
      toolCallId: 'call_a',
      tool: 'get_site_health',
      args: { siteId: 's1' },
    });
    expect(events[2]).toEqual({
      type: 'tool-request',
      toolCallId: expect.any(String),
      tool: 'search_docs',
      args: '{bad',
    });
    expect(events[3]).toEqual({ type: 'tool-request', toolCallId: expect.any(String), tool: 'no_args' });
    expect((events[2] as { toolCallId: string }).toolCallId).not.toBe((events[3] as { toolCallId: string }).toolCallId);
    expect(events[4]).toEqual({ type: 'done' });
  });

  it('finishes at the end of the stream after a finish_reason without [DONE]', async () => {
    const { fetch } = fakeFetch(
      chunks([
        delta({ content: 'Hi' }),
        delta({}, 'stop'),
        { choices: [], usage: { prompt_tokens: 1, completion_tokens: 2 } },
      ]),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'Hi' },
      { type: 'done', usage: { inputTokens: 1, outputTokens: 2 } },
    ]);
  });

  it('emits nothing more when the stream ends without [DONE] and without finish_reason', async () => {
    const { fetch } = fakeFetch(chunks([delta({ content: 'Hi' })]));
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'Hi' },
    ]);
  });

  it('emits an error for a chunk with an error object, and nothing after', async () => {
    const { fetch } = fakeFetch(
      chunks([
        delta({ content: 'Hi' }),
        { error: { message: 'Rate limit reached', type: 'rate_limit_error' } },
        delta({ content: 'late' }),
        '[DONE]',
      ]),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'Hi' },
      { type: 'error', code: 'rate_limit_error', message: 'Rate limit reached' },
    ]);
  });

  it('ignores chunks that are not JSON', async () => {
    const { fetch } = fakeFetch(
      () =>
        new Response(
          streamOf([
            ': OPENROUTER PROCESSING\n\n',
            'data: oops\n\n',
            `data: ${JSON.stringify(delta({ content: 'x' }))}\n\ndata: [DONE]\n\n`,
          ]),
          {
            headers: { 'Content-Type': 'text/event-stream' },
          },
        ),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'x' },
      { type: 'done' },
    ]);
  });
});

describe('openAIAdapter without stream', () => {
  it('translates a completion with reasoning, content, tool calls and usage', async () => {
    const { fetch } = fakeFetch(
      json({
        id: 'chatcmpl-1',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: 'The answer',
              reasoning_content: 'Because',
              tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'search', arguments: '{"q":"x"}' } }],
            },
            finish_reason: 'stop',
          },
        ],
        usage: { prompt_tokens: 5, completion_tokens: 7 },
      }),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch, stream: false }))).toEqual([
      { type: 'start' },
      { type: 'reasoning', content: 'Because' },
      { type: 'delta', content: 'The answer' },
      { type: 'tool-request', toolCallId: 'call_1', tool: 'search', args: { q: 'x' } },
      { type: 'done', usage: { inputTokens: 5, outputTokens: 7 } },
    ]);
  });

  it('reads a JSON answer even when a stream was asked', async () => {
    const { fetch } = fakeFetch(json({ choices: [{ message: { content: 'Plain', reasoning: 'r' } }] }));
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'reasoning', content: 'r' },
      { type: 'delta', content: 'Plain' },
      { type: 'done' },
    ]);
  });

  it('emits an error for a body with an error object', async () => {
    const { fetch } = fakeFetch(json({ error: { message: 'Model not found', code: 'model_not_found' } }));
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'start' },
      { type: 'error', code: 'model_not_found', message: 'Model not found' },
    ]);
  });

  it('emits the message of the OpenAI error shape on an HTTP error', async () => {
    const { fetch } = fakeFetch(json({ error: { message: 'Invalid API key', type: 'invalid_request_error' } }, 401));
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'error', code: 'http-401', status: 401, message: 'Invalid API key' },
    ]);
  });

  it('emits a default message on HTTP 502 with an HTML body', async () => {
    const { fetch } = fakeFetch(
      () => new Response('<html>Bad Gateway</html>', { status: 502, headers: { 'Content-Type': 'text/html' } }),
    );
    expect(await run(openAIAdapter({ url: '/llm', fetch }))).toEqual([
      { type: 'error', code: 'http-502', status: 502, message: 'The request failed (HTTP 502).' },
    ]);
  });
});
