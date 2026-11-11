import { describe, expect, it } from 'vitest';
import { classifyUrl, parseInline, parseMarkdown } from './parser';
import { MarkdownBlock, MarkdownInline } from './typings';

const text = (value: string): MarkdownInline => ({ type: 'text', value });
const paragraph = (...children: MarkdownInline[]): MarkdownBlock => ({ type: 'paragraph', children });
const link = (url: string, label: string, external = true, title?: string): MarkdownInline => ({
  type: 'link',
  url,
  title,
  external,
  children: [text(label)],
});

describe('parseMarkdown blocks', () => {
  it('parses paragraphs and keeps single newlines as line breaks', () => {
    expect(parseMarkdown('first line\nsecond line\n\nnew paragraph')).toEqual([
      paragraph(text('first line'), { type: 'break' }, text('second line')),
      paragraph(text('new paragraph')),
    ]);
  });

  it('returns no block for an empty or blank text', () => {
    expect(parseMarkdown('')).toEqual([]);
    expect(parseMarkdown('  \n\n \t')).toEqual([]);
  });

  it('parses ATX headings of all levels', () => {
    const blocks = parseMarkdown('# One\n## Two ##\n### Three\n#### Four\n##### Five\n###### Six\n####### Seven');
    expect(blocks.slice(0, 6)).toEqual(
      [1, 2, 3, 4, 5, 6].map((level) => ({
        type: 'heading',
        level,
        children: [text(['One', 'Two', 'Three', 'Four', 'Five', 'Six'][level - 1])],
      })),
    );
    expect(blocks[6]).toEqual(paragraph(text('####### Seven')));
  });

  it('needs a space after the # of a heading', () => {
    expect(parseMarkdown('#hashtag')).toEqual([paragraph(text('#hashtag'))]);
  });

  it('parses fenced code blocks with a language', () => {
    expect(parseMarkdown('```ts\nconst a = 1;\n**not bold**\n```\nafter')).toEqual([
      { type: 'code', lang: 'ts', value: 'const a = 1;\n**not bold**', closed: true },
      paragraph(text('after')),
    ]);
    expect(parseMarkdown('~~~\nplain\n~~~')).toEqual([{ type: 'code', lang: undefined, value: 'plain', closed: true }]);
  });

  it('closes a fence only with a fence at least as long', () => {
    expect(parseMarkdown('````\n```\n````')).toEqual([{ type: 'code', lang: undefined, value: '```', closed: true }]);
  });

  it('keeps an unclosed fence open to the end of the text', () => {
    expect(parseMarkdown('Code:\n```python\nprint(1)\n')).toEqual([
      paragraph(text('Code:')),
      { type: 'code', lang: 'python', value: 'print(1)\n', closed: false },
    ]);
  });

  it('parses horizontal rules', () => {
    for (const rule of ['---', '***', '___', '- - -', ' * * * ']) {
      expect(parseMarkdown(`a\n\n${rule}\n\nb`)[1]).toEqual({ type: 'thematicBreak' });
    }
  });

  it('parses bullet lists', () => {
    expect(parseMarkdown('- one\n- two\n- three')).toEqual([
      {
        type: 'list',
        ordered: false,
        start: undefined,
        loose: false,
        items: [
          { children: [paragraph(text('one'))] },
          { children: [paragraph(text('two'))] },
          { children: [paragraph(text('three'))] },
        ],
      },
    ]);
  });

  it('starts a new list when the bullet character changes', () => {
    const blocks = parseMarkdown('- a\n* b\n+ c');
    expect(blocks.map((block) => block.type)).toEqual(['list', 'list', 'list']);
  });

  it('parses ordered lists and keeps the start number', () => {
    const [list] = parseMarkdown('3. three\n4. four');
    expect(list).toMatchObject({ type: 'list', ordered: true, start: 3 });
    expect(list.type === 'list' && list.items.length).toBe(2);
    expect(parseMarkdown('1) one\n2) two')[0]).toMatchObject({ type: 'list', ordered: true, start: 1 });
  });

  it('nests lists by indentation', () => {
    const [list] = parseMarkdown('- a\n  - b\n    - c\n  - d\n- e');
    expect(list).toEqual({
      type: 'list',
      ordered: false,
      start: undefined,
      loose: false,
      items: [
        {
          children: [
            paragraph(text('a')),
            {
              type: 'list',
              ordered: false,
              start: undefined,
              loose: false,
              items: [
                {
                  children: [
                    paragraph(text('b')),
                    {
                      type: 'list',
                      ordered: false,
                      start: undefined,
                      loose: false,
                      items: [{ children: [paragraph(text('c'))] }],
                    },
                  ],
                },
                { children: [paragraph(text('d'))] },
              ],
            },
          ],
        },
        { children: [paragraph(text('e'))] },
      ],
    });
  });

  it('nests a list under an ordered item indented by 2, 3 or 4 spaces', () => {
    for (const indent of ['  ', '   ', '    ']) {
      const [list] = parseMarkdown(`1. Step\n${indent}- detail\n2. Next`);
      expect(list.type === 'list' && list.items.length).toBe(2);
      expect(list.type === 'list' && list.items[0].children[1]).toMatchObject({ type: 'list', ordered: false });
    }
  });

  it('nests an ordered list in an ordered list', () => {
    const [list] = parseMarkdown('1. a\n   1. x\n   2. y\n2. b');
    expect(list.type === 'list' && list.items.length).toBe(2);
    expect(list.type === 'list' && list.items[0].children[1]).toMatchObject({ type: 'list', ordered: true, start: 1 });
  });

  it('supports the lazy continuation of a list item', () => {
    expect(parseMarkdown('- first line\ncontinued\n- second')).toEqual([
      {
        type: 'list',
        ordered: false,
        start: undefined,
        loose: false,
        items: [
          { children: [paragraph(text('first line'), { type: 'break' }, text('continued'))] },
          { children: [paragraph(text('second'))] },
        ],
      },
    ]);
  });

  it('does not take the next ordered item as a lazy continuation', () => {
    const [list] = parseMarkdown('1. a\n2. b\n3. c');
    expect(list.type === 'list' && list.items.length).toBe(3);
  });

  it('marks a list loose when blank lines separate the items', () => {
    expect(parseMarkdown('- a\n\n- b')[0]).toMatchObject({ type: 'list', loose: true });
    expect(parseMarkdown('- a\n\n  second paragraph')[0]).toMatchObject({ type: 'list', loose: true });
    expect(parseMarkdown('- a\n- b')[0]).toMatchObject({ type: 'list', loose: false });
  });

  it('keeps a code block indented in a list item', () => {
    const [list] = parseMarkdown('1. Run:\n   ```bash\n   npm i\n\n   npm test\n   ```\n2. Done');
    expect(list.type === 'list' && list.items[0].children).toEqual([
      paragraph(text('Run:')),
      { type: 'code', lang: 'bash', value: 'npm i\n\nnpm test', closed: true },
    ]);
    expect(list.type === 'list' && list.items.length).toBe(2);
  });

  it('lets a list interrupt a paragraph', () => {
    expect(parseMarkdown('Steps:\n1. one\n2. two').map((block) => block.type)).toEqual(['paragraph', 'list']);
    expect(parseMarkdown('Items:\n- a').map((block) => block.type)).toEqual(['paragraph', 'list']);
    // only an ordered list starting at 1 interrupts a paragraph
    expect(parseMarkdown('In\n2024. a year')).toEqual([paragraph(text('In'), { type: 'break' }, text('2024. a year'))]);
  });

  it('parses blockquotes with paragraphs and lists', () => {
    expect(parseMarkdown('> quoted\n> - a\n> - b\n>\n> second')).toEqual([
      {
        type: 'blockquote',
        children: [
          paragraph(text('quoted')),
          {
            type: 'list',
            ordered: false,
            start: undefined,
            loose: false,
            items: [{ children: [paragraph(text('a'))] }, { children: [paragraph(text('b'))] }],
          },
          paragraph(text('second')),
        ],
      },
    ]);
  });

  it('supports nested blockquotes and lazy continuation', () => {
    expect(parseMarkdown('> > inner\nlazy\n\nout')).toEqual([
      {
        type: 'blockquote',
        children: [{ type: 'blockquote', children: [paragraph(text('inner'), { type: 'break' }, text('lazy'))] }],
      },
      paragraph(text('out')),
    ]);
  });

  it('parses GFM tables with alignment', () => {
    expect(parseMarkdown('| Name | Qty | Price |\n|:-----|:---:|------:|\n| a | 1 | 2 |')).toEqual([
      {
        type: 'table',
        align: ['left', 'center', 'right'],
        header: [[text('Name')], [text('Qty')], [text('Price')]],
        rows: [[[text('a')], [text('1')], [text('2')]]],
      },
    ]);
  });

  it('fills missing cells and drops extra cells', () => {
    const [table] = parseMarkdown('a | b\n--- | ---\n1 |\n| 1 | 2 | 3 |\nnot a row');
    expect(table).toEqual({
      type: 'table',
      align: [null, null],
      header: [[text('a')], [text('b')]],
      rows: [
        [[text('1')], []],
        [[text('1')], [text('2')]],
      ],
    });
  });

  it('ends a table at a line without a pipe', () => {
    expect(parseMarkdown('| a |\n| - |\n| 1 |\nafter').map((block) => block.type)).toEqual(['table', 'paragraph']);
  });

  it('supports inline content and escaped pipes in cells', () => {
    const [table] = parseMarkdown('| code | text |\n| --- | --- |\n| `a\\|b` | **x** \\| y |');
    expect(table.type === 'table' && table.rows[0]).toEqual([
      [{ type: 'inlineCode', value: 'a|b' }],
      [{ type: 'strong', children: [text('x')] }, text(' | y')],
    ]);
  });

  it('needs a delimiter row with as many cells as the header', () => {
    expect(parseMarkdown('| a | b |\n| --- |').map((block) => block.type)).toEqual(['paragraph']);
  });

  it('lets a table interrupt a paragraph', () => {
    expect(parseMarkdown('Results:\n| a |\n| --- |\n| 1 |').map((block) => block.type)).toEqual(['paragraph', 'table']);
  });

  it('displays raw HTML as text', () => {
    expect(parseMarkdown('<div onclick="x()">hi</div>')).toEqual([paragraph(text('<div onclick="x()">hi</div>'))]);
  });

  it('expands the tabs of the indentation', () => {
    const [list] = parseMarkdown('- a\n\t- b');
    expect(list.type === 'list' && list.items[0].children[1]).toMatchObject({ type: 'list' });
  });
});

