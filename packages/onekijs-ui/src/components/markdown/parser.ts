import {
  MarkdownAlign,
  MarkdownBlock,
  MarkdownInline,
  MarkdownList,
  MarkdownParseOptions,
  MarkdownTable,
} from './typings';

/**
 * Maximum nesting of blockquotes and lists. Deeper content is rendered as a paragraph of text
 */
export const MAX_BLOCK_DEPTH = 16;

/**
 * Maximum nesting of inline nodes (emphasis, links). Deeper content is rendered as text
 */
export const MAX_INLINE_DEPTH = 32;

/**
 * Maximum nesting of parentheses in a link destination
 */
const MAX_LINK_PARENS = 32;

const ASCII_PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const UNICODE_PUNCTUATION = /[\p{P}\p{S}]/u;
const UNICODE_ALPHANUMERIC = /[\p{L}\p{N}]/u;
const URL_SCHEME = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;
const URL_CONTROL = /[\u0000- \u007f]/;
const DELIMITER_CELL = /^:?-+:?$/;
const CODE_LANG = /^[\w#+.-]+$/;
// tested on a trimmed line: the beginning of a block marker that is still being received
const PARTIAL_MARKER = /^(?:[`~]{1,2}|[-*_+=#>|:\s]+|\d{1,9}[.)]?)$/;
const LINE_SEPARATOR = /\r\n?|\n/;

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * URLs
 * ---------------------------------------------------------------------------------------------------------------------
 */

/**
 * Tells if a URL can become a link. Allowed: `http:`, `https:` and `mailto:` URLs (external, opened in a new tab) and
 * relative URLs starting with `/`, `#`, `./` or `../` (opened in the same tab). Everything else (`javascript:`,
 * `data:`, protocol-relative `//host`, ...) is refused
 */
export const classifyUrl = (url: string): { allowed: boolean; external: boolean } => {
  if (url === '' || URL_CONTROL.test(url)) {
    return { allowed: false, external: false };
  }
  const scheme = URL_SCHEME.exec(url);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    const allowed = name === 'http' || name === 'https' || name === 'mailto';
    return { allowed, external: allowed };
  }
  if (url.startsWith('//') || url.startsWith('/\\')) {
    return { allowed: false, external: false };
  }
  if (url[0] === '/' || url[0] === '#' || url.startsWith('./') || url.startsWith('../')) {
    return { allowed: true, external: false };
  }
  return { allowed: false, external: false };
};

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Character classes
 * ---------------------------------------------------------------------------------------------------------------------
 */

const isWhitespace = (c: string): boolean =>
  c === ' ' || c === '\n' || c === '\t' || c === '\r' || c === '\f' || c === '\v' || c === ' ' || /\s/.test(c);

const isPunctuation = (c: string): boolean => ASCII_PUNCTUATION.includes(c) || UNICODE_PUNCTUATION.test(c);

const isAlphanumeric = (c: string): boolean => UNICODE_ALPHANUMERIC.test(c);

const isDigit = (c: string | undefined): boolean => c !== undefined && c >= '0' && c <= '9';

const isUrlStop = (c: string): boolean =>
  c <= ' ' || c === '<' || c === '>' || c === '"' || c === '`' || c === '[' || c === ']' || c === '\u007f';

const unescape = (s: string): string => {
  if (!s.includes('\\')) return s;
  let result = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length && ASCII_PUNCTUATION.includes(s[i + 1])) {
      result += s[i + 1];
      i++;
    } else {
      result += c;
    }
  }
  return result;
};

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Inline parser
 * ---------------------------------------------------------------------------------------------------------------------
 */

type NodeKind = 'root' | 'text' | 'strong' | 'emphasis' | 'delete' | 'inlineCode' | 'break' | 'link';

// a node of a doubly linked tree: wrapping a range of siblings in a new node is O(1)
class Node {
  kind: NodeKind;
  value: string;
  // a delimiter or a bracket: never merged with the text that follows
  locked = false;
  prev: Node | null = null;
  next: Node | null = null;
  first: Node | null = null;
  last: Node | null = null;
  url = '';
  title?: string;
  allowed = false;
  external = false;
  image = false;

  constructor(kind: NodeKind, value = '') {
    this.kind = kind;
    this.value = value;
  }
}

type Delimiter = {
  node: Node;
  char: string;
  length: number;
  origLength: number;
  canOpen: boolean;
  canClose: boolean;
  prev: Delimiter | null;
  next: Delimiter | null;
};

type Bracket = {
  node: Node;
  prevDelimiter: Delimiter | null;
  image: boolean;
  active: boolean;
  prev: Bracket | null;
};

