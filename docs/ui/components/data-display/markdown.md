---
slug: /components/markdown
title: Markdown
description: Renders a Markdown text (headings, emphasis, code, lists, links, tables) as React elements, safely, and supports a text received token by token.
sidebar_position: 8
---

# Markdown

`Markdown` renders a Markdown text as React elements. It covers the syntax of an assistant answer (paragraphs, headings,
emphasis, code, lists, quotes, links, tables), it never injects HTML, and it supports a text that is still being
received. It is the default renderer of the answers of [`Chat`](./chat.md), and it has no dependency.

```tsx
import { Markdown } from 'onekijs-ui';
```

## Basic usage

`content` is the Markdown text.

```tsx live
import { Markdown } from 'onekijs-ui';

const content = [
  '## Weekly report',
  '',
  'The site **Wavre depot** produced *12.4 MWh* this week, see the [dashboard](https://example.com/dashboard).',
  '',
  '- 14 assets online',
  '- 1 asset offline: `CP-07`',
  '',
  '| Asset | Energy | Status |',
  '| ----- | -----: | :----: |',
  '| CP-01 | 3.2 kWh | online |',
  '| CP-07 | 0 kWh | offline |',
].join('\n');

export default function Example() {
  return <Markdown content={content} />;
}
```

## Supported syntax

| Syntax | Markdown |
| ------ | -------- |
| Paragraphs | Separated by a blank line. |
| Line breaks | Any newline inside a paragraph is a line break. |
| Headings | `#` to `######`. The levels 4 to 6 look like the level 3. |
| Bold | `**text**` or `__text__` |
| Italic | `*text*` or `_text_` |
| Strikethrough | `~~text~~` |
| Inline code | `` `code` `` |
| Code blocks | A fence of three backticks or tildes, with an optional language. There is no syntax highlighting. |
| Bullet lists | `-`, `*` or `+`. Sub-items are indented by two spaces. |
| Numbered lists | `1.` or `1)`. The number of the first item is kept. |
| Blockquotes | `> text` |
| Horizontal rules | `---`, `***` or `___` |
| Links | `[text](https://example.com "title")`, `<https://example.com>`, or a bare `http://` or `https://` URL. |
| Tables | GitHub-flavored tables, with the alignment of the delimiter row (`:---`, `:---:`, `---:`). |

An absolute link (`http:`, `https:`, `mailto:`) opens in a new tab with `rel="noopener noreferrer"`. A relative link
(starting with `/`, `#`, `./` or `../`) opens in the same tab.

````tsx live
import { Markdown } from 'onekijs-ui';

const content = [
  '# Heading 1',
  '### Heading 3',
  '',
  'Bold: **strong** and __strong__. Italic: *emphasis* and _emphasis_. ~~Deleted~~ text.',
  'A second line in the same paragraph.',
  '',
  '1. First step',
  '2. Second step',
  '   - A detail of the second step',
  '   - Another detail',
  '3. Third step',
  '',
  '> A quote with a `code` span.',
  '',
  '```json',
  '{ "status": "ok" }',
  '```',
  '',
  '---',
  '',
  'Open [the settings](/settings), write to <mailto:support@example.com>, or read https://example.com/docs.',
].join('\n');

export default function Example() {
  return <Markdown content={content} />;
}
````

## What is not supported

The renderer reads the text line by line and keeps to this subset. What it does not support stays readable:

| Not supported | What is displayed |
| ------------- | ----------------- |
| Raw HTML (`<b>`, `<script>`, `<img>`, ...) | The HTML as plain text. |
| Images (`![alt](url)`) | A link, with the alt text (or the URL) as its text. |
| Footnotes | The text as typed. |
| Math (`$x^2$`) | The text as typed. |
| Reference links (`[text][id]`) | The text as typed. |
| Indented code blocks | Not a code block: use a fence. |
| Setext headings (a line underlined by `===` or `---`) | Not a heading: use `#`. |
| HTML entities (`&amp;`, `&copy;`) | The text as typed. |
| Autolinks without a scheme (`www.example.com`) | The text as typed. |

