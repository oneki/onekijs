import { describe, expect, it } from 'vitest';
import { ChatAssistantMessage, ChatEvent, ChatMessage, ChatState } from './typings';
import {
  applyChatEvent,
  buildChatRequest,
  createAssistantMessage,
  createChatId,
  createUserMessage,
  defaultChatLabels,
  defaultToolIconKey,
  finalizeChatMessage,
  humanizeToolName,
  resolveToolIcon,
  resolveToolLabel,
  remainingRetrySeconds,
  restoreChatMessages,
  resolveChatErrorText,
} from './util';

const T0 = 1_000_000;

/** A chat with a question sent at T0 and its answer streaming */
const streamingChat = (): { state: ChatState; message: ChatAssistantMessage } => {
  const message = createAssistantMessage(T0);
  const state: ChatState = {
    messages: [createUserMessage('Why is CP-07 offline?', T0), message],
    status: 'streaming',
    draft: '',
  };
  return { state, message };
};

const apply = (state: ChatState, message: ChatAssistantMessage, events: [number, ChatEvent][]) => {
  events.forEach(([at, event]) => applyChatEvent(state, message.id, event, T0 + at));
};

describe('createAssistantMessage', () => {
  it('starts streaming with a running prep step', () => {
    const message = createAssistantMessage(T0);
    expect(message).toMatchObject({ role: 'assistant', status: 'streaming', content: '', startedAt: T0 });
    expect(message.steps).toHaveLength(1);
    expect(message.steps[0]).toMatchObject({ kind: 'prep', status: 'running', startedAt: T0 });
  });

  it('creates unique ids', () => {
    expect(createChatId('m')).not.toEqual(createChatId('m'));
    expect(createChatId('m').startsWith('m_')).toBe(true);
  });
});