type LinkTail = { url: string; title?: string; end: number };

class InlineParser {
  private text: string;
  private pos = 0;
  private root = new Node('root');
  private delimiterTop: Delimiter | null = null;
  private bracketTop: Bracket | null = null;
  // positions of the backtick runs, by length (computed on the first backtick)
  private backtickRuns: Map<number, number[]> | null = null;
  private backtickCursors = new Map<number, number>();

  constructor(text: string) {
    this.text = text;
  }

  parse(): MarkdownInline[] {
    const text = this.text;
    const len = text.length;
    while (this.pos < len) {
      const c = text[this.pos];
      switch (c) {
        case '\n':
          this.append(new Node('break'));
          this.pos++;
          break;
        case '\\':
          this.parseBackslash();
          break;
        case '`':
          this.parseBackticks();
          break;
        case '*':
        case '_':
          this.parseDelimiterRun(c);
          break;
        case '~':
          this.parseTildes();
          break;
        case '[':
          this.pushBracket(false);
          break;
        case '!':
          if (text[this.pos + 1] === '[') {
            this.pushBracket(true);
          } else {
            this.addText('!');
            this.pos++;
          }
          break;
        case ']':
          this.parseCloseBracket();
          break;
        case '<':
          this.parseAngleAutolink();
          break;
        case 'h':
        case 'H':
          if (!this.parseBareUrl()) {
            this.addText(c);
            this.pos++;
          }
          break;
        default:
          this.parsePlainText();
      }
    }
    this.processEmphasis(null);
    return convert(this.root.first, 0, false);
  }

  private parsePlainText(): void {
    const text = this.text;
    const start = this.pos;
    let end = start + 1;
    while (end < text.length && !isSpecial(text[end])) end++;
    this.addText(text.slice(start, end));
    this.pos = end;
  }

  private parseBackslash(): void {
    const next = this.text[this.pos + 1];
    if (next === '\n') {
      this.append(new Node('break'));
      this.pos += 2;
    } else if (next !== undefined && ASCII_PUNCTUATION.includes(next)) {
      this.addText(next);
      this.pos += 2;
    } else {
      this.addText('\\');
      this.pos++;
    }
  }

  private parseBackticks(): void {
    const text = this.text;
    const start = this.pos;
    let end = start;
    while (text[end] === '`') end++;
    const length = end - start;
    const closeAt = this.findBacktickRun(length, end);
    if (closeAt < 0) {
      this.addText(text.slice(start, end));
      this.pos = end;
      return;
    }
    let code = text.slice(end, closeAt).replace(/\n/g, ' ');
    if (code.length >= 2 && code[0] === ' ' && code[code.length - 1] === ' ' && code.trim() !== '') {
      code = code.slice(1, -1);
    }
    this.append(new Node('inlineCode', code));
    this.pos = closeAt + length;
  }

  private findBacktickRun(length: number, from: number): number {
    if (this.backtickRuns === null) {
      const runs = new Map<number, number[]>();
      const text = this.text;
      let i = 0;
      while (i < text.length) {
        if (text[i] === '`') {
          const start = i;
          while (text[i] === '`') i++;
          const list = runs.get(i - start);
          if (list) list.push(start);
          else runs.set(i - start, [start]);
        } else {
          i++;
        }
      }
      this.backtickRuns = runs;
    }
    const positions = this.backtickRuns.get(length);
    if (!positions) return -1;
    // the parser only moves forward: the cursor of each length only moves forward too
    let cursor = this.backtickCursors.get(length) ?? 0;
    while (cursor < positions.length && positions[cursor] < from) cursor++;
    this.backtickCursors.set(length, cursor);
    return cursor < positions.length ? positions[cursor] : -1;
  }

  private parseDelimiterRun(char: string): void {
    const text = this.text;
    const start = this.pos;
    let end = start;
    while (text[end] === char) end++;
    const { canOpen, canClose } = this.flanking(start, end, char === '_');
    this.pushDelimiter(char, start, end, canOpen, canClose);
    this.pos = end;
  }

  private parseTildes(): void {
    const text = this.text;
    const start = this.pos;
    let end = start;
    while (text[end] === '~') end++;
    if (end - start === 2) {
      const { canOpen, canClose } = this.flanking(start, end, false);
      this.pushDelimiter('~', start, end, canOpen, canClose);
    } else {
      this.addText(text.slice(start, end));
    }
    this.pos = end;
  }

