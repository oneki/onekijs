import { describe, expect, it, vi } from 'vitest';
import { ChatAdapter, ChatEvent, ChatRequest } from '../typings';
import { sseAdapter } from './sseAdapter';

const encoder = new TextEncoder();

const streamOf = (chunks: (string | Uint8Array)[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk));
      controller.close();
    },
  });

/** A stream fed by the test */
const controlledStream = () => {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
  });
  return {
    stream,
    push: (text: string) => {
      try {
        controller.enqueue(encoder.encode(text));
      } catch {
        // the stream is cancelled
      }
    },
    close: () => controller.close(),
  };
};

type FetchCall = { url: string; init: RequestInit };

const fakeFetch = (respond: () => Response) => {
  const calls: FetchCall[] = [];
  const fn = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  });
  return { fetch: fn as unknown as typeof fetch, calls };
};

const sse =
  (chunks: (string | Uint8Array)[], status = 200) =>
  () =>
    new Response(streamOf(chunks), { status, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });

const json =
  (body: unknown, status = 200) =>
  () =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const request = (overrides: Partial<ChatRequest> = {}): ChatRequest => ({
  content: 'Hello',
  history: [],
  ...overrides,
});

const run = async (adapter: ChatAdapter, req: ChatRequest = request(), signal = new AbortController().signal) => {
  const events: ChatEvent[] = [];
  await adapter.send(req, (event) => events.push(event), signal);
  return events;
};

const STREAM =
  'event: start\ndata: {"conversationId":"c_7Hq2","messageId":"m_41"}\n\n' +
  'event: tool-start\ndata: {"toolCallId":"call_1","tool":"get_site_health","subject":"Dépôt Wavre"}\n\n' +
  'event: tool-result\ndata: {"toolCallId":"call_1","status":"ok","summary":"14 assets · 1 offline"}\n\n' +
  'event: delta\ndata: {"content":"CP-07 a perdu sa connexion à 20 €"}\n\n' +
  'event: done\ndata: {"usage":{"inputTokens":9120,"outputTokens":214}}\n\n';

const STREAM_EVENTS: ChatEvent[] = [
  { type: 'start', conversationId: 'c_7Hq2', messageId: 'm_41' },
  { type: 'tool-start', toolCallId: 'call_1', tool: 'get_site_health', subject: 'Dépôt Wavre' },
  { type: 'tool-result', toolCallId: 'call_1', status: 'ok', summary: '14 assets · 1 offline' },
  { type: 'delta', content: 'CP-07 a perdu sa connexion à 20 €' },
  { type: 'done', usage: { inputTokens: 9120, outputTokens: 214 } },
];

