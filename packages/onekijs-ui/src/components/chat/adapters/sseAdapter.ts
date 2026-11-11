import { ChatAdapter, ChatEvent, ChatRequest, SseAdapterOptions } from '../typings';
import { isRetryAfter } from '../util';
import {
  ChatEmitter,
  DEFAULT_CHAT_HEADERS,
  buildHeaders,
  createEmitter,
  createToolCallId,
  errorMessageOf,
  fetchResponse,
  invalidResponseError,
  isJsonMediaType,
  isObject,
  mediaTypeOf,
  nonEmptyString,
  parseJson,
  readHttpError,
  resolveRetryAfter,
  toUsage,
} from './http';
import { createSseParser, readTextStream } from './sse';

const isOptionalString = (value: unknown): boolean => value === undefined || typeof value === 'string';

/**
 * Checks the fields required by the type of an event. An invalid event is ignored
 */
const isValidEvent = (event: Record<string, unknown>): boolean => {
  switch (event.type) {
    case 'start':
      return isOptionalString(event.conversationId) && isOptionalString(event.messageId);
    case 'reasoning':
    case 'delta':
      return typeof event.content === 'string';
    case 'tool-start':
    case 'tool-request':
      return !!nonEmptyString(event.toolCallId) && !!nonEmptyString(event.tool) && isOptionalString(event.subject);
    case 'tool-result':
      return !!nonEmptyString(event.toolCallId) && (event.status === 'ok' || event.status === 'error');
    case 'done':
      return event.usage === undefined || isObject(event.usage);
    case 'error':
      return typeof event.message === 'string';
    case 'custom':
      return !!nonEmptyString(event.name);
    default:
      return false;
  }
};

/**
 * Translates an SSE event of the default format: the name of the event is the type (read in `data.type` when the
 * name is `message`), the data holds the other fields in JSON
 */
const toChatEvent = (name: string, raw: string): ChatEvent | undefined => {
  const data = parseJson(raw);
  if (!isObject(data)) return undefined;
  const event: Record<string, unknown> = { ...data, type: name === 'message' ? data.type : name };
  if (event.type === 'error' && typeof event.message !== 'string') {
    // an error stays an error, even without a readable message
    event.message = errorMessageOf(data) ?? 'The answer failed.';
  }
  if (event.type === 'error' && event.retryAfter !== undefined && !isRetryAfter(event.retryAfter)) {
    delete event.retryAfter;
  }
  return isValidEvent(event) ? (event as ChatEvent) : undefined;
};

const emitMapped = (emitter: ChatEmitter, mapped: ChatEvent | ChatEvent[] | undefined) => {
  if (Array.isArray(mapped)) {
    mapped.forEach((event) => emitter.push(event));
  } else if (mapped) {
    emitter.push(mapped);
  }
};

/**
 * Translates a JSON answer (`{ conversationId?, messageId?, content, reasoning?, steps?, usage?, error? }`) into events.
 * The `retryAfter` of an error is read in the `Retry-After` header of the response, else in the body (see
 * `resolveRetryAfter`)
 */
const emitJsonAnswer = (emitter: ChatEmitter, body: Record<string, unknown>, retryAfterHeader: string | null) => {
  const conversationId = nonEmptyString(body.conversationId);
  const messageId = nonEmptyString(body.messageId);
  emitter.push({
    type: 'start',
    ...(conversationId !== undefined && { conversationId }),
    ...(messageId !== undefined && { messageId }),
  });
  const reasoning = nonEmptyString(body.reasoning);
  if (reasoning) emitter.push({ type: 'reasoning', content: reasoning });
  if (Array.isArray(body.steps)) {
    body.steps.forEach((step) => {
      // a step without the name of its tool cannot be displayed
      if (!isObject(step) || !nonEmptyString(step.tool)) return;
      const toolCallId = nonEmptyString(step.toolCallId) ?? createToolCallId();
      const subject = nonEmptyString(step.subject);
      const summary = nonEmptyString(step.summary);
      emitter.push({
        type: 'tool-start',
        toolCallId,
        tool: step.tool as string,
        ...(step.args !== undefined && { args: step.args }),
        ...(subject !== undefined && { subject }),
      });
      emitter.push({
        type: 'tool-result',
        toolCallId,
        status: step.status === 'error' ? 'error' : 'ok',
        ...(summary !== undefined && { summary }),
        ...(step.data !== undefined && { data: step.data }),
        ...(typeof step.durationMs === 'number' && { durationMs: step.durationMs }),
      });
    });
  }
  const content = nonEmptyString(body.content);
  if (content) emitter.push({ type: 'delta', content });
  if (body.error !== undefined && body.error !== null && body.error !== false) {
    const error = body.error;
    const code = isObject(error) ? nonEmptyString(error.code) : undefined;
    const retryAfter = resolveRetryAfter(retryAfterHeader, body);
    emitter.push({
      type: 'error',
      ...(code !== undefined && { code }),
      message: errorMessageOf({ error }) ?? 'The answer failed.',
      ...(retryAfter !== undefined && { retryAfter }),
    });
    return;
  }
  const usage = isObject(body.usage) ? toUsage(body.usage.inputTokens, body.usage.outputTokens) : undefined;
  emitter.push(usage ? { type: 'done', usage } : { type: 'done' });
};