  private flanking(start: number, end: number, underscore: boolean): { canOpen: boolean; canClose: boolean } {
    const before = start === 0 ? '\n' : this.text[start - 1];
    const after = end >= this.text.length ? '\n' : this.text[end];
    const whitespaceBefore = isWhitespace(before);
    const whitespaceAfter = isWhitespace(after);
    const punctuationBefore = isPunctuation(before);
    const punctuationAfter = isPunctuation(after);
    const left = !whitespaceAfter && (!punctuationAfter || whitespaceBefore || punctuationBefore);
    const right = !whitespaceBefore && (!punctuationBefore || whitespaceAfter || punctuationAfter);
    if (underscore) {
      return {
        canOpen: left && (!right || punctuationBefore),
        canClose: right && (!left || punctuationAfter),
      };
    }
    return { canOpen: left, canClose: right };
  }

  private pushDelimiter(char: string, start: number, end: number, canOpen: boolean, canClose: boolean): void {
    const node = new Node('text', this.text.slice(start, end));
    node.locked = true;
    this.append(node);
    if (!canOpen && !canClose) return;
    const delimiter: Delimiter = {
      node,
      char,
      length: end - start,
      origLength: end - start,
      canOpen,
      canClose,
      prev: this.delimiterTop,
      next: null,
    };
    if (this.delimiterTop) this.delimiterTop.next = delimiter;
    this.delimiterTop = delimiter;
  }

  private pushBracket(image: boolean): void {
    const node = new Node('text', image ? '![' : '[');
    node.locked = true;
    this.append(node);
    this.bracketTop = { node, prevDelimiter: this.delimiterTop, image, active: true, prev: this.bracketTop };
    this.pos += image ? 2 : 1;
  }

  private parseCloseBracket(): void {
    this.pos++;
    const opener = this.bracketTop;
    if (!opener) {
      this.addText(']');
      return;
    }
    this.bracketTop = opener.prev;
    const tail = opener.active ? this.parseLinkTail(this.pos) : null;
    if (!tail) {
      this.addText(']');
      return;
    }
    // the emphasis inside the link text first, while all the nodes are still in the root
    this.processEmphasis(opener.prevDelimiter);
    const link = new Node('link');
    const { allowed, external } = classifyUrl(tail.url);
    link.url = tail.url;
    link.title = tail.title;
    link.allowed = allowed;
    link.external = external;
    link.image = opener.image;
    const first = opener.node.next;
    if (first) {
      link.first = first;
      link.last = this.root.last;
      first.prev = null;
      opener.node.next = null;
      this.root.last = opener.node;
    }
    this.unlink(opener.node);
    this.append(link);
    if (!opener.image) {
      // a link cannot contain another link: the brackets before can no longer open one. A bracket already inactive
      // means that all the brackets before it are inactive too
      let bracket = this.bracketTop;
      while (bracket && bracket.active) {
        bracket.active = false;
        bracket = bracket.prev;
      }
    }
    this.pos = tail.end;
  }

  private parseLinkTail(start: number): LinkTail | null {
    const text = this.text;
    const len = text.length;
    if (text[start] !== '(') return null;
    let i = this.skipSpaces(start + 1);
    let url: string;
    if (text[i] === '<') {
      let j = i + 1;
      while (j < len && text[j] !== '>' && text[j] !== '<' && text[j] !== '\n') {
        j += text[j] === '\\' ? 2 : 1;
      }
      if (text[j] !== '>') return null;
      url = unescape(text.slice(i + 1, j));
      i = j + 1;
    } else {
      let depth = 0;
      let j = i;
      while (j < len) {
        const c = text[j];
        if (c === '\\' && j + 1 < len && ASCII_PUNCTUATION.includes(text[j + 1])) {
          j += 2;
          continue;
        }
        if (c === '(') {
          depth++;
          if (depth > MAX_LINK_PARENS) return null;
        } else if (c === ')') {
          if (depth === 0) break;
          depth--;
        } else if (c <= ' ' || c === '\u007f') {
          break;
        }
        j++;
      }
      if (j >= len || depth !== 0) return null;
      url = unescape(text.slice(i, j));
      i = j;
    }
    const afterUrl = i;
    i = this.skipSpaces(i);
    let title: string | undefined;
    const quote = text[i];
    if (i > afterUrl && (quote === '"' || quote === "'" || quote === '(')) {
      const close = quote === '(' ? ')' : quote;
      let j = i + 1;
      while (j < len && text[j] !== close) {
        if (close === ')' && text[j] === '(') return null;
        j += text[j] === '\\' ? 2 : 1;
      }
      if (j >= len) return null;
      title = unescape(text.slice(i + 1, j));
      i = this.skipSpaces(j + 1);
    }
    if (text[i] !== ')') return null;
    return { url, title, end: i + 1 };
  }