describe('applyChatEvent', () => {
  it('ends the prep step on the first event, but not on start or custom', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'start', conversationId: 'c_1' }],
      [150, { type: 'custom', name: 'x' }],
    ]);
    expect(message.steps[0].status).toBe('running');
    apply(state, message, [[400, { type: 'delta', content: 'Hi' }]]);
    expect(message.steps[0]).toMatchObject({ status: 'ok', endedAt: T0 + 400, durationMs: 400 });
  });

  it('sets the conversationId and the serverId on start', () => {
    const { state, message } = streamingChat();
    apply(state, message, [[10, { type: 'start', conversationId: 'c_7Hq2', messageId: 'm_41' }]]);
    expect(state.conversationId).toBe('c_7Hq2');
    expect(message.serverId).toBe('m_41');
  });

  it('appends the reasoning to the running step and starts a new step after a tool', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'reasoning', content: 'Let me ' }],
      [200, { type: 'reasoning', content: 'check.' }],
      [300, { type: 'tool-start', toolCallId: 'call_1', tool: 'get_site_health' }],
      [400, { type: 'tool-result', toolCallId: 'call_1', status: 'ok' }],
      [500, { type: 'reasoning', content: 'Now ' }],
      [600, { type: 'reasoning', content: 'answer.' }],
    ]);
    const kinds = message.steps.map((s) => s.kind);
    expect(kinds).toEqual(['prep', 'reasoning', 'tool', 'reasoning']);
    expect(message.steps[1]).toMatchObject({ text: 'Let me check.', status: 'ok', endedAt: T0 + 300, durationMs: 200 });
    expect(message.steps[3]).toMatchObject({ text: 'Now answer.', status: 'running', startedAt: T0 + 500 });
  });

  it('runs two tools in parallel and matches the results in reverse order', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'tool-start', toolCallId: 'a', tool: 'get_site_health', subject: 'Wavre', args: { id: 1 } }],
      [200, { type: 'tool-start', toolCallId: 'b', tool: 'search_docs' }],
    ]);
    expect(message.steps.filter((s) => s.status === 'running')).toHaveLength(2);
    apply(state, message, [
      [700, { type: 'tool-result', toolCallId: 'b', status: 'ok', summary: '3 pages' }],
      [1100, { type: 'tool-result', toolCallId: 'a', status: 'ok', summary: '14 assets', data: { offline: 1 } }],
    ]);
    const [, a, b] = message.steps;
    expect(a).toMatchObject({ tool: 'get_site_health', subject: 'Wavre', args: { id: 1 } });
    expect(a).toMatchObject({ status: 'ok', summary: '14 assets', data: { offline: 1 }, durationMs: 1000 });
    expect(b).toMatchObject({ tool: 'search_docs', status: 'ok', summary: '3 pages', durationMs: 500 });
  });

  it('ends a tool in error and ignores an unknown toolCallId', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'tool-start', toolCallId: 'a', tool: 'get_site_logs' }],
      [300, { type: 'tool-result', toolCallId: 'a', status: 'error', summary: 'Timeout' }],
      [400, { type: 'tool-result', toolCallId: 'unknown', status: 'ok' }],
    ]);
    expect(message.steps).toHaveLength(2);
    expect(message.steps[1]).toMatchObject({ status: 'error', summary: 'Timeout', endedAt: T0 + 300 });
  });

  it('keeps the duration measured by the server', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'tool-start', toolCallId: 'a', tool: 'x' }],
      [300, { type: 'tool-result', toolCallId: 'a', status: 'ok', durationMs: 2400 }],
    ]);
    expect(message.steps[1]).toMatchObject({ endedAt: T0 + 300, durationMs: 2400 });
  });

  it('adds a requested tool step that ends at once and ends the reasoning', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'reasoning', content: 'I need a tool' }],
      [300, { type: 'tool-request', toolCallId: 'a', tool: 'search_docs', subject: 'offline' }],
    ]);
    expect(message.steps[1]).toMatchObject({ kind: 'reasoning', status: 'ok', durationMs: 200 });
    expect(message.steps[2]).toMatchObject({
      kind: 'tool',
      status: 'requested',
      tool: 'search_docs',
      subject: 'offline',
      startedAt: T0 + 300,
      endedAt: T0 + 300,
      durationMs: 0,
    });
  });

  it('appends the delta to the content and ends the reasoning', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'reasoning', content: 'Thinking' }],
      [250, { type: 'delta', content: 'CP-07 ' }],
      [300, { type: 'delta', content: 'lost its connection' }],
    ]);
    expect(message.content).toBe('CP-07 lost its connection');
    expect(message.steps[1]).toMatchObject({ status: 'ok', endedAt: T0 + 250 });
  });

  it('finalizes on done: running tools are stopped, the chat is idle', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'tool-start', toolCallId: 'a', tool: 'x' }],
      [200, { type: 'reasoning', content: 'r' }],
      [300, { type: 'done', usage: { inputTokens: 10, outputTokens: 2 } }],
    ]);
    expect(message).toMatchObject({ status: 'done', endedAt: T0 + 300, usage: { inputTokens: 10, outputTokens: 2 } });
    expect(message.steps[1]).toMatchObject({ kind: 'tool', status: 'stopped', endedAt: T0 + 300, durationMs: 200 });
    expect(message.steps[2]).toMatchObject({ kind: 'reasoning', status: 'ok', durationMs: 100 });
    expect(state.status).toBe('idle');
  });

  it('keeps the text on error', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'delta', content: 'Partial' }],
      [200, { type: 'error', code: 'http-500', message: 'Server error', status: 500 }],
    ]);
    expect(message).toMatchObject({
      status: 'error',
      content: 'Partial',
      endedAt: T0 + 200,
      error: { code: 'http-500', message: 'Server error', status: 500 },
    });
    expect(state.status).toBe('idle');
  });

  it('keeps a valid retryAfter of the error', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'error', code: 'http-429', message: 'Too many', status: 429, retryAfter: 30 }],
    ]);
    // retryAt: the time the error is received plus retryAfter
    expect(message.error).toEqual({
      code: 'http-429',
      message: 'Too many',
      status: 429,
      retryAfter: 30,
      retryAt: T0 + 100 + 30_000,
    });
    const other = streamingChat();
    apply(other.state, other.message, [[100, { type: 'error', message: 'x', retryAfter: -1 }]]);
    expect(other.message.error).toEqual({ message: 'x' });
    const zero = streamingChat();
    apply(zero.state, zero.message, [[100, { type: 'error', message: 'x', retryAfter: 0 }]]);
    expect(zero.message.error).toEqual({ message: 'x' });
  });

  it('ignores the events after done and the unknown messages', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'delta', content: 'Done.' }],
      [200, { type: 'done' }],
      [300, { type: 'delta', content: ' More' }],
      [400, { type: 'tool-start', toolCallId: 'a', tool: 'x' }],
      [500, { type: 'error', message: 'late' }],
    ]);
    expect(message).toMatchObject({ status: 'done', content: 'Done.', endedAt: T0 + 200 });
    expect(message.steps).toHaveLength(1);
    expect(message.error).toBeUndefined();
    expect(() => applyChatEvent(state, 'unknown', { type: 'delta', content: 'x' }, T0)).not.toThrow();
  });
});