describe('parseInline', () => {
  it('parses bold, italic, bold+italic and strikethrough', () => {
    expect(parseInline('**bold** __bold__ *it* _it_ ***both*** ~~del~~')).toEqual([
      { type: 'strong', children: [text('bold')] },
      text(' '),
      { type: 'strong', children: [text('bold')] },
      text(' '),
      { type: 'emphasis', children: [text('it')] },
      text(' '),
      { type: 'emphasis', children: [text('it')] },
      text(' '),
      { type: 'emphasis', children: [{ type: 'strong', children: [text('both')] }] },
      text(' '),
      { type: 'delete', children: [text('del')] },
    ]);
  });

  it('nests emphasis', () => {
    expect(parseInline('**bold *and italic* text**')).toEqual([
      {
        type: 'strong',
        children: [text('bold '), { type: 'emphasis', children: [text('and italic')] }, text(' text')],
      },
    ]);
  });

  it('keeps underscores inside words', () => {
    expect(parseInline('snake_case_name and _it_')).toEqual([
      text('snake_case_name and '),
      { type: 'emphasis', children: [text('it')] },
    ]);
    expect(parseInline('__init__ is special_')).toEqual([
      { type: 'strong', children: [text('init')] },
      text(' is special_'),
    ]);
  });

  it('keeps stars surrounded by spaces', () => {
    expect(parseInline('2 * 3 * 4')).toEqual([text('2 * 3 * 4')]);
    expect(parseInline('a*b*c')).toEqual([text('a'), { type: 'emphasis', children: [text('b')] }, text('c')]);
  });

  it('keeps unclosed delimiters as text', () => {
    expect(parseInline('**bold')).toEqual([text('**bold')]);
    expect(parseInline('a ~~b')).toEqual([text('a ~~b')]);
    // as in CommonMark: the unmatched star of the opening run stays as text
    expect(parseInline('**a *b**')).toEqual([
      text('*'),
      { type: 'emphasis', children: [text('a '), { type: 'emphasis', children: [text('b')] }] },
    ]);
    expect(parseInline('**a b')).toEqual([text('**a b')]);
  });

  it('keeps a single tilde as text', () => {
    expect(parseInline('~5 kW and ~x~')).toEqual([text('~5 kW and ~x~')]);
  });

  it('parses inline code literally', () => {
    expect(parseInline('use `a **b** <i>` here')).toEqual([
      text('use '),
      { type: 'inlineCode', value: 'a **b** <i>' },
      text(' here'),
    ]);
    expect(parseInline('`` a ` b ``')).toEqual([{ type: 'inlineCode', value: 'a ` b' }]);
    expect(parseInline('`a\nb`')).toEqual([{ type: 'inlineCode', value: 'a b' }]);
  });

  it('keeps unclosed backticks as text', () => {
    expect(parseInline('a `b')).toEqual([text('a `b')]);
    expect(parseInline('``a`')).toEqual([text('``a`')]);
  });

  it('parses links with a title', () => {
    expect(parseInline('[site](https://example.com) and [doc](/docs/a "The doc")')).toEqual([
      link('https://example.com', 'site'),
      text(' and '),
      link('/docs/a', 'doc', false, 'The doc'),
    ]);
  });

  it('parses emphasis inside a link text', () => {
    expect(parseInline('[**bold** link](https://a.com)')).toEqual([
      {
        type: 'link',
        url: 'https://a.com',
        title: undefined,
        external: true,
        children: [{ type: 'strong', children: [text('bold')] }, text(' link')],
      },
    ]);
  });

  it('keeps balanced parentheses in a link destination', () => {
    expect(parseInline('[Foo](https://en.wikipedia.org/wiki/Foo_(bar))')).toEqual([
      link('https://en.wikipedia.org/wiki/Foo_(bar)', 'Foo'),
    ]);
  });

  it('renders only the text of a link with a refused scheme', () => {
    expect(parseInline('[click](javascript:alert(1))')).toEqual([text('click')]);
    expect(parseInline('[img](data:text/html;base64,xxx)')).toEqual([text('img')]);
    expect(parseInline('[x](JavaScript:alert(1))')).toEqual([text('x')]);
    expect(parseInline('[x](//evil.com)')).toEqual([text('x')]);
    expect(parseInline('[x](page.html)')).toEqual([text('x')]);
  });

  it('accepts mailto and relative links', () => {
    expect(parseInline('[mail](mailto:a@b.com)')).toEqual([link('mailto:a@b.com', 'mail')]);
    expect(parseInline('[top](#top) [up](../x) [here](./y)')).toEqual([
      link('#top', 'top', false),
      text(' '),
      link('../x', 'up', false),
      text(' '),
      link('./y', 'here', false),
    ]);
  });

  it('does not nest links', () => {
    expect(parseInline('[a [b](https://b.com) c](https://a.com)')).toEqual([
      text('[a '),
      link('https://b.com', 'b'),
      text(' c]('),
      link('https://a.com', 'https://a.com'),
      text(')'),
    ]);
    expect(parseInline('[see https://a.com](https://b.com)')).toEqual([link('https://b.com', 'see https://a.com')]);
  });

  it('renders an image as a link to its URL with the alt text', () => {
    expect(parseInline('![a chart](https://a.com/c.png)')).toEqual([link('https://a.com/c.png', 'a chart')]);
    expect(parseInline('![](https://a.com/c.png)')).toEqual([link('https://a.com/c.png', 'https://a.com/c.png')]);
    expect(parseInline('![alt](javascript:x)')).toEqual([text('alt')]);
  });

  it('parses bare URLs', () => {
    expect(parseInline('See https://example.com/a?b=1, or http://x.org.')).toEqual([
      text('See '),
      link('https://example.com/a?b=1', 'https://example.com/a?b=1'),
      text(', or '),
      link('http://x.org', 'http://x.org'),
      text('.'),
    ]);
  });

  it('strips an unbalanced closing parenthesis from a bare URL', () => {
    expect(parseInline('(see https://a.com/x)')).toEqual([
      text('(see '),
      link('https://a.com/x', 'https://a.com/x'),
      text(')'),
    ]);
    expect(parseInline('https://en.wikipedia.org/wiki/Foo_(bar)')).toEqual([
      link('https://en.wikipedia.org/wiki/Foo_(bar)', 'https://en.wikipedia.org/wiki/Foo_(bar)'),
    ]);
  });

  it('parses a bare URL inside emphasis', () => {
    expect(parseInline('**https://a.com**')).toEqual([
      { type: 'strong', children: [link('https://a.com', 'https://a.com')] },
    ]);
  });

  it('needs a host after the scheme of a bare URL', () => {
    expect(parseInline('https:// and xhttps://a.com')).toEqual([text('https:// and xhttps://a.com')]);
  });

  it('parses angle autolinks of allowed schemes only', () => {
    expect(parseInline('<https://a.com>')).toEqual([link('https://a.com', 'https://a.com')]);
    expect(parseInline('<javascript:alert(1)>')).toEqual([text('<javascript:alert(1)>')]);
  });

  it('keeps an unclosed link as text', () => {
    expect(parseInline('[text](')).toEqual([text('[text](')]);
    expect(parseInline('[text')).toEqual([text('[text')]);
    expect(parseInline('[text] (https://a.com)')).toEqual([
      text('[text] ('),
      link('https://a.com', 'https://a.com'),
      text(')'),
    ]);
  });

  it('supports backslash escapes', () => {
    expect(parseInline('\\*not italic\\* \\[x\\](y) \\a \\`')).toEqual([text('*not italic* [x](y) \\a `')]);
    expect(parseInline('line\\\nnext')).toEqual([text('line'), { type: 'break' }, text('next')]);
  });

  it('displays HTML as text', () => {
    expect(parseInline('<script>alert(1)</script>')).toEqual([text('<script>alert(1)</script>')]);
  });
});