  private skipSpaces(start: number): number {
    const text = this.text;
    let i = start;
    let newline = false;
    while (i < text.length) {
      const c = text[i];
      if (c === ' ' || c === '\t') {
        i++;
      } else if (c === '\n' && !newline) {
        newline = true;
        i++;
      } else {
        break;
      }
    }
    return i;
  }

  private parseAngleAutolink(): void {
    const text = this.text;
    let j = this.pos + 1;
    while (j < text.length && text[j] !== '>' && text[j] !== '<' && text[j] > ' ') j++;
    if (text[j] === '>') {
      const url = text.slice(this.pos + 1, j);
      const { allowed, external } = classifyUrl(url);
      if (allowed && external) {
        this.appendAutolink(url);
        this.pos = j + 1;
        return;
      }
    }
    this.addText('<');
    this.pos++;
  }

  private parseBareUrl(): boolean {
    const text = this.text;
    const start = this.pos;
    if (start > 0 && isAlphanumeric(text[start - 1])) return false;
    const head = text.slice(start, start + 8).toLowerCase();
    const prefix = head.startsWith('https://') ? 8 : head.startsWith('http://') ? 7 : 0;
    if (prefix === 0) return false;
    let end = start + prefix;
    let opens = 0;
    let closes = 0;
    while (end < text.length && !isUrlStop(text[end])) {
      if (text[end] === '(') opens++;
      else if (text[end] === ')') closes++;
      end++;
    }
    // trailing punctuation is not part of the URL, nor a closing parenthesis without its opening one
    while (end > start + prefix) {
      const c = text[end - 1];
      if ('.,;:!?*_~\'"'.includes(c)) {
        end--;
      } else if (c === ')' && closes > opens) {
        closes--;
        end--;
      } else {
        break;
      }
    }
    if (end === start + prefix) return false;
    this.appendAutolink(text.slice(start, end));
    this.pos = end;
    return true;
  }

  private appendAutolink(url: string): void {
    const link = new Node('link');
    link.url = url;
    link.allowed = true;
    link.external = true;
    const label = new Node('text', url);
    link.first = label;
    link.last = label;
    this.append(link);
  }

  // the "process emphasis" procedure of CommonMark, linear thanks to the openers bottoms
  private processEmphasis(stackBottom: Delimiter | null): void {
    if (this.delimiterTop === stackBottom) return;
    let closer = this.delimiterTop;
    while (closer && closer.prev !== stackBottom) closer = closer.prev;
    const openersBottom = new Map<string, Delimiter | null>();
    while (closer) {
      if (!closer.canClose) {
        closer = closer.next;
        continue;
      }
      const key = `${closer.char}${closer.canOpen ? 1 : 0}${closer.origLength % 3}`;
      const bottom = openersBottom.has(key) ? openersBottom.get(key) : stackBottom;
      let opener: Delimiter | null = closer.prev;
      let found = false;
      while (opener && opener !== stackBottom && opener !== bottom) {
        if (opener.char === closer.char && opener.canOpen) {
          const odd =
            closer.char !== '~' &&
            (closer.canOpen || opener.canClose) &&
            (opener.origLength + closer.origLength) % 3 === 0 &&
            !(opener.origLength % 3 === 0 && closer.origLength % 3 === 0);
          if (!odd) {
            found = true;
            break;
          }
        }
        opener = opener.prev;
      }
      if (found && opener) {
        let use: number;
        let kind: NodeKind;
        if (closer.char === '~') {
          use = 2;
          kind = 'delete';
        } else {
          use = opener.length >= 2 && closer.length >= 2 ? 2 : 1;
          kind = use === 2 ? 'strong' : 'emphasis';
        }
        opener.length -= use;
        closer.length -= use;
        opener.node.value = opener.node.value.slice(0, opener.length);
        closer.node.value = closer.node.value.slice(0, closer.length);
        this.wrap(opener.node, closer.node, kind);
        // the delimiters between the opener and the closer can no longer match
        opener.next = closer;
        closer.prev = opener;
        if (opener.length === 0) {
          this.unlink(opener.node);
          this.removeDelimiter(opener);
        }
        if (closer.length === 0) {
          this.unlink(closer.node);
          const next: Delimiter | null = closer.next;
          this.removeDelimiter(closer);
          closer = next;
        }
      } else {
        const next: Delimiter | null = closer.next;
        openersBottom.set(key, closer.prev);
        if (!closer.canOpen) this.removeDelimiter(closer);
        closer = next;
      }
    }
    while (this.delimiterTop && this.delimiterTop !== stackBottom) {
      this.removeDelimiter(this.delimiterTop);
    }
  }

