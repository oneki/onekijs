import {
  ChatAssistantMessage,
  ChatAssistantStatus,
  ChatError,
  ChatEvent,
  ChatIcon,
  ChatLabels,
  ChatMessage,
  ChatRequest,
  ChatSendOptions,
  ChatState,
  ChatStep,
  ChatToolPresentation,
  ChatUserMessage,
} from './typings';

/**
 * The English texts of the chat, replaced partially by the `labels` prop
 */
export const defaultChatLabels: ChatLabels = {
  title: 'Assistant',
  placeholder: 'Ask a question',
  send: 'Send',
  stop: 'Stop',
  newConversation: 'New conversation',
  close: 'Close',
  emptyTitle: 'How can I help?',
  emptySubtitle: 'Suggestions',
  prepStep: 'Understanding your question',
  thinking: 'Thinking',
  thought: 'Thought',
  thinkingStopped: 'Thinking stopped',
  waiting: 'Waiting for the answer',
  stopped: 'Stopped',
  requested: 'Requested by the model',
  steps: (count) => (count === 1 ? '1 step' : `${count} steps`),
  failed: (count) => `${count} failed`,
  reassure: [
    'This is taking a little longer. The assistant is going step by step.',
    (noun) => `Still working: ${noun ?? 'the current step'} is taking longer than usual.`,
  ],
  streamClosed: 'The connection was closed before the end of the answer.',
  requestFailed: (status) => (status ? `The request failed (HTTP ${status}).` : 'The request failed.'),
  retryAfter: (seconds) => {
    // rounded up first, so that 59.5 s is displayed as 1 min and not as 60 s
    const rounded = Math.ceil(seconds);
    return rounded < 60 ? `Try again in ${rounded} s.` : `Try again in ${Math.ceil(rounded / 60)} min.`;
  },
};

/**
 * True for a delay before a new try that can be displayed: a finite number of seconds greater than 0 (0 or less means
 * that the user can try again now: no delay)
 */
export const isRetryAfter = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

let idCounter = 0;

/**
 * Creates a unique id starting with `prefix` (`crypto.randomUUID` when the browser has it)
 */
