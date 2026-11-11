import React, { FC } from 'react';
import { addClassname } from '../../../utils/style';
import { ChatSuggestionProps } from '../typings';
import { renderChatIcon } from './renderChatIcon';

/**
 * A suggestion of the empty state: a pill with an optional icon. The border and the icon take the color of the `tone`
 */
const ChatSuggestionComponent: FC<ChatSuggestionProps> = ({ suggestion, onSelect, className }) => {
  let classNames = addClassname('o-chat-suggestion', className, false);
  if (suggestion.tone) {
    classNames = addClassname(`o-chat-suggestion-${suggestion.tone}`, classNames);
  }
  return (
    <button type="button" className={classNames} onClick={() => onSelect(suggestion)}>
      {suggestion.icon !== undefined && suggestion.icon !== null && (
        <span className="o-chat-suggestion-icon" aria-hidden="true">
          {renderChatIcon(suggestion.icon, { width: '14px', height: '14px' })}
        </span>
      )}
      <span className="o-chat-suggestion-label">{suggestion.label}</span>
    </button>
  );
};

export default ChatSuggestionComponent;
