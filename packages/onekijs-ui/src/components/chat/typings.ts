import { FC, ReactNode } from 'react';
import { IconProps } from '../icon/typings';
import { MarkdownLinkProps } from '../markdown/typings';
import type { ChatService } from './ChatService';

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Events
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * The first event of an answer. The `conversationId` is remembered by the chat and sent with the next messages
 */
export type ChatStartEvent = {
  type: 'start';
  /**
   * The id of the conversation on the server
   */
  conversationId?: string;
  /**
   * The id of the answer on the server
   */
  messageId?: string;
};

/**
 * A piece of the reasoning of the model. The pieces are appended to the reasoning step in progress, or start a new
 * reasoning step after a tool call
 */
export type ChatReasoningEvent = {
  type: 'reasoning';
  content: string;
};

/**
 * A tool starts to run. Several tools can run at the same time
 */
export type ChatToolStartEvent = {
  type: 'tool-start';
  /**
   * The id of the call, repeated by the `tool-result` event
   */
  toolCallId: string;
  /**
   * The name of the tool (`get_site_health`, `search_docs`, ...)
   */
  tool: string;
  /**
   * The arguments of the call
   */
  args?: unknown;
  /**
   * What the tool works on, readable by the user (a site name, a search query, ...). Displayed after the label of the
   * tool
   */
  subject?: string;
};

/**
 * A tool has finished
 */
export type ChatToolResultEvent = {
  type: 'tool-result';
  toolCallId: string;
  status: 'ok' | 'error';
  /**
   * A short summary of the result, displayed under the step (`14 assets · 1 offline`)
   */
  summary?: string;
  /**
   * Structured data for a custom display of the result (`toolResultComponents` prop)
   */
  data?: unknown;
  /**
   * The duration of the call measured by the server, in milliseconds. Replaces the duration measured by the browser
   */
  durationMs?: number;
};

/**
 * The model asked for a tool that nobody runs on the server (for example with an OpenAI-compatible endpoint). The step
 * is displayed as requested and ends immediately
 */
export type ChatToolRequestEvent = {
  type: 'tool-request';
  toolCallId: string;
  tool: string;
  args?: unknown;
  subject?: string;
};

/**
 * A piece of the answer, in Markdown
 */
export type ChatDeltaEvent = {
  type: 'delta';
  content: string;
};

/**
 * The tokens used to produce the answer
 */
export type ChatUsage = {
  inputTokens?: number;
  outputTokens?: number;
};

/**
 * The answer is complete
 */
export type ChatDoneEvent = {
  type: 'done';
  usage?: ChatUsage;
};

/**
 * The answer ends with an error. The text received before is kept
 */
export type ChatErrorEvent = {
  type: 'error';
  /**
   * A code for the application (`http-401`, `stream-closed`, ...)
   */
  code?: string;
  /**
   * A message readable by the user
   */
  message: string;
  /**
   * The HTTP status, when the error comes from the response
   */
  status?: number;
  /**
   * After how many seconds the user can try again, relative to the time the event is received: read in the
   * `Retry-After` header of an HTTP error (seconds or an HTTP date), else in the `retryAfter` of the JSON body or of its
   * `error` object, or sent by the server in the event. A value of 0 or less means no delay and is ignored
   */
  retryAfter?: number;
};

/**
 * The error of an answer, kept in the message (`ChatAssistantMessage.error`)
 */
export type ChatError = Omit<ChatErrorEvent, 'type'> & {
  /**
   * When the user can try again (milliseconds since the epoch): the time the error was received plus `retryAfter`.
   * Set by the chat with `retryAfter`. The chat adds `labels.retryAfter` after the message, with the seconds that
   * remain, until this time is reached; a saved message given back to `load()` therefore never shows a delay that is
   * past
   */
  retryAt?: number;
};

/**
 * An event of your own: given to `onEvent`, without effect on the conversation
 */
