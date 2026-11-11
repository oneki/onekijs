import { FC, ReactNode } from 'react';

/**
 * Props of the component that renders a link of a Markdown text (the `LinkComponent` prop of `Markdown`)
 */
export type MarkdownLinkProps = {
  /**
   * The URL of the link, already checked (`http:`, `https:`, `mailto:` or a relative URL)
   */
  href: string;
  /**
   * True for an absolute URL (`http:`, `https:`, `mailto:`), false for a relative URL (`/`, `#`, `./`, `../`)
   */
  external: boolean;
  /**
   * The title of the link (`[text](url "title")`)
   */
  title?: string;
  /**
   * `o-markdown-link`, given by the `Markdown` component: put it on the `<a>` to keep the style of the links
   */
  className?: string;
  /**
   * The text of the link, already rendered
   */
  children: ReactNode;
};

/**
 * Props of the `Markdown` component. Compatible with the `MarkdownComponent` prop of the `Chat` component
 */
export type MarkdownProps = {
  /**
   * The text, in Markdown
   */
  content: string;
  /**
   * True while the text is received: the end can be incomplete. The last line is then hidden until more text arrives
   * when it only contains the beginning of a block marker (`-`, `#`, `` ` ``, `|---`, `1.`, ...) or when it looks like
   * a table header without its delimiter row
   *
   * @defaultValue false
   */
  streaming?: boolean;
  className?: string;
  /**
   * Renders the links, for example to open a relative link with the router of the application instead of reloading
   * the page. By default, an external link opens in a new tab and a relative link in the same tab
   *
   * @defaultValue DefaultMarkdownLink
   */
  LinkComponent?: FC<MarkdownLinkProps>;
};

/**
 * Options of `parseMarkdown`
 */
export type MarkdownParseOptions = {
  /**
   * True if the end of the text is incomplete (see `MarkdownProps.streaming`)
   */
  streaming?: boolean;
};

/**
 * The alignment of a table column. `null` when the delimiter row has no `:`
 */
export type MarkdownAlign = 'left' | 'center' | 'right' | null;

/**
 * Plain text. Any HTML in the input stays plain text
 */
export type MarkdownText = {
  type: 'text';
  value: string;
};

/**
 * Bold text (`**x**` or `__x__`)
 */
export type MarkdownStrong = {
  type: 'strong';
  children: MarkdownInline[];
};

/**
 * Italic text (`*x*` or `_x_`)
 */
export type MarkdownEmphasis = {
  type: 'emphasis';
  children: MarkdownInline[];
};

/**
 * Strikethrough text (`~~x~~`)
 */
export type MarkdownDelete = {
  type: 'delete';
  children: MarkdownInline[];
};

/**
 * Inline code (`` `x` ``). The value is literal
 */
export type MarkdownInlineCode = {
  type: 'inlineCode';
  value: string;
};

/**
 * A line break: any newline inside a paragraph
 */
export type MarkdownBreak = {
  type: 'break';
};

/**
 * A link. Only created for an allowed URL (`http:`, `https:`, `mailto:` or a relative URL starting with `/`, `#`,
 * `./` or `../`)
 */
export type MarkdownLink = {
  type: 'link';
  url: string;
  title?: string;
  /**
   * True for an absolute URL (`http:`, `https:`, `mailto:`): the link opens in a new tab
   */
  external: boolean;
  children: MarkdownInline[];
};

/**
 * An inline node of the Markdown tree
 */
export type MarkdownInline =
  | MarkdownText
  | MarkdownStrong
  | MarkdownEmphasis
  | MarkdownDelete
  | MarkdownInlineCode
  | MarkdownBreak
  | MarkdownLink;

/**
 * A paragraph
 */
export type MarkdownParagraph = {
  type: 'paragraph';
  children: MarkdownInline[];
};

/**
 * An ATX heading (`#` to `######`)
 */
export type MarkdownHeading = {
  type: 'heading';
  level: 1 | 2 | 3 | 4 | 5 | 6;
  children: MarkdownInline[];
};

/**
 * A fenced code block (` ``` ` or `~~~`)
 */
export type MarkdownCode = {
  type: 'code';
  /**
   * The first word of the info string (`js` in ` ```js `)
   */
  lang?: string;
  value: string;
  /**
   * False when the closing fence is missing: the block runs to the end of the text
   */
  closed: boolean;
};

/**
 * An item of a list
 */
export type MarkdownListItem = {
  children: MarkdownBlock[];
};

/**
 * A bullet (`-`, `*`, `+`) or ordered (`1.`, `1)`) list
 */
export type MarkdownList = {
  type: 'list';
  ordered: boolean;
  /**
   * The number of the first item of an ordered list
   */
  start?: number;
  /**
   * True if blank lines separate the items or the blocks of an item: paragraphs are then rendered as `<p>`
   */
  loose: boolean;
  items: MarkdownListItem[];
};

/**
 * A blockquote (`>`)
 */
export type MarkdownBlockquote = {
  type: 'blockquote';
  children: MarkdownBlock[];
};

/**
 * A horizontal rule (`---`, `***`, `___`)
 */
export type MarkdownThematicBreak = {
  type: 'thematicBreak';
};

/**
 * A GFM table. All the rows have as many cells as the header
 */
export type MarkdownTable = {
  type: 'table';
  align: MarkdownAlign[];
  header: MarkdownInline[][];
  rows: MarkdownInline[][][];
};

/**
 * A block node of the Markdown tree
 */
export type MarkdownBlock =
  | MarkdownParagraph
  | MarkdownHeading
  | MarkdownCode
  | MarkdownList
  | MarkdownBlockquote
  | MarkdownThematicBreak
  | MarkdownTable;
