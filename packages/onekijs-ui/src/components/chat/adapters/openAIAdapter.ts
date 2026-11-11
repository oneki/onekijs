import { ChatAdapter, ChatErrorEvent, ChatUsage, OpenAIAdapterOptions } from '../typings';
import {
  ChatEmitter,
  DEFAULT_CHAT_HEADERS,
  buildHeaders,
  createEmitter,
  createToolCallId,
  errorMessageOf,
  fetchResponse,
  invalidResponseError,
  isObject,
  mediaTypeOf,
  nonEmptyString,
  parseJson,
  readHttpError,
  toUsage,
} from './http';
import { createSseParser, readTextStream } from './sse';

/**
 * A tool call of the model, accumulated over the chunks of a stream
 */
type ToolCall = { id?: string; name?: string; args: string; value?: unknown };

const usageOf = (usage: unknown): ChatUsage | undefined =>
  isObject(usage) ? toUsage(usage.prompt_tokens, usage.completion_tokens) : undefined;

const reasoningOf = (source: Record<string, unknown>): string | undefined =>
  nonEmptyString(source.reasoning_content) ?? nonEmptyString(source.reasoning);

/**
 * The arguments of a tool call: parsed JSON, or the raw string when it is not JSON
 */
const argsOf = (call: ToolCall): unknown => {
  if (call.value !== undefined) return call.value;
  if (call.args === '') return undefined;
  const parsed = parseJson(call.args);
  return parsed === undefined ? call.args : parsed;
};

const errorOf = (error: unknown): ChatErrorEvent => {
  const code = isObject(error) ? nonEmptyString(error.code) ?? nonEmptyString(error.type) : undefined;
  return {
    type: 'error',
    ...(code !== undefined && { code }),
    message: errorMessageOf({ error }) ?? 'The answer failed.',
  };
};

/**
 * Adds the pieces of `tool_calls` (a chunk of a stream, or a whole message) to the calls, by `index`
 */
const accumulateToolCalls = (calls: Map<number, ToolCall>, toolCalls: unknown[]) => {
  toolCalls.forEach((toolCall, position) => {
    if (!isObject(toolCall)) return;
    const index = typeof toolCall.index === 'number' ? toolCall.index : position;
    let call = calls.get(index);
    if (!call) {
      call = { args: '' };
      calls.set(index, call);
    }
    call.id = call.id ?? nonEmptyString(toolCall.id);
    const fn = isObject(toolCall.function) ? toolCall.function : undefined;
    if (fn) {
      call.name = call.name ?? nonEmptyString(fn.name);
      if (typeof fn.arguments === 'string') {
        call.args += fn.arguments;
      } else if (fn.arguments !== undefined) {
        call.value = fn.arguments;
      }
    }
  });
};

/**
 * Emits one `tool-request` per tool call, then `done`
 */
const finish = (emitter: ChatEmitter, calls: Map<number, ToolCall>, usage: ChatUsage | undefined) => {
  [...calls.entries()]
    .sort(([a], [b]) => a - b)
    .forEach(([, call]) => {
      const args = argsOf(call);
      emitter.push({
        type: 'tool-request',
        toolCallId: call.id ?? createToolCallId(),
        tool: call.name ?? 'tool',
        ...(args !== undefined && { args }),
      });
    });
  emitter.push(usage ? { type: 'done', usage } : { type: 'done' });
};

/**
 * Translates a response without stream (`choices[0].message`)
 */
const emitCompletion = (emitter: ChatEmitter, body: Record<string, unknown>) => {
  if (body.error !== undefined && body.error !== null) {
    emitter.push(errorOf(body.error));
    return;
  }
  const choice = Array.isArray(body.choices) ? body.choices[0] : undefined;
  const message = isObject(choice) && isObject(choice.message) ? choice.message : undefined;
  const calls = new Map<number, ToolCall>();
  if (message) {
    const reasoning = reasoningOf(message);
    if (reasoning) emitter.push({ type: 'reasoning', content: reasoning });
    const content = nonEmptyString(message.content);
    if (content) emitter.push({ type: 'delta', content });
    if (Array.isArray(message.tool_calls)) accumulateToolCalls(calls, message.tool_calls);
  }
  finish(emitter, calls, usageOf(body.usage));
};