export type ChatCustomEvent = {
  type: 'custom';
  name: string;
  payload?: unknown;
};

/**
 * The events of an answer, sent by an adapter
 */
export type ChatEvent =
  | ChatStartEvent
  | ChatReasoningEvent
  | ChatToolStartEvent
  | ChatToolResultEvent
  | ChatToolRequestEvent
  | ChatDeltaEvent
  | ChatDoneEvent
  | ChatErrorEvent
  | ChatCustomEvent;

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Conversation
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * A message of the user
 */
export type ChatUserMessage = {
  id: string;
  role: 'user';
  content: string;
  /**
   * When the message was sent (milliseconds since the epoch)
   */
  createdAt: number;
  /**
   * The suggestion clicked to send the message, if any
   */
  suggestionId?: string;
};

/**
 * The status of a step:
 * - `running`: in progress
 * - `ok`: finished
 * - `error`: the tool failed
 * - `stopped`: interrupted by the user, or never finished
 * - `requested`: asked by the model, not run
 */
export type ChatStepStatus = 'running' | 'ok' | 'error' | 'stopped' | 'requested';

/**
 * A step of the activity of the assistant:
 * - `prep`: the request is sent, nothing received yet
 * - `reasoning`: the model thinks (`text` holds the reasoning)
 * - `tool`: a tool call
 */
export type ChatStep = {
  id: string;
  kind: 'prep' | 'reasoning' | 'tool';
  status: ChatStepStatus;
  /**
   * When the step started (milliseconds since the epoch)
   */
  startedAt: number;
  /**
   * When the step ended (milliseconds since the epoch)
   */
  endedAt?: number;
  /**
   * The duration of the step: given by the server for a tool, else `endedAt - startedAt`
   */
  durationMs?: number;
  /**
   * The reasoning of the model (`reasoning` steps)
   */
  text?: string;
  /**
   * The id of the call (`tool` steps)
   */
  toolCallId?: string;
  /**
   * The name of the tool (`tool` steps)
   */
  tool?: string;
  args?: unknown;
  subject?: string;
  summary?: string;
  data?: unknown;
};

/**
 * The status of an answer
 */
export type ChatAssistantStatus = 'streaming' | 'done' | 'stopped' | 'error';

/**
 * An answer of the assistant, with the steps that produced it
 */
export type ChatAssistantMessage = {
  id: string;
  role: 'assistant';
  status: ChatAssistantStatus;
  /**
   * The answer, in Markdown
   */
  content: string;
  steps: ChatStep[];
  /**
   * When the question was sent (milliseconds since the epoch)
   */
  startedAt: number;
  endedAt?: number;
  /**
   * The id of the answer on the server
   */
  serverId?: string;
  usage?: ChatUsage;
  /**
   * The error of an answer that ends with the status `error`: `code`, `message`, HTTP `status`, `retryAfter` (in
   * seconds, as received) and `retryAt` (when the user can try again)
   */
  error?: ChatError;
};

export type ChatMessage = ChatUserMessage | ChatAssistantMessage;

/**
 * The state of a chat, serializable: an application can store `messages` and `conversationId` and give them back to
 * `load()`
 */
export type ChatState = {
  messages: ChatMessage[];
  /**
   * `streaming` while an answer is received
   */
  status: 'idle' | 'streaming';
  conversationId?: string;
  /**
   * Sent with every message (the page of the application, the selected item, ...)
   */
  context?: Record<string, unknown>;
  /**
   * The text typed in the input and not sent yet. Shared by the chats that use the same controller, kept by `reset()`
   * and `load()`, cleared when it is sent. A message sent from code (`send()`) or by a suggestion keeps a different
   * draft
   *
   * @defaultValue ''
   */
  draft: string;
};

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Adapters
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * What an adapter receives to send a message
 */