  private wrap(opener: Node, closer: Node, kind: NodeKind): void {
    const wrapper = new Node(kind);
    const first = opener.next;
    const last = closer.prev;
    if (first && last && first !== closer) {
      wrapper.first = first;
      wrapper.last = last;
      first.prev = null;
      last.next = null;
    }
    opener.next = wrapper;
    wrapper.prev = opener;
    wrapper.next = closer;
    closer.prev = wrapper;
  }

  private removeDelimiter(delimiter: Delimiter): void {
    if (delimiter.prev) delimiter.prev.next = delimiter.next;
    if (delimiter.next) delimiter.next.prev = delimiter.prev;
    if (this.delimiterTop === delimiter) this.delimiterTop = delimiter.prev;
  }

  // removes a node of the root list
  private unlink(node: Node): void {
    if (node.prev) node.prev.next = node.next;
    else this.root.first = node.next;
    if (node.next) node.next.prev = node.prev;
    else this.root.last = node.prev;
    node.prev = null;
    node.next = null;
  }

  private append(node: Node): void {
    const last = this.root.last;
    if (last) {
      last.next = node;
      node.prev = last;
    } else {
      this.root.first = node;
    }
    this.root.last = node;
  }

  private addText(value: string): void {
    const last = this.root.last;
    if (last && last.kind === 'text' && !last.locked) {
      last.value += value;
    } else {
      this.append(new Node('text', value));
    }
  }
}

const isSpecial = (c: string): boolean =>
  c === '\n' ||
  c === '\\' ||
  c === '`' ||
  c === '*' ||
  c === '_' ||
  c === '~' ||
  c === '[' ||
  c === ']' ||
  c === '!' ||
  c === '<' ||
  c === 'h' ||
  c === 'H';

const pushText = (out: MarkdownInline[], value: string): void => {
  if (value === '') return;
  const last = out[out.length - 1];
  if (last && last.type === 'text') {
    last.value += value;
  } else {
    out.push({ type: 'text', value });
  }
};

// the text of a subtree, without recursion
const textContent = (node: Node): string => {
  let result = '';
  const stack: Node[] = [node];
  while (stack.length > 0) {
    const current = stack.pop() as Node;
    if (current.kind === 'text' || current.kind === 'inlineCode') {
      result += current.value;
    } else if (current.kind === 'break') {
      result += ' ';
    } else {
      const children: Node[] = [];
      for (let child = current.first; child; child = child.next) children.push(child);
      for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
    }
  }
  return result;
};

const convert = (first: Node | null, depth: number, inLink: boolean): MarkdownInline[] => {
  const out: MarkdownInline[] = [];
  for (let node = first; node; node = node.next) {
    switch (node.kind) {
      case 'text':
        pushText(out, node.value);
        break;
      case 'break':
        out.push({ type: 'break' });
        break;
      case 'inlineCode':
        out.push({ type: 'inlineCode', value: node.value });
        break;
      case 'strong':
      case 'emphasis':
      case 'delete':
        if (depth >= MAX_INLINE_DEPTH) {
          pushText(out, textContent(node));
        } else {
          out.push({ type: node.kind, children: convert(node.first, depth + 1, inLink) });
        }
        break;
      case 'link': {
        if (depth >= MAX_INLINE_DEPTH) {
          pushText(out, textContent(node));
          break;
        }
        let children = convert(node.first, depth + 1, true);
        if (node.image && children.length === 0 && node.allowed) {
          children = [{ type: 'text', value: node.url }];
        }
        if (node.allowed && !inLink) {
          out.push({ type: 'link', url: node.url, title: node.title, external: node.external, children });
        } else {
          // a refused URL or a link inside a link: the text only
          for (const child of children) {
            if (child.type === 'text') pushText(out, child.value);
            else out.push(child);
          }
        }
        break;
      }
      default:
        break;
    }
  }
  return out;
};

/**
 * Parses the inline content of a block (emphasis, code, links, line breaks)
 */
export const parseInline = (text: string): MarkdownInline[] => {
  return new InlineParser(text).parse();
};

/*
 * ---------------------------------------------------------------------------------------------------------------------
 * Block parser
 * ---------------------------------------------------------------------------------------------------------------------
 */

type Fence = { indent: number; char: string; length: number; info: string };

type ListMarker = {
  indent: number;
  ordered: boolean;
  // the bullet character, or the delimiter of an ordered list (`.` or `)`)
  bullet: string;
  start: number;
  contentOffset: number;
  empty: boolean;
};

const isBlank = (line: string): boolean => line.trim() === '';

