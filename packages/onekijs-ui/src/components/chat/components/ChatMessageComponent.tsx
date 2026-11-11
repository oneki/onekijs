import React, { FC, useEffect, useState } from 'react';
import { addClassname } from '../../../utils/style';
import Activity from '../activity';
import { useChatConfig } from '../ChatContext';
import { useNow } from '../hooks/useNow';
import { formatChatDuration } from '../activityUtil';
import { ChatAssistantMessage, ChatError, ChatMessageProps } from '../typings';
import { resolveChatErrorText } from '../util';
import ChatAnswerComponent from './ChatAnswerComponent';

// the elapsed time of the answer: its own component, so that only this text renders every 100 ms
const ChatClock: FC<{ startedAt: number }> = ({ startedAt }) => {
  const now = useNow(true);
  return <span className="o-chat-clock">{formatChatDuration(now - startedAt)}</span>;
};

// the longest delay of setTimeout (about 24.8 days): a longer one fires at once
const MAX_TIMEOUT = 2_147_483_647;

// the error of the answer. The delay before a new try is computed when the error renders and removed once its time is
// reached. It is not a countdown: the error is in the live region of the conversation, a text that changes every
// second would be read again and again by the screen readers
const ChatErrorText: FC<{ error: ChatError }> = ({ error }) => {
  const { labels } = useChatConfig();
  const [expiry, setExpiry] = useState(0);
  const { retryAt } = error;
  useEffect(() => {
    if (typeof retryAt !== 'number' || !Number.isFinite(retryAt)) return undefined;
    const delay = retryAt - Date.now();
    if (delay <= 0) return undefined;
    const id = setTimeout(() => setExpiry((n) => n + 1), Math.min(delay, MAX_TIMEOUT));
    return () => clearTimeout(id);
  }, [retryAt, expiry]);
  return (
    <div className="o-chat-error" role="alert">
      {resolveChatErrorText(error, labels)}
    </div>
  );
};

const AssistantMessage: FC<{ message: ChatAssistantMessage; className?: string }> = ({ message, className }) => {
  const config = useChatConfig();
  const streaming = message.status === 'streaming';
  return (
    <div className={addClassname('o-chat-message o-chat-assistant', className, false)}>
      <div className="o-chat-name">
        {config.labels.title}
        {streaming && config.activity.timers && <ChatClock startedAt={message.startedAt} />}
      </div>
      <div className="o-chat-assistant-content">
        <Activity message={message} />
        <ChatAnswerComponent message={message} />
        {message.status === 'error' && message.error && <ChatErrorText error={message.error} />}
      </div>
    </div>
  );
};

/**
 * A message of the conversation. The message of the user is a bubble with the text as is (never Markdown). The message
 * of the assistant has its name, the activity rail, the answer and the error if any
 */
const ChatMessageComponent: FC<ChatMessageProps> = ({ message, className }) => {
  if (message.role === 'user') {
    return <div className={addClassname('o-chat-message o-chat-user', className, false)}>{message.content}</div>;
  }
  return <AssistantMessage message={message} className={className} />;
};

export default ChatMessageComponent;