describe('sseAdapter request', () => {
  it('sends a POST in JSON with the default headers and only the fields that are set', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    await run(sseAdapter({ url: '/api/chat', fetch }));
    expect(calls).toHaveLength(1);
    const { url, init } = calls[0];
    expect(url).toBe('/api/chat');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('same-origin');
    expect(init.signal).toBeInstanceOf(AbortSignal);
    const headers = init.headers as Headers;
    expect(headers.get('content-type')).toBe('application/json');
    expect(headers.get('accept')).toBe('text/event-stream, application/json');
    expect(JSON.parse(init.body as string)).toEqual({ content: 'Hello' });
  });

  it('sends conversationId, context and suggestionId when they are set, not the history', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    await run(
      sseAdapter({ url: '/api/chat', fetch }),
      request({
        conversationId: 'c_1',
        context: { siteId: 's1' },
        suggestionId: 'sg',
        history: [{ role: 'user', content: 'before' }],
      }),
    );
    expect(JSON.parse(calls[0].init.body as string)).toEqual({
      content: 'Hello',
      conversationId: 'c_1',
      context: { siteId: 's1' },
      suggestionId: 'sg',
    });
  });

  it('sends the history with sendHistory', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    const history = [
      { role: 'user' as const, content: 'Q1' },
      { role: 'assistant' as const, content: 'A1' },
    ];
    await run(sseAdapter({ url: '/api/chat', fetch, sendHistory: true }), request({ history }));
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ content: 'Hello', history });
  });

  it('uses the body function, the method and the credentials of the options', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    await run(
      sseAdapter({
        url: '/api/chat',
        fetch,
        method: 'put',
        credentials: 'include',
        body: (req) => ({ prompt: req.content }),
      }),
    );
    expect(calls[0].init.method).toBe('PUT');
    expect(calls[0].init.credentials).toBe('include');
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ prompt: 'Hello' });
  });

  it('calls an async headers function before every request, its headers win', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    let token = 0;
    const headers = vi.fn(async () => ({ Authorization: `Bearer t${++token}`, accept: 'application/json' }));
    const adapter = sseAdapter({ url: '/api/chat', fetch, headers });
    await run(adapter);
    await run(adapter);
    expect(headers).toHaveBeenCalledTimes(2);
    expect((calls[0].init.headers as Headers).get('authorization')).toBe('Bearer t1');
    expect((calls[1].init.headers as Headers).get('authorization')).toBe('Bearer t2');
    expect((calls[1].init.headers as Headers).get('accept')).toBe('application/json');
  });

  it('accepts a headers object', async () => {
    const { fetch, calls } = fakeFetch(sse([]));
    await run(sseAdapter({ url: '/api/chat', fetch, headers: { 'X-Tenant': 'fuzz' } }));
    expect((calls[0].init.headers as Headers).get('x-tenant')).toBe('fuzz');
  });
});

