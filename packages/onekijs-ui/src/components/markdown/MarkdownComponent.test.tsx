import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import DefaultMarkdownLink from './components/DefaultMarkdownLink';
import MarkdownComponent from './components/MarkdownComponent';
import { MarkdownLinkProps } from './typings';

const render = (content: string, streaming?: boolean): string =>
  renderToStaticMarkup(<MarkdownComponent content={content} streaming={streaming} />);

describe('MarkdownComponent', () => {
  it('renders a root element with the o-markdown class and the given class', () => {
    expect(renderToStaticMarkup(<MarkdownComponent content="hi" className="answer" />)).toBe(
      '<div class="o-markdown answer"><p>hi</p></div>',
    );
    expect(render('hi', true)).toBe('<div class="o-markdown o-markdown-streaming"><p>hi</p></div>');
  });

  it('escapes HTML', () => {
    const html = render('<script>alert(1)</script> <img src=x onerror="alert(1)">');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  });

  it('escapes HTML in code', () => {
    expect(render('`<b>`\n\n```html\n<script>x</script>\n```')).toBe(
      '<div class="o-markdown"><p><code>&lt;b&gt;</code></p>' +
        '<pre><code class="language-html">&lt;script&gt;x&lt;/script&gt;</code></pre></div>',
    );
  });

  it('does not render a link with a refused scheme', () => {
    const html = render('[click](javascript:alert(1)) [data](data:text/html,x) <javascript:alert(1)>');
    expect(html).not.toContain('<a');
    expect(html).not.toContain('href');
    expect(html).toContain('click');
  });

  it('opens external links in a new tab', () => {
    expect(render('[site](https://a.com "A title")')).toBe(
      '<div class="o-markdown"><p><a href="https://a.com" title="A title" class="o-markdown-link" target="_blank" ' +
        'rel="noopener noreferrer">site</a></p></div>',
    );
    expect(render('https://a.com/x')).toBe(
      '<div class="o-markdown"><p><a href="https://a.com/x" class="o-markdown-link" target="_blank" ' +
        'rel="noopener noreferrer">' +
        'https://a.com/x</a></p></div>',
    );
  });

  it('opens relative links in the same tab', () => {
    expect(render('[docs](/docs)')).toBe(
      '<div class="o-markdown"><p><a href="/docs" class="o-markdown-link">docs</a></p></div>',
    );
  });

  it('renders the links with LinkComponent', () => {
    const links: Omit<MarkdownLinkProps, 'children'>[] = [];
    const Link = ({ children, ...props }: MarkdownLinkProps) => {
      links.push(props);
      return <button data-href={props.href}>{children}</button>;
    };
    const html = renderToStaticMarkup(
      <MarkdownComponent
        content={'See [the **docs**](/docs "Docs") and [site](https://a.com).\n\n| [x](#x) |\n| --- |'}
        LinkComponent={Link}
      />,
    );
    expect(html).toBe(
      '<div class="o-markdown"><p>See <button data-href="/docs">the <strong>docs</strong></button> and ' +
        '<button data-href="https://a.com">site</button>.</p><div class="o-markdown-table"><table><thead><tr><th>' +
        '<button data-href="#x">x</button></th></tr></thead></table></div></div>',
    );
    expect(links).toEqual([
      { href: '/docs', external: false, title: 'Docs', className: 'o-markdown-link' },
      { href: 'https://a.com', external: true, title: undefined, className: 'o-markdown-link' },
      { href: '#x', external: false, title: undefined, className: 'o-markdown-link' },
    ]);
  });

  it('renders the default link with a class', () => {
    expect(
      renderToStaticMarkup(
        <DefaultMarkdownLink href="https://a.com" external className="ext">
          a
        </DefaultMarkdownLink>,
      ),
    ).toBe('<a href="https://a.com" class="ext" target="_blank" rel="noopener noreferrer">a</a>');
    expect(
      renderToStaticMarkup(
        <DefaultMarkdownLink href="/x" external={false} title="X">
          x
        </DefaultMarkdownLink>,
      ),
    ).toBe('<a href="/x" title="X">x</a>');
  });

  it('renders code blocks with the language class', () => {
    expect(render('```ts\nconst a = 1;\n```')).toBe(
      '<div class="o-markdown"><pre><code class="language-ts">const a = 1;</code></pre></div>',
    );
    expect(render('```\nx\n```')).toBe('<div class="o-markdown"><pre><code>x</code></pre></div>');
  });

  it('marks an unclosed code block', () => {
    expect(render('```js\nconst a', true)).toBe(
      '<div class="o-markdown o-markdown-streaming"><pre class="o-markdown-code-open">' +
        '<code class="language-js">const a</code></pre></div>',
    );
  });

  it('renders tables in a scrollable wrapper', () => {
    expect(render('| a | b |\n|:-|-:|\n| 1 | 2 |\n| 3 |')).toBe(
      '<div class="o-markdown"><div class="o-markdown-table"><table>' +
        '<thead><tr><th style="text-align:left">a</th><th style="text-align:right">b</th></tr></thead>' +
        '<tbody><tr><td style="text-align:left">1</td><td style="text-align:right">2</td></tr>' +
        '<tr><td style="text-align:left">3</td><td style="text-align:right"></td></tr></tbody>' +
        '</table></div></div>',
    );
    expect(render('| a |\n| --- |')).toBe(
      '<div class="o-markdown"><div class="o-markdown-table"><table><thead><tr><th>a</th></tr></thead>' +
        '</table></div></div>',
    );
  });

  it('renders line breaks', () => {
    expect(render('one\ntwo\n\nthree')).toBe('<div class="o-markdown"><p>one<br/>two</p><p>three</p></div>');
  });

  it('renders emphasis', () => {
    expect(render('**b** *i* ~~d~~ `c`')).toBe(
      '<div class="o-markdown"><p><strong>b</strong> <em>i</em> <del>d</del> <code>c</code></p></div>',
    );
  });

  it('renders headings with their level', () => {
    expect(render('# A\n#### B')).toBe(
      '<div class="o-markdown"><h1 class="o-markdown-h1">A</h1><h4 class="o-markdown-h4">B</h4></div>',
    );
  });

  it('renders tight and loose lists', () => {
    expect(render('- a\n  - b\n- c')).toBe(
      '<div class="o-markdown"><ul><li>a<ul><li>b</li></ul></li><li>c</li></ul></div>',
    );
    expect(render('- a\n\n- b')).toBe('<div class="o-markdown"><ul><li><p>a</p></li><li><p>b</p></li></ul></div>');
    expect(render('3. a\n4. b')).toBe('<div class="o-markdown"><ol start="3"><li>a</li><li>b</li></ol></div>');
    expect(render('1. a')).toBe('<div class="o-markdown"><ol><li>a</li></ol></div>');
  });

  it('renders blockquotes and horizontal rules', () => {
    expect(render('> quote\n\n---')).toBe('<div class="o-markdown"><blockquote><p>quote</p></blockquote><hr/></div>');
  });

  it('renders every prefix of a streamed answer', () => {
    const content =
      '## Title\n\nSome **bold** and [a link](https://a.com).\n\n1. one\n   - nested\n2. two\n\n' +
      '```js\nconst x = 1;\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n> done';
    for (let i = 0; i <= content.length; i++) {
      expect(() => render(content.slice(0, i), true)).not.toThrow();
    }
    expect(render(content, true)).toBe(render(content).replace('o-markdown"', 'o-markdown o-markdown-streaming"'));
  });
});