export const createChatId = (prefix: string): string => {
  const crypto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (crypto && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  idCounter += 1;
  return `${prefix}_${idCounter.toString(36)}${Math.random().toString(36).slice(2, 10)}`;
};

/**
 * Creates a message of the user, sent at `now`
 */
export const createUserMessage = (content: string, now: number, suggestionId?: string): ChatUserMessage => {
  const message: ChatUserMessage = { id: createChatId('user'), role: 'user', content, createdAt: now };
  if (suggestionId !== undefined) {
    message.suggestionId = suggestionId;
  }
  return message;
};

/**
 * Creates the answer of the assistant when the question is sent: streaming, empty, with a running `prep` step, so that
 * the activity is displayed before the first event arrives
 */
export const createAssistantMessage = (now: number): ChatAssistantMessage => ({
  id: createChatId('assistant'),
  role: 'assistant',
  status: 'streaming',
  content: '',
  steps: [{ id: createChatId('step'), kind: 'prep', status: 'running', startedAt: now }],
  startedAt: now,
});

/**
 * Finds an assistant message by id
 */
export const findAssistantMessage = (state: ChatState, messageId: string): ChatAssistantMessage | undefined => {
  const message = state.messages.find((m) => m.id === messageId);
  return message && message.role === 'assistant' ? message : undefined;
};

const endStep = (step: ChatStep, status: ChatStep['status'], now: number): void => {
  step.status = status;
  step.endedAt = now;
  step.durationMs = Math.max(0, now - step.startedAt);
};

const endRunningSteps = (message: ChatAssistantMessage, kind: ChatStep['kind'], now: number): void => {
  message.steps.forEach((step) => {
    if (step.kind === kind && step.status === 'running') {
      endStep(step, 'ok', now);
    }
  });
};

const syncChatStatus = (state: ChatState): void => {
  const streaming = state.messages.some((m) => m.role === 'assistant' && m.status === 'streaming');
  state.status = streaming ? 'streaming' : 'idle';
};

/**
 * Ends an answer: sets its status (if it is still streaming) and ends its running steps. `prep` and `reasoning` steps
 * end `ok` when the answer is done, else `stopped`; a tool without result always ends `stopped`. The status of the
 * chat becomes `idle` when no answer is streaming anymore. Mutates the state
 */
export const finalizeChatMessage = (
  state: ChatState,
  messageId: string,
  status: Exclude<ChatAssistantStatus, 'streaming'>,
  now: number,
  error?: ChatAssistantMessage['error'],
): void => {
  const message = findAssistantMessage(state, messageId);
  if (message && message.status === 'streaming') {
    message.status = status;
    message.endedAt = now;
    if (error) {
      message.error = error;
    }
    message.steps.forEach((step) => {
      if (step.status === 'running') {
        endStep(step, step.kind !== 'tool' && status === 'done' ? 'ok' : 'stopped', now);
      }
    });
  }
  syncChatStatus(state);
};

/**
 * Applies an event received at `now` to the answer `messageId`. Ignored when the answer is unknown or not streaming
 * anymore. Mutates the state (called by the reducer of `ChatService`)
 */
export const applyChatEvent = (state: ChatState, messageId: string, event: ChatEvent, now: number): void => {
  const message = findAssistantMessage(state, messageId);
  if (!message || message.status !== 'streaming') {
    return;
  }
  if (event.type !== 'start' && event.type !== 'custom') {
    endRunningSteps(message, 'prep', now);
  }

  switch (event.type) {
    case 'start':
      if (event.conversationId !== undefined) {
        state.conversationId = event.conversationId;
      }
      if (event.messageId !== undefined) {
        message.serverId = event.messageId;
      }
      break;

    case 'reasoning': {
      const last = message.steps[message.steps.length - 1];
      if (last && last.kind === 'reasoning' && last.status === 'running') {
        last.text = (last.text ?? '') + event.content;
      } else {
        message.steps.push({
          id: createChatId('step'),
          kind: 'reasoning',
          status: 'running',
          startedAt: now,
          text: event.content,
        });
      }
      break;
    }

    case 'tool-start':
      endRunningSteps(message, 'reasoning', now);
      message.steps.push({
        id: createChatId('step'),
        kind: 'tool',
        status: 'running',
        startedAt: now,
        toolCallId: event.toolCallId,
        tool: event.tool,
        args: event.args,
        subject: event.subject,
      });
      break;

    case 'tool-result': {
      const step = message.steps.find((s) => s.kind === 'tool' && s.toolCallId === event.toolCallId);
      if (step) {
        step.status = event.status;
        step.summary = event.summary;
        step.data = event.data;
        step.endedAt = now;
        step.durationMs = event.durationMs ?? Math.max(0, now - step.startedAt);
      }
      break;
    }

    case 'tool-request':
      endRunningSteps(message, 'reasoning', now);
      message.steps.push({
        id: createChatId('step'),
        kind: 'tool',
        status: 'requested',
        startedAt: now,
        endedAt: now,
        durationMs: 0,
        toolCallId: event.toolCallId,
        tool: event.tool,
        args: event.args,
        subject: event.subject,
      });
      break;

    case 'delta':
      endRunningSteps(message, 'reasoning', now);
      message.content += event.content;
      break;

    case 'done':
      if (event.usage) {
        message.usage = event.usage;
      }
      finalizeChatMessage(state, messageId, 'done', now);
      break;

    case 'error': {
      const error: ChatError = { message: event.message };
      if (event.code !== undefined) error.code = event.code;
      if (event.status !== undefined) error.status = event.status;
      if (isRetryAfter(event.retryAfter)) {
        error.retryAfter = event.retryAfter;
        // the delay is relative to the time the error is received: the time of the new try is kept with the message
        error.retryAt = now + event.retryAfter * 1000;
      }
      finalizeChatMessage(state, messageId, 'error', now, error);
      break;
    }

    default:
      // custom: given to the listeners only
      break;
  }
};

/**
 * Copies messages loaded by the application: an answer saved while it was streaming becomes `stopped`, ended at the
 * last time known in the message
 */
export const restoreChatMessages = (messages: ChatMessage[]): ChatMessage[] => {
  const state: ChatState = {
    status: 'idle',
    draft: '',
    messages: messages.map((m) =>
      m.role === 'assistant' && m.status === 'streaming' ? { ...m, steps: m.steps.map((s) => ({ ...s })) } : m,
    ),
  };
  state.messages.forEach((m) => {
    if (m.role === 'assistant' && m.status === 'streaming') {
      const last = m.steps.reduce((t, s) => Math.max(t, s.endedAt ?? s.startedAt), m.startedAt);
      finalizeChatMessage(state, m.id, 'stopped', last);
    }
  });
  return state.messages;
};

/**
 * Builds the request of a message, before the message is added to the conversation: `history` holds the previous
 * messages (the answers without text are skipped) and `context` merges the context of the chat with the one of the
 * message
 */
export const buildChatRequest = (state: ChatState, content: string, options: ChatSendOptions = {}): ChatRequest => {
  const request: ChatRequest = {
    content,
    history: state.messages
      .filter((m) => m.role === 'user' || m.content !== '')
      .map((m) => ({ role: m.role, content: m.content })),
  };
  const context = { ...state.context, ...options.context };
  if (Object.keys(context).length > 0) {
    request.context = context;
  }
  if (options.suggestionId !== undefined) {
    request.suggestionId = options.suggestionId;
  }
  if (state.conversationId !== undefined) {
    request.conversationId = state.conversationId;
  }
  return request;
};

/**
 * Makes the name of a tool readable: `get_site_health` → `Get site health`, `searchDocs` → `Search docs`
 */
export const humanizeToolName = (name: string): string => {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[\s_\-.]+/)
    .filter((w) => w !== '')
    .map((w) => w.toLowerCase());
  if (words.length === 0) {
    return name;
  }
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * The key of a default tool icon: `search` (SearchIcon), `file` (FileIcon), `warning` (WarningIcon) or `tool`
 * (ToolIcon)
 */
export type ChatToolIconKey = 'search' | 'file' | 'warning' | 'tool';

/**
 * Chooses the default icon of a tool from its name: `search` → search; `doc`, `page`, `file` or `log` → file; `alert`
 * or `warn` → warning; else tool
 */
export const defaultToolIconKey = (name: string): ChatToolIconKey => {
  const lower = name.toLowerCase();
  if (lower.includes('search')) return 'search';
  if (['doc', 'page', 'file', 'log'].some((k) => lower.includes(k))) return 'file';
  if (lower.includes('alert') || lower.includes('warn')) return 'warning';
  return 'tool';
};

const toolPresentation = (
  tool: string,
  tools?: Record<string, ChatToolPresentation>,
): ChatToolPresentation | undefined =>
  tools && Object.prototype.hasOwnProperty.call(tools, tool) ? tools[tool] : undefined;

/**
 * The label of a tool: `tools[tool].label`, else `toolLabel(tool)`, else the name made readable
 */
export const resolveToolLabel = (
  tool: string,
  tools?: Record<string, ChatToolPresentation>,
  toolLabel?: (tool: string) => string | undefined,
): string => toolPresentation(tool, tools)?.label ?? toolLabel?.(tool) ?? humanizeToolName(tool);

/**
 * The icon of a tool: `{ icon }` from `tools[tool].icon` or `toolIcon(tool)`, else `{ key }`, the default icon chosen
 * from the name
 */
export const resolveToolIcon = (
  tool: string,
  tools?: Record<string, ChatToolPresentation>,
  toolIcon?: (tool: string) => ChatIcon | undefined,
): { icon: ChatIcon; key?: undefined } | { icon?: undefined; key: ChatToolIconKey } => {
  const icon = toolPresentation(tool, tools)?.icon ?? toolIcon?.(tool);
  return icon !== undefined && icon !== null ? { icon } : { key: defaultToolIconKey(tool) };
};

const resolveErrorMessage = (error: ChatError, labels: Pick<ChatLabels, 'streamClosed' | 'requestFailed'>): string => {
  if (error.code === 'stream-closed') return labels.streamClosed;
  if (error.code === 'request-failed' || error.code === 'invalid-response') return labels.requestFailed(error.status);
  if (error.message === defaultChatLabels.requestFailed(error.status)) return labels.requestFailed(error.status);
  return error.message;
};

/**
 * The number of seconds (rounded up) until the user can try again after an error, from its `retryAt`. `undefined`
 * when the error has no `retryAt` or when that time is reached
 *
 * @param error - the error of an answer
 * @param now - the current time, in milliseconds since the epoch
 */
export const remainingRetrySeconds = (error: ChatError, now: number = Date.now()): number | undefined => {
  const retryAt = error.retryAt;
  if (typeof retryAt !== 'number' || !Number.isFinite(retryAt)) return undefined;
  const seconds = Math.ceil((retryAt - now) / 1000);
  return seconds > 0 ? seconds : undefined;
};

/**
 * The text displayed for the error of an answer. The errors produced by onekijs (connection closed, request failed,
 * response not readable, HTTP error without a message from the server) use the labels of the chat; a message sent by
 * the server is displayed as is. While the time of a new try (`retryAt`) is not reached, `labels.retryAfter` is added
 * after the message with the seconds that remain; once it is reached (or for an error without `retryAt`), the message
 * is displayed alone
 *
 * @param error - the error of the answer
 * @param labels - the labels of the chat
 * @param now - the current time, in milliseconds since the epoch
 */
export const resolveChatErrorText = (
  error: ChatError,
  labels: Pick<ChatLabels, 'streamClosed' | 'requestFailed'> & Partial<Pick<ChatLabels, 'retryAfter'>>,
  now: number = Date.now(),
): string => {
  const text = resolveErrorMessage(error, labels);
  const seconds = remainingRetrySeconds(error, now);
  if (seconds === undefined) return text;
  const retryAfter = (labels.retryAfter ?? defaultChatLabels.retryAfter)(seconds);
  return text === '' ? retryAfter : `${text} ${retryAfter}`;
};