describe('classifyUrl', () => {
  it('allows http, https, mailto and relative URLs', () => {
    expect(classifyUrl('https://a.com')).toEqual({ allowed: true, external: true });
    expect(classifyUrl('HTTP://a.com')).toEqual({ allowed: true, external: true });
    expect(classifyUrl('mailto:a@b.com')).toEqual({ allowed: true, external: true });
    expect(classifyUrl('/a')).toEqual({ allowed: true, external: false });
    expect(classifyUrl('#a')).toEqual({ allowed: true, external: false });
  });

  it('refuses other schemes and tricks', () => {
    for (const url of ['javascript:x', 'data:text/html,x', 'vbscript:x', '//a.com', '/\\a.com', 'java\nscript:x', '']) {
      expect(classifyUrl(url).allowed).toBe(false);
    }
  });
});

describe('streaming', () => {
  it('keeps the end of an incomplete text as text', () => {
    expect(parseMarkdown('Hello **wor', { streaming: true })).toEqual([paragraph(text('Hello **wor'))]);
    expect(parseMarkdown('see [the doc](https://exa', { streaming: true })).toEqual([
      paragraph(text('see [the doc]('), link('https://exa', 'https://exa')),
    ]);
  });

  it('renders an open code block while it is received', () => {
    expect(parseMarkdown('```js\nconst a', { streaming: true })).toEqual([
      { type: 'code', lang: 'js', value: 'const a', closed: false },
    ]);
  });

  it('hides a last line that only starts a block marker', () => {
    expect(parseMarkdown('Hello\n``', { streaming: true })).toEqual([paragraph(text('Hello'))]);
    expect(parseMarkdown('Hello\n\n-', { streaming: true })).toEqual([paragraph(text('Hello'))]);
    expect(parseMarkdown('Hello\n\n##', { streaming: true })).toEqual([paragraph(text('Hello'))]);
    expect(parseMarkdown('Text\n\n| a | b |\n|---|-', { streaming: true })).toEqual([paragraph(text('Text'))]);
    expect(parseMarkdown('- a\n2', { streaming: true }).length).toBe(1);
    // the full text is shown when the stream ends
    expect(parseMarkdown('Hello\n\n-')).toHaveLength(2);
  });

  it('renders a table as a paragraph until its delimiter row arrives', () => {
    expect(parseMarkdown('Results:\n| a | b |', { streaming: true })).toEqual([paragraph(text('Results:'))]);
    expect(parseMarkdown('Results:\n| a | b |\n', { streaming: true })).toEqual([paragraph(text('Results:'))]);
    // a delimiter row is complete with its newline
    expect(parseMarkdown('| a | b |\n|---|---|', { streaming: true })).toEqual([]);
    expect(parseMarkdown('| a | b |\n|---|---|\n', { streaming: true })[0]).toMatchObject({ type: 'table', rows: [] });
    expect(parseMarkdown('| a | b |\n|---|---|\n| 1 |', { streaming: true })[0]).toMatchObject({
      type: 'table',
      rows: [[[text('1')], []]],
    });
    // without streaming, a line starting with a pipe is a paragraph
    expect(parseMarkdown('| a | b |')).toEqual([paragraph(text('| a | b |'))]);
  });

  it('parses closed constructs the same way with or without streaming', () => {
    const content = '# Title\n\n**bold** [a](https://a.com)\n\n- x\n- y\n\n```\ncode\n```\n';
    expect(parseMarkdown(content, { streaming: true })).toEqual(parseMarkdown(content));
  });

  it('only appends blocks while the text grows', () => {
    const content =
      '# Title\n\nSome **bold** text.\n\n- one\n- two\n\n```js\nx\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |\n';
    let previous: MarkdownBlock[] = [];
    for (let i = 1; i <= content.length; i++) {
      const blocks = parseMarkdown(content.slice(0, i), { streaming: true });
      // the number of blocks never decreases by more than the last block being re-interpreted
      expect(blocks.length).toBeGreaterThanOrEqual(previous.length - 1);
      previous = blocks;
    }
    expect(previous).toEqual(parseMarkdown(content));
  });
});