export type ChatRequest = {
  content: string;
  context?: Record<string, unknown>;
  suggestionId?: string;
  conversationId?: string;
  /**
   * The previous messages of the conversation (without the one sent), as `role` and `content`
   */
  history: { role: 'user' | 'assistant'; content: string }[];
};

/**
 * Sends a message and emits the events of the answer. The promise resolves when the answer is complete. When the
 * signal is aborted (the user stops the answer), the adapter stops reading and resolves or rejects: both are accepted
 */
export interface ChatAdapter {
  send(request: ChatRequest, emit: (event: ChatEvent) => void, signal: AbortSignal): Promise<void>;
}

/**
 * Headers of a request: an object, or a function called before every request
 */
export type ChatHeaders = Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);

/**
 * The options of `sseAdapter`, the adapter of the default REST format
 */
export type SseAdapterOptions = {
  /**
   * The URL of the endpoint
   */
  url: string;
  /**
   * @defaultValue 'POST'
   */
  method?: string;
  headers?: ChatHeaders;
  /**
   * @defaultValue 'same-origin'
   */
  credentials?: RequestCredentials;
  /**
   * Builds the body of the request. By default: `content`, `conversationId`, `context` and `suggestionId` (only the
   * fields that are set), plus `history` when `sendHistory` is true
   */
  body?: (request: ChatRequest) => unknown;
  /**
   * Sends the previous messages in `history`, for a server that does not keep the conversation
   *
   * @defaultValue false
   */
  sendHistory?: boolean;
  /**
   * Translates an event of another format. Receives the name of the SSE event (`message` when the stream has no
   * `event:` line) and its data parsed as JSON (or the raw string when it is not JSON). Returns the events to apply,
   * or `undefined` to ignore it. For an answer that is not streamed (`application/json`), it is called once with the
   * name `json` and the parsed body
   */
  mapEvent?: (name: string, data: unknown) => ChatEvent | ChatEvent[] | undefined;
  /**
   * The `fetch` function to use
   *
   * @defaultValue globalThis.fetch
   */
  fetch?: typeof fetch;
};

/**
 * An event replayed by `scriptAdapter`, `at` milliseconds after the message is sent
 */
export type ChatScriptEvent = { at: number; event: ChatEvent };

export type ScriptAdapterOptions = {
  /**
   * Multiplies the speed of the replay (2 = twice faster)
   *
   * @defaultValue 1
   */
  speed?: number;
};

/**
 * The events replayed by `scriptAdapter`: always the same list, or a list chosen for each request
 */
export type ChatScript = ChatScriptEvent[] | ((request: ChatRequest) => ChatScriptEvent[]);

/**
 * The options of `openAIAdapter`, for an endpoint compatible with OpenAI `/chat/completions`. Never put an API key in
 * the browser: the URL must reach a proxy of your server
 */
export type OpenAIAdapterOptions = {
  url: string;
  /**
   * The `model` sent in the body
   */
  model?: string;
  /**
   * A system message added at the start of `messages`
   */
  system?: string;
  headers?: ChatHeaders;
  /**
   * @defaultValue 'same-origin'
   */
  credentials?: RequestCredentials;
  /**
   * Asks for a streamed answer
   *
   * @defaultValue true
   */
  stream?: boolean;
  /**
   * Fields added to the body (`temperature`, `max_tokens`, ...)
   */
  extraBody?: Record<string, unknown>;
  /**
   * @defaultValue globalThis.fetch
   */
  fetch?: typeof fetch;
};

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Controller
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * The options of `useChatController`. Give `adapter`, or `url` for the default REST format
 */
