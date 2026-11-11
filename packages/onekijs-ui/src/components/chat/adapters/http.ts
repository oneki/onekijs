import { ChatErrorEvent, ChatEvent, ChatHeaders, ChatUsage } from '../typings';
import { isRetryAfter } from '../util';

/**
 * The headers of the requests of the adapters, before the headers of the options
 */
export const DEFAULT_CHAT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  Accept: 'text/event-stream, application/json',
};

/**
 * Merges the default headers and the headers of the options (which win, whatever their case). A function is called
 * before every request
 */
export const buildHeaders = async (defaults: Record<string, string>, custom?: ChatHeaders): Promise<Headers> => {
  const headers = new Headers(defaults);
  const extra = typeof custom === 'function' ? await custom() : custom;
  if (extra) {
    Object.entries(extra).forEach(([name, value]) => {
      if (value !== undefined && value !== null) headers.set(name, value);
    });
  }
  return headers;
};

/**
 * The media type of a response, in lower case and without parameters (`text/event-stream`)
 */
export const mediaTypeOf = (response: Response): string =>
  (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();

/**
 * True for `application/json` and the `+json` media types
 */
export const isJsonMediaType = (mediaType: string): boolean =>
  mediaType === 'application/json' || mediaType.endsWith('+json');

/**
 * True for a plain object
 */
export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * The value when it is a non-empty string
 */
export const nonEmptyString = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

/**
 * Parses JSON, or returns `undefined` when the text is not JSON
 */
export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/**
 * The message of an error body: `message`, else `error.message`, else `error` when it is a string
 */
export const errorMessageOf = (body: unknown): string | undefined => {
  if (!isObject(body)) return undefined;
  const message = nonEmptyString(body.message);
  if (message) return message;
  if (isObject(body.error)) return nonEmptyString(body.error.message);
  return nonEmptyString(body.error);
};

/**
 * Reads the value of a `Retry-After` header: a number of seconds (`120`) or an HTTP date
 * (`Wed, 21 Oct 2026 07:28:00 GMT`), returned as the number of seconds from `now` (rounded up). `undefined` when the
 * header is missing or invalid, or when the delay is not greater than 0 (`0`, a date that is reached or past)
 *
 * @param value - the value of the header
 * @param now - the current time, in milliseconds since the epoch
 */
export const parseRetryAfter = (value: string | null | undefined, now: number = Date.now()): number | undefined => {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (text === '') return undefined;
  if (/^\d+$/.test(text)) {
    const seconds = Number(text);
    return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : undefined;
  }
  // a date always has letters (the day or the month): a number with a sign or a decimal point is invalid
  if (!/[a-z]/i.test(text)) return undefined;
  const date = Date.parse(text);
  if (Number.isNaN(date)) return undefined;
  const seconds = Math.ceil((date - now) / 1000);
  // a date less than one second in the past gives -0: no delay either
  return seconds > 0 ? seconds : undefined;
};

/**
 * The `retryAfter` of an error body: a number of seconds greater than 0 in `retryAfter`, else in `error.retryAfter`
 */
export const retryAfterOf = (body: unknown): number | undefined => {
  if (!isObject(body)) return undefined;
  if (isRetryAfter(body.retryAfter)) return body.retryAfter;
  return isObject(body.error) && isRetryAfter(body.error.retryAfter) ? body.error.retryAfter : undefined;
};

/**
 * The `retryAfter` of an error response, the same for every adapter: the `Retry-After` header first, else the
 * `retryAfter` of the JSON body, else the `retryAfter` of its `error` object. `undefined` when none gives a delay
 * greater than 0
 *
 * @param header - the value of the `Retry-After` header
 * @param body - the JSON body of the response, if any
 * @param now - the current time, in milliseconds since the epoch
 */
export const resolveRetryAfter = (
  header: string | null | undefined,
  body: unknown,
  now: number = Date.now(),
): number | undefined => parseRetryAfter(header, now) ?? retryAfterOf(body);

/**
 * Builds the `error` event of a response with a status outside 2xx, from the `message` of a JSON body when there is
 * one. `retryAfter` is read in the `Retry-After` header, else in the `retryAfter` of the JSON body, else in its
 * `error.retryAfter` (see `resolveRetryAfter`)
 */
export const readHttpError = async (response: Response): Promise<ChatErrorEvent> => {
  let text = '';
  try {
    text = await response.text();
  } catch {
    // the body cannot be read: the default message is used
  }
  const status = response.status;
  const body = parseJson(text);
  const retryAfter = resolveRetryAfter(response.headers.get('retry-after'), body);
  return {
    type: 'error',
    code: `http-${status}`,
    status,
    message: errorMessageOf(body) ?? `The request failed (HTTP ${status}).`,
    ...(retryAfter !== undefined && { retryAfter }),
  };
};

/**
 * The `error` event of a response that cannot be read
 */
export const invalidResponseError = (): ChatErrorEvent => ({
  type: 'error',
  code: 'invalid-response',
  message: 'The response of the server could not be read.',
});

/**
 * Keeps the numeric `inputTokens` and `outputTokens` of a usage
 */
export const toUsage = (inputTokens: unknown, outputTokens: unknown): ChatUsage | undefined => {
  const usage: ChatUsage = {};
  if (typeof inputTokens === 'number') usage.inputTokens = inputTokens;
  if (typeof outputTokens === 'number') usage.outputTokens = outputTokens;
  return usage.inputTokens === undefined && usage.outputTokens === undefined ? undefined : usage;
};

let callCounter = 0;

/**
 * Generates an id for a tool call that has none
 */
export const createToolCallId = (): string => `call_${Date.now().toString(36)}_${(++callCounter).toString(36)}`;

/**
 * The emission of the events of one answer
 */
export type ChatEmitter = {
  /**
   * Emits an event, unless the answer is stopped or complete. A `done` or `error` event completes the answer
   */
  push(event: ChatEvent): void;
  /**
   * True when the user stopped the answer or when the answer is complete
   */
  readonly closed: boolean;
  /**
   * Aborted when the user stops the answer or when the answer is complete: stops the reading of the response
   */
  readonly signal: AbortSignal;
  /**
   * Removes the listener of the signal of the request
   */
  dispose(): void;
};

/**
 * Wraps the `emit` function of an adapter: nothing is emitted after the signal aborts or after a `done` or `error`
 * event, and the reading of the response stops at that point
 */
export const createEmitter = (emit: (event: ChatEvent) => void, signal: AbortSignal): ChatEmitter => {
  const reading = new AbortController();
  let complete = false;
  const onAbort = () => reading.abort();
  if (signal.aborted) {
    reading.abort();
  } else {
    signal.addEventListener('abort', onAbort);
  }
  return {
    push(event: ChatEvent) {
      if (complete || signal.aborted) return;
      if (event.type === 'done' || event.type === 'error') {
        complete = true;
        reading.abort();
      }
      emit(event);
    },
    get closed() {
      return complete || signal.aborted;
    },
    signal: reading.signal,
    dispose() {
      signal.removeEventListener('abort', onAbort);
    },
  };
};

/**
 * Sends the request of an adapter: `fetch` is called with the signal of the answer. Resolves `undefined` when the
 * signal aborts before the response
 */
export const fetchResponse = async (
  fetchFn: typeof fetch | undefined,
  url: string,
  init: RequestInit & { signal: AbortSignal },
): Promise<Response | undefined> => {
  const doFetch = fetchFn ?? globalThis.fetch;
  try {
    return await doFetch(url, init);
  } catch (error) {
    if (init.signal.aborted) return undefined;
    throw error;
  }
};