/**
 * An adapter for an endpoint compatible with OpenAI `/chat/completions` (LiteLLM, Ollama, vLLM, OpenRouter, ...). The
 * body holds `messages` (the `system` message, the history, then the message sent), `model` when it is set, `stream`
 * and `extraBody`. The answer is read as a stream of chunks (`text/event-stream`) or as a whole completion (JSON).
 *
 * - `content` is emitted as `delta`, `reasoning_content` or `reasoning` as `reasoning`, `usage` with `done`.
 * - The `tool_calls` are not run: each one is emitted as a `tool-request` at the end of the answer.
 * - The answer ends with `data: [DONE]`, or with the end of the stream after a `finish_reason`. A stream that ends
 *   without both emits nothing more: the chat reports the closed connection.
 * - A status outside 2xx, or a chunk with an `error` object, emits an `error` event.
 * - When the signal aborts, the reading stops, nothing more is emitted and the promise resolves.
 * - A network error (the server cannot be reached) rejects the promise.
 *
 * Never put an API key in the browser: the URL must reach a proxy of your server.
 *
 * @param options - the URL of the endpoint, the model and the options of the requests
 */
export const openAIAdapter = (options: OpenAIAdapterOptions): ChatAdapter => ({
  async send(request, emit, signal) {
    const emitter = createEmitter(emit, signal);
    try {
      const headers = await buildHeaders(DEFAULT_CHAT_HEADERS, options.headers);
      if (signal.aborted) return;
      const messages = [
        ...(options.system ? [{ role: 'system', content: options.system }] : []),
        ...request.history.map(({ role, content }) => ({ role, content })),
        { role: 'user', content: request.content },
      ];
      const response = await fetchResponse(options.fetch, options.url, {
        method: 'POST',
        headers,
        credentials: options.credentials ?? 'same-origin',
        body: JSON.stringify({
          ...(options.model !== undefined && { model: options.model }),
          messages,
          stream: options.stream ?? true,
          ...options.extraBody,
        }),
        signal,
      });
      if (!response || signal.aborted) return;
      if (!response.ok) {
        emitter.push(await readHttpError(response));
        return;
      }
      emitter.push({ type: 'start' });

      if (mediaTypeOf(response) === 'text/event-stream') {
        const calls = new Map<number, ToolCall>();
        let usage: ChatUsage | undefined;
        let finishReason: string | undefined;
        const parser = createSseParser((name, data) => {
          if (emitter.closed) return;
          if (data.trim() === '[DONE]') {
            finish(emitter, calls, usage);
            return;
          }
          const chunk = parseJson(data);
          if (!isObject(chunk)) return;
          if (chunk.error !== undefined && chunk.error !== null) {
            emitter.push(errorOf(chunk.error));
            return;
          }
          usage = usageOf(chunk.usage) ?? usage;
          const choice = Array.isArray(chunk.choices) ? chunk.choices[0] : undefined;
          if (!isObject(choice)) return;
          if (isObject(choice.delta)) {
            const delta = choice.delta;
            const reasoning = reasoningOf(delta);
            if (reasoning) emitter.push({ type: 'reasoning', content: reasoning });
            const content = nonEmptyString(delta.content);
            if (content) emitter.push({ type: 'delta', content });
            if (Array.isArray(delta.tool_calls)) accumulateToolCalls(calls, delta.tool_calls);
          }
          finishReason = nonEmptyString(choice.finish_reason) ?? finishReason;
        });
        if (response.body) {
          await readTextStream(response.body, (text) => parser.push(text), emitter.signal);
        }
        if (emitter.closed) return;
        parser.end();
        if (!emitter.closed && finishReason) finish(emitter, calls, usage);
        return;
      }

      let text = '';
      if (response.body) {
        await readTextStream(response.body, (chunk) => (text += chunk), emitter.signal);
      }
      if (emitter.closed) return;
      const body = parseJson(text);
      if (isObject(body)) {
        emitCompletion(emitter, body);
      } else {
        emitter.push(invalidResponseError());
      }
    } catch (error) {
      if (signal.aborted) return;
      throw error;
    } finally {
      emitter.dispose();
    }
  },
});