describe('finalizeChatMessage', () => {
  it('stops the message and all its running steps', () => {
    const { state, message } = streamingChat();
    apply(state, message, [
      [100, { type: 'delta', content: 'Partial' }],
      [200, { type: 'tool-start', toolCallId: 'a', tool: 'x' }],
      [300, { type: 'reasoning', content: 'r' }],
    ]);
    finalizeChatMessage(state, message.id, 'stopped', T0 + 500);
    expect(message).toMatchObject({ status: 'stopped', content: 'Partial', endedAt: T0 + 500 });
    expect(message.steps.map((s) => s.status)).toEqual(['ok', 'stopped', 'stopped']);
    expect(message.steps[1].durationMs).toBe(300);
    expect(state.status).toBe('idle');
  });

  it('stops the prep step when nothing was received', () => {
    const { state, message } = streamingChat();
    finalizeChatMessage(state, message.id, 'error', T0 + 50, { code: 'stream-closed', message: 'closed' });
    expect(message.steps[0]).toMatchObject({ status: 'stopped', durationMs: 50 });
    expect(message.error).toEqual({ code: 'stream-closed', message: 'closed' });
  });

  it('does not change a message that is not streaming', () => {
    const { state, message } = streamingChat();
    apply(state, message, [[100, { type: 'done' }]]);
    finalizeChatMessage(state, message.id, 'stopped', T0 + 900);
    expect(message).toMatchObject({ status: 'done', endedAt: T0 + 100 });
  });
});

describe('restoreChatMessages', () => {
  it('stops a message saved while streaming, without changing the original', () => {
    const { state, message } = streamingChat();
    apply(state, message, [[100, { type: 'tool-start', toolCallId: 'a', tool: 'x' }]]);
    const restored = restoreChatMessages(state.messages);
    const copy = restored[1] as ChatAssistantMessage;
    expect(copy).toMatchObject({ status: 'stopped', endedAt: T0 + 100 });
    expect(copy.steps[1].status).toBe('stopped');
    expect(message.status).toBe('streaming');
    expect(message.steps[1].status).toBe('running');
  });
});

