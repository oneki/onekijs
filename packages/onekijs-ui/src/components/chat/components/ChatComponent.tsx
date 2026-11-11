import React, { FC } from 'react';
import { ChatProps } from '../typings';
import ControlledChatComponent from './ControlledChatComponent';
import UncontrolledChatComponent from './UncontrolledChatComponent';

let warned = false;

/**
 * A chat with an assistant: the header, the conversation (or the suggestions of the empty state) and the input. Give a
 * `url`, an `adapter` or a `controller` (created with `useChatController`) to connect it to a backend
 */
const ChatComponent: FC<ChatProps> = (props) => {
  const { controller } = props;
  if (controller) {
    return <ControlledChatComponent {...props} controller={controller} />;
  }
  if (!props.adapter && !props.url && !warned) {
    warned = true;
    console.warn('[onekijs-ui] Chat: give a url, an adapter or a controller');
  }
  return <UncontrolledChatComponent {...props} />;
};

export default ChatComponent;