If your answers need more, replace the renderer: see [Answer rendering](./chat.md#answer-rendering) for `react-markdown`
in a `Chat`.

## Safety

`Markdown` builds React elements. It never uses `dangerouslySetInnerHTML`, so a text cannot inject HTML or a script: any
HTML in the text is displayed as text. A link is created only for these URLs:

- `http:`, `https:` and `mailto:` URLs;
- relative URLs starting with `/`, `#`, `./` or `../`.

A link with another destination (`javascript:`, `data:`, `//host`, ...) is not a link: only its text is displayed.

```tsx live
import { Markdown } from 'onekijs-ui';

const content = [
  'HTML is text: <script>alert(1)</script> and <b>not bold</b>.',
  '',
  '[A safe link](https://example.com)',
  '',
  '[A refused link](javascript:alert(1)) and ![an image](https://example.com/logo.png).',
].join('\n');

export default function Example() {
  return <Markdown content={content} />;
}
```

## Streaming

Set `streaming` while the text is received: the end of the text can be incomplete, and the display stays stable as more
text arrives.

- A code block without its closing fence is displayed open, and is closed when the fence arrives.
- An emphasis or a link that is not closed yet stays plain text until its closing mark arrives.
- The last line is hidden until more text arrives when it only contains the beginning of a block marker (`-`, `#`, a
  backtick, `|---`, `1.`, ...) or when it looks like a table header without its delimiter row.

The text is parsed again only when `content` or `streaming` changes. In a [`Chat`](./chat.md), the chat sets
`streaming` itself.

````tsx live
import { useEffect, useRef, useState } from 'react';
import { Button, Markdown } from 'onekijs-ui';

const text = [
  '## Streaming\n\n',
  'The answer arrives **in small ',
  'pieces**, with a list:\n\n- first item\n- second item\n\n',
  '| Name | Value |\n| ---- | ----- |\n| a | 1 |\n| b | 2 |\n\n',
  '```ts\nconst answer = 42;\n```\n',
].join('');

export default function Example() {
  const [length, setLength] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const start = () => {
    clearInterval(timer.current);
    setLength(0);
    setRunning(true);
    timer.current = setInterval(() => {
      setLength((current) => {
        if (current >= text.length) {
          clearInterval(timer.current);
          setRunning(false);
          return current;
        }
        return current + 3;
      });
    }, 40);
  };

  return (
    <>
      <Button size="small" onClick={start} disabled={running}>
        Receive the text
      </Button>
      <Markdown content={text.slice(0, length)} streaming={running} />
    </>
  );
}
````

## parseMarkdown

`parseMarkdown(content, options?)` is the parser of the component. It returns the blocks of the text as a tree
(`MarkdownBlock[]`) with no dependency on React: use it to render the text with your own components, to extract the
links, or to test. `options.streaming` has the same meaning as the `streaming` prop.

The blocks are `paragraph`, `heading` (`level`), `code` (`lang`, `value`, `closed`), `list` (`ordered`, `start`,
`loose`, `items`), `blockquote`, `thematicBreak` and `table` (`align`, `header`, `rows`). The inline nodes are `text`,
`strong`, `emphasis`, `delete`, `inlineCode`, `break` and `link` (`url`, `title`, `external`).

```tsx live
import { MarkdownBlock, MarkdownInline, parseMarkdown } from 'onekijs-ui';

const content = '## Links\n\nRead the [docs](https://example.com/docs) or the [settings](/settings).';

// The links of a text
const inlinesOf = (block: MarkdownBlock): MarkdownInline[] =>
  block.type === 'paragraph' || block.type === 'heading' ? block.children : [];

const links = parseMarkdown(content)
  .flatMap(inlinesOf)
  .flatMap((inline) => (inline.type === 'link' ? [inline] : []));

export default function Example() {
  return (
    <>
      <pre style={{ margin: 0 }}>{JSON.stringify(parseMarkdown(content), null, 2)}</pre>
      <p>
        {links.length} links: {links.map((link) => `${link.url}${link.external ? ' (external)' : ''}`).join(', ')}
      </p>
    </>
  );
}
```

## Links

`LinkComponent` renders the links, for example to open a relative link with the router of your application instead of
reloading the page. It receives `href` (already checked: `http:`, `https:`, `mailto:` or a relative URL), `external`
(true for an absolute URL), `title`, `className` (`o-markdown-link`, to keep the style of the links) and `children` (the
text of the link, already rendered). The default, `DefaultMarkdownLink`, opens an external link in a new tab with
`rel="noopener noreferrer"` and renders a relative link as a plain `<a href>`: return it for the links you do not
handle. Define the component outside of the component that renders the Markdown (or memoise it): a new component at
every render mounts the links again.

```tsx live
import { DefaultMarkdownLink, Markdown, MarkdownLinkProps } from 'onekijs-ui';
import { createContext, useContext, useState } from 'react';

// stands for the router of the application (useNavigate, ...)
const OpenContext = createContext<(href: string) => void>(() => undefined);

// defined outside of the component that renders the Markdown: a component created at every render would mount the
// links again
const Link = (props: MarkdownLinkProps) => {
  const open = useContext(OpenContext);
  return props.external ? (
    <DefaultMarkdownLink {...props} />
  ) : (
    <a
      href={props.href}
      title={props.title}
      className={props.className}
      onClick={(event) => {
        event.preventDefault();
        open(props.href);
      }}
    >
      {props.children}
    </a>
  );
};

export default function Example() {
  const [opened, setOpened] = useState<string>();
  return (
    <OpenContext.Provider value={setOpened}>
      <Markdown
        content={'Read [the setup guide](/docs/setup) or [the website](https://oneki.github.io).'}
        LinkComponent={Link}
      />
      <p>{opened ? `Opened in the application: ${opened}` : 'Click the first link.'}</p>
    </OpenContext.Provider>
  );
}
```

In a [`Chat`](./chat.md), give the same component to the `LinkComponent` prop of the chat.

## Customization

The component has the class `o-markdown` (`o-markdown-streaming` while `streaming` is set). The headings have the
classes `o-markdown-h1` to `o-markdown-h6`, the tables are wrapped in `o-markdown-table`, an unclosed code block has
`o-markdown-code-open` and the links have `o-markdown-link`. `className` adds a class to the root, and
`styled(Markdown)` extends the style. The style of the component is also exported (`markdownStyle`), and so is the
component without style (`MarkdownComponent`). The links are rendered by `LinkComponent` (see [Links](#links)).

## Props

<!-- props:start MarkdownProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  |  |
| `content` | `string` |  | **Required.** The text, in Markdown |
| `LinkComponent` | `FC<MarkdownLinkProps>` | `DefaultMarkdownLink` | Renders the links, for example to open a relative link with the router of the application instead of reloading the page. By default, an external link opens in a new tab and a relative link in the same tab |
| `streaming` | `boolean` | `false` | True while the text is received: the end can be incomplete. The last line is then hidden until more text arrives when it only contains the beginning of a block marker (`-`, `#`, `` ` ``, `\|---`, `1.`, ...) or when it looks like a table header without its delimiter row |
<!-- props:end -->

## Related

- [`Chat`](./chat.md): a conversation with an assistant, whose answers are rendered with `Markdown`.
