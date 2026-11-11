import React, { FC } from 'react';
import { addClassname } from '../../../utils/style';
import { useChatConfig } from '../ChatContext';
import useSmoothText from '../hooks/useSmoothText';
import { ChatAssistantMessage } from '../typings';

export type ChatAnswerProps = {
  message: ChatAssistantMessage;
  className?: string;
};

/**
 * The text of the answer of the assistant, rendered by the `MarkdownComponent` of the chat. While the answer is
 * received, the text is revealed at a regular pace (`smoothText`) with a blinking caret. An answer that is already
 * finished when the component is mounted, stopped or failed is displayed in full at once
 */
const ChatAnswerComponent: FC<ChatAnswerProps> = ({ message, className }) => {
  const config = useChatConfig();
  const streaming = message.status === 'streaming';
  const immediate = message.status === 'stopped' || message.status === 'error';
  const { text, catchingUp } = useSmoothText(message.content, streaming, immediate ? false : config.smoothText);
  const Markdown = config.MarkdownComponent;
  const stopped = message.status === 'stopped';

  if (text === '' && !stopped) {
    return null;
  }

  const busy = streaming || catchingUp;
  return (
    <div className={addClassname('o-chat-answer', className, false)}>
      {text !== '' && (
        <div className={addClassname('o-chat-answer-text', busy ? 'o-chat-answer-caret' : undefined, false)}>
          <Markdown content={text} streaming={busy} LinkComponent={config.LinkComponent} />
        </div>
      )}
      {stopped && <p className="o-chat-stopped">{config.labels.stopped}</p>}
    </div>
  );
};

export default ChatAnswerComponent;
