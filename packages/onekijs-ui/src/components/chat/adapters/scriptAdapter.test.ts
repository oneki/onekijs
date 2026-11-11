import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatEvent, ChatRequest, ChatScriptEvent } from '../typings';
import { scriptAdapter } from './scriptAdapter';

const request: ChatRequest = { content: 'Hello', history: [] };

const SCRIPT: ChatScriptEvent[] = [
  { at: 300, event: { type: 'done' } },
  { at: 0, event: { type: 'start' } },
  { at: 100, event: { type: 'delta', content: 'a' } },
  { at: 100, event: { type: 'delta', content: 'b' } },
  { at: 200, event: { type: 'delta', content: 'c' } },
];

const start = (script = SCRIPT, speed?: number, signal = new AbortController().signal) => {
  const events: ChatEvent[] = [];
  let resolved = false;
  const promise = scriptAdapter(script, speed === undefined ? undefined : { speed })
    .send(request, (event) => events.push(event), signal)
    .then(() => {
      resolved = true;
    });
  return { events, promise, isResolved: () => resolved };
};

describe('scriptAdapter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('replays the events in the order of at, keeping the order of equal at', async () => {
    const { events, promise, isResolved } = start();
    await vi.advanceTimersByTimeAsync(0);
    expect(events).toEqual([{ type: 'start' }]);
    await vi.advanceTimersByTimeAsync(100);
    expect(events.map((e) => (e.type === 'delta' ? e.content : e.type))).toEqual(['start', 'a', 'b']);
    await vi.advanceTimersByTimeAsync(100);
    expect(events).toHaveLength(4);
    expect(isResolved()).toBe(false);
    await vi.advanceTimersByTimeAsync(100);
    await promise;
    expect(events.map((e) => (e.type === 'delta' ? e.content : e.type))).toEqual(['start', 'a', 'b', 'c', 'done']);
    expect(isResolved()).toBe(true);
  });

  it('divides the times by the speed', async () => {
    const { events, promise } = start(SCRIPT, 2);
    await vi.advanceTimersByTimeAsync(50);
    expect(events).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(100);
    await promise;
    expect(events).toHaveLength(5);
  });

  it('calls a script function with the request', async () => {
    const script = vi.fn((req: ChatRequest): ChatScriptEvent[] => [
      { at: 10, event: { type: 'delta', content: req.content } },
    ]);
    const events: ChatEvent[] = [];
    const promise = scriptAdapter(script).send(request, (event) => events.push(event), new AbortController().signal);
    await vi.advanceTimersByTimeAsync(10);
    await promise;
    expect(script).toHaveBeenCalledWith(request);
    expect(events).toEqual([{ type: 'delta', content: 'Hello' }]);
  });

  it('clears the pending events and resolves at once when the signal aborts', async () => {
    const abort = new AbortController();
    const { events, promise, isResolved } = start(SCRIPT, 1, abort.signal);
    await vi.advanceTimersByTimeAsync(150);
    expect(events).toHaveLength(3);
    abort.abort();
    await promise;
    expect(isResolved()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(1000);
    expect(events).toHaveLength(3);
  });

  it('resolves at once with an empty script or an aborted signal', async () => {
    await expect(
      scriptAdapter([]).send(request, () => undefined, new AbortController().signal),
    ).resolves.toBeUndefined();
    const abort = new AbortController();
    abort.abort();
    const emit = vi.fn();
    await scriptAdapter(SCRIPT).send(request, emit, abort.signal);
    expect(emit).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
