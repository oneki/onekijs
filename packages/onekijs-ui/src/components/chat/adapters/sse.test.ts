import { describe, expect, it } from 'vitest';
import { createSseParser, readTextStream } from './sse';

const parseAll = (chunks: string[], end = true): [string, string][] => {
  const events: [string, string][] = [];
  const parser = createSseParser((event, data) => events.push([event, data]));
  chunks.forEach((chunk) => parser.push(chunk));
  if (end) parser.end();
  return events;
};

/** Every way to cut the text in two pieces */
const allSplits = (text: string): string[][] =>
  Array.from({ length: text.length + 1 }, (_, i) => [text.slice(0, i), text.slice(i)]);

const encoder = new TextEncoder();

const byteStream = (chunks: Uint8Array[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk));
      controller.close();
    },
  });

describe('createSseParser', () => {
  it('dispatches events on a blank line, with the event name or message', () => {
    expect(parseAll(['event: start\ndata: {"a":1}\n\ndata: plain\n\n'])).toEqual([
      ['start', '{"a":1}'],
      ['message', 'plain'],
    ]);
  });

  it('accepts LF, CRLF and CR line ends', () => {
    const expected = [
      ['delta', 'x'],
      ['message', 'y'],
    ];
    expect(parseAll(['event: delta\ndata: x\n\ndata: y\n\n'])).toEqual(expected);
    expect(parseAll(['event: delta\r\ndata: x\r\n\r\ndata: y\r\n\r\n'])).toEqual(expected);
    expect(parseAll(['event: delta\rdata: x\r\rdata: y\r\r'])).toEqual(expected);
  });

  it('gives the same events whatever the cut of the stream', () => {
    const text = 'event: delta\r\ndata: {"content":"a"}\r\n\r\n: ping\n\nevent: done\rdata: {}\r\r';
    const expected = [
      ['delta', '{"content":"a"}'],
      ['done', '{}'],
    ];
    allSplits(text).forEach((chunks) => expect(parseAll(chunks, false)).toEqual(expected));
    // one character per chunk
    expect(parseAll(text.split(''), false)).toEqual(expected);
  });

  it('does not take a CRLF split between two chunks for two line ends', () => {
    expect(parseAll(['data: a\r', '\ndata: b\r', '\n\r', '\n'], false)).toEqual([['message', 'a\nb']]);
  });

  it('ignores comments and keep-alive lines', () => {
    expect(parseAll([': ping\n\n:\n\n: keep-alive\ndata: x\n\n'])).toEqual([['message', 'x']]);
  });

  it('joins several data lines with a line feed', () => {
    expect(parseAll(['data: line 1\ndata:line 2\ndata:\ndata:  indented\n\n'])).toEqual([
      ['message', 'line 1\nline 2\n\n indented'],
    ]);
  });

  it('removes only one space after the colon and accepts a field without colon', () => {
    expect(parseAll(['data:  two\n\ndata\n\n'])).toEqual([
      ['message', ' two'],
      ['message', ''],
    ]);
  });

  it('ignores id, retry and unknown fields, and blank lines without data', () => {
    expect(parseAll(['id: 7\nretry: 1000\nfoo: bar\n\n\n\nevent: start\n\nid: 8\ndata: x\n\n'])).toEqual([
      ['message', 'x'],
    ]);
  });

  it('resets the event name after each event', () => {
    expect(parseAll(['event: delta\ndata: a\n\ndata: b\n\n'])).toEqual([
      ['delta', 'a'],
      ['message', 'b'],
    ]);
  });

  it('removes a byte order mark at the start of the stream', () => {
    expect(parseAll(['\uFEFFdata: x\n\n'])).toEqual([['message', 'x']]);
  });

  it('dispatches on end() a last event without final blank line', () => {
    expect(parseAll(['data: a\n\ndata: b'], false)).toEqual([['message', 'a']]);
    expect(parseAll(['data: a\n\nevent: done\ndata: b'])).toEqual([
      ['message', 'a'],
      ['done', 'b'],
    ]);
    expect(parseAll(['data: a\n\nevent: done\n'])).toEqual([['message', 'a']]);
  });
});

describe('readTextStream', () => {
  it('decodes multi-byte characters split between chunks', async () => {
    const bytes = encoder.encode('café 20 € 🚗');
    // cut inside é (2 bytes), € (3 bytes) and 🚗 (4 bytes)
    const cuts = [4, 10, 12, 15];
    const chunks: Uint8Array[] = [];
    let start = 0;
    [...cuts, bytes.length].forEach((cut) => {
      chunks.push(bytes.slice(start, cut));
      start = cut;
    });
    let text = '';
    await readTextStream(byteStream(chunks), (piece) => (text += piece));
    expect(text).toBe('café 20 € 🚗');
  });

  it('decodes a stream cut byte by byte', async () => {
    const bytes = encoder.encode('éé€');
    const pieces: string[] = [];
    await readTextStream(byteStream(Array.from(bytes, (byte) => new Uint8Array([byte]))), (piece) =>
      pieces.push(piece),
    );
    expect(pieces.join('')).toBe('éé€');
  });

  it('stops and cancels the reader when the signal aborts', async () => {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        controller = c;
      },
      cancel() {
        cancelled = true;
      },
    });
    const abort = new AbortController();
    const pieces: string[] = [];
    const reading = readTextStream(stream, (piece) => pieces.push(piece), abort.signal);
    controller.enqueue(encoder.encode('a'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    abort.abort();
    await reading;
    expect(pieces).toEqual(['a']);
    expect(cancelled).toBe(true);
  });

  it('does not read a stream when the signal is already aborted', async () => {
    const abort = new AbortController();
    abort.abort();
    const pieces: string[] = [];
    await readTextStream(byteStream([encoder.encode('a')]), (piece) => pieces.push(piece), abort.signal);
    expect(pieces).toEqual([]);
  });
});