/**
 * The default body: `content`, then `conversationId`, `context` and `suggestionId` when they are set, plus `history`
 * when `sendHistory` is true
 */
const defaultBody = (request: ChatRequest, sendHistory?: boolean): Record<string, unknown> => {
  const body: Record<string, unknown> = { content: request.content };
  if (request.conversationId) body.conversationId = request.conversationId;
  if (request.context !== undefined && request.context !== null) body.context = request.context;
  if (request.suggestionId) body.suggestionId = request.suggestionId;
  if (sendHistory) body.history = request.history.map(({ role, content }) => ({ role, content }));
  return body;
};

/**
 * The adapter of the default REST format: the message is sent in JSON with `fetch`, the answer is read as a stream of
 * server-sent events (`text/event-stream`), as a JSON answer (`application/json`) or as plain text (any other type).
 *
 * - A status outside 2xx emits an `error` event with the code `http-<status>`, the `message` of a JSON body and the
 *   `retryAfter` of the `Retry-After` header (in seconds), else the one of the JSON body.
 * - A stream that ends without `done` or `error` emits nothing more: the chat reports the closed connection.
 * - When the signal aborts, the reading stops, nothing more is emitted and the promise resolves.
 * - A network error (the server cannot be reached) rejects the promise.
 *
 * @param options - the URL of the endpoint and the options of the requests
 */
export const sseAdapter = (options: SseAdapterOptions): ChatAdapter => ({
  async send(request, emit, signal) {
    const emitter = createEmitter(emit, signal);
    try {
      const method = (options.method ?? 'POST').toUpperCase();
      const headers = await buildHeaders(DEFAULT_CHAT_HEADERS, options.headers);
      if (signal.aborted) return;
      const payload = options.body ? options.body(request) : defaultBody(request, options.sendHistory);
      const response = await fetchResponse(options.fetch, options.url, {
        method,
        headers,
        credentials: options.credentials ?? 'same-origin',
        // a string is sent as it is, anything else in JSON
        body:
          method === 'GET' || method === 'HEAD'
            ? undefined
            : typeof payload === 'string'
            ? payload
            : JSON.stringify(payload),
        signal,
      });
      if (!response || signal.aborted) return;
      if (!response.ok) {
        emitter.push(await readHttpError(response));
        return;
      }

      const mediaType = mediaTypeOf(response);
      if (mediaType === 'text/event-stream') {
        const parser = createSseParser((name, data) => {
          if (emitter.closed) return;
          emitMapped(
            emitter,
            options.mapEvent ? options.mapEvent(name, parseJson(data) ?? data) : toChatEvent(name, data),
          );
        });
        if (response.body) {
          await readTextStream(response.body, (text) => parser.push(text), emitter.signal);
        }
        if (!emitter.closed) parser.end();
        return;
      }

      if (isJsonMediaType(mediaType)) {
        let text = '';
        if (response.body) {
          await readTextStream(response.body, (chunk) => (text += chunk), emitter.signal);
        }
        if (emitter.closed) return;
        const body = parseJson(text);
        if (options.mapEvent) {
          emitMapped(emitter, options.mapEvent('json', body ?? text));
        } else if (isObject(body)) {
          emitJsonAnswer(emitter, body, response.headers.get('retry-after'));
        } else {
          emitter.push(invalidResponseError());
        }
        return;
      }

      // any other type: the text is the answer
      emitter.push({ type: 'start' });
      if (response.body) {
        await readTextStream(response.body, (text) => emitter.push({ type: 'delta', content: text }), emitter.signal);
      }
      emitter.push({ type: 'done' });
    } catch (error) {
      if (signal.aborted) return;
      throw error;
    } finally {
      emitter.dispose();
    }
  },
});
