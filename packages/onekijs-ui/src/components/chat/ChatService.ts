import { DefaultService, reducer, saga, SagaEffect, service } from 'onekijs-framework';
import { buffers, END, EventChannel, eventChannel } from 'redux-saga';
import { cancelled, takeMaybe } from 'redux-saga/effects';
import {
  ChatAdapter,
  ChatAssistantMessage,
  ChatAssistantStatus,
  ChatEvent,
  ChatEventListener,
  ChatMessage,
  ChatSendOptions,
  ChatState,
} from './typings';
import {
  applyChatEvent,
  buildChatRequest,
  createAssistantMessage,
  createUserMessage,
  defaultChatLabels,
  finalizeChatMessage,
  findAssistantMessage,
  restoreChatMessages,
} from './util';

/**
 * The pieces of text (`delta` and `reasoning`) received during this time are applied together
 */
const BATCH_MS = 50;

/**
 * An event and the time it was received
 */
type ChatBatchItem = { event: ChatEvent; at: number };

const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';

/**
 * The state of a chat (`messages`, `status`, `conversationId`, `context`, `draft`), created by `useChatController`.
 * `send(content)` sends a message and receives the answer through the adapter, `stop()` stops the answer, `reset()`
 * starts a new conversation, `load(messages)` displays a saved conversation, `setContext(context)` changes the
 * context sent with the messages and `setDraft(draft)` changes the text of the input
 */
@service
export class ChatService extends DefaultService<ChatState> {
  protected adapter: ChatAdapter | undefined;
  protected abortController: AbortController | undefined;
  protected listeners: Set<ChatEventListener> = new Set();
  protected running = false;

  /**
   * Sets the adapter that sends the messages
   */
  setAdapter(adapter: ChatAdapter | undefined): void {
    this.adapter = adapter;
  }