export type ChatOptions = {
  /**
   * Sends the messages. Replaces `url`
   */
  adapter?: ChatAdapter;
  /**
   * The URL of an endpoint of the default REST format (an `sseAdapter` is created)
   */
  url?: string;
  /**
   * Adds the token of the logged-in user (`Authorization: Bearer ...`), read in the global state like the `useSecure*`
   * hooks of the framework. Only used with `url`
   *
   * @defaultValue false
   */
  secure?: boolean;
  /**
   * The identity of the token used by `secure`
   *
   * @defaultValue 'default'
   */
  identity?: string;
  /**
   * Headers added to the requests. Only used with `url`
   */
  headers?: ChatHeaders;
  /**
   * Sends the previous messages with every message. Only used with `url`
   *
   * @defaultValue false
   */
  sendHistory?: boolean;
  /**
   * A conversation to display at the start
   */
  initialMessages?: ChatMessage[];
  /**
   * The id of the conversation of `initialMessages`
   */
  conversationId?: string;
  /**
   * Sent with every message
   */
  context?: Record<string, unknown>;
};

/**
 * The options of one message sent with `send()`
 */
export type ChatSendOptions = {
  /**
   * The suggestion clicked, sent to the server for statistics
   */
  suggestionId?: string;
  /**
   * Merged with the context of the chat for this message only
   */
  context?: Record<string, unknown>;
};

/**
 * Called for every event received, in the order of arrival, before the events are applied to the conversation
 */
export type ChatEventListener = (event: ChatEvent, message: { id: string }) => void;

export type UseChatController = (options: ChatOptions) => ChatService;

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Display
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * An icon: an element (`<MyIcon />`) or an icon component of onekijs-ui (`SearchIcon`)
 */
export type ChatIcon = ReactNode | FC<IconProps>;

/**
 * How a tool is displayed
 */
export type ChatToolPresentation = {
  /**
   * @defaultValue chosen from the name of the tool, else `ToolIcon`
   */
  icon?: ChatIcon;
  /**
   * @defaultValue the name of the tool made readable (`get_site_health` → `Get site health`)
   */
  label?: string;
  /**
   * The step as a noun, for the reassuring message (`the health check of Wavre depot`). Receives the subject of the
   * step
   */
  noun?: (subject?: string) => string;
};

/**
 * How the reasoning of the model is displayed:
 * - `hidden`: not displayed
 * - `duration`: the step and its duration, the full text on click
 * - `preview`: the last sentence of the reasoning under the step, refreshed while it is written
 * - `live`: the full text, open while it is written
 */
export type ChatReasoningMode = 'hidden' | 'duration' | 'preview' | 'live';

/**
 * A reassuring message displayed when no answer arrives after `afterMs`
 */
export type ChatReassure = {
  afterMs: number;
  /**
   * The message, or a function that receives the tool in progress
   */
  message: string | ((context: { activeTool?: ChatStep; noun?: string }) => string);
};

export type ChatActivityOptions = {
  /**
   * A reflection that sweeps the label of the step in progress
   *
   * @defaultValue true
   */
  shimmer?: boolean;
  /**
   * The duration of each step and of the answer
   *
   * @defaultValue true
   */
  timers?: boolean;
  /**
   * What happens to the steps when the answer is complete: folded into a summary that opens on click, kept open, or
   * removed
   *
   * @defaultValue 'collapse'
   */
  onDone?: 'collapse' | 'keep' | 'remove';
  /**
   * The label of the step displayed until the first event arrives, `false` to hide the step
   *
   * @defaultValue labels.prepStep
   */
  prepStep?: string | false;
  /**
   * The reassuring messages, `false` to disable them
   *
   * @defaultValue after 15 s and 32 s, see `labels.reassure`
   */
  reassure?: ChatReassure[] | false;
};

/**
 * The text of the answer is displayed at a regular pace instead of the chunks received
 */
export type ChatSmoothTextOptions = {
  /**
   * The minimum pace, in characters per second
   *
   * @defaultValue 70
   */
  minRate?: number;
  /**
   * How fast the display catches up with the text received: characters per second for each character late
   *
   * @defaultValue 3
   */
  catchUp?: number;
};

/**
 * A suggestion displayed when the conversation is empty
 */
