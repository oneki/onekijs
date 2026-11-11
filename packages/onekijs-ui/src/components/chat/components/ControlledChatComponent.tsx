import React, { FC, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { addClassname } from '../../../utils/style';
import { ChatContext, resolveChatConfig, useChatConfig } from '../ChatContext';
import { ChatService } from '../ChatService';
import { ChatAssistantMessage, ChatMessage, ChatMessageProps, ChatProps, ChatState, ChatSuggestion } from '../typings';
import { finalizeChatMessage } from '../util';
import ChatComposerComponent from './ChatComposerComponent';
import ChatEmptyStateComponent, { ChatSuggestionSlotContext } from './ChatEmptyStateComponent';
import ChatHeaderComponent from './ChatHeaderComponent';
import ChatMessageComponent from './ChatMessageComponent';

// the scroll area follows the end of the conversation until the user scrolls up by more than this distance
const PIN_DISTANCE = 60;

// the focusable input of the composer, also for a ComposerComponent that renders its own textarea or input
const INPUT_SELECTOR = '.o-chat-footer textarea, .o-chat-footer input';

/**
 * The messages of the conversation. Memoised: typing in the input changes the draft of the controller and renders the
 * chat again, but not the messages (their Markdown, their activity) as long as they do not change
 */
const ChatMessageList: FC<{ messages: ChatMessage[]; Message: FC<ChatMessageProps> }> = memo(
  ({ messages, Message }) => {
    const { labels } = useChatConfig();
    return (
      <div
        className="o-chat-messages"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label={labels.title}
      >
        {messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}
      </div>
    );
  },
);
ChatMessageList.displayName = 'ChatMessageList';

/**
 * A chat driven by a controller (a `ChatService`, created with `useChatController`)
 */
const ControlledChatComponent: FC<ChatProps & { controller: ChatService }> = (props) => {
  const {
    controller,
    className,
    header,
    contextLabel,
    headerActions,
    autoFocus = false,
    emptyState,
    suggestions = [],
    maxSuggestions,
    reasoning,
    activity,
    smoothText,
    tools,
    toolIcon,
    toolLabel,
    toolResultComponents,
    labels,
    MarkdownComponent,
    LinkComponent,
    StepComponent,
    MessageComponent,
    SuggestionComponent,
    ComposerComponent,
    EmptyStateComponent,
    onSend,
    onSuggestionClick,
    onEvent,
    onDone,
    onError,
    onStop,
    onNewConversation,
    onClose,
  } = props;

  const config = useMemo(
    () =>
      resolveChatConfig({
        reasoning,
        activity,
        smoothText,
        tools,
        toolIcon,
        toolLabel,
        toolResultComponents,
        labels,
        MarkdownComponent,
        LinkComponent,
        StepComponent,
      }),
    [
      reasoning,
      activity,
      smoothText,
      tools,
      toolIcon,
      toolLabel,
      toolResultComponents,
      labels,
      MarkdownComponent,
      LinkComponent,
      StepComponent,
    ],
  );

  const { messages, status } = controller.state;
  const streaming = status === 'streaming';
  const empty = messages.length === 0;
  // the draft is in the controller: the chats that share it share the text of the input
  const value = controller.state.draft ?? '';

  const [focusRequest, setFocusRequest] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);

  /*
   * Callbacks: the latest ones are always called
   */
  const callbacksRef = useRef({ onEvent, onDone, onError });
  callbacksRef.current = { onEvent, onDone, onError };

  // the answers received by this chat (not the ones loaded already finished), and the ones already notified
  const liveRef = useRef<Set<string>>(new Set());
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(
    () =>
      controller.subscribe((event, message) => {
        liveRef.current.add(message.id);
        callbacksRef.current.onEvent?.(event, message);
      }),
    [controller],
  );

  const last = messages[messages.length - 1];
  useEffect(() => {
    if (!last || last.role !== 'assistant') {
      return;
    }
    if (last.status === 'streaming') {
      liveRef.current.add(last.id);
      return;
    }
    if (!liveRef.current.has(last.id) || notifiedRef.current.has(last.id)) {
      return;
    }
    notifiedRef.current.add(last.id);
    if (last.status === 'error' && last.error) {
      // retryAt is kept by the chat for the display: the application receives the error as it was emitted
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { retryAt, ...error } = last.error;
      callbacksRef.current.onError?.({ type: 'error', ...error }, last);
    }
    callbacksRef.current.onDone?.(last);
  }, [last]);

  // an answer removed while it streams (new conversation, load()) ends as stopped
  const streamingRef = useRef<ChatAssistantMessage | undefined>(undefined);
  useEffect(() => {
    const previous = streamingRef.current;
    if (previous && !messages.some((m) => m.id === previous.id) && !notifiedRef.current.has(previous.id)) {
      notifiedRef.current.add(previous.id);
      const state: ChatState = { messages: [structuredClone(previous)], status: 'streaming', draft: '' };
      finalizeChatMessage(state, previous.id, 'stopped', Date.now());
      callbacksRef.current.onDone?.(state.messages[0] as ChatAssistantMessage);
    }
    streamingRef.current = last?.role === 'assistant' && last.status === 'streaming' ? last : undefined;
  }, [messages, last]);

  /*
   * Scroll: stick to the bottom until the user scrolls up
   */
  const stickToBottom = useCallback(() => {
    const body = bodyRef.current;
    if (body && pinnedRef.current) {
      body.scrollTop = body.scrollHeight;
    }
  }, []);

  const onScroll = useCallback(() => {
    const body = bodyRef.current;
    if (body) {
      pinnedRef.current = body.scrollHeight - body.scrollTop - body.clientHeight < PIN_DISTANCE;
    }
  }, []);

  // only when the conversation changes: typing in the input (the draft) does not touch the scroll
  useLayoutEffect(() => {
    if (empty) {
      pinnedRef.current = true;
    }
    stickToBottom();
  }, [messages, status, empty, stickToBottom]);

  // the text grows without rendering the chat again (content), and the scroll area shrinks when the input grows to
  // several lines or when the chat is resized (body)
  useEffect(() => {
    const body = bodyRef.current;
    const content = contentRef.current;
    if (!body || !content || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(stickToBottom);
    observer.observe(content);
    observer.observe(body);
    return () => observer.disconnect();
  }, [stickToBottom]);

  /*
   * Composer
   */
  const focusInput = useCallback(() => {
    const input = rootRef.current?.querySelector<HTMLTextAreaElement | HTMLInputElement>(INPUT_SELECTOR);
    if (input) {
      input.focus({ preventScroll: true });
      const end = input.value.length;
      input.setSelectionRange?.(end, end);
    }
  }, []);

  useEffect(() => {
    if (focusRequest > 0) {
      focusInput();
    }
  }, [focusRequest, focusInput]);

  // autoFocus, once when the chat is mounted (focusInput never changes, and a later change of the prop is ignored, like
  // in the default composer, which focuses itself): for a ComposerComponent that ignores the prop but renders a textarea
  // or an input. Nothing is done when the focus is already in the footer
  const autoFocusRef = useRef(autoFocus);
  useEffect(() => {
    if (!autoFocusRef.current) {
      return;
    }
    const footer = rootRef.current?.querySelector('.o-chat-footer');
    const active = typeof document !== 'undefined' ? document.activeElement : null;
    if (footer && active && footer.contains(active)) {
      return;
    }
    focusInput();
  }, [focusInput]);

  const setDraft = useCallback((draft: string) => controller.setDraft(draft), [controller]);

  // false when the message cannot be sent now (no adapter, or an answer in progress): the text is kept
  const send = (content: string, suggestionId?: string): boolean => {
    if (!controller.canSend()) {
      return false;
    }
    pinnedRef.current = true;
    onSend?.(content, { suggestionId });
    controller.send(content, { suggestionId });
    return true;
  };

  const handleSend = () => {
    const content = value.trim();
    if (content !== '' && send(content)) {
      // also cleared by the controller when the message is sent
      controller.setDraft('');
    }
  };

  const handleStop = () => {
    controller.stop();
    onStop?.();
  };

  const handleNewConversation = () => {
    controller.reset();
    onNewConversation?.();
  };

  const handleSelect = (suggestion: ChatSuggestion) => {
    onSuggestionClick?.(suggestion);
    const text = suggestion.prompt ?? suggestion.label;
    if (suggestion.mode === 'fill') {
      controller.setDraft(text);
      setFocusRequest((request) => request + 1);
    } else {
      send(text, suggestion.id);
    }
  };

  const shownSuggestions = suggestions.slice(0, maxSuggestions ?? 5);
  const Message = MessageComponent ?? ChatMessageComponent;
  const EmptyState = EmptyStateComponent ?? ChatEmptyStateComponent;
  const Composer = ComposerComponent ?? ChatComposerComponent;
  const title = header !== undefined && header !== true && header !== false ? header : undefined;

  return (
    <ChatContext.Provider value={config}>
      <ChatSuggestionSlotContext.Provider value={SuggestionComponent}>
        <div ref={rootRef} className={addClassname('o-chat', className, false)}>
          {header !== false && (
            <ChatHeaderComponent
              title={title}
              contextLabel={contextLabel}
              actions={headerActions}
              onNewConversation={empty ? undefined : handleNewConversation}
              onClose={onClose}
            />
          )}
          <div ref={bodyRef} className="o-chat-body" onScroll={onScroll}>
            <div ref={contentRef} className={empty ? 'o-chat-content o-chat-content-empty' : 'o-chat-content'}>
              {empty ? (
                <EmptyState
                  title={emptyState?.title ?? config.labels.emptyTitle}
                  subtitle={
                    emptyState?.subtitle ?? (shownSuggestions.length > 0 ? config.labels.emptySubtitle : undefined)
                  }
                  suggestions={shownSuggestions}
                  onSelect={handleSelect}
                />
              ) : (
                <ChatMessageList messages={messages} Message={Message} />
              )}
            </div>
          </div>
          <div className="o-chat-footer">
            <Composer
              value={value}
              onChange={setDraft}
              onSend={handleSend}
              onStop={handleStop}
              streaming={streaming}
              autoFocus={autoFocus}
            />
          </div>
        </div>
      </ChatSuggestionSlotContext.Provider>
    </ChatContext.Provider>
  );
};

export default ControlledChatComponent;