const indentOf = (line: string): number => {
  let i = 0;
  while (line[i] === ' ') i++;
  return i;
};

const removeIndent = (line: string, max: number): string => {
  let i = 0;
  while (i < max && line[i] === ' ') i++;
  return line.slice(i);
};

// tabs of the indentation become spaces (tab stops of 4 columns)
const expandTabs = (line: string): string => {
  if (!line.startsWith('\t') && !line.startsWith(' ')) return line;
  let i = 0;
  let column = 0;
  while (i < line.length && (line[i] === ' ' || line[i] === '\t')) {
    column = line[i] === '\t' ? column + 4 - (column % 4) : column + 1;
    i++;
  }
  return i === column ? line : ' '.repeat(column) + line.slice(i);
};

const parseFenceOpen = (line: string): Fence | null => {
  const indent = indentOf(line);
  const char = line[indent];
  if (char !== '`' && char !== '~') return null;
  let j = indent;
  while (line[j] === char) j++;
  const length = j - indent;
  if (length < 3) return null;
  const info = line.slice(j).trim();
  if (char === '`' && info.includes('`')) return null;
  return { indent, char, length, info };
};

const isFenceClose = (line: string, fence: Fence): boolean => {
  const indent = indentOf(line);
  let j = indent;
  while (line[j] === fence.char) j++;
  return j - indent >= fence.length && line.slice(j).trim() === '';
};

const parseHeading = (line: string): { level: number; text: string } | null => {
  const indent = indentOf(line);
  let j = indent;
  while (line[j] === '#' && j - indent < 7) j++;
  const level = j - indent;
  if (level < 1 || level > 6) return null;
  if (j < line.length && line[j] !== ' ' && line[j] !== '\t') return null;
  let text = line.slice(j).trim();
  // optional closing sequence
  let k = text.length;
  while (k > 0 && text[k - 1] === '#') k--;
  if (k < text.length && (k === 0 || text[k - 1] === ' ' || text[k - 1] === '\t')) {
    text = text.slice(0, k).trim();
  }
  return { level, text };
};

const isThematicBreak = (line: string): boolean => {
  const trimmed = line.trim();
  if (trimmed.length < 3) return false;
  const char = trimmed[0];
  if (char !== '-' && char !== '*' && char !== '_') return false;
  let count = 0;
  for (let i = 0; i < trimmed.length; i++) {
    const c = trimmed[i];
    if (c === char) count++;
    else if (c !== ' ' && c !== '\t') return false;
  }
  return count >= 3;
};

const isBlockquoteStart = (line: string): boolean => line[indentOf(line)] === '>';

const parseListMarker = (line: string): ListMarker | null => {
  const indent = indentOf(line);
  let j = indent;
  const c = line[j];
  let ordered = false;
  let start = 1;
  let bullet: string;
  if (c === '-' || c === '*' || c === '+') {
    bullet = c;
    j++;
  } else {
    while (j - indent < 10 && isDigit(line[j])) j++;
    const digits = j - indent;
    if (digits === 0 || digits > 9) return null;
    const delimiter = line[j];
    if (delimiter !== '.' && delimiter !== ')') return null;
    ordered = true;
    start = parseInt(line.slice(indent, j), 10);
    bullet = delimiter;
    j++;
  }
  if (j < line.length && line[j] !== ' ' && line[j] !== '\t') return null;
  let k = j;
  while (k < line.length && (line[k] === ' ' || line[k] === '\t')) k++;
  const empty = k >= line.length;
  const contentOffset = empty || k - j > 4 ? j + 1 : k;
  return { indent, ordered, bullet, start, contentOffset, empty };
};

const splitRow = (line: string): string[] => {
  let row = line.trim();
  if (row.startsWith('|')) row = row.slice(1);
  if (row.endsWith('|') && !row.endsWith('\\|')) row = row.slice(0, -1);
  const cells: string[] = [];
  let start = 0;
  let cell = '';
  for (let i = 0; i < row.length; i++) {
    const c = row[i];
    if (c === '\\' && row[i + 1] === '|') {
      cell += row.slice(start, i) + '|';
      i++;
      start = i + 1;
    } else if (c === '|') {
      cells.push((cell + row.slice(start, i)).trim());
      cell = '';
      start = i + 1;
    }
  }
  cells.push((cell + row.slice(start)).trim());
  return cells;
};

const parseDelimiterRow = (line: string): MarkdownAlign[] | null => {
  if (!line.includes('|') || !line.includes('-')) return null;
  const cells = splitRow(line);
  const align: MarkdownAlign[] = [];
  for (const cell of cells) {
    if (!DELIMITER_CELL.test(cell)) return null;
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    align.push(left && right ? 'center' : right ? 'right' : left ? 'left' : null);
  }
  return align;
};