  /**
   * Calls `listener` for every event received, in the order of arrival, before the events are applied. Returns the
   * function that removes the listener
   */
  subscribe(listener: ChatEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * True when `send()` would send a message now: an adapter is set and no answer is in progress
   */
  canSend(): boolean {
    return this.adapter !== undefined && !this.running && this.state.status !== 'streaming';
  }

  /**
   * Sends a message and receives the answer. Ignored when the message is empty, when no adapter is set or while an
   * answer is received. The draft is cleared when the message sent is the draft (same text once trimmed); any other
   * draft is kept, for example a text the user is typing while the application or a suggestion sends a message
   */
  @saga(SagaEffect.Leading)
  *send(content: string, options: ChatSendOptions = {}) {
    const text = typeof content === 'string' ? content.trim() : '';
    if (text === '' || this.state.status === 'streaming') {
      return;
    }
    const adapter = this.adapter;
    if (!adapter) {
      console.warn('[onekijs-ui] Chat: no adapter, the message is not sent (set the url or the adapter)');
      return;
    }

    const request = buildChatRequest(this.state, text, options);
    const now = Date.now();
    const assistantMessage = createAssistantMessage(now);
    const messageId = assistantMessage.id;
    yield this._begin(createUserMessage(text, now, options.suggestionId), assistantMessage, text);

    const abortController = new AbortController();
    this.abortController = abortController;
    this.running = true;
    const channel = this._connect(adapter, request, messageId, abortController.signal);
    try {
      while (true) {
        const items: ChatBatchItem[] | typeof END = yield takeMaybe(channel);
        if (items === END) break;
        yield this._apply(messageId, items as ChatBatchItem[]);
      }
      const message = findAssistantMessage(this.state, messageId);
      if (message && message.status === 'streaming') {
        if (abortController.signal.aborted) {
          yield this._finalize(messageId, 'stopped', Date.now());
        } else {
          yield this._finalize(messageId, 'error', Date.now(), {
            code: 'stream-closed',
            message: defaultChatLabels.streamClosed,
          });
        }
      }
    } finally {
      const isCancelled: boolean = yield cancelled();
      if (isCancelled) {
        abortController.abort();
        channel.close();
      }
      if (this.abortController === abortController) {
        this.abortController = undefined;
        this.running = false;
      }
    }
  }

  /**
   * Stops the answer in progress. The text received is kept, the steps in progress are stopped
   */
  stop(): void {
    this.abortController?.abort();
  }

  /**
   * Stops the answer in progress and starts a new conversation (the context and the draft are kept)
   */
  reset(): void {
    this.stop();
    this._reset();
  }

  /**
   * Stops the answer in progress and displays a saved conversation. An answer saved while it was streaming is
   * displayed as stopped. The draft is kept
   */
  load(messages: ChatMessage[], conversationId?: string): void {
    this.stop();
    this._load(messages, conversationId);
  }

  /**
   * Changes the context sent with the next messages
   */
  @reducer
  setContext(context: Record<string, unknown> | undefined): void {
    this.state.context = context;
  }

  /**
   * Changes the text of the input, shared by the chats that use this controller
   */
  @reducer
  setDraft(draft: string): void {
    this.state.draft = draft;
  }

  @reducer
  protected _begin(userMessage: ChatMessage, assistantMessage: ChatAssistantMessage, content: string): void {
    this.state.messages.push(userMessage, assistantMessage);
    this.state.status = 'streaming';
    // only the draft that is sent is cleared: a text typed while the application sends another message is kept
    if ((this.state.draft ?? '').trim() === content.trim()) {
      this.state.draft = '';
    }
  }

  @reducer
  protected _apply(messageId: string, items: ChatBatchItem[]): void {
    items.forEach((item) => applyChatEvent(this.state, messageId, item.event, item.at));
  }

  @reducer
  protected _finalize(
    messageId: string,
    status: Exclude<ChatAssistantStatus, 'streaming'>,
    now: number,
    error?: ChatAssistantMessage['error'],
  ): void {
    finalizeChatMessage(this.state, messageId, status, now, error);
  }

  @reducer
  protected _reset(): void {
    this.state.messages = [];
    this.state.conversationId = undefined;
    this.state.status = 'idle';
  }

  @reducer
  protected _load(messages: ChatMessage[], conversationId?: string): void {
    this.state.messages = restoreChatMessages(messages);
    this.state.conversationId = conversationId;
    this.state.status = 'idle';
  }

  /**
   * Calls the adapter and returns a channel of batches of events. The listeners are called for every event when it
   * is received. The `delta` and `reasoning` events are buffered for at most `BATCH_MS`; any other event is emitted at
   * once, after the buffered ones. The channel ends when the adapter settles or when the signal is aborted
   */
  protected _connect(
    adapter: ChatAdapter,
    request: ReturnType<typeof buildChatRequest>,
    messageId: string,
    signal: AbortSignal,
  ): EventChannel<ChatBatchItem[]> {
    const listeners = this.listeners;
    return eventChannel<ChatBatchItem[]>((emitter) => {
      let buffer: ChatBatchItem[] = [];
      let timer: ReturnType<typeof setTimeout> | undefined;
      let closed = false;

      const flush = () => {
        if (timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
        }
        if (buffer.length > 0) {
          const items = buffer;
          buffer = [];
          emitter(items);
        }
      };

      const emit = (event: ChatEvent) => {
        if (closed) return;
        const at = Date.now();
        listeners.forEach((listener) => {
          try {
            listener(event, { id: messageId });
          } catch (e) {
            console.error('[onekijs-ui] Chat: error in an event listener', e);
          }
        });
        buffer.push({ event, at });
        if (event.type === 'delta' || event.type === 'reasoning') {
          if (timer === undefined) {
            timer = setTimeout(flush, BATCH_MS);
          }
        } else if (event.type === 'done' || event.type === 'error') {
          // the answer is complete: the next message can be sent even if the adapter has not settled yet
          finish();
        } else {
          flush();
        }
      };

      const finish = () => {
        if (closed) return;
        flush();
        closed = true;
        signal.removeEventListener('abort', finish);
        emitter(END);
      };

      // the user stops the answer: the channel ends at once, even if the adapter ignores the signal
      signal.addEventListener('abort', finish);

      let promise: Promise<void>;
      try {
        promise = Promise.resolve(adapter.send(request, emit, signal));
      } catch (e) {
        promise = Promise.reject(e);
      }
      promise.then(finish, (error: unknown) => {
        if (!signal.aborted && !isAbortError(error)) {
          const reason =
            typeof error === 'object' && error !== null ? (error as { message?: unknown }).message : undefined;
          const message = typeof reason === 'string' && reason !== '' ? reason : defaultChatLabels.requestFailed();
          emit({ type: 'error', code: 'request-failed', message });
        }
        finish();
      });

      return () => {
        closed = true;
        signal.removeEventListener('abort', finish);
        if (timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
        }
        buffer = [];
      };
    }, buffers.expanding<ChatBatchItem[]>());
  }
}
