import { ChatAdapter, ChatScript, ScriptAdapterOptions } from '../typings';

/**
 * An adapter that replays timed events, for the documentation, the tests and the demos. Every event is emitted `at`
 * milliseconds (divided by `speed`) after the message is sent, in the order of `at` (events with the same `at` keep
 * their order). The promise resolves after the last event. When the signal aborts, the pending events are dropped and
 * the promise resolves at once
 *
 * @param script - the events, or a function that chooses them for each request
 * @param options - the speed of the replay
 */
export const scriptAdapter = (script: ChatScript, options?: ScriptAdapterOptions): ChatAdapter => ({
  send(request, emit, signal) {
    const speed = options?.speed !== undefined && options.speed > 0 ? options.speed : 1;
    const items = (typeof script === 'function' ? script(request) : script)
      .map((item, index) => ({ item, index }))
      .sort((a, b) => a.item.at - b.item.at || a.index - b.index)
      .map(({ item }) => item);

    return new Promise<void>((resolve) => {
      if (signal.aborted || items.length === 0) {
        resolve();
        return;
      }
      const timers: ReturnType<typeof setTimeout>[] = [];
      const finish = () => {
        timers.forEach((timer) => clearTimeout(timer));
        signal.removeEventListener('abort', finish);
        resolve();
      };
      signal.addEventListener('abort', finish);
      // timers with the same delay run in the order they are created
      items.forEach(({ at, event }, index) => {
        timers.push(
          setTimeout(
            () => {
              if (signal.aborted) return;
              try {
                emit(event);
              } finally {
                if (index === items.length - 1) finish();
              }
            },
            Math.max(0, at) / speed,
          ),
        );
      });
    });
  },
});