const parseTableStart = (lines: string[], i: number): { header: string[]; align: MarkdownAlign[] } | null => {
  if (i + 1 >= lines.length || !lines[i].includes('|')) return null;
  const align = parseDelimiterRow(lines[i + 1]);
  if (!align) return null;
  const header = splitRow(lines[i]);
  if (header.length !== align.length) return null;
  return { header, align };
};

// a line that ends a paragraph (and that is not a lazy continuation)
const interruptsParagraph = (lines: string[], i: number): boolean => {
  const line = lines[i];
  if (parseFenceOpen(line) || parseHeading(line) || isThematicBreak(line) || isBlockquoteStart(line)) {
    return true;
  }
  const marker = parseListMarker(line);
  if (marker && !marker.empty && (!marker.ordered || marker.start === 1)) return true;
  return parseTableStart(lines, i) !== null;
};

// can a line continue the paragraph that ends with this line?
const isParagraphLine = (line: string): boolean =>
  !isBlank(line) && !parseHeading(line) && !isThematicBreak(line) && !parseFenceOpen(line);

const textBlocks = (lines: string[]): MarkdownBlock[] => {
  const text = lines
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join('\n');
  return text === '' ? [] : [{ type: 'paragraph', children: parseInline(text) }];
};

const parseChildren = (lines: string[], depth: number): MarkdownBlock[] => {
  return depth >= MAX_BLOCK_DEPTH ? textBlocks(lines) : parseBlocks(lines, depth + 1);
};

const parseCode = (lines: string[], i: number, fence: Fence, blocks: MarkdownBlock[]): number => {
  const value: string[] = [];
  let j = i + 1;
  let closed = false;
  while (j < lines.length) {
    if (isFenceClose(lines[j], fence)) {
      closed = true;
      j++;
      break;
    }
    value.push(removeIndent(lines[j], fence.indent));
    j++;
  }
  const lang = fence.info.split(/\s/, 1)[0];
  blocks.push({
    type: 'code',
    lang: lang && CODE_LANG.test(lang) ? lang : undefined,
    value: value.join('\n'),
    closed,
  });
  return j;
};

const parseBlockquote = (lines: string[], i: number, depth: number, blocks: MarkdownBlock[]): number => {
  const inner: string[] = [];
  let fence: Fence | null = null;
  let j = i;
  while (j < lines.length) {
    const line = lines[j];
    const indent = indentOf(line);
    let content: string;
    if (line[indent] === '>') {
      content = line.slice(indent + 1);
      if (content[0] === ' ') content = content.slice(1);
    } else {
      const prev = inner[inner.length - 1];
      // lazy continuation of a paragraph
      if (fence || isBlank(line) || !isParagraphLine(prev) || interruptsParagraph(lines, j)) break;
      content = line;
    }
    inner.push(content);
    if (fence) {
      if (isFenceClose(content, fence)) fence = null;
    } else {
      fence = parseFenceOpen(content);
    }
    j++;
  }
  blocks.push({ type: 'blockquote', children: parseChildren(inner, depth) });
  return j;
};

const parseList = (lines: string[], i: number, first: ListMarker, depth: number, blocks: MarkdownBlock[]): number => {
  const list: MarkdownList = {
    type: 'list',
    ordered: first.ordered,
    start: first.ordered ? first.start : undefined,
    loose: false,
    items: [],
  };
  let marker = first;
  let j = i;
  for (;;) {
    // lines indented by 2 spaces belong to the item, even when its content starts further (`1. `, `10. `)
    const threshold = Math.min(marker.contentOffset, marker.indent + 2);
    const itemLines = [lines[j].slice(marker.contentOffset)];
    let fence = parseFenceOpen(itemLines[0]);
    let blankBefore = false;
    j++;
    while (j < lines.length) {
      const line = lines[j];
      const indent = indentOf(line);
      if (fence) {
        // an open code block keeps its lines, whatever their indentation
        const content = line.slice(Math.min(indent, marker.contentOffset));
        itemLines.push(content);
        if (isFenceClose(content, fence)) fence = null;
        j++;
        continue;
      }
      if (isBlank(line)) {
        let k = j + 1;
        while (k < lines.length && isBlank(lines[k])) k++;
        if (k >= lines.length || indentOf(lines[k]) < threshold) break;
        for (; j < k; j++) itemLines.push('');
        blankBefore = true;
        continue;
      }
      let content: string;
      if (indent >= threshold) {
        content = line.slice(Math.min(indent, marker.contentOffset));
        if (blankBefore && indentOf(content) === 0 && !parseListMarker(content)) {
          // a second block of the item, after a blank line
          list.loose = true;
        }
      } else if (
        !blankBefore &&
        isParagraphLine(itemLines[itemLines.length - 1]) &&
        !parseListMarker(line) &&
        !interruptsParagraph(lines, j)
      ) {
        // lazy continuation
        content = line;
      } else {
        break;
      }
      blankBefore = false;
      itemLines.push(content);
      fence = parseFenceOpen(content);
      j++;
    }
    list.items.push({ children: parseChildren(itemLines, depth) });

    let k = j;
    while (k < lines.length && isBlank(lines[k])) k++;
    if (k >= lines.length || isThematicBreak(lines[k])) break;
    const next = parseListMarker(lines[k]);
    if (!next || next.ordered !== marker.ordered || next.bullet !== marker.bullet) break;
    if (k > j) list.loose = true;
    j = k;
    marker = next;
  }
  blocks.push(list);
  return j;
};

