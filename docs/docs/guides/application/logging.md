---
title: Logging
description: Log messages with a level that you configure in the settings and change at runtime.
sidebar_position: 4
---

# Logging

`useLogger()` returns a logger that writes to the console of the browser only the messages of the current level and
the levels above it. It lets you keep debug messages in the code and enable them when you need them, even in
production.

## Log messages

```tsx live
import { useGlobalState, useLogger, useLogLevel } from 'onekijs';
import type { LogLevel } from 'onekijs';

const levels: LogLevel[] = ['error', 'warning', 'info', 'debug', 'trace'];

export default function LoggingExample() {
  const logger = useLogger();
  const level = useLogLevel();
  // the key `logLevel` of the global state overrides the setting `logLevel`
  const [, setLevel] = useGlobalState<LogLevel>('logLevel');

  const logAll = () => {
    logger.error('an error');
    logger.warn('a warning');
    logger.info('an information');
    logger.debug('a debug message');
    logger.trace('a trace');
    logger.log('debug', 'a message with an explicit level');
  };

  return (
    <div>
      <label>
        Level{' '}
        <select value={level} onChange={(e) => setLevel(e.target.value as LogLevel)}>
          {levels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>{' '}
      <button onClick={logAll}>Log a message of each level</button>
      <p>Open the console of your browser to see the messages.</p>
    </div>
  );
}
```

The levels, from the less to the most verbose: `error`, `warning`, `info`, `debug`, `trace`. With the level `info`, the
logger writes the errors, the warnings and the informations, and ignores the debug messages and the traces.

| Method | Written when the level is at least | Console method |
| ------ | ---------------------------------- | -------------- |
| `logger.error(...args)` | `error` | `console.error` |
| `logger.warn(...args)` | `warning` | `console.warn` |
| `logger.info(...args)` | `info` | `console.log` |
| `logger.debug(...args)` | `debug` | `console.log` |
| `logger.trace(...args)` | `trace` | `console.log` |
| `logger.log(level, ...args)` | `level` | `console.log` |

## Configure the level

The level is the setting `logLevel` (default: `'info'`):

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  logLevel: import.meta.env.DEV ? 'debug' : 'warning',
};

export default settings;
```

The key `logLevel` of the global state, when it is set, has priority over the setting. Set it to change the level
while the application runs (from a hidden debug page, for example), as the example above does with
`useGlobalState('logLevel')`.

## API

### useLogger

```ts
const logger: Logger = useLogger();
```

Returns an object with the methods `error`, `warn`, `info`, `debug`, `trace` and `log(level, ...args)`.

### useLogLevel

```ts
const level: LogLevel = useLogLevel();
```

Returns the current level: the key `logLevel` of the global state, else the setting `logLevel`, else `'info'`.

## Related

- [Settings](./settings.md)
- [Global state](../state-management/global-state.md)