describe('sseAdapter stream', () => {
  it('translates the events of the default format', async () => {
    const { fetch } = fakeFetch(sse([STREAM]));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual(STREAM_EVENTS);
  });

  it('gives the same events whatever the cut of the bytes, multi-byte characters and CRLF included', async () => {
    const bytes = encoder.encode(STREAM.replace(/\n/g, '\r\n'));
    for (let cut = 1; cut < bytes.length; cut += 7) {
      const { fetch } = fakeFetch(sse([bytes.slice(0, cut), bytes.slice(cut, cut + 3), bytes.slice(cut + 3)]));
      expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual(STREAM_EVENTS);
    }
  });

  it('splits between CR and LF and inside é and €', async () => {
    const text = 'event: delta\r\ndata: {"content":"é€"}\r\n\r\nevent: done\r\ndata: {}\r\n\r\n';
    const bytes = encoder.encode(text);
    const crIndex = text.indexOf('\r') + 1;
    const eIndex = encoder.encode('event: delta\r\ndata: {"content":"').length + 1;
    const chunks = [
      bytes.slice(0, crIndex),
      bytes.slice(crIndex, eIndex),
      bytes.slice(eIndex, eIndex + 3),
      bytes.slice(eIndex + 3),
    ];
    const { fetch } = fakeFetch(sse(chunks));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'delta', content: 'é€' },
      { type: 'done' },
    ]);
  });

  it('reads the type in data when there is no event line, ignores comments and joins data lines', async () => {
    const { fetch } = fakeFetch(
      sse([
        ': ping\n\n',
        'data: {"type":"start"}\n\n',
        ':keep-alive\n',
        'data: {"type":"delta",\ndata: "content":"a\\nb"}\n\n',
        'data: {"type":"done"}\n\n',
      ]),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'a\nb' },
      { type: 'done' },
    ]);
  });

  it('prefers the event name to data.type', async () => {
    const { fetch } = fakeFetch(sse(['event: delta\ndata: {"type":"reasoning","content":"x"}\n\n']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([{ type: 'delta', content: 'x' }]);
  });

  it('ignores unknown, invalid and non-JSON events', async () => {
    const { fetch } = fakeFetch(
      sse([
        'event: ping\ndata: {}\n\n',
        'data: {"content":"no type"}\n\n',
        'event: delta\ndata: not json\n\n',
        'event: delta\ndata: {"content":42}\n\n',
        'event: delta\ndata: ["content"]\n\n',
        'event: tool-start\ndata: {"tool":"search"}\n\n',
        'event: tool-result\ndata: {"toolCallId":"c1","status":"pending"}\n\n',
        'event: custom\ndata: {"payload":1}\n\n',
        'event: custom\ndata: {"name":"chart","payload":{"a":1}}\n\n',
        'event: tool-request\ndata: {"toolCallId":"c2","tool":"run","args":{"x":1}}\n\n',
        'event: reasoning\ndata: {"content":"hmm"}\n\n',
      ]),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'custom', name: 'chart', payload: { a: 1 } },
      { type: 'tool-request', toolCallId: 'c2', tool: 'run', args: { x: 1 } },
      { type: 'reasoning', content: 'hmm' },
    ]);
  });

  it('keeps an error event, with a default message when it has none', async () => {
    const { fetch } = fakeFetch(sse(['event: error\ndata: {"code":"quota"}\n\n']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'quota', message: 'The answer failed.' },
    ]);
  });

  it('keeps a valid retryAfter of an error event', async () => {
    const { fetch } = fakeFetch(sse(['event: error\ndata: {"message":"Busy","retryAfter":15}\n\n']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', message: 'Busy', retryAfter: 15 },
    ]);
    const { fetch: fetch2 } = fakeFetch(sse(['event: error\ndata: {"message":"Busy","retryAfter":"soon"}\n\n']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch2 }))).toEqual([{ type: 'error', message: 'Busy' }]);
  });

  it('emits nothing after done or error', async () => {
    const { fetch } = fakeFetch(
      sse(['event: error\ndata: {"message":"Boom"}\n\nevent: delta\ndata: {"content":"late"}\n\n']),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([{ type: 'error', message: 'Boom' }]);
  });

  it('emits no synthetic event when the stream ends without done', async () => {
    const { fetch } = fakeFetch(sse(['event: start\ndata: {}\n\nevent: delta\ndata: {"content":"partial"}\n\n']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'partial' },
    ]);
  });

  it('dispatches a last event without final blank line', async () => {
    const { fetch } = fakeFetch(sse(['event: delta\ndata: {"content":"a"}\n\nevent: done\ndata: {}']));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'delta', content: 'a' },
      { type: 'done' },
    ]);
  });

  it('gives the event name and the data to mapEvent and emits its result as it is', async () => {
    const mapEvent = vi.fn((name: string, data: unknown): ChatEvent | ChatEvent[] | undefined => {
      if (name === 'token') return { type: 'delta', content: (data as { t: string }).t };
      if (name === 'end') return [{ type: 'delta', content: String(data) }, { type: 'done' }];
      return undefined;
    });
    const { fetch } = fakeFetch(
      sse([
        'event: token\ndata: {"t":"Hi"}\n\n',
        'data: {"type":"delta","content":"x"}\n\n',
        'event: end\ndata: bye\n\n',
      ]),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch, mapEvent }))).toEqual([
      { type: 'delta', content: 'Hi' },
      { type: 'delta', content: 'bye' },
      { type: 'done' },
    ]);
    expect(mapEvent.mock.calls).toEqual([
      ['token', { t: 'Hi' }],
      ['message', { type: 'delta', content: 'x' }],
      ['end', 'bye'],
    ]);
  });

  it('stops reading when the signal aborts and emits nothing more', async () => {
    const body = controlledStream();
    const { fetch } = fakeFetch(() => new Response(body.stream, { headers: { 'Content-Type': 'text/event-stream' } }));
    const abort = new AbortController();
    const events: ChatEvent[] = [];
    const sending = sseAdapter({ url: '/api/chat', fetch }).send(
      request(),
      (event) => events.push(event),
      abort.signal,
    );
    body.push('event: start\ndata: {}\n\nevent: delta\ndata: {"content":"a"}\n\n');
    await vi.waitFor(() => expect(events).toHaveLength(2));
    body.push('event: delta\ndata: {"content":"b"');
    abort.abort();
    body.push('}\n\nevent: done\ndata: {}\n\n');
    await expect(sending).resolves.toBeUndefined();
    expect(events).toEqual([{ type: 'start' }, { type: 'delta', content: 'a' }]);
  });

  it('resolves without emitting when the signal aborts before the response', async () => {
    const abort = new AbortController();
    const fetch = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        }),
    ) as unknown as typeof globalThis.fetch;
    const events: ChatEvent[] = [];
    const sending = sseAdapter({ url: '/api/chat', fetch }).send(
      request(),
      (event) => events.push(event),
      abort.signal,
    );
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
    abort.abort();
    await expect(sending).resolves.toBeUndefined();
    expect(events).toEqual([]);
  });

  it('rejects on a network error', async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof globalThis.fetch;
    await expect(run(sseAdapter({ url: '/api/chat', fetch }))).rejects.toThrow('Failed to fetch');
  });
});

