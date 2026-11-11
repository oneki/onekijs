import React, { createContext, FC, useContext } from 'react';
import { addClassname } from '../../../utils/style';
import AssistantIcon from '../../icon/AssistantIcon';
import { useChatConfig } from '../ChatContext';
import { ChatEmptyStateProps, ChatSuggestionProps } from '../typings';
import ChatSuggestionComponent from './ChatSuggestionComponent';

/**
 * The component given in the `SuggestionComponent` slot of the chat, provided to the empty state (which only receives
 * the suggestions)
 */
export const ChatSuggestionSlotContext = createContext<FC<ChatSuggestionProps> | undefined>(undefined);

/**
 * The state of a chat without message: the mark of the assistant, a title, a subtitle and the suggestions. The pills
 * appear one after the other
 */
const ChatEmptyStateComponent: FC<ChatEmptyStateProps> = ({ title, subtitle, suggestions, onSelect, className }) => {
  const config = useChatConfig();
  const Suggestion = useContext(ChatSuggestionSlotContext) ?? ChatSuggestionComponent;
  return (
    <div className={addClassname('o-chat-empty', className, false)}>
      <span className="o-chat-mark o-chat-mark-large" aria-hidden="true">
        <AssistantIcon width="18px" height="18px" />
      </span>
      <h3 className="o-chat-empty-title">{title ?? config.labels.emptyTitle}</h3>
      {subtitle !== undefined && subtitle !== null && <p className="o-chat-empty-subtitle">{subtitle}</p>}
      {suggestions.length > 0 && (
        <ul className="o-chat-suggestions">
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id} className="o-chat-suggestion-item" style={{ animationDelay: `${index * 50}ms` }}>
              <Suggestion suggestion={suggestion} onSelect={onSelect} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ChatEmptyStateComponent;
