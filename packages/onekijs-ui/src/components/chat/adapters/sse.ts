/**
 * A streaming parser of the `text/event-stream` format
 */
export type SseParser = {
  /**
   * Parses a piece of the stream. The events are dispatched as soon as they are complete
   */
  push(chunk: string): void;
  /**
   * Ends the stream. Unlike the WHATWG rules, which drop an event without a final blank line, the last event is
   * dispatched when it has data: some servers close the connection right after the last `data:` line
   */
  end(): void;
};

const CR = 13;
const LF = 10;
const COLON = 58;
const SPACE = 32;
const BOM = 0xfeff;

/**
 * Creates a parser of the `text/event-stream` format (WHATWG rules): lines end with LF, CRLF or CR, comment lines
 * (`:`) are ignored, several `data` lines are joined with `\n`, `id` and `retry` are ignored. An event is dispatched on
 * a blank line when it has data, with the name `message` when the stream has no `event:` line
 *
 * @param onMessage - receives the name and the data of every event
 */
export const createSseParser = (onMessage: (event: string, data: string) => void): SseParser => {
  const LINE_END = /[\r\n]/g;
  let buffer = '';
  let started = false;
  let skipLF = false;
  let eventName = '';
  let dataLines: string[] = [];
  let hasData = false;

  const dispatch = () => {
    const name = eventName || 'message';
    const data = dataLines.join('\n');
    const dispatched = hasData;
    eventName = '';
    dataLines = [];
    hasData = false;
    if (dispatched) {
      onMessage(name, data);
    }
  };

  const processLine = (line: string) => {
    if (line === '') {
      dispatch();
      return;
    }
    if (line.charCodeAt(0) === COLON) {
      return;
    }
    const colon = line.indexOf(':');
    let field = line;
    let value = '';
    if (colon !== -1) {
      field = line.slice(0, colon);
      value = line.slice(colon + 1);
      if (value.charCodeAt(0) === SPACE) {
        value = value.slice(1);
      }
    }
    if (field === 'event') {
      eventName = value;
    } else if (field === 'data') {
      dataLines.push(value);
      hasData = true;
    }
  };

  return {
    push(chunk: string) {
      if (!started && chunk) {
        started = true;
        if (chunk.charCodeAt(0) === BOM) {
          chunk = chunk.slice(1);
        }
      }
      if (skipLF && chunk) {
        // the previous chunk ended with CR: a LF at the start of this one belongs to the same line end
        skipLF = false;
        if (chunk.charCodeAt(0) === LF) {
          chunk = chunk.slice(1);
        }
      }
      if (!chunk) {
        return;
      }
      // the buffer kept from the previous chunk has no line end: only the new part is scanned
      const scanFrom = buffer.length;
      buffer += chunk;
      const lines: string[] = [];
      let start = 0;
      LINE_END.lastIndex = scanFrom;
      let match: RegExpExecArray | null;
      while ((match = LINE_END.exec(buffer)) !== null) {
        const index = match.index;
        lines.push(buffer.slice(start, index));
        let next = index + 1;
        if (buffer.charCodeAt(index) === CR) {
          if (next < buffer.length) {
            if (buffer.charCodeAt(next) === LF) next++;
          } else {
            skipLF = true;
          }
        }
        start = next;
        LINE_END.lastIndex = next;
      }
      buffer = buffer.slice(start);
      lines.forEach(processLine);
    },
    end() {
      const line = buffer;
      buffer = '';
      skipLF = false;
      if (line) {
        processLine(line);
      }
      dispatch();
    },
  };
};

/**
 * Reads a stream of bytes as UTF-8 text, a character split between two chunks included. When the signal aborts, the
 * reader is cancelled and the promise resolves without calling `onText` again
 *
 * @param body - the body of a response
 * @param onText - receives the decoded text, piece by piece
 * @param signal - stops the reading
 */
export const readTextStream = async (
  body: ReadableStream<Uint8Array>,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> => {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const cancel = () => {
    reader.cancel().catch(() => undefined);
  };
  if (signal?.aborted) {
    cancel();
    return;
  }
  signal?.addEventListener('abort', cancel);
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (signal?.aborted) return;
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      if (text) onText(text);
    }
    const rest = decoder.decode();
    if (rest) onText(rest);
  } catch (error) {
    if (signal?.aborted) return;
    cancel();
    throw error;
  } finally {
    signal?.removeEventListener('abort', cancel);
  }
};