describe('buildChatRequest', () => {
  it('merges the context, skips the empty answers and does not include the new message', () => {
    const done: ChatAssistantMessage = { ...createAssistantMessage(T0), status: 'done', content: 'It is online.' };
    const empty: ChatAssistantMessage = { ...createAssistantMessage(T0), status: 'error', content: '' };
    const messages: ChatMessage[] = [createUserMessage('Q1', T0), done, createUserMessage('Q2', T0), empty];
    const state: ChatState = {
      messages,
      status: 'idle',
      conversationId: 'c_1',
      context: { siteId: 's1', page: 'overview' },
      draft: '',
    };
    const request = buildChatRequest(state, 'Q3', { suggestionId: 'sg', context: { page: 'alerts' } });
    expect(request).toEqual({
      content: 'Q3',
      context: { siteId: 's1', page: 'alerts' },
      suggestionId: 'sg',
      conversationId: 'c_1',
      history: [
        { role: 'user', content: 'Q1' },
        { role: 'assistant', content: 'It is online.' },
        { role: 'user', content: 'Q2' },
      ],
    });
  });

  it('omits the empty fields', () => {
    const request = buildChatRequest({ messages: [], status: 'idle', draft: '' }, 'Hi', {});
    expect(request).toEqual({ content: 'Hi', history: [] });
  });
});

describe('tools', () => {
  it('humanizes the name of a tool', () => {
    expect(humanizeToolName('get_site_health')).toBe('Get site health');
    expect(humanizeToolName('searchDocs')).toBe('Search docs');
    expect(humanizeToolName('read-doc-page')).toBe('Read doc page');
    expect(humanizeToolName('getHTTPStatus')).toBe('Get http status');
    expect(humanizeToolName('')).toBe('');
  });

  it('chooses the default icon from the name', () => {
    expect(defaultToolIconKey('search_docs')).toBe('search');
    expect(defaultToolIconKey('read_doc_page')).toBe('file');
    expect(defaultToolIconKey('getSiteLogs')).toBe('file');
    expect(defaultToolIconKey('upload_file')).toBe('file');
    expect(defaultToolIconKey('list_active_alerts')).toBe('warning');
    expect(defaultToolIconKey('get_warnings')).toBe('warning');
    expect(defaultToolIconKey('get_site_health')).toBe('tool');
  });

  it('resolves the label: tools, then toolLabel, then the readable name', () => {
    const tools = { get_site_health: { label: 'Site health' } };
    const toolLabel = (tool: string) => (tool === 'list_sites' ? 'Sites' : undefined);
    expect(resolveToolLabel('get_site_health', tools, toolLabel)).toBe('Site health');
    expect(resolveToolLabel('list_sites', tools, toolLabel)).toBe('Sites');
    expect(resolveToolLabel('search_docs', tools, toolLabel)).toBe('Search docs');
    expect(resolveToolLabel('constructor', tools)).toBe('Constructor');
  });

  it('resolves the icon: tools, then toolIcon, then the default key', () => {
    const tools = { get_site_health: { icon: 'H' } };
    const toolIcon = (tool: string) => (tool === 'list_sites' ? 'S' : undefined);
    expect(resolveToolIcon('get_site_health', tools, toolIcon)).toEqual({ icon: 'H' });
    expect(resolveToolIcon('list_sites', tools, toolIcon)).toEqual({ icon: 'S' });
    expect(resolveToolIcon('search_docs', tools, toolIcon)).toEqual({ key: 'search' });
  });
});

describe('defaultChatLabels', () => {
  it('formats the counts and the errors', () => {
    expect(defaultChatLabels.steps(1)).toBe('1 step');
    expect(defaultChatLabels.steps(3)).toBe('3 steps');
    expect(defaultChatLabels.failed(2)).toBe('2 failed');
    expect(defaultChatLabels.requestFailed(502)).toBe('The request failed (HTTP 502).');
    expect(defaultChatLabels.requestFailed()).toBe('The request failed.');
    expect(defaultChatLabels.reassure[1]()).toContain('the current step');
  });

  it('formats the delay before a new try', () => {
    expect(defaultChatLabels.retryAfter(1)).toBe('Try again in 1 s.');
    expect(defaultChatLabels.retryAfter(59)).toBe('Try again in 59 s.');
    // rounded up before choosing seconds or minutes
    expect(defaultChatLabels.retryAfter(59.5)).toBe('Try again in 1 min.');
    expect(defaultChatLabels.retryAfter(12.2)).toBe('Try again in 13 s.');
    expect(defaultChatLabels.retryAfter(60)).toBe('Try again in 1 min.');
    expect(defaultChatLabels.retryAfter(61)).toBe('Try again in 2 min.');
    expect(defaultChatLabels.retryAfter(3600)).toBe('Try again in 60 min.');
  });
});

