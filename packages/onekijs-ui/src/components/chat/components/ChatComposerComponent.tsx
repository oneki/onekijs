import React, { FC, KeyboardEvent, useEffect, useId, useLayoutEffect, useRef } from 'react';
import { addClassname } from '../../../utils/style';
import SendIcon from '../../icon/SendIcon';
import StopIcon from '../../icon/StopIcon';
import { useChatConfig } from '../ChatContext';
import { ChatComposerProps } from '../typings';

/**
 * The input of the chat: a textarea that grows up to 6 lines, and the send button (the stop button while an answer is
 * received). Enter sends, Shift+Enter inserts a new line
 */
const ChatComposerComponent: FC<ChatComposerProps> = ({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  disabled = false,
  className,
  autoFocus = false,
}) => {
  const { labels } = useChatConfig();
  const id = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const blank = value.trim() === '';

  // the textarea fits its content (the maximum height is set by the style)
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    input.style.height = 'auto';
    const borders = input.offsetHeight - input.clientHeight;
    input.style.height = `${input.scrollHeight + borders}px`;
  }, [value]);

  // autoFocus: once when the composer is mounted (a later change of the prop is ignored), without scrolling the page.
  // The cursor goes to the end of a draft typed in another chat
  const autoFocusRef = useRef(autoFocus);
  useEffect(() => {
    const input = inputRef.current;
    if (autoFocusRef.current && input) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, []);

  const submit = () => {
    if (disabled || streaming || blank) {
      return;
    }
    onSend();
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) {
      return;
    }
    // Enter that validates an IME composition is not a message
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return;
    }
    event.preventDefault();
    submit();
  };

  return (
    <footer className={addClassname('o-chat-composer', className, false)}>
      <textarea
        ref={inputRef}
        id={`${id}-input`}
        className="o-chat-composer-input"
        rows={1}
        value={value}
        placeholder={labels.placeholder}
        aria-label={labels.placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <button
        type="button"
        className={addClassname('o-chat-send', streaming ? 'o-chat-send-stop' : undefined, false)}
        aria-label={streaming ? labels.stop : labels.send}
        title={streaming ? labels.stop : labels.send}
        disabled={streaming ? false : disabled || blank}
        onClick={() => (streaming ? onStop() : submit())}
      >
        {streaming ? <StopIcon width="16px" height="16px" /> : <SendIcon width="16px" height="16px" />}
      </button>
    </footer>
  );
};

export default ChatComposerComponent;