describe('pathological inputs', () => {
  const cases: [string, string][] = [
    ['50 000 stars', '*'.repeat(50000)],
    ['50 000 stars after a letter', 'a' + '*'.repeat(50000)],
    ['alternating stars', '*a'.repeat(25000)],
    ['alternating star runs', '*a **a ***a '.repeat(5000)],
    ['nested emphasis', '*a '.repeat(10000) + 'a*'.repeat(10000)],
    ['underscores', '_a_'.repeat(20000)],
    ['tildes', '~~a '.repeat(20000)],
    ['20 000 opening brackets', '['.repeat(20000)],
    ['20 000 closing brackets', ']'.repeat(20000)],
    ['brackets', '['.repeat(10000) + ']'.repeat(10000)],
    ['unclosed links', '[a]('.repeat(10000)],
    ['links in brackets', '['.repeat(10000) + '[a](/b)'.repeat(10000)],
    ['unclosed link titles', '[a](/b "'.repeat(10000)],
    ['parentheses', '[a](' + '('.repeat(20000)],
    ['20 000 backticks', '`'.repeat(20000)],
    ['backtick runs', Array.from({ length: 200 }, (_, i) => '`'.repeat(i + 1) + 'a').join('')],
    ['alternating backticks', '`a'.repeat(20000)],
    ['angle brackets', '<'.repeat(20000)],
    ['bare URLs', 'https://a.com/'.repeat(10000)],
    ['URL with parentheses', 'https://a.com/' + ')'.repeat(20000)],
    ['10 000 nested blockquotes', '>'.repeat(10000) + ' deep'],
    ['10 000 blockquote lines', Array.from({ length: 10000 }, (_, i) => '>'.repeat((i % 50) + 1) + ' x').join('\n')],
    ['nested list markers', '- '.repeat(10000) + 'x'],
    ['deeply indented lists', Array.from({ length: 500 }, (_, i) => ' '.repeat(i * 2) + '- x').join('\n')],
    ['many list items', '- a\n'.repeat(20000)],
    ['many table rows', '| a | b |\n|---|---|\n' + '| 1 | 2 |\n'.repeat(10000)],
    ['many pipes', '|'.repeat(20000) + '\n' + '|-'.repeat(10000)],
    ['many fences', '```\n'.repeat(20000)],
    ['many headings', '# a\n'.repeat(20000)],
    ['backslashes', '\\'.repeat(50000)],
  ];

  for (const [name, input] of cases) {
    it(`parses ${name} quickly`, () => {
      const start = performance.now();
      parseMarkdown(input);
      parseMarkdown(input, { streaming: true });
      expect(performance.now() - start).toBeLessThan(500);
    });
  }

  it('parses random inputs without failing', () => {
    // a deterministic pseudo-random generator
    let seed = 42;
    const random = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const alphabet = [
      '*',
      '_',
      '~',
      '`',
      '[',
      ']',
      '(',
      ')',
      '!',
      '<',
      '>',
      '|',
      '-',
      '#',
      '\\',
      '\n',
      ' ',
      'a',
      '1.',
      'https://a.b',
      '  ',
    ];
    const start = performance.now();
    for (let n = 0; n < 300; n++) {
      let input = '';
      for (let i = 0; i < 300; i++) input += alphabet[Math.floor(random() * alphabet.length)];
      expect(() => parseMarkdown(input)).not.toThrow();
      expect(() => parseMarkdown(input, { streaming: true })).not.toThrow();
    }
    expect(performance.now() - start).toBeLessThan(2000);
  });

  it('caps the nesting depth', () => {
    const depth = (blocks: MarkdownBlock[]): number => {
      let max = 0;
      for (const block of blocks) {
        if (block.type === 'blockquote') max = Math.max(max, 1 + depth(block.children));
        if (block.type === 'list') {
          for (const item of block.items) max = Math.max(max, 1 + depth(item.children));
        }
      }
      return max;
    };
    expect(depth(parseMarkdown('>'.repeat(10000) + ' deep'))).toBeLessThanOrEqual(17);
    expect(depth(parseMarkdown('- '.repeat(10000) + 'x'))).toBeLessThanOrEqual(17);

    const inlineDepth = (nodes: MarkdownInline[]): number => {
      let max = 0;
      for (const node of nodes) {
        if ('children' in node) max = Math.max(max, 1 + inlineDepth(node.children));
      }
      return max;
    };
    expect(inlineDepth(parseInline('*a '.repeat(10000) + 'a*'.repeat(10000)))).toBeLessThanOrEqual(33);
  });
});