describe('sseAdapter JSON answer', () => {
  it('translates the answer with its steps', async () => {
    const { fetch } = fakeFetch(
      json({
        conversationId: 'c_7Hq2',
        messageId: 'm_1',
        reasoning: 'Let me check',
        content: 'Réponse en **Markdown**',
        steps: [
          { tool: 'get_site_health', subject: 'Dépôt Wavre', status: 'ok', summary: '14 assets', durationMs: 2400 },
          { toolCallId: 'call_9', tool: 'search_docs', args: { q: 'ocpp' }, status: 'error', data: { hits: 0 } },
          { subject: 'no tool' },
        ],
        usage: { inputTokens: 9120, outputTokens: 214 },
      }),
    );
    const events = await run(sseAdapter({ url: '/api/chat', fetch }));
    const generatedId = (events[2] as { toolCallId: string }).toolCallId;
    expect(generatedId).toEqual(expect.any(String));
    expect(events).toEqual([
      { type: 'start', conversationId: 'c_7Hq2', messageId: 'm_1' },
      { type: 'reasoning', content: 'Let me check' },
      { type: 'tool-start', toolCallId: generatedId, tool: 'get_site_health', subject: 'Dépôt Wavre' },
      { type: 'tool-result', toolCallId: generatedId, status: 'ok', summary: '14 assets', durationMs: 2400 },
      { type: 'tool-start', toolCallId: 'call_9', tool: 'search_docs', args: { q: 'ocpp' } },
      { type: 'tool-result', toolCallId: 'call_9', status: 'error', data: { hits: 0 } },
      { type: 'delta', content: 'Réponse en **Markdown**' },
      { type: 'done', usage: { inputTokens: 9120, outputTokens: 214 } },
    ]);
  });

  it('defaults the status of a step to ok and accepts the content alone', async () => {
    const { fetch } = fakeFetch(json({ content: 'Hi', steps: [{ toolCallId: 'a', tool: 't' }] }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'start' },
      { type: 'tool-start', toolCallId: 'a', tool: 't' },
      { type: 'tool-result', toolCallId: 'a', status: 'ok' },
      { type: 'delta', content: 'Hi' },
      { type: 'done' },
    ]);
  });

  it('emits an error instead of done when the answer has an error', async () => {
    const { fetch } = fakeFetch(
      json({ content: 'Partial', error: { code: 'tool-failed', message: 'The tool failed' } }),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'start' },
      { type: 'delta', content: 'Partial' },
      { type: 'error', code: 'tool-failed', message: 'The tool failed' },
    ]);
    const { fetch: fetch2 } = fakeFetch(json({ content: '', error: 'Quota exceeded' }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch2 }))).toEqual([
      { type: 'start' },
      { type: 'error', message: 'Quota exceeded' },
    ]);
  });

  it('reads the retryAfter of an error answer in the Retry-After header, else in the body', async () => {
    const { fetch } = fakeFetch(json({ error: { message: 'Quota exceeded', retryAfter: 30 } }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'start' },
      { type: 'error', message: 'Quota exceeded', retryAfter: 30 },
    ]);
    const { fetch: fetch2 } = fakeFetch(
      () =>
        new Response(JSON.stringify({ error: 'Quota exceeded' }), {
          headers: { 'Content-Type': 'application/json', 'Retry-After': '90' },
        }),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch2 }))).toEqual([
      { type: 'start' },
      { type: 'error', message: 'Quota exceeded', retryAfter: 90 },
    ]);
    // the header wins over the body, like for an HTTP error
    const { fetch: fetch3 } = fakeFetch(
      () =>
        new Response(JSON.stringify({ retryAfter: 10, error: { message: 'Quota exceeded', retryAfter: 30 } }), {
          headers: { 'Content-Type': 'application/json', 'Retry-After': '90' },
        }),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch3 }))).toEqual([
      { type: 'start' },
      { type: 'error', message: 'Quota exceeded', retryAfter: 90 },
    ]);
    // a delay of 0 is no delay
    const { fetch: fetch4 } = fakeFetch(json({ error: { message: 'Quota exceeded', retryAfter: 0 } }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch4 }))).toEqual([
      { type: 'start' },
      { type: 'error', message: 'Quota exceeded' },
    ]);
  });

  it('gives the parsed body to mapEvent with the name json', async () => {
    const mapEvent = vi.fn((): ChatEvent[] => [{ type: 'delta', content: 'mapped' }, { type: 'done' }]);
    const { fetch } = fakeFetch(json({ answer: 'x' }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch, mapEvent }))).toEqual([
      { type: 'delta', content: 'mapped' },
      { type: 'done' },
    ]);
    expect(mapEvent).toHaveBeenCalledWith('json', { answer: 'x' });
  });

  it('emits an error when the JSON cannot be read', async () => {
    const { fetch } = fakeFetch(() => new Response('{oops', { headers: { 'Content-Type': 'application/json' } }));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'invalid-response', message: 'The response of the server could not be read.' },
    ]);
  });
});

