---
slug: /components/chat
title: Chat
description: A ready-to-use assistant chat that shows the answer, the reasoning and the tool calls of a backend, with Markdown, suggestions and a controller.
sidebar_position: 7
---

# Chat

`Chat` is a conversation with an assistant: a list of messages, a text input, and for each answer the **activity** of the
assistant (its reasoning and the tools it runs) followed by the answer in Markdown. It is ready to use: a backend URL
is enough.

`Chat` does not talk to a language model. It displays a conversation from normalized **events** (`start`, `reasoning`,
`tool-start`, `delta`, `done`, ...) received from your backend through an **adapter**. The backend (the model, the
tools, the history) stays yours.

```tsx
import { Chat } from 'onekijs-ui';
```

`Chat` fills its container: give the container a height (a side panel, a modal, a page). The examples of this page
use a `div` with a fixed height.

## Basic usage

`url` is the endpoint of your backend. The chat sends each message with a `POST` and displays the events of the
response. Here the endpoint is a fake route of the documentation playground.

```tsx live
import { Chat } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ height: 520 }}>
      <Chat url="/api/chat" />
    </div>
  );
}
```

Type a message and press Enter (Shift+Enter adds a line). While the answer is received, the send button becomes a
**Stop** button: the text received so far is kept. The button at the top starts a new conversation.

## What the backend sends

The `url` prop uses the **default REST format**. Your endpoint can answer with a stream of events (the chat shows the
progress of the assistant) or with one JSON document (for a simple backend).

### The request

```
POST /api/chat
Content-Type: application/json
Accept: text/event-stream, application/json

{ "content": "Why is CP-07 offline?", "conversationId": "c_7Hq2", "context": { "siteId": "wavre" }, "suggestionId": "offline" }
```