export type ChatSuggestion = {
  id: string;
  /**
   * The text of the pill
   */
  label: string;
  /**
   * The message sent (or written in the input with `mode: 'fill'`)
   *
   * @defaultValue label
   */
  prompt?: string;
  icon?: ChatIcon;
  /**
   * Highlights the suggestion: `danger` for a problem, `warning` for an alert or a missing setting
   */
  tone?: 'danger' | 'warning' | 'info';
  /**
   * `send` sends the prompt, `fill` writes it in the input so that the user completes it
   *
   * @defaultValue 'send'
   */
  mode?: 'send' | 'fill';
};

/**
 * The texts of the chat. Every text has an English default
 */
export type ChatLabels = {
  /**
   * The title of the header, and the name displayed above the answers
   */
  title: string;
  placeholder: string;
  send: string;
  stop: string;
  newConversation: string;
  close: string;
  /**
   * The title of the empty conversation
   */
  emptyTitle: string;
  emptySubtitle: string;
  prepStep: string;
  thinking: string;
  thought: string;
  thinkingStopped: string;
  waiting: string;
  stopped: string;
  requested: string;
  /**
   * The summary of the folded steps
   */
  steps: (count: number) => string;
  failed: (count: number) => string;
  reassure: [string, (noun?: string) => string];
  /**
   * The message of an answer interrupted because the connection closed
   */
  streamClosed: string;
  /**
   * The message of a request that failed without a readable message
   */
  requestFailed: (status?: number) => string;
  /**
   * Added after the message of an error that tells when to try again, with the seconds that remain (an integer
   * greater than 0, computed from `retryAt`). Not displayed once that time is reached
   */
  retryAfter: (seconds: number) => string;
};

export type ChatMarkdownProps = {
  /**
   * The text, in Markdown
   */
  content: string;
  /**
   * True while the text is received: the end can be incomplete
   */
  streaming?: boolean;
  className?: string;
  /**
   * The `LinkComponent` of the chat, to render the links of the text
   */
  LinkComponent?: FC<MarkdownLinkProps>;
};

export type ChatMessageProps = {
  message: ChatMessage;
  className?: string;
};

export type ChatStepProps = {
  step: ChatStep;
  /**
   * The message of the step
   */
  message: ChatAssistantMessage;
  className?: string;
};

export type ChatSuggestionProps = {
  suggestion: ChatSuggestion;
  onSelect: (suggestion: ChatSuggestion) => void;
  className?: string;
};

export type ChatComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  disabled?: boolean;
  className?: string;
  /**
   * Focuses the input once, when the composer is mounted, without scrolling the page (`focus({ preventScroll: true })`)
   */
  autoFocus?: boolean;
};

export type ChatEmptyStateProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  suggestions: ChatSuggestion[];
  onSelect: (suggestion: ChatSuggestion) => void;
  className?: string;
};

export type ChatToolResultProps = {
  step: ChatStep;
  message: ChatAssistantMessage;
};

