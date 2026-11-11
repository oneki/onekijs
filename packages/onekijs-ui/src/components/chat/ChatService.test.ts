import { combinedReducers, create, dispatch, handler, reducers, sagas } from 'onekijs-framework';
import { runSaga, stdChannel, Task } from 'redux-saga';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatService } from './ChatService';
import { ChatAdapter, ChatAssistantMessage, ChatEvent, ChatRequest, ChatState } from './typings';

/**
 * Runs a ChatService like `useService` does (see `useLocalReducer` in onekijs-framework), without React: the reducers
 * are applied synchronously, the saga actions go through a saga channel
 */
const startService = (initialState: ChatState = { messages: [], status: 'idle', draft: '' }) => {
  const target = new ChatService();
  target[create](initialState);
  const service = new Proxy(target, handler) as ChatService;
  const channel = stdChannel();
  const reducerCalls: string[] = [];
  const dispatcher = (action: any) => {
    if (target[reducers][action.type]) {
      reducerCalls.push(action.type.split('.').pop());
      const nextState = target[combinedReducers](target.state, action);
      action.resolve?.(nextState);
    } else {
      setTimeout(() => channel.put(action), 0);
    }
  };
  target[dispatch] = dispatcher;
  const tasks: Task[] = Object.keys(target[sagas]).map((type) =>
    runSaga({ channel, dispatch: dispatcher, getState: () => target.state }, target[sagas][type]),
  );
  return {
    service,
    reducerCalls,
    state: () => target.state,
    answer: () => target.state.messages[1] as ChatAssistantMessage,
    stopSagas: () => tasks.forEach((t) => t.cancel()),
  };
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** An adapter that emits the events at the given times (ms after send) */
const timedAdapter = (events: [number, ChatEvent][], end: 'resolve' | 'reject' = 'resolve'): ChatAdapter => ({
  send: async (_request, emit, signal) => {
    let last = 0;
    for (const [at, event] of events) {
      await wait(at - last);
      last = at;
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      emit(event);
    }
    if (end === 'reject') throw new Error('Network down');
  },
});

let running: ReturnType<typeof startService> | undefined;
afterEach(() => {
  running?.stopSagas();
  running = undefined;
});

describe('ChatService', () => {
  it('applies the events in order, in batches, and calls the listeners for every event', async () => {
    running = startService();
    const { service, reducerCalls, answer, state } = running;
    const events: [number, ChatEvent][] = [[0, { type: 'start', conversationId: 'c_1' }]];
    for (let i = 0; i < 20; i++) events.push([5 + i, { type: 'delta', content: `${i},` }]);
    events.push([30, { type: 'tool-start', toolCallId: 'a', tool: 'search_docs' }]);
    events.push([31, { type: 'tool-result', toolCallId: 'a', status: 'ok' }]);
    events.push([32, { type: 'delta', content: 'end' }]);
    events.push([33, { type: 'done' }]);
    service.setAdapter(timedAdapter(events));
    const received: string[] = [];
    const unsubscribe = service.subscribe((event, message) => {
      received.push(event.type);
      expect(message.id).toBe(answer().id);
    });

    await service.send('  Hello  ');
    unsubscribe();

    expect(state().messages[0]).toMatchObject({ role: 'user', content: 'Hello' });
    expect(answer()).toMatchObject({ status: 'done', content: `${[...Array(20).keys()].join(',')},end` });
    expect(answer().steps.map((s) => [s.kind, s.status])).toEqual([
      ['prep', 'ok'],
      ['tool', 'ok'],
    ]);
    expect(state()).toMatchObject({ status: 'idle', conversationId: 'c_1' });
    expect(received).toEqual(events.map(([, e]) => e.type));
    const applyCalls = reducerCalls.filter((c) => c === '_apply').length;
    expect(applyCalls).toBeLessThan(events.length / 2);
  });

  it('keeps the arrival time of a buffered event', async () => {
    running = startService();
    const { service, answer } = running;
    service.setAdapter(
      timedAdapter([
        [0, { type: 'reasoning', content: 'r' }],
        [20, { type: 'delta', content: 'x' }],
        [30, { type: 'done' }],
      ]),
    );
    await service.send('Q');
    const reasoning = answer().steps[1];
    expect(reasoning.kind).toBe('reasoning');
    // ended by the delta, received ~20 ms after the reasoning: not at the flush of the batch
    expect(reasoning.durationMs).toBeGreaterThanOrEqual(10);
    expect(reasoning.durationMs).toBeLessThan(45);
  });

  it('stops the answer: the text is kept, the steps are stopped', async () => {
    running = startService();
    const { service, answer, state } = running;
    service.setAdapter(
      timedAdapter([
        [0, { type: 'delta', content: 'Partial' }],
        [10, { type: 'tool-start', toolCallId: 'a', tool: 'x' }],
        [5000, { type: 'done' }],
      ]),
    );
    const sent = service.send('Q');
    await wait(100);
    expect(answer().status).toBe('streaming');
    service.stop();
    await sent;
    expect(answer()).toMatchObject({ status: 'stopped', content: 'Partial' });
    expect(answer().steps[1]).toMatchObject({ kind: 'tool', status: 'stopped' });
    expect(state().status).toBe('idle');
  });

  it('ends at once on stop even if the adapter ignores the signal', async () => {
    running = startService();
    const { service, answer } = running;
    service.setAdapter({ send: () => new Promise<void>(() => undefined) });
    const sent = service.send('Q');
    await wait(20);
    service.stop();
    await sent;
    expect(answer()).toMatchObject({ status: 'stopped' });
    expect(answer().steps[0]).toMatchObject({ kind: 'prep', status: 'stopped' });
  });

  it('ends in error when the adapter rejects', async () => {
    running = startService();
    const { service, answer } = running;
    service.setAdapter(timedAdapter([[0, { type: 'delta', content: 'Hi' }]], 'reject'));
    const errors: ChatEvent[] = [];
    service.subscribe((event) => event.type === 'error' && errors.push(event));
    await service.send('Q');
    expect(answer()).toMatchObject({
      status: 'error',
      content: 'Hi',
      error: { code: 'request-failed', message: 'Network down' },
    });
    expect(errors).toHaveLength(1);
  });

  it('ends in error when the stream closes without done', async () => {
    running = startService();
    const { service, answer } = running;
    service.setAdapter(timedAdapter([[0, { type: 'delta', content: 'Hi' }]]));
    await service.send('Q');
    expect(answer()).toMatchObject({
      status: 'error',
      content: 'Hi',
      error: { code: 'stream-closed', message: 'The connection was closed before the end of the answer.' },
    });
  });

  it('ignores a second message while an answer is received', async () => {
    running = startService();
    const { service, state } = running;
    const requests: ChatRequest[] = [];
    service.setAdapter({
      send: async (request, emit) => {
        requests.push(request);
        await wait(50);
        emit({ type: 'done' });
      },
    });
    const first = service.send('Q1');
    await wait(10);
    void service.send('Q2');
    await first;
    await wait(20);
    expect(requests).toHaveLength(1);
    expect(state().messages).toHaveLength(2);
  });

  it('sends the history, the context and the conversationId of the previous answers', async () => {
    running = startService({ messages: [], status: 'idle', context: { siteId: 's1' }, draft: '' });
    const { service } = running;
    const requests: ChatRequest[] = [];
    service.setAdapter({
      send: async (request, emit) => {
        requests.push(request);
        emit({ type: 'start', conversationId: 'c_9' });
        emit({ type: 'delta', content: `A${requests.length}` });
        emit({ type: 'done' });
      },
    });
    await service.send('Q1');
    await service.send('Q2', { suggestionId: 'sg', context: { page: 'p' } });
    expect(requests[1]).toEqual({
      content: 'Q2',
      context: { siteId: 's1', page: 'p' },
      suggestionId: 'sg',
      conversationId: 'c_9',
      history: [
        { role: 'user', content: 'Q1' },
        { role: 'assistant', content: 'A1' },
      ],
    });
  });

  it('ends the answer on done even if the adapter has not settled, so the next message is sent', async () => {
    running = startService();
    const { service, state } = running;
    let calls = 0;
    service.setAdapter({
      // the first answer never settles after done (a socket kept open), the second one ends normally
      send: (_request, emit) => {
        calls++;
        emit({ type: 'delta', content: `answer ${calls}` });
        emit({ type: 'done' });
        return calls === 1 ? new Promise<void>(() => undefined) : Promise.resolve();
      },
    });
    expect(service.canSend()).toBe(true);
    service.send('first');
    await wait(20);
    expect(state().status).toBe('idle');
    expect(service.canSend()).toBe(true);
    await service.send('second');
    expect(calls).toBe(2);
    expect(state().messages.map((m) => m.content)).toEqual(['first', 'answer 1', 'second', 'answer 2']);
  });

  it('cannot send without an adapter or while an answer is received', async () => {
    running = startService();
    const { service } = running;
    expect(service.canSend()).toBe(false);
    service.setAdapter(timedAdapter([[30, { type: 'done' }]]));
    expect(service.canSend()).toBe(true);
    const pending = service.send('Hello');
    await wait(5);
    expect(service.canSend()).toBe(false);
    await pending;
    expect(service.canSend()).toBe(true);
  });

  it('ignores an empty message and a missing adapter', async () => {
    running = startService();
    const { service, state } = running;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await service.send('Q');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
    service.setAdapter({ send: async () => undefined });
    await service.send('   ');
    expect(state().messages).toHaveLength(0);
  });

  it('resets, loads and sets the context', async () => {
    running = startService({ messages: [], status: 'idle', context: { a: 1 }, draft: 'half' });
    const { service, state } = running;
    service.load(
      [
        { id: 'u', role: 'user', content: 'Q', createdAt: 1 },
        { id: 'm', role: 'assistant', status: 'streaming', content: 'A', steps: [], startedAt: 2 },
      ],
      'c_1',
    );
    expect(state()).toMatchObject({ status: 'idle', conversationId: 'c_1' });
    expect(state().messages[1]).toMatchObject({ status: 'stopped', endedAt: 2 });
    service.setContext({ b: 2 });
    expect(state().context).toEqual({ b: 2 });
    service.reset();
    expect(state()).toEqual({
      messages: [],
      status: 'idle',
      conversationId: undefined,
      context: { b: 2 },
      draft: 'half',
    });
  });

  it('sets the draft and clears it when the draft is sent', async () => {
    running = startService();
    const { service, state } = running;
    service.setDraft(' Why is CP-07 offline? ');
    expect(state().draft).toBe(' Why is CP-07 offline? ');
    // refused without an adapter: the draft is kept
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await service.send('Why is CP-07 offline?');
    warn.mockRestore();
    expect(state().draft).toBe(' Why is CP-07 offline? ');
    service.setAdapter(timedAdapter([[30, { type: 'done' }]]));
    // the same text once trimmed: the draft is the message sent
    const pending = service.send('Why is CP-07 offline?');
    await wait(5);
    expect(state().draft).toBe('');
    // typed while the answer is received: kept, and refused messages do not clear it
    service.setDraft('Next');
    void service.send('Other');
    await wait(5);
    expect(state().draft).toBe('Next');
    await pending;
    expect(state().draft).toBe('Next');
    expect(state().messages).toHaveLength(2);
  });

  it('keeps a draft with another text when a message is sent from code', async () => {
    running = startService();
    const { service, state } = running;
    service.setAdapter(timedAdapter([[10, { type: 'done' }]]));
    service.setDraft('Why is');
    await service.send('Show the alerts');
    expect(state().draft).toBe('Why is');
    expect(state().messages[0]).toMatchObject({ role: 'user', content: 'Show the alerts' });
  });
});