| Field | Description |
| ----- | ----------- |
| `content` | The message of the user. |
| `conversationId` | Absent for the first message. Then the id received in the `start` event (or in the JSON response). |
| `context` | The [context](#context) of the chat. Only sent when there is one. |
| `suggestionId` | The [suggestion](#suggestions-and-empty-state) clicked to send the message. Only sent when there is one. |
| `history` | The previous messages, `[{ "role": "user" \| "assistant", "content": "..." }]`. Only sent with `sendHistory`. |

The conversation is kept by the server: the history is not sent by default. For a stateless backend, set
`sendHistory`. Cookies are sent (`credentials: 'same-origin'`). For a token, use `secure` or `headers`
(see [Adapters](#adapters)).

### A streamed response

The response has the content type `text/event-stream`. The name of each event is its `type`, and `data` is a JSON
object with the other fields.

```
event: start
data: {"conversationId":"c_7Hq2","messageId":"m_41"}

event: tool-start
data: {"toolCallId":"call_1","tool":"get_site_health","subject":"Wavre depot"}

event: tool-result
data: {"toolCallId":"call_1","status":"ok","summary":"14 assets · 1 offline (CP-07)"}

event: delta
data: {"content":"CP-07 lost its connection"}

event: done
data: {"usage":{"inputTokens":9120,"outputTokens":214}}
```

Without an `event:` line, the `type` is read in `data`. The comment lines (`: ping`) are ignored. A stream that ends
without a `done` or an `error` event ends the answer with an error, and keeps the text received.

| Event | Fields | Effect |
| ----- | ------ | ------ |
| `start` | `conversationId?`, `messageId?` | The chat remembers `conversationId` and sends it with the next messages. |
| `reasoning` | `content` | Appends to the reasoning of the model. After a tool, it starts a new reasoning step. |
| `tool-start` | `toolCallId`, `tool`, `args?`, `subject?` | Starts a step for a tool. Several tools can run at the same time. |
| `tool-result` | `toolCallId`, `status` (`ok` or `error`), `summary?`, `data?`, `durationMs?` | Ends the step. `data` feeds a [custom display](#tools) of the result. `durationMs` replaces the duration measured by the browser. |
| `tool-request` | `toolCallId`, `tool`, `args?`, `subject?` | A tool asked by the model that nobody runs (OpenAI-compatible endpoints). The step is shown as requested. |
| `delta` | `content` | A piece of the answer, in Markdown. |
| `done` | `usage?` | The answer is complete. |
| `error` | `code?`, `message` | The answer ends with an error. `message` is shown to the user. |
| `custom` | `name`, `payload?` | An event of your own: given to `onEvent`, without effect on the conversation. |

### A JSON response

A response with the content type `application/json` is the whole answer. Only `content` is required:

```json
{
  "conversationId": "c_7Hq2",
  "content": "The answer, in **Markdown**",
  "steps": [
    {
      "tool": "get_site_health",
      "subject": "Wavre depot",
      "status": "ok",
      "summary": "14 assets · 1 offline",
      "durationMs": 2400
    }
  ],
  "usage": { "inputTokens": 9120, "outputTokens": 214 }
}
```

The chat turns the response into events, so the steps and the answer are displayed as for a stream. This is the
route `/api/chat-json` of the playground:

```tsx live
import { Chat } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ height: 520 }}>
      <Chat url="/api/chat-json" />
    </div>
  );
}
```

### Errors and Stop

- A status outside 2xx ends the answer with an error. The message is the `message` of the JSON body when there is one,
  else a default label (`labels.requestFailed`). `onError` receives the HTTP status, for example to redirect to the
  login page on a 401.
- A `Retry-After` header on that response (a number of seconds or an HTTP date) is kept as `retryAfter`, in seconds,
  in the error given to `onError` and in `message.error`. Without the header, a number `retryAfter` in the JSON body
  (else in its `error` object) is used, and an `error` event of the stream can carry its own `retryAfter`. A delay of 0
  or less is ignored.
- The delay counts from the moment the error is received: `message.error.retryAt` holds the time of the new try
  (milliseconds since the epoch). Until that time, the chat adds `labels.retryAfter(seconds)` after the message, with
  the seconds that remain: `Try again in 30 s.`, or `Try again in 2 min.` from one minute. The delay is removed once
  that time is reached, also in a conversation saved and given back to `load()`.
- **Stop** aborts the request: the server sees the connection close. The steps in progress are marked as stopped, and
  the text received is kept.

## Adapters

An adapter sends a message and emits the events of the answer. The `url` prop creates a `sseAdapter`; the `adapter`
prop takes any object with a `send(request, emit, signal)` method.

```ts
interface ChatAdapter {
  send(request: ChatRequest, emit: (event: ChatEvent) => void, signal: AbortSignal): Promise<void>;
}
```

`request` holds the `content`, the `context`, the `suggestionId`, the `conversationId` and the `history` (the previous
messages, always given to an adapter). The promise resolves when the answer is complete. When `signal` is aborted
(Stop), the adapter stops reading.

### sseAdapter

`sseAdapter(options)` reads the default REST format: a POST with `fetch`, and a stream of server-sent events read from
the body of the response (`EventSource` only does GET).

| Option | Description |
| ------ | ----------- |
| `url` | The URL of the endpoint. |
| `method` | The HTTP method. `'POST'` by default. |
| `headers` | An object, or a function (sync or async) called before each request, for example to add a token. |
| `credentials` | `'same-origin'` by default. |
| `body` | `(request) => unknown` builds the body. By default: `content`, `conversationId`, `context` and `suggestionId`. |
| `sendHistory` | Adds `history` to the default body. `false` by default. |
| `mapEvent` | `(name, data) => ChatEvent \| ChatEvent[] \| undefined` translates the events of another format. |
| `fetch` | The `fetch` function to use. |

`mapEvent` receives the name of the SSE event (`message` when the stream has no `event:` line) and its data parsed as
JSON (the raw string when it is not JSON). It returns the events to apply, or `undefined` to ignore the event. For a
JSON response, it is called once with the name `json` and the parsed body.

```tsx
import { Chat, sseAdapter } from 'onekijs-ui';

// A backend whose events are named `token` and `finished`
const adapter = sseAdapter({
  url: '/api/assistant',
  headers: () => ({ 'X-Tenant': getTenant() }),
  mapEvent: (name, data: any) => {
    if (name === 'token') return { type: 'delta', content: data.text };
    if (name === 'finished') return { type: 'done' };
    return undefined;
  },
});

export default function Example() {
  return <Chat adapter={adapter} />;
}
```

With the `url` prop, the options of the adapter are `headers`, `sendHistory`, and `secure` (with `identity`): `secure`
adds `Authorization: Bearer <token>`, with the token of the logged-in user read in the global state like the
`useSecure*` hooks of the framework.

```tsx
<Chat url="/api/chat" secure sendHistory headers={{ 'X-App': 'console' }} />
```

### openAIAdapter

`openAIAdapter(options)` talks to an endpoint compatible with OpenAI `/chat/completions` (LiteLLM, Ollama, vLLM,
OpenRouter, a proxy to your provider, ...). It is not the default format: this protocol has no state on the server and
no event for the execution of a tool.

:::warning Never put an API key in the browser
The `url` must reach a proxy of **your server**, which adds the key. A key in the code or in the headers of the browser
is visible to everyone.
:::

```tsx
import { Chat, openAIAdapter } from 'onekijs-ui';

const adapter = openAIAdapter({
  url: '/api/llm/chat/completions', // your proxy
  model: 'my-model',
  system: 'You are the assistant of the Wavre depot. Answer briefly.',
  extraBody: { temperature: 0.2 },
});

export default function Example() {
  return <Chat adapter={adapter} />;
}
```

| Option | Description |
| ------ | ----------- |
| `url` | The URL of the proxy. |
| `model` | The `model` sent in the body. |
| `system` | A system message added at the start of `messages`. |
| `headers`, `credentials` | As for `sseAdapter`. |
| `stream` | Asks for a streamed answer. `true` by default. A response that is not streamed is accepted too. |
| `extraBody` | Fields added to the body (`temperature`, `max_tokens`, ...). |
| `fetch` | The `fetch` function to use. |

The request holds `messages` built from the history of the conversation, `model` and `stream`. In the response,
`choices[0].delta.content` becomes a `delta`, `delta.reasoning_content` or `delta.reasoning` a `reasoning`, `usage`
is kept, and `data: [DONE]` becomes `done`. The `tool_calls` asked by the model are displayed as steps **requested**
(`tool-request` events): the chat does not run tools.

### scriptAdapter

`scriptAdapter(script, options?)` replays timed events: each item is `{ at, event }` and the event is emitted `at`
milliseconds after the message is sent. It is made for documentation, tests and demos (all the live examples below
use it). `script` is a list, or a function `(request) => list` to answer according to the message. `options.speed`
multiplies the speed of the replay (`2` is twice faster).

```tsx live
import { Chat, ChatScriptEvent, scriptAdapter } from 'onekijs-ui';

const delta = (at: number, content: string): ChatScriptEvent => ({ at, event: { type: 'delta', content } });

const script = (request: { content: string }): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start', conversationId: 'c_1' } },
  { at: 500, event: { type: 'reasoning', content: 'The user asks about a site. I read its health first.' } },
  {
    at: 1200,
    event: { type: 'tool-start', toolCallId: 'call_1', tool: 'get_site_health', subject: 'Wavre depot' },
  },
  {
    at: 2600,
    event: {
      type: 'tool-result',
      toolCallId: 'call_1',
      status: 'ok',
      summary: '14 assets · 1 offline (CP-07)',
      durationMs: 1400,
    },
  },
  delta(2900, `You asked: *${request.content}*\n\n`),
  delta(3100, '**CP-07** lost its connection at 08:12. '),
  delta(3300, 'The other 13 assets are healthy.\n\n'),
  delta(3500, '- Check the network cable of the station\n- Restart the station from the Console'),
  { at: 3700, event: { type: 'done', usage: { inputTokens: 9120, outputTokens: 214 } } },
];

const adapter = scriptAdapter(script);

export default function Example() {
  return (
    <div style={{ height: 520 }}>
      <Chat adapter={adapter} />
    </div>
  );
}
```

## Controller

`useChatController` creates the state of a chat outside of the component. Give it to the `controller` prop and drive
the conversation from your code. The component that calls the hook is re-rendered when the conversation changes:
`controller.state` is always up to date.

```tsx
import { Chat, useChatController } from 'onekijs-ui';
```

`useChatController(options)` takes `adapter` or `url` (with `secure`, `identity`, `headers` and `sendHistory`),
`initialMessages`, `conversationId` (the id of `initialMessages`) and `context`. It returns a `ChatService`:

| Method | Description |
| ------ | ----------- |
| `send(content, options?)` | Sends a message. `options`: `suggestionId`, and `context` merged with the context of the chat for this message only. Ignored when the message is empty or while an answer is received. |
| `stop()` | Stops the answer in progress. The text received is kept, the steps in progress are stopped. |
| `reset()` | Stops the answer in progress and starts a new conversation. The context is kept. |
| `load(messages, conversationId?)` | Stops the answer in progress and displays a saved conversation. |
| `setContext(context)` | Changes the [context](#context) sent with the next messages. |
| `setDraft(draft)` | Changes the text of the input (see below). |
| `canSend()` | True when a message can be sent now: an adapter is set and no answer is in progress. `send()` ignores a message otherwise. |
| `subscribe(listener)` | Calls `listener(event, message)` for every event received. Returns the function that removes the listener. |
| `state` | `{ messages, status, conversationId?, context?, draft }`. `status` is `'idle'` or `'streaming'`. |

In this example, the buttons outside of the chat send a message and stop the answer:

```tsx live
import { Button, Chat, ChatScriptEvent, scriptAdapter, useChatController } from 'onekijs-ui';

const delta = (at: number, content: string): ChatScriptEvent => ({ at, event: { type: 'delta', content } });

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start', conversationId: 'c_1' } },
  { at: 600, event: { type: 'reasoning', content: 'I answer from what I know.' } },
  delta(1500, `You said: *${request.content}*. `),
  delta(2200, 'This is a slow answer, so you have time to click Stop.'),
  { at: 6000, event: { type: 'done' } },
]);

export default function Example() {
  const controller = useChatController({ adapter });
  const { status, messages } = controller.state;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="small" onClick={() => controller.send('What is the status of the site?')}>
          Send a message
        </Button>
        <Button size="small" pattern="outline" disabled={status !== 'streaming'} onClick={() => controller.stop()}>
          Stop
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.reset()}>
          Reset
        </Button>
        <span>
          {messages.length} messages, {status}
        </span>
      </div>
      <div style={{ height: 420 }}>
        <Chat controller={controller} />
      </div>
    </div>
  );
}
```

When a controller is given, its adapter, URL and options are used and the `adapter`, `url` and `initialMessages`
props of `Chat` are ignored.

The text typed in the input and not sent yet is in the controller too (`state.draft`, changed with `setDraft`). Two
chats that share a controller (a side panel and a full page view, for example) show the same conversation and the same
half-typed text. The draft is cleared when it is sent, set by a suggestion with `mode: 'fill'`, and kept by `reset()`
and `load()`. A message sent with `controller.send()` or by a suggestion in `send` mode keeps a draft with another
text: what the user is typing is not lost.

```tsx live
import { Chat, ChatScriptEvent, scriptAdapter, useChatController } from 'onekijs-ui';

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 300, event: { type: 'delta', content: `You said: *${request.content}*` } },
  { at: 600, event: { type: 'done' } },
]);

export default function Example() {
  const controller = useChatController({ adapter });
  return (
    <div style={{ display: 'flex', gap: 12, height: 320 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Chat controller={controller} header="Panel" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Chat controller={controller} header="Full view" />
      </div>
    </div>
  );
}
```

Type in one chat: the text appears in the other.

### Saving and reloading a conversation

The state of a chat is serializable: store `controller.state.messages` and `controller.state.conversationId` where you
want (a database, the local storage), and give them to `load()` to display the conversation again. An answer saved while
it was still received is displayed as stopped. `initialMessages` and `conversationId` display a conversation at the
start.

```tsx live
import { Button, Chat, ChatScriptEvent, scriptAdapter, useChatController } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 200, event: { type: 'start', conversationId: 'c_42' } },
  { at: 600, event: { type: 'delta', content: `Answer to *${request.content}*: nothing to report.` } },
  { at: 900, event: { type: 'done' } },
]);

export default function Example() {
  const controller = useChatController({ adapter });
  const [saved, setSaved] = useState<string>();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button
          size="small"
          onClick={() =>
            setSaved(
              JSON.stringify({
                messages: controller.state.messages,
                conversationId: controller.state.conversationId,
              }),
            )
          }
        >
          Save
        </Button>
        <Button
          size="small"
          pattern="outline"
          disabled={!saved}
          onClick={() => {
            if (!saved) return;
            const { messages, conversationId } = JSON.parse(saved);
            controller.load(messages, conversationId);
          }}
        >
          Load
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.reset()}>
          New conversation
        </Button>
        <span>{saved ? `Saved (${saved.length} characters)` : 'Nothing saved'}</span>
      </div>
      <div style={{ height: 380 }}>
        <Chat controller={controller} />
      </div>
    </div>
  );
}
```

Send a message, click **Save**, start a new conversation, then click **Load**.

## Reasoning

`reasoning` sets how the reasoning of the model is displayed:

| Mode | Display |
| ---- | ------- |
| `'preview'` | The last sentence of the reasoning under the step, refreshed while it is written. This is the default. |
| `'duration'` | The step and its duration. The full text opens on click. |
| `'live'` | The full text, open while it is written. |
| `'hidden'` | Not displayed. |

```tsx live
import { Button, Chat, ChatReasoningMode, ChatScriptEvent, scriptAdapter, useChatController } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  {
    at: 500,
    event: { type: 'reasoning', content: 'The question is about an offline station. ' },
  },
  {
    at: 1300,
    event: { type: 'reasoning', content: 'I need the health of the site to find which one. ' },
  },
  {
    at: 2100,
    event: { type: 'reasoning', content: 'Then I can explain what to check.' },
  },
  { at: 3000, event: { type: 'tool-start', toolCallId: 'call_1', tool: 'get_site_health', subject: 'Wavre depot' } },
  { at: 4200, event: { type: 'tool-result', toolCallId: 'call_1', status: 'ok', summary: '1 offline (CP-07)' } },
  { at: 4500, event: { type: 'delta', content: '**CP-07** is offline. Check its network cable.' } },
  { at: 4800, event: { type: 'done' } },
]);

const modes: ChatReasoningMode[] = ['preview', 'duration', 'live', 'hidden'];

export default function Example() {
  const [mode, setMode] = useState<ChatReasoningMode>('preview');
  const controller = useChatController({ adapter });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {modes.map((m) => (
          <Button key={m} size="small" pattern={m === mode ? 'solid' : 'outline'} onClick={() => setMode(m)}>
            {m}
          </Button>
        ))}
        <Button
          size="small"
          kind="success"
          onClick={() => {
            controller.reset();
            controller.send('Why is a station offline?');
          }}
        >
          Replay
        </Button>
      </div>
      <div style={{ height: 420 }}>
        <Chat controller={controller} reasoning={mode} />
      </div>
    </div>
  );
}
```

## Activity

The steps of an answer (the preparation, the reasoning, each tool) are displayed while the answer is received. The
`activity` prop sets their behavior:

| Option | Description |
| ------ | ----------- |
| `shimmer` | A reflection sweeps the label of the step in progress. `true` by default. |
| `timers` | Shows the duration of each step and of the answer. `true` by default. |
| `onDone` | What happens to the steps when the answer is complete: `'collapse'` folds them into a summary that opens on click (default), `'keep'` keeps them open, `'remove'` removes them. |
| `prepStep` | The label of the step displayed until the first event arrives (`Understanding your question`). `false` hides the step. |
| `reassure` | The reassuring messages shown when nothing arrives for a while. `false` disables them. |

The animations respect `prefers-reduced-motion`.

```tsx live
import { Button, Chat, ChatScriptEvent, scriptAdapter, useChatController } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  { at: 1000, event: { type: 'tool-start', toolCallId: 'call_1', tool: 'get_site_health', subject: 'Wavre depot' } },
  { at: 1400, event: { type: 'tool-start', toolCallId: 'call_2', tool: 'search_docs', subject: 'offline station' } },
  { at: 2600, event: { type: 'tool-result', toolCallId: 'call_2', status: 'ok', summary: '3 pages found' } },
  { at: 3200, event: { type: 'tool-result', toolCallId: 'call_1', status: 'error', summary: 'Timeout after 2 s' } },
  {
    at: 3600,
    event: { type: 'delta', content: 'The health check failed, but the documentation explains what to check.' },
  },
  { at: 4000, event: { type: 'done' } },
]);

export default function Example() {
  const [onDone, setOnDone] = useState<'collapse' | 'keep' | 'remove'>('collapse');
  const [timers, setTimers] = useState(true);
  const [shimmer, setShimmer] = useState(true);
  const controller = useChatController({ adapter });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {(['collapse', 'keep', 'remove'] as const).map((value) => (
          <Button
            key={value}
            size="small"
            pattern={value === onDone ? 'solid' : 'outline'}
            onClick={() => setOnDone(value)}
          >
            {value}
          </Button>
        ))}
        <Button size="small" pattern={timers ? 'solid' : 'outline'} onClick={() => setTimers(!timers)}>
          timers
        </Button>
        <Button size="small" pattern={shimmer ? 'solid' : 'outline'} onClick={() => setShimmer(!shimmer)}>
          shimmer
        </Button>
        <Button
          size="small"
          kind="success"
          onClick={() => {
            controller.reset();
            controller.send('Check the Wavre depot');
          }}
        >
          Replay
        </Button>
      </div>
      <div style={{ height: 420 }}>
        <Chat controller={controller} activity={{ onDone, timers, shimmer }} />
      </div>
    </div>
  );
}
```

### Reassuring messages

When no event arrives for a long time, the chat shows a message under the activity so that the user knows the assistant
is still working. By default, the messages appear after 15 s and after 32 s (`labels.reassure`). `reassure` is a list
of `{ afterMs, message }`. `message` is a text, or a function that receives the tool in progress (`activeTool`) and its
`noun` (see [Tools](#tools)).

```tsx
<Chat
  url="/api/chat"
  tools={{ get_site_health: { noun: (subject) => `the health check of ${subject}` } }}
  activity={{
    reassure: [
      { afterMs: 5000, message: 'This is taking a little longer.' },
      { afterMs: 12000, message: ({ noun }) => `Still working on ${noun ?? 'the current step'}.` },
    ],
  }}
/>
```

## Tools

Each tool call is a step with an icon, a label and, when the server sends it, a `subject` displayed after the label and
a `summary` displayed under the step. The tools are configured by name with `tools`:

| Option | Description |
| ------ | ----------- |
| `icon` | An element (`<MyIcon />`) or an icon component (`SearchIcon`). |
| `label` | The text of the step. By default the name of the tool made readable (`get_site_health` is shown as `Get site health`, see `humanizeToolName`). |
| `noun` | `(subject) => string`: the step as a noun, for the [reassuring message](#reassuring-messages). |

For a tool absent from `tools`, `toolIcon(name)` and `toolLabel(name)` choose the icon and the label (return
`undefined` for the default). Without them, the icon is chosen from the name of the tool:

| The name contains | Icon |
| ----------------- | ---- |
| `search` | `SearchIcon` |
| `doc`, `page`, `file`, `log` | `FileIcon` |
| `alert`, `warn` | `WarningIcon` |
| anything else | `ToolIcon` |

```tsx live
import { Chat, ChatScriptEvent, FolderIcon, scriptAdapter } from 'onekijs-ui';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  { at: 600, event: { type: 'tool-start', toolCallId: 'a', tool: 'search_docs', subject: 'offline station' } },
  { at: 700, event: { type: 'tool-start', toolCallId: 'b', tool: 'get_site_health', subject: 'Wavre depot' } },
  { at: 800, event: { type: 'tool-start', toolCallId: 'c', tool: 'list_active_alerts' } },
  { at: 900, event: { type: 'tool-start', toolCallId: 'd', tool: 'read_log' } },
  { at: 2000, event: { type: 'tool-result', toolCallId: 'a', status: 'ok', summary: '3 pages found' } },
  { at: 2400, event: { type: 'tool-result', toolCallId: 'b', status: 'ok', summary: '14 assets · 1 offline' } },
  { at: 2800, event: { type: 'tool-result', toolCallId: 'c', status: 'ok', summary: '2 alerts' } },
  { at: 3200, event: { type: 'tool-result', toolCallId: 'd', status: 'error', summary: 'File not found' } },
  { at: 3500, event: { type: 'delta', content: 'I called four tools. The last one failed.' } },
  { at: 3800, event: { type: 'done' } },
]);

export default function Example() {
  return (
    <div style={{ height: 520 }}>
      <Chat
        adapter={adapter}
        activity={{ onDone: 'keep' }}
        tools={{
          get_site_health: { label: 'Site health', icon: FolderIcon },
          list_active_alerts: { label: 'Active alerts' },
        }}
        toolLabel={(tool) => (tool === 'read_log' ? 'Log reader' : undefined)}
      />
    </div>
  );
}
```

The same `tools` also apply to the steps **requested** by an [`openAIAdapter`](#openaiadapter).

### Displaying a result

`toolResultComponents` maps the name of a tool to a component displayed under its step. The component receives `step`
(its `summary` and its `data`, the field `data` of the `tool-result` event) and the `message` it belongs to
(`ChatToolResultProps`).

```tsx live
import { Chat, ChatScriptEvent, ChatToolResultProps, scriptAdapter } from 'onekijs-ui';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  { at: 600, event: { type: 'tool-start', toolCallId: 'a', tool: 'get_site_health', subject: 'Wavre depot' } },
  {
    at: 1800,
    event: {
      type: 'tool-result',
      toolCallId: 'a',
      status: 'ok',
      summary: '3 assets',
      data: [
        { name: 'CP-01', online: true },
        { name: 'CP-07', online: false },
        { name: 'Battery', online: true },
      ],
    },
  },
  { at: 2200, event: { type: 'delta', content: '**CP-07** is the only asset offline.' } },
  { at: 2500, event: { type: 'done' } },
]);

const HealthResult = ({ step }: ChatToolResultProps) => {
  const assets = (step.data ?? []) as { name: string; online: boolean }[];
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
      {assets.map((asset) => (
        <span
          key={asset.name}
          style={{
            padding: '2px 8px',
            borderRadius: 12,
            fontSize: 12,
            background: asset.online ? '#d8f3dc' : '#fde2e2',
          }}
        >
          {asset.name}
        </span>
      ))}
    </div>
  );
};

export default function Example() {
  return (
    <div style={{ height: 420 }}>
      <Chat adapter={adapter} activity={{ onDone: 'keep' }} toolResultComponents={{ get_site_health: HealthResult }} />
    </div>
  );
}
```

## Suggestions and empty state

An empty conversation displays `emptyState` (a `title` and a `subtitle`, `How can I help?` and `Suggestions` by
default) and the `suggestions` as pills. Each suggestion is `{ id, label, prompt?, icon?, tone?, mode? }`:

- `label` is the text of the pill, `prompt` the message (the label by default);
- `mode: 'send'` (default) sends the prompt; `mode: 'fill'` writes it in the input so that the user completes it;
- `tone` highlights the pill: `'danger'` for a problem, `'warning'` for an alert or a missing setting, `'info'`;
- `icon` is an element or an icon component;
- `id` is sent to the server as `suggestionId`.

`maxSuggestions` limits the pills shown (5 by default). `onSuggestionClick` is called when one is clicked.

```tsx live
import { Chat, ChatScriptEvent, ErrorIcon, scriptAdapter } from 'onekijs-ui';

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  { at: 700, event: { type: 'delta', content: `Got it: *${request.content}*` } },
  { at: 900, event: { type: 'done' } },
]);

export default function Example() {
  return (
    <div style={{ height: 460 }}>
      <Chat
        adapter={adapter}
        emptyState={{ title: 'Ask about your site', subtitle: 'Pick a question or write your own' }}
        suggestions={[
          { id: 'offline', label: 'Which assets are offline?', tone: 'danger', icon: ErrorIcon },
          { id: 'alerts', label: 'Summarize the active alerts', tone: 'warning' },
          { id: 'report', label: 'Write a report for...', prompt: 'Write a report for the site ', mode: 'fill' },
          { id: 'help', label: 'What can you do?' },
        ]}
        onSuggestionClick={(suggestion) => console.log('suggestion', suggestion.id)}
      />
    </div>
  );
}
```

## Context

`context` is an object sent with every message: the page of the application, the selected item, ... The server uses it
to answer about what the user sees. `contextLabel` describes it in the header (`Wavre depot · Overview`).

The context follows the prop: when `context` changes, the next message carries the new value. With a controller, call
`controller.setContext(context)`, or pass `context` to `send(content, { context })` for one message only.

```tsx live
import { Button, Chat, ChatScriptEvent, scriptAdapter } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  {
    at: 700,
    event: {
      type: 'delta',
      content: `The server received this context:\n\n\`\`\`json\n${JSON.stringify(request.context)}\n\`\`\``,
    },
  },
  { at: 900, event: { type: 'done' } },
]);

const sites = ['Wavre depot', 'Namur plant'];

export default function Example() {
  const [site, setSite] = useState(sites[0]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {sites.map((name) => (
          <Button key={name} size="small" pattern={name === site ? 'solid' : 'outline'} onClick={() => setSite(name)}>
            {name}
          </Button>
        ))}
      </div>
      <div style={{ height: 420 }}>
        <Chat adapter={adapter} context={{ site, page: 'overview' }} contextLabel={`${site} · Overview`} />
      </div>
    </div>
  );
}
```

## Header

`header` is `true` by default: the title, the context label, the button of a new conversation and, when `onClose` is
set, a close button. `header={false}` hides it, and a node replaces its title. `onNewConversation` and `onClose` are
called by the buttons.

`headerActions` adds your own nodes on the right of the header, before the new conversation and close buttons, in a
`o-chat-header-actions` container. They are displayed whenever the header is, even when the conversation is empty; a
falsy value (`''`, `0`, `false`, `null`) renders nothing, not even the container. A
`<button className="o-chat-icon-button">` gets the look of the buttons of the chat; outside the chat, the same look is
exported as `chatIconButtonStyle`.

`autoFocus` focuses the input once, when the chat is mounted, for example in a panel that the user just opened. The page
does not scroll to the input, and a later change of the prop is ignored. It is given to the `ComposerComponent`, and a
custom composer that renders a `textarea` or an `input` is focused too.

```tsx live
import { Chat, ChatScriptEvent, RefreshIcon, scriptAdapter } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 200, event: { type: 'delta', content: 'Hello!' } },
  { at: 400, event: { type: 'done' } },
]);

export default function Example() {
  const [open, setOpen] = useState(true);
  const [refreshed, setRefreshed] = useState(0);
  return open ? (
    <div style={{ height: 300 }}>
      <Chat
        adapter={adapter}
        autoFocus
        header={<strong>Wavre assistant</strong>}
        headerActions={
          <button
            type="button"
            className="o-chat-icon-button"
            title="Refresh"
            onClick={() => setRefreshed((n) => n + 1)}
          >
            <RefreshIcon width="16px" height="16px" />
          </button>
        }
        contextLabel={`Refreshed ${refreshed} times`}
        onClose={() => setOpen(false)}
      />
    </div>
  ) : (
    <button onClick={() => setOpen(true)}>Open the chat</button>
  );
}
```

## Answer rendering

The answer is Markdown. By default it is displayed by the built-in [`Markdown`](./markdown.md) component: paragraphs,
headings, emphasis, code, lists, quotes, links and tables, without HTML injection. `smoothText` (`true` by default)
displays the text at a regular pace instead of by chunks; `smoothText={{ minRate, catchUp }}` sets the pace in
characters per second (70 and 3 by default), and `false` shows the text as it arrives.

`MarkdownComponent` replaces the renderer. It receives `content`, `streaming` (true while the answer is received)
and `className`. To get everything GitHub-flavored Markdown has, give it `react-markdown`:

```tsx
import { Chat, ChatMarkdownProps } from 'onekijs-ui';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MarkdownAnswer = ({ content, className }: ChatMarkdownProps) => (
  <ReactMarkdown className={className} remarkPlugins={[remarkGfm]}>
    {content}
  </ReactMarkdown>
);

export default function Example() {
  return <Chat url="/api/chat" MarkdownComponent={MarkdownAnswer} />;
}
```

`react-markdown` is not a dependency of onekijs-ui and is not available in the playground, so this example is not live.

`LinkComponent` renders the links of the answers with the default renderer, for example to open a relative link with
the router of your application (see [Links](./markdown.md#links)). A custom `MarkdownComponent` receives it in its
props.

```tsx
import { Chat, DefaultMarkdownLink, MarkdownLinkProps } from 'onekijs-ui';
import { Link } from 'react-router-dom';

const AnswerLink = (props: MarkdownLinkProps) =>
  props.external ? (
    <DefaultMarkdownLink {...props} />
  ) : (
    <Link to={props.href} title={props.title} className={props.className}>
      {props.children}
    </Link>
  );

export default function Example() {
  return <Chat url="/api/chat" LinkComponent={AnswerLink} />;
}
```

## Labels

`labels` replaces the texts of the chat. It is a partial object: the other texts keep their English default
(`defaultChatLabels`).

```tsx live
import { Chat, ChatScriptEvent, scriptAdapter } from 'onekijs-ui';

const adapter = scriptAdapter((): ChatScriptEvent[] => [
  { at: 400, event: { type: 'reasoning', content: 'Je réfléchis à la question.' } },
  { at: 1400, event: { type: 'delta', content: 'Voici la réponse.' } },
  { at: 1800, event: { type: 'done' } },
]);

export default function Example() {
  return (
    <div style={{ height: 420 }}>
      <Chat
        adapter={adapter}
        labels={{
          title: 'Assistant',
          placeholder: 'Posez votre question',
          send: 'Envoyer',
          stop: 'Arrêter',
          newConversation: 'Nouvelle conversation',
          prepStep: 'Compréhension de la question',
          thinking: 'Réflexion',
          thought: 'Réflexion terminée',
          emptyTitle: 'Comment puis-je vous aider ?',
          emptySubtitle: 'Suggestions',
          steps: (count) => (count === 1 ? '1 étape' : `${count} étapes`),
        }}
      />
    </div>
  );
}
```

| Label | Default |
| ----- | ------- |
| `title` | `Assistant` (the title of the header, and the name above the answers) |
| `placeholder` | `Ask a question` |
| `send`, `stop`, `newConversation`, `close` | `Send`, `Stop`, `New conversation`, `Close` |
| `emptyTitle`, `emptySubtitle` | `How can I help?`, `Suggestions` |
| `prepStep` | `Understanding your question` |
| `thinking`, `thought`, `thinkingStopped` | `Thinking`, `Thought`, `Thinking stopped` |
| `waiting` | `Waiting for the answer` |
| `stopped`, `requested` | `Stopped`, `Requested by the model` |
| `steps(count)` | `1 step`, `3 steps` (the summary of the folded steps) |
| `failed(count)` | `2 failed` |
| `reassure` | A pair `[first, (noun) => second]` of reassuring messages. |
| `streamClosed` | The message of an answer interrupted because the connection closed. |
| `requestFailed(status?)` | The message of a request that failed without a readable message. |
| `retryAfter(seconds)` | `Try again in 30 s.`, `Try again in 2 min.` (added after the message of an error with a `retryAfter`, with the seconds that remain, until the time of the new try) |

`emptyState.title`, `activity.prepStep` and the header (`header`) take precedence over the labels they replace.

## Slots and callbacks

The slots replace a part of the chat with your own component. Each one receives the props below.

| Slot | Props |
| ---- | ----- |
| `MessageComponent` | `ChatMessageProps`: `message` (a user or assistant message), `className` |
| `StepComponent` | `ChatStepProps`: `step`, `message` (the answer it belongs to), `className` |
| `SuggestionComponent` | `ChatSuggestionProps`: `suggestion`, `onSelect`, `className` |
| `ComposerComponent` | `ChatComposerProps`: `value`, `onChange`, `onSend`, `onStop`, `streaming`, `disabled`, `className`, `autoFocus` |
| `EmptyStateComponent` | `ChatEmptyStateProps`: `title`, `subtitle`, `suggestions`, `onSelect`, `className` |
| `MarkdownComponent` | `ChatMarkdownProps`: `content`, `streaming`, `className`, `LinkComponent` |

A component rendered in a slot reads the display options of its chat (labels, tools, activity, ...) with
`useChatConfig()`, provided by `ChatContext`.

```tsx live
import { Chat, ChatComposerProps, ChatScriptEvent, StopIcon, SendIcon, scriptAdapter } from 'onekijs-ui';
import { useState } from 'react';

const adapter = scriptAdapter((request): ChatScriptEvent[] => [
  { at: 300, event: { type: 'start' } },
  { at: 800, event: { type: 'delta', content: `Echo: *${request.content}*` } },
  { at: 2500, event: { type: 'done' } },
]);

const Composer = ({ value, onChange, onSend, onStop, streaming }: ChatComposerProps) => (
  <div style={{ display: 'flex', gap: 8, padding: 8 }}>
    <input
      style={{ flex: 1, padding: 8 }}
      value={value}
      placeholder="Your message"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && !streaming && onSend()}
    />
    <button onClick={streaming ? onStop : onSend} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {streaming ? <StopIcon /> : <SendIcon />}
      {streaming ? 'Stop' : 'Send'}
    </button>
  </div>
);

export default function Example() {
  const [log, setLog] = useState<string[]>([]);
  const add = (line: string) => setLog((lines) => [...lines.slice(-4), line]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ height: 360 }}>
        <Chat
          adapter={adapter}
          ComposerComponent={Composer}
          onSend={(content) => add(`onSend: ${content}`)}
          onEvent={(event) => event.type !== 'delta' && add(`onEvent: ${event.type}`)}
          onDone={(message) => add(`onDone: ${message.status}`)}
          onStop={() => add('onStop')}
          onError={(error) => add(`onError: ${error.message}`)}
        />
      </div>
      <pre style={{ margin: 0, minHeight: 90 }}>{log.join('\n')}</pre>
    </div>
  );
}
```

| Callback | Called when |
| -------- | ----------- |
| `onSend(content, options)` | The user sends a message (`options`: `suggestionId`, `context`). |
| `onSuggestionClick(suggestion)` | A suggestion is clicked. |
| `onEvent(event, message)` | An event is received, in the order of arrival, before it is applied. |
| `onDone(message)` | An answer ends, whatever its status (`done`, `stopped` or `error`). |
| `onError(error, message)` | An answer ends with an error. `error` holds the `message`, the `code` (`stream-closed`, ...), the HTTP `status` and `retryAfter` (seconds). |
| `onStop()` | The user clicks Stop. |
| `onNewConversation()` | The user clicks the new conversation button. |
| `onClose()` | The user clicks the close button, which is only shown when `onClose` is set. |

## The icons

The chat uses six icons of Oneki UI, which you can use elsewhere: `AssistantIcon`, `ThinkingIcon`, `ToolIcon`,
`SendIcon`, `StopIcon` and `NewConversationIcon`. See [Icons](../feedback/icons.md).

## Props

<!-- props:start ChatProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `activity` | `ChatActivityOptions` |  | The display of the steps: shimmer, timers, what happens to the steps when the answer is complete, the first step and the reassuring messages |
| `adapter` | `ChatAdapter` |  | Sends the messages. Replaces `url` |
| `autoFocus` | `boolean` | `false` | Focuses the input once, when the chat is mounted, without scrolling the page. A later change is ignored |
| `className` | `string` |  | A class added to the chat |
| `ComposerComponent` | `FC<ChatComposerProps>` |  | Replaces the input and the send button |
| `context` | `Record<string, unknown>` |  | Sent with every message |
| `contextLabel` | `ReactNode` |  | Describes the context in the header (`Wavre depot · Overview`) |
| `controller` | `ChatService` |  | A controller created by `useChatController`. The options of the controller (`adapter`, `url`, ...) are then ignored |
| `conversationId` | `string` |  | The id of the conversation of `initialMessages` |
| `emptyState` | `{ title?: ReactNode; subtitle?: ReactNode }` |  | The title and the subtitle of the empty conversation |
| `EmptyStateComponent` | `FC<ChatEmptyStateProps>` |  | Replaces the component displayed when the conversation is empty |
| `header` | `boolean \| ReactNode` | `true` | `false` hides the header, a node replaces its title |
| `headerActions` | `ReactNode` |  | Nodes added to the right of the header, before the new conversation and close buttons, in a `o-chat-header-actions` container. Displayed whenever the header is, even when the conversation is empty; a falsy value (`''`, `0`, `false`, `null`, `undefined`) renders nothing, not even the container. A `<button className="o-chat-icon-button">` gets the look of the buttons of the chat |
| `headers` | `ChatHeaders` |  | Headers added to the requests. Only used with `url` |
| `identity` | `string` | `'default'` | The identity of the token used by `secure` |
| `initialMessages` | `ChatMessage[]` |  | A conversation to display at the start |
| `labels` | `Partial<ChatLabels>` |  | The texts of the chat. Only the texts given are replaced, the others keep their English default |
| `LinkComponent` | `FC<MarkdownLinkProps>` | `DefaultMarkdownLink` | Renders the links of the answers, for example to open a relative link with the router of the application. Given to `MarkdownComponent` |
| `MarkdownComponent` | `FC<ChatMarkdownProps>` | `Markdown` | Replaces the component that displays the text of an answer (for example with `react-markdown`) |
| `maxSuggestions` | `number` | `5` | The maximum number of suggestions displayed |
| `MessageComponent` | `FC<ChatMessageProps>` |  | Replaces the component that displays one message |
| `onClose` | `() => void` |  | Displays a close button in the header |
| `onDone` | `(message: ChatAssistantMessage) => void` |  | Called when an answer ends, whatever its status |
| `onError` | `(error: ChatErrorEvent, message: ChatAssistantMessage) => void` |  | Called when an answer ends with an error: an error sent by the server, a request that failed or a connection closed before the end of the answer |
| `onEvent` | `ChatEventListener` |  | Called for every event received from the adapter, in the order of arrival |
| `onNewConversation` | `() => void` |  | Called when the user starts a new conversation |
| `onSend` | `(content: string, options: ChatSendOptions) => void` |  | Called before a message is sent, with its text and options |
| `onStop` | `() => void` |  | Called when the user clicks the stop button |
| `onSuggestionClick` | `(suggestion: ChatSuggestion) => void` |  | Called when the user clicks a suggestion, before it is sent or written in the input |
| `reasoning` | `ChatReasoningMode` | `'preview'` | How the reasoning of the model is displayed: not at all (`hidden`), as a step with its duration (`duration`), with its last sentence under the step (`preview`) or in full while it is written (`live`) |
| `secure` | `boolean` | `false` | Adds the token of the logged-in user (`Authorization: Bearer ...`), read in the global state like the `useSecure*` hooks of the framework. Only used with `url` |
| `sendHistory` | `boolean` | `false` | Sends the previous messages with every message. Only used with `url` |
| `smoothText` | `boolean \| ChatSmoothTextOptions` | `true` | Displays the text of the answer at a regular pace instead of the chunks received. `true` for the default pace, an object to set it, `false` to display the text as it arrives |
| `StepComponent` | `FC<ChatStepProps>` |  | Replaces the component that displays one step of the activity |
| `SuggestionComponent` | `FC<ChatSuggestionProps>` |  | Replaces the component that displays one suggestion |
| `suggestions` | `ChatSuggestion[]` |  | The suggestions displayed when the conversation is empty |
| `toolIcon` | `(tool: string) => ChatIcon \| undefined` |  | Chooses the icon of a tool absent from `tools`. Return `undefined` for the default |
| `toolLabel` | `(tool: string) => string \| undefined` |  | Chooses the label of a tool absent from `tools`. Return `undefined` for the default |
| `toolResultComponents` | `Record<string, FC<ChatToolResultProps>>` |  | Displays the result of a tool, by name, under its step |
| `tools` | `Record<string, ChatToolPresentation>` |  | How the tools are displayed, by name |
| `url` | `string` |  | The URL of an endpoint of the default REST format (an `sseAdapter` is created) |
<!-- props:end -->

## Related

- [`Markdown`](./markdown.md): the renderer of the answers, usable alone.
- [Controllers](../../foundations/controllers.md): the `controller` prop, shared by the stateful components.
- [Icons](../feedback/icons.md): `AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon` and
  `NewConversationIcon`.
