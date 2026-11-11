import React, { FC } from 'react';
import useChatController from '../hooks/useChatController';
import { ChatProps } from '../typings';
import ControlledChatComponent from './ControlledChatComponent';

/**
 * A chat that creates its own controller from `adapter` or `url`
 */
const UncontrolledChatComponent: FC<ChatProps> = (props) => {
  const controller = useChatController(props);
  return <ControlledChatComponent {...props} controller={controller} />;
};

export default UncontrolledChatComponent;
