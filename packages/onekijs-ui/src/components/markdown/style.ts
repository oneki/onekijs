import { css } from 'styled-components';
import { backgroundColor } from '../../styles/background';
import {
  borderColor,
  borderLeftColor,
  borderLeftStyle,
  borderLeftWidth,
  borderRadius,
  borderStyle,
  borderTopColor,
  borderTopStyle,
  borderTopWidth,
  borderWidth,
} from '../../styles/border';
import { listStylePosition, listStyleType } from '../../styles/list';
import { overflowX } from '../../styles/overflow';
import { maxWidth } from '../../styles/size';
import {
  margin,
  marginBottom,
  marginLeft,
  marginTop,
  marginY,
  padding,
  paddingLeft,
  paddingX,
  paddingY,
} from '../../styles/spacing';
import { borderCollapse } from '../../styles/table';
import { ComponentStyle } from '../../styles/typings';
import {
  color,
  fontFamily,
  fontSize,
  fontStyle,
  fontWeight,
  lineHeight,
  overflowWrap,
  textAlign,
  textDecorationLine,
  whiteSpace,
} from '../../styles/typography';
import { MarkdownProps } from './typings';

/**
 * The style of the `Markdown` component. Everything is scoped under `.o-markdown`
 */
export const markdownStyle: ComponentStyle<MarkdownProps> = () => {
  return css`
    ${lineHeight('md')}
    ${overflowWrap('break-word')}

    & > :first-child {
      ${marginTop(0)}
    }
    & > :last-child {
      ${marginBottom(0)}
    }

    p,
    ul,
    ol,
    blockquote,
    pre,
    .o-markdown-table {
      ${marginTop(0)}
      ${marginBottom('md')}
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      ${marginTop('lg')}
      ${marginBottom('sm')}
      ${fontWeight('semibold')}
      ${lineHeight('xs')}
    }
    h1 {
      ${fontSize('xl')}
    }
    h2 {
      ${fontSize('lg')}
    }
    h3,
    h4,
    h5,
    h6 {
      ${fontSize('md')}
    }

    ul,
    ol {
      ${paddingLeft('2xl')}
      ${listStylePosition('outside')}
    }
    ul {
      ${listStyleType('disc')}
    }
    ol {
      ${listStyleType('decimal')}
    }
    li + li {
      ${marginTop('2xs')}
    }
    li > ul,
    li > ol {
      ${marginTop('2xs')}
      ${marginBottom(0)}
    }
    li > p {
      ${marginBottom('sm')}
    }

    strong {
      ${fontWeight('semibold')}
    }
    em {
      ${fontStyle('italic')}
    }
    del {
      ${textDecorationLine('line-through')}
    }

    a {
      ${color('primary')}
      ${textDecorationLine('underline')}
    }

    code {
      ${fontFamily('mono')}
      font-size: 0.875em;
      ${backgroundColor('lightest')}
      ${borderRadius('sm')}
      padding: 0.125em 0.375em;
    }

    pre {
      ${fontFamily('mono')}
      ${backgroundColor('lightest')}
      ${borderWidth(1)}
      ${borderStyle('solid')}
      ${borderColor('lighter')}
      ${borderRadius('sm')}
      ${padding('md')}
      ${overflowX('auto')}
      ${whiteSpace('pre')}
      ${overflowWrap('normal')}
      code {
        ${backgroundColor('transparent')}
        ${borderRadius(0)}
        ${padding(0)}
        font-size: 0.875em;
      }
    }

    blockquote {
      ${marginLeft(0)}
      ${paddingLeft('md')}
      ${borderLeftWidth(4)}
      ${borderLeftStyle('solid')}
      ${borderLeftColor('light')}
      ${color('dark')}
    }

    hr {
      ${margin(0)}
      ${marginY('lg')}
      ${borderWidth(0)}
      ${borderTopWidth(1)}
      ${borderTopStyle('solid')}
      ${borderTopColor('lighter')}
    }

    .o-markdown-table {
      ${maxWidth('100%')}
      ${overflowX('auto')}
    }
    table {
      ${borderCollapse('collapse')}
    }
    th,
    td {
      ${borderWidth(1)}
      ${borderStyle('solid')}
      ${borderColor('lighter')}
      ${paddingY('xs')}
      ${paddingX('sm')}
      ${textAlign('left')}
    }
    th {
      ${backgroundColor('lightest')}
      ${fontWeight('semibold')}
    }
  `;
};
