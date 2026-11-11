import { get, useService, useTrySetting, useTryStore } from 'onekijs-framework';
import { useEffect, useMemo, useRef } from 'react';
import { sseAdapter } from '../adapters/sseAdapter';
import { ChatService } from '../ChatService';
import { ChatState, UseChatController } from '../typings';
import { restoreChatMessages } from '../util';

const hasHeader = (headers: Record<string, string>, name: string): boolean =>
  Object.keys(headers).some((key) => key.toLowerCase() === name.toLowerCase());

/**
 * Creates the controller of a `Chat` (a `ChatService`): give it to the `controller` prop of the chat and drive the
 * conversation with `send(content)`, `stop()`, `reset()`, `load(messages)`, `setContext(context)` and
 * `setDraft(draft)`. The chats that share a controller share the conversation and the text of the input. The messages are
 * sent by `adapter`, or by an `sseAdapter` created from `url`. The component that calls the hook is re-rendered every
 * time the conversation changes
 */
const useChatController: UseChatController = (options) => {
  const { adapter, url, secure = false, identity = 'default', sendHistory = false, headers, context } = options;

  const [, service] = useService<ChatState, ChatService>(
    ChatService,
    (): ChatState => ({
      messages: restoreChatMessages(options.initialMessages ?? []),
      status: 'idle',
      conversationId: options.conversationId,
      context: options.context,
      draft: '',
    }),
  );

  // the token is read in the global state when a message is sent, like the useSecure* hooks of the framework. The
  // "try" hooks let the chat work outside an onekijs application
  const store = useTryStore();
  const authKey = useTrySetting<string>('auth.key') || `auth.${identity}`;
  const headersRef = useRef(headers);
  headersRef.current = headers;
  const authRef = useRef({ store, authKey });
  authRef.current = { store, authKey };

  const urlAdapter = useMemo(() => {
    if (adapter || !url) {
      return undefined;
    }
    return sseAdapter({
      url,
      sendHistory,
      headers: async () => {
        const option = headersRef.current;
        const result: Record<string, string> = { ...(typeof option === 'function' ? await option() : option) };
        if (secure && !hasHeader(result, 'Authorization')) {
          const { store, authKey } = authRef.current;
          const auth = store ? get<any>(store.getState(), authKey) : undefined;
          const accessToken = get<string>(auth, 'token.access_token');
          if (accessToken) {
            result.Authorization = `Bearer ${accessToken}`;
          } else if (typeof auth?.token === 'string' && auth.token !== '') {
            result.Authorization = `Bearer ${auth.token}`;
          }
        }
        return result;
      },
    });
  }, [adapter, url, sendHistory, secure, identity]);

  // set during the render: send() works right after the first render
  service.setAdapter(adapter ?? urlAdapter);

  const contextKey = JSON.stringify(context ?? null);
  const contextRef = useRef(context);
  contextRef.current = context;
  useEffect(() => {
    if (JSON.stringify(service.state.context ?? null) !== contextKey) {
      service.setContext(contextRef.current);
    }
  }, [service, contextKey]);

  return service;
};

export default useChatController;