export type ChatProps = ChatOptions & {
  /**
   * A controller created by `useChatController`. The options of the controller (`adapter`, `url`, ...) are then
   * ignored
   */
  controller?: ChatService;
  /**
   * A class added to the chat
   */
  className?: string;
  /**
   * How the reasoning of the model is displayed: not at all (`hidden`), as a step with its duration (`duration`), with
   * its last sentence under the step (`preview`) or in full while it is written (`live`)
   *
   * @defaultValue 'preview'
   */
  reasoning?: ChatReasoningMode;
  /**
   * The display of the steps: shimmer, timers, what happens to the steps when the answer is complete, the first
   * step and the reassuring messages
   */
  activity?: ChatActivityOptions;
  /**
   * Displays the text of the answer at a regular pace instead of the chunks received. `true` for the default pace,
   * an object to set it, `false` to display the text as it arrives
   *
   * @defaultValue true
   */
  smoothText?: boolean | ChatSmoothTextOptions;
  /**
   * How the tools are displayed, by name
   */
  tools?: Record<string, ChatToolPresentation>;
  /**
   * Chooses the icon of a tool absent from `tools`. Return `undefined` for the default
   */
  toolIcon?: (tool: string) => ChatIcon | undefined;
  /**
   * Chooses the label of a tool absent from `tools`. Return `undefined` for the default
   */
  toolLabel?: (tool: string) => string | undefined;
  /**
   * Displays the result of a tool, by name, under its step
   */
  toolResultComponents?: Record<string, FC<ChatToolResultProps>>;
  /**
   * The title and the subtitle of the empty conversation
   */
  emptyState?: { title?: ReactNode; subtitle?: ReactNode };
  /**
   * The suggestions displayed when the conversation is empty
   */
  suggestions?: ChatSuggestion[];
  /**
   * The maximum number of suggestions displayed
   *
   * @defaultValue 5
   */
  maxSuggestions?: number;
  /**
   * Describes the context in the header (`Wavre depot · Overview`)
   */
  contextLabel?: ReactNode;
  /**
   * `false` hides the header, a node replaces its title
   *
   * @defaultValue true
   */
  header?: boolean | ReactNode;
  /**
   * Nodes added to the right of the header, before the new conversation and close buttons, in a
   * `o-chat-header-actions` container. Displayed whenever the header is, even when the conversation is empty; a falsy
   * value (`''`, `0`, `false`, `null`, `undefined`) renders nothing, not even the container. A
   * `<button className="o-chat-icon-button">` gets the look of the buttons of the chat
   */
  headerActions?: ReactNode;
  /**
   * Focuses the input once, when the chat is mounted, without scrolling the page. A later change is ignored
   *
   * @defaultValue false
   */
  autoFocus?: boolean;
  /**
   * The texts of the chat. Only the texts given are replaced, the others keep their English default
   */
  labels?: Partial<ChatLabels>;
  /**
   * Called before a message is sent, with its text and options
   */
  onSend?: (content: string, options: ChatSendOptions) => void;
  /**
   * Called when the user clicks a suggestion, before it is sent or written in the input
   */
  onSuggestionClick?: (suggestion: ChatSuggestion) => void;
  /**
   * Called for every event received from the adapter, in the order of arrival
   */
  onEvent?: ChatEventListener;
  /**
   * Called when an answer ends, whatever its status
   */
  onDone?: (message: ChatAssistantMessage) => void;
  /**
   * Called when an answer ends with an error: an error sent by the server, a request that failed or a connection
   * closed before the end of the answer
   */
  onError?: (error: ChatErrorEvent, message: ChatAssistantMessage) => void;
  /**
   * Called when the user clicks the stop button
   */
  onStop?: () => void;
  /**
   * Called when the user starts a new conversation
   */
  onNewConversation?: () => void;
  /**
   * Displays a close button in the header
   */
  onClose?: () => void;
  /**
   * Replaces the component that displays the text of an answer (for example with `react-markdown`)
   *
   * @defaultValue Markdown
   */
  MarkdownComponent?: FC<ChatMarkdownProps>;
  /**
   * Renders the links of the answers, for example to open a relative link with the router of the application. Given
   * to `MarkdownComponent`
   *
   * @defaultValue DefaultMarkdownLink
   */
  LinkComponent?: FC<MarkdownLinkProps>;
  /**
   * Replaces the component that displays one message
   */
  MessageComponent?: FC<ChatMessageProps>;
  /**
   * Replaces the component that displays one step of the activity
   */
  StepComponent?: FC<ChatStepProps>;
  /**
   * Replaces the component that displays one suggestion
   */
  SuggestionComponent?: FC<ChatSuggestionProps>;
  /**
   * Replaces the input and the send button
   */
  ComposerComponent?: FC<ChatComposerProps>;
  /**
   * Replaces the component displayed when the conversation is empty
   */
  EmptyStateComponent?: FC<ChatEmptyStateProps>;
};
