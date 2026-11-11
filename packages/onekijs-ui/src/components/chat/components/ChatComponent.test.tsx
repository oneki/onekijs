import React, { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { describe, expect, it } from 'vitest';
import { tailwindTheme } from '../../../theme/tailwind';
import { ChatAdapter, ChatMarkdownProps } from '../typings';
import ChatComponent from './ChatComponent';
import ChatHeaderComponent from './ChatHeaderComponent';

const adapter: ChatAdapter = { send: async () => undefined };
const theme = tailwindTheme();
const render = (element: ReactElement) => renderToStaticMarkup(<ThemeProvider theme={theme}>{element}</ThemeProvider>);

describe('ChatHeaderComponent', () => {
  it('renders the actions before the buttons of the chat', () => {
    const html = render(
      <ChatHeaderComponent
        actions={<button className="o-chat-icon-button">H</button>}
        onNewConversation={() => undefined}
        onClose={() => undefined}
      />,
    );
    expect(html).toContain('<div class="o-chat-header-actions"><button class="o-chat-icon-button">H</button></div>');
    expect(html.indexOf('o-chat-header-actions')).toBeLessThan(html.indexOf('o-chat-new'));
    expect(html.indexOf('o-chat-new')).toBeLessThan(html.indexOf('o-chat-close'));
    expect(render(<ChatHeaderComponent />)).not.toContain('o-chat-header-actions');
  });

  it('renders nothing for falsy actions', () => {
    ['', 0, false, null, undefined].forEach((actions) => {
      const html = render(<ChatHeaderComponent actions={actions} />);
      expect(html).not.toContain('o-chat-header-actions');
      expect(html).not.toMatch(/>0</);
    });
  });
});

describe('ChatComponent', () => {
  it('renders the header actions when the conversation is empty', () => {
    const html = render(
      <ChatComponent adapter={adapter} headerActions={<button className="o-chat-icon-button">H</button>} />,
    );
    expect(html).toContain('<div class="o-chat-header-actions"><button class="o-chat-icon-button">H</button></div>');
  });

  it('gives LinkComponent to the MarkdownComponent of the answers', () => {
    const Link = () => null;
    const received: ChatMarkdownProps[] = [];
    const Markdown = (props: ChatMarkdownProps) => {
      received.push(props);
      return <p>{props.content}</p>;
    };
    render(
      <ChatComponent
        adapter={adapter}
        smoothText={false}
        MarkdownComponent={Markdown}
        LinkComponent={Link}
        initialMessages={[
          { id: 'u', role: 'user', content: 'Q', createdAt: 1 },
          { id: 'a', role: 'assistant', status: 'done', content: 'A', steps: [], startedAt: 1, endedAt: 2 },
        ]}
      />,
    );
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ content: 'A', LinkComponent: Link });
  });
});
