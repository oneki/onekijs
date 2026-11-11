import styled from 'styled-components';
import ChatComponent from './components/ChatComponent';
import { chatStyle } from './style';

/**
 * A chat with an assistant, ready to use: `<Chat url="/api/chat" />`. It fills its container
 */
const Chat = styled(ChatComponent)`
  ${chatStyle}
`;

export default Chat;
