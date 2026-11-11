import { css, keyframes } from 'styled-components';
import { alignItems, alignSelf, gap, justifyContent } from '../../styles/alignment';
import { backgroundColor } from '../../styles/background';
import {
  borderBottomWidth,
  borderColor,
  borderRadius,
  borderStyle,
  borderTopWidth,
  borderWidth,
} from '../../styles/border';
import { display } from '../../styles/display';
import { flex, flexDirection, flexWrap } from '../../styles/flex';
import { cursor, outlineColor, outlineOffset, outlineStyle, outlineWidth, resize } from '../../styles/interactivity';
import { overflowX, overflowY } from '../../styles/overflow';
import { height, maxHeight, maxWidth, minHeight, minWidth, width } from '../../styles/size';
import { margin, padding } from '../../styles/spacing';
import { ComponentStyle } from '../../styles/typings';
import { color, fontFamily, fontSize, fontWeight, lineHeight, overflowWrap, textAlign } from '../../styles/typography';
import { ChatProps } from './typings';

const stepIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const blink = keyframes`
  0% { opacity: 1; }
  100% { opacity: 0; }
`;

const focusRing = css`
  ${outlineStyle('solid')}
  ${outlineWidth('2px')}
  ${outlineColor('primary')}
`;

/**
 * The style of the icon buttons of the header of the chat (new conversation, close), applied to the
 * `o-chat-icon-button` class. A `<button className="o-chat-icon-button">` given in `headerActions` gets it; use this
 * style to give the same look to a button outside the chat
 */
export const chatIconButtonStyle = css`
  ${display('grid')}
  ${width('30px')}
  ${height('30px')}
  ${flex('0 0 30px')}
  ${padding(0)}
  ${borderWidth(0)}
  ${borderRadius('6px')}
  ${backgroundColor('transparent')}
  ${color('gray-600')}
  ${cursor('pointer')}
  place-items: center;

  &:hover {
    ${backgroundColor('gray-200')}
    ${color('gray-800')}
  }
  &:focus-visible {
    ${focusRing}
    ${outlineOffset('1px')}
  }
`;

/**
 * The style of the `Chat` component. Everything is scoped under `.o-chat`. The chat fills its container: the
 * application decides where it sits and how wide it is
 */