describe('sseAdapter other answers', () => {
  it('takes a text/plain answer as the answer', async () => {
    const { fetch } = fakeFetch(
      () =>
        new Response(streamOf(['Hello ', 'wor', 'ld']), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }),
    );
    const events = await run(sseAdapter({ url: '/api/chat', fetch }));
    expect(events[0]).toEqual({ type: 'start' });
    expect(events[events.length - 1]).toEqual({ type: 'done' });
    expect(
      events
        .filter((event): event is Extract<ChatEvent, { type: 'delta' }> => event.type === 'delta')
        .map((event) => event.content)
        .join(''),
    ).toBe('Hello world');
  });

  it('emits the message of a JSON body on HTTP 401', async () => {
    const { fetch } = fakeFetch(json({ message: 'Your session has expired' }, 401));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'http-401', status: 401, message: 'Your session has expired' },
    ]);
  });

  it('reads error.message and a string error', async () => {
    const { fetch } = fakeFetch(json({ error: { message: 'Bad model' } }, 400));
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'http-400', status: 400, message: 'Bad model' },
    ]);
    const { fetch: fetch2 } = fakeFetch(json({ error: 'Forbidden' }, 403));
    expect(await run(sseAdapter({ url: '/api/chat', fetch: fetch2 }))).toEqual([
      { type: 'error', code: 'http-403', status: 403, message: 'Forbidden' },
    ]);
  });

  it('emits the Retry-After header of an HTTP error in seconds', async () => {
    const { fetch } = fakeFetch(
      () =>
        new Response(JSON.stringify({ message: 'Too many messages' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Retry-After': '120' },
        }),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'http-429', status: 429, message: 'Too many messages', retryAfter: 120 },
    ]);
  });

  it('emits a default message on HTTP 500 with an HTML body', async () => {
    const { fetch } = fakeFetch(
      () =>
        new Response('<html><body>Internal Server Error</body></html>', {
          status: 500,
          headers: { 'Content-Type': 'text/html' },
        }),
    );
    expect(await run(sseAdapter({ url: '/api/chat', fetch }))).toEqual([
      { type: 'error', code: 'http-500', status: 500, message: 'The request failed (HTTP 500).' },
    ]);
  });
});
