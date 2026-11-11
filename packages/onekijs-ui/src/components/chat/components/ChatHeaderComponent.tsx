import React, { FC, ReactNode } from 'react';
import { addClassname } from '../../../utils/style';
import AssistantIcon from '../../icon/AssistantIcon';
import CloseIcon from '../../icon/CloseIcon';
import NewConversationIcon from '../../icon/NewConversationIcon';
import { useChatConfig } from '../ChatContext';

export type ChatHeaderProps = {
  /**
   * The title. By default `labels.title`
   */
  title?: ReactNode;
  /**
   * What the conversation is about (a page, a site, ...), displayed under the title
   */
  contextLabel?: ReactNode;
  /**
   * Nodes displayed before the buttons of the header, in a `o-chat-header-actions` container. Nothing is rendered (not
   * even the container) for a falsy value: `''`, `0`, `false`, `null` or `undefined`
   */
  actions?: ReactNode;
  /**
   * Starts a new conversation. The button is hidden when it is not given
   */
  onNewConversation?: () => void;
  /**
   * Closes the chat. The button is hidden when it is not given
   */
  onClose?: () => void;
  className?: string;
};

/**
 * The header of the chat: the mark of the assistant, the title, the context, the actions of the application and the
 * buttons (new conversation, close)
 */
const ChatHeaderComponent: FC<ChatHeaderProps> = ({
  title,
  contextLabel,
  actions,
  onNewConversation,
  onClose,
  className,
}) => {
  const { labels } = useChatConfig();
  return (
    <header className={addClassname('o-chat-header', className, false)}>
      <span className="o-chat-mark" aria-hidden="true">
        <AssistantIcon width="15px" height="15px" />
      </span>
      <div className="o-chat-header-titles">
        <span className="o-chat-title">{title ?? labels.title}</span>
        {contextLabel !== undefined && contextLabel !== null && contextLabel !== false && (
          <span className="o-chat-context">{contextLabel}</span>
        )}
      </div>
      {actions ? <div className="o-chat-header-actions">{actions}</div> : null}
      {onNewConversation && (
        <button
          type="button"
          className="o-chat-icon-button o-chat-new"
          aria-label={labels.newConversation}
          title={labels.newConversation}
          onClick={onNewConversation}
        >
          <NewConversationIcon width="16px" height="16px" />
        </button>
      )}
      {onClose && (
        <button
          type="button"
          className="o-chat-icon-button o-chat-close"
          aria-label={labels.close}
          title={labels.close}
          onClick={onClose}
        >
          <CloseIcon width="16px" height="16px" />
        </button>
      )}
    </header>
  );
};

export default ChatHeaderComponent;