describe('resolveChatErrorText', () => {
  const labels = { streamClosed: 'Connexion fermée.', requestFailed: (status?: number) => `Échec (${status ?? '-'}).` };
  it('uses the labels for the errors produced by onekijs', () => {
    expect(resolveChatErrorText({ code: 'stream-closed', message: defaultChatLabels.streamClosed }, labels)).toBe(
      'Connexion fermée.',
    );
    expect(resolveChatErrorText({ code: 'request-failed', message: 'Failed to fetch' }, labels)).toBe('Échec (-).');
    expect(resolveChatErrorText({ code: 'invalid-response', message: 'x' }, labels)).toBe('Échec (-).');
    expect(
      resolveChatErrorText({ code: 'http-500', status: 500, message: defaultChatLabels.requestFailed(500) }, labels),
    ).toBe('Échec (500).');
  });
  it('keeps a message sent by the server', () => {
    expect(resolveChatErrorText({ code: 'http-429', status: 429, message: 'Quota reached' }, labels)).toBe(
      'Quota reached',
    );
    expect(resolveChatErrorText({ code: 'quota', message: 'Quota reached' }, labels)).toBe('Quota reached');
  });
  it('adds the seconds that remain before a new try after the message', () => {
    const quota = { code: 'http-429', status: 429, message: 'Quota reached', retryAfter: 42, retryAt: T0 + 42_000 };
    expect(resolveChatErrorText(quota, labels, T0)).toBe('Quota reached Try again in 42 s.');
    // the delay decreases with the time, rounded up
    expect(resolveChatErrorText(quota, labels, T0 + 30_500)).toBe('Quota reached Try again in 12 s.');
    expect(resolveChatErrorText(quota, labels, T0 + 41_999)).toBe('Quota reached Try again in 1 s.');
    expect(
      resolveChatErrorText(
        {
          code: 'http-503',
          status: 503,
          message: defaultChatLabels.requestFailed(503),
          retryAfter: 120,
          retryAt: T0 + 120_000,
        },
        { ...labels, retryAfter: (seconds) => `Réessayez dans ${seconds} s.` },
        T0,
      ),
    ).toBe('Échec (503). Réessayez dans 120 s.');
    expect(resolveChatErrorText({ message: 'Busy', retryAt: Number.NaN }, labels, T0)).toBe('Busy');
  });

  it('shows the message alone once the time of the new try is reached', () => {
    const quota = { message: 'Quota reached', retryAfter: 42, retryAt: T0 + 42_000 };
    expect(resolveChatErrorText(quota, labels, T0 + 42_000)).toBe('Quota reached');
    expect(resolveChatErrorText(quota, labels, T0 + 3_600_000)).toBe('Quota reached');
    // a retryAfter without retryAt (a saved error of another source) is never displayed: its start is unknown
    expect(resolveChatErrorText({ message: 'Quota reached', retryAfter: 42 }, labels, T0)).toBe('Quota reached');
    expect(remainingRetrySeconds({ message: 'x', retryAt: T0 + 1 }, T0)).toBe(1);
    expect(remainingRetrySeconds({ message: 'x', retryAt: T0 }, T0)).toBeUndefined();
  });

  it('never shows a past delay in a restored message', () => {
    const { state, message } = streamingChat();
    apply(state, message, [[100, { type: 'error', code: 'http-429', message: 'Too many', retryAfter: 30 }]]);
    const [, restored] = restoreChatMessages(state.messages) as ChatAssistantMessage[];
    expect(resolveChatErrorText(restored.error!, labels, T0 + 100)).toBe('Too many Try again in 30 s.');
    expect(resolveChatErrorText(restored.error!, labels, T0 + 60_000)).toBe('Too many');
  });
});