const parseTable = (
  lines: string[],
  i: number,
  start: { header: string[]; align: MarkdownAlign[] },
  blocks: MarkdownBlock[],
): number => {
  const columns = start.align.length;
  const table: MarkdownTable = {
    type: 'table',
    align: start.align,
    header: start.header.map((cell) => parseInline(cell)),
    rows: [],
  };
  let j = i + 2;
  while (j < lines.length) {
    const line = lines[j];
    if (isBlank(line) || !line.includes('|')) break;
    if (parseFenceOpen(line) || parseHeading(line) || isBlockquoteStart(line) || parseListMarker(line)) break;
    const cells = splitRow(line);
    const row: MarkdownInline[][] = [];
    for (let c = 0; c < columns; c++) {
      row.push(parseInline(cells[c] ?? ''));
    }
    table.rows.push(row);
    j++;
  }
  blocks.push(table);
  return j;
};

const parseParagraph = (lines: string[], i: number, blocks: MarkdownBlock[]): number => {
  const parts = [lines[i].trim()];
  let j = i + 1;
  while (j < lines.length && !isBlank(lines[j]) && !interruptsParagraph(lines, j)) {
    parts.push(lines[j].trim());
    j++;
  }
  blocks.push({ type: 'paragraph', children: parseInline(parts.join('\n')) });
  return j;
};

const parseBlocks = (lines: string[], depth: number): MarkdownBlock[] => {
  const blocks: MarkdownBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i++;
      continue;
    }
    const fence = parseFenceOpen(line);
    if (fence) {
      i = parseCode(lines, i, fence, blocks);
      continue;
    }
    const heading = parseHeading(line);
    if (heading) {
      blocks.push({
        type: 'heading',
        level: heading.level as 1 | 2 | 3 | 4 | 5 | 6,
        children: parseInline(heading.text),
      });
      i++;
      continue;
    }
    if (isThematicBreak(line)) {
      blocks.push({ type: 'thematicBreak' });
      i++;
      continue;
    }
    if (isBlockquoteStart(line)) {
      i = parseBlockquote(lines, i, depth, blocks);
      continue;
    }
    const marker = parseListMarker(line);
    if (marker) {
      i = parseList(lines, i, marker, depth, blocks);
      continue;
    }
    const table = parseTableStart(lines, i);
    if (table) {
      i = parseTable(lines, i, table, blocks);
      continue;
    }
    i = parseParagraph(lines, i, blocks);
  }
  return blocks;
};

/**
 * Parses a Markdown text into a tree of blocks. Never fails: any input gives a tree, and raw HTML stays text.
 * With `streaming`, the last line is ignored until more text arrives when it only contains the beginning of a block
 * marker (`-`, `#`, `` ` ``, `|---`, `1.`, ...) or when it looks like a table header without its delimiter row
 */
export const parseMarkdown = (content: string, options: MarkdownParseOptions = {}): MarkdownBlock[] => {
  const lines = content.split(LINE_SEPARATOR);
  if (options.streaming) {
    const last = lines[lines.length - 1].trim();
    if (last !== '' && PARTIAL_MARKER.test(last)) lines.pop();
    // a table header waiting for its delimiter row
    let k = lines.length - 1;
    if (k >= 0 && isBlank(lines[k])) k--;
    if (k >= 0 && lines[k].trimStart().startsWith('|') && (k === 0 || !lines[k - 1].includes('|'))) {
      lines.splice(k, 1);
    }
  }
  return parseBlocks(lines.map(expandTabs), 0);
};