export const chatStyle: ComponentStyle<ChatProps> = () => {
  return css`
    ${display('flex')}
    ${flexDirection('column')}
    ${height('100%')}
    ${minHeight(0)}
    ${minWidth(0)}
    ${backgroundColor('background')}
    ${color('gray-800')}
    ${fontSize('14px')}
    ${lineHeight('1.5')}
    ${overflowWrap('anywhere')}
    box-sizing: border-box;

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .o-chat-mark {
      ${display('grid')}
      ${width('28px')}
      ${height('28px')}
      ${flex('0 0 28px')}
      ${borderRadius('50%')}
      ${backgroundColor('primary')}
      ${color('white')}
      place-items: center;
    }
    .o-chat-mark-large {
      ${width('38px')}
      ${height('38px')}
      ${flex('0 0 38px')}
      ${backgroundColor('blue-100')}
      ${color('primary')}
    }

    /* Header */
    .o-chat-header {
      ${display('flex')}
      ${alignItems('center')}
      ${gap('10px')}
      ${padding('10px 10px 10px 14px')}
      ${flex('0 0 auto')}
      ${borderWidth(0)}
      ${borderBottomWidth('1px')}
      ${borderStyle('solid')}
      ${borderColor('gray-300')}
    }
    .o-chat-header-titles {
      ${display('flex')}
      ${flexDirection('column')}
      ${minWidth(0)}
      ${flex('1 1 auto')}
    }
    .o-chat-title {
      ${fontSize('14px')}
      ${fontWeight('semibold')}
    }
    .o-chat-context {
      ${display('inline-flex')}
      ${alignItems('center')}
      ${gap('5px')}
      ${fontSize('11.5px')}
      ${color('gray-600')}
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &::before {
        content: '';
        width: 6px;
        height: 6px;
        flex: 0 0 6px;
        border-radius: 50%;
        ${backgroundColor('primary')}
      }
    }
    .o-chat-header-actions {
      ${display('flex')}
      ${alignItems('center')}
      ${gap('10px')}
      ${flex('0 0 auto')}
    }
    .o-chat-icon-button {
      ${chatIconButtonStyle}
    }

    /* Conversation */
    .o-chat-body {
      ${display('flex')}
      ${flexDirection('column')}
      ${flex('1 1 auto')}
      ${minHeight(0)}
      ${overflowY('auto')}
      ${overflowX('hidden')}
      ${padding('18px 16px 24px')}
    }
    .o-chat-content {
      ${display('flex')}
      ${flexDirection('column')}
      ${flex('1 0 auto')}
      ${minWidth(0)}
    }
    .o-chat-content-empty {
      ${justifyContent('flex-end')}
    }
    .o-chat-messages {
      ${display('flex')}
      ${flexDirection('column')}
      ${gap('16px')}
      ${minWidth(0)}
    }
    .o-chat-user {
      ${alignSelf('flex-end')}
      ${maxWidth('86%')}
      ${padding('9px 13px')}
      ${borderRadius('16px 16px 4px 16px')}
      ${backgroundColor('blue-100')}
      ${color('gray-800')}
      ${fontSize('13.5px')}
      ${overflowWrap('anywhere')}
      white-space: pre-wrap;
      animation: ${stepIn} 0.3s ease both;
    }
    .o-chat-assistant {
      ${display('flex')}
      ${flexDirection('column')}
      ${gap('8px')}
      ${minWidth(0)}
    }
    .o-chat-name {
      ${display('flex')}
      ${alignItems('baseline')}
      ${gap('8px')}
      ${minHeight('17px')}
      ${fontSize('11.5px')}
      ${fontWeight('semibold')}
      ${color('primary')}
    }
    .o-chat-clock {
      ${fontFamily('mono')}
      ${fontWeight('normal')}
      ${color('gray-600')}
      font-variant-numeric: tabular-nums;
    }
    .o-chat-assistant-content {
      ${display('flex')}
      ${flexDirection('column')}
      ${gap('12px')}
      ${minWidth(0)}
    }
    .o-chat-answer {
      ${display('flex')}
      ${flexDirection('column')}
      ${gap('8px')}
      ${minWidth(0)}
      ${fontSize('13.5px')}
      ${lineHeight('1.6')}
      ${overflowWrap('anywhere')}
    }
    .o-chat-stopped {
      ${margin(0)}
      ${color('gray-600')}
      font-style: italic;
    }
    .o-chat-error {
      ${padding('8px 12px')}
      ${borderRadius('6px')}
      ${borderWidth('1px')}
      ${borderStyle('solid')}
      ${borderColor('red-200')}
      ${backgroundColor('red-100')}
      ${color('danger')}
      ${fontSize('13px')}
    }

    /* The caret blinks at the end of the text being displayed */
    .o-chat-answer-caret {
      .o-markdown > :last-child:not(ul):not(ol):not(blockquote):not(.o-markdown-table):not(pre)::after,
      .o-markdown > ul:last-child > li:last-child::after,
      .o-markdown > ol:last-child > li:last-child::after,
      .o-markdown > blockquote:last-child > :last-child::after,
      .o-markdown > .o-markdown-table:last-child::after,
      .o-markdown > pre:last-child::after,
      & > :last-child:not(.o-markdown)::after {
        content: '';
        display: inline-block;
        width: 7px;
        height: 1.05em;
        margin-left: 2px;
        vertical-align: -2px;
        border-radius: 1px;
        ${backgroundColor('primary')}
        animation: ${blink} 1s steps(2) infinite;
      }
    }

    /* Empty state */
    .o-chat-empty {
      ${display('flex')}
      ${flexDirection('column')}
      ${gap('12px')}
      ${minWidth(0)}
    }
    .o-chat-empty-title {
      ${margin(0)}
      ${fontSize('16px')}
      ${fontWeight('semibold')}
      ${lineHeight('1.3')}
      text-wrap: balance;
    }
    .o-chat-empty-subtitle {
      ${margin(0)}
      ${fontSize('12.5px')}
      ${color('gray-600')}
    }
    .o-chat-suggestions {
      ${display('flex')}
      ${flexWrap('wrap')}
      ${gap('8px')}
      ${margin(0)}
      ${padding(0)}
      list-style: none;
    }
    .o-chat-suggestion-item {
      ${maxWidth('100%')}
      animation: ${stepIn} 0.32s cubic-bezier(0.2, 0.7, 0.3, 1) both;
    }
    .o-chat-suggestion {
      ${display('inline-flex')}
      ${alignItems('center')}
      ${gap('7px')}
      ${maxWidth('100%')}
      ${padding('6px 12px 6px 10px')}
      ${borderWidth('1px')}
      ${borderStyle('solid')}
      ${borderColor('gray-400')}
      ${borderRadius('999px')}
      ${backgroundColor('white')}
      ${color('gray-800')}
      ${cursor('pointer')}
      ${textAlign('left')}
      font: inherit;
      font-size: 13px;
      line-height: 1.35;

      &:hover {
        ${borderColor('primary')}
        ${backgroundColor('blue-100')}
      }
      &:focus-visible {
        ${focusRing}
        ${outlineOffset('2px')}
      }
    }
    .o-chat-suggestion-icon {
      ${display('inline-flex')}
      ${flex('0 0 auto')}
      ${color('gray-600')}
    }
    .o-chat-suggestion:hover .o-chat-suggestion-icon {
      ${color('primary')}
    }
    .o-chat-suggestion-danger {
      ${borderColor('red-300')}
      .o-chat-suggestion-icon {
        ${color('danger')}
      }
    }
    .o-chat-suggestion-warning {
      ${borderColor('yellow-400')}
      .o-chat-suggestion-icon {
        ${color('warning')}
      }
    }
    .o-chat-suggestion-info {
      ${borderColor('blue-300')}
      .o-chat-suggestion-icon {
        ${color('info')}
      }
    }
    .o-chat-suggestion-danger:hover,
    .o-chat-suggestion-warning:hover,
    .o-chat-suggestion-info:hover {
      ${borderColor('primary')}
    }

    /* Composer */
    .o-chat-footer {
      ${flex('0 0 auto')}
    }
    .o-chat-composer {
      ${display('flex')}
      ${alignItems('flex-end')}
      ${gap('8px')}
      ${padding('10px 12px')}
      ${borderWidth(0)}
      ${borderTopWidth('1px')}
      ${borderStyle('solid')}
      ${borderColor('gray-300')}
    }
    .o-chat-composer-input {
      ${flex('1 1 auto')}
      ${minWidth(0)}
      ${height('38px')}
      ${minHeight('38px')}
      ${maxHeight('calc(1.4em * 6 + 18px)')}
      ${resize('none')}
      ${padding('8px 10px')}
      ${borderWidth('1px')}
      ${borderStyle('solid')}
      ${borderColor('gray-400')}
      ${borderRadius('6px')}
      ${backgroundColor('white')}
      ${color('gray-800')}
      ${overflowY('auto')}
      font: inherit;
      font-size: 13.5px;
      line-height: 1.4;

      &::placeholder {
        ${color('gray-600')}
      }
      &:focus-visible {
        ${focusRing}
        ${outlineOffset('-1px')}
        ${borderColor('primary')}
      }
      &:disabled {
        ${backgroundColor('gray-100')}
      }
    }
    .o-chat-send {
      ${display('grid')}
      ${width('38px')}
      ${height('38px')}
      ${flex('0 0 38px')}
      ${padding(0)}
      ${borderWidth(0)}
      ${borderRadius('6px')}
      ${backgroundColor('primary')}
      ${color('white')}
      ${cursor('pointer')}
      place-items: center;

      &:hover:not(:disabled) {
        ${backgroundColor('blue-600')}
      }
      &:focus-visible {
        ${focusRing}
        ${outlineOffset('2px')}
      }
      &:disabled {
        ${cursor('not-allowed')}
        opacity: 0.45;
      }
    }
    .o-chat-send-stop {
      ${backgroundColor('gray-800')}

      &:hover:not(:disabled) {
        ${backgroundColor('black')}
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
};
