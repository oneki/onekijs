import { get } from 'onekijs-framework';
import { css, keyframes } from 'styled-components';
import { alignItems } from '../../styles/alignment';
import { backgroundColor } from '../../styles/background';
import { borderColor, borderRadius, borderStyle, borderWidth } from '../../styles/border';
import { display } from '../../styles/display';
import { cursor } from '../../styles/interactivity';
import { ColorKeys, ComponentStyle } from '../../styles/typings';
import { color, fontFamily, fontSize, fontVariantNumeric, fontWeight, lineHeight } from '../../styles/typography';
import { ChatActivityProps } from './components/ActivityComponent';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const shimmer = keyframes`
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
`;
const stepIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;
const popIn = keyframes`
  from { transform: scale(0); }
  to { transform: scale(1); }
`;
const pulse = keyframes`
  0%, 100% { opacity: .35; transform: scale(.8); }
  50% { opacity: 1; transform: scale(1); }
`;
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const fadeOut = keyframes`
  to { opacity: 0; transform: translateY(-4px); }
`;

/**
 * The style of the activity of the assistant (`Activity`). Everything is scoped under `.o-chat-activity`; the steps
 * (`ChatStepComponent`) are styled here too, with the `o-chat-step-` prefix
 */
export const chatActivityStyle: ComponentStyle<ChatActivityProps> = ({ theme }) => {
  // the color of the theme as a CSS value, for the declarations that the helpers cannot write (gradient, outline)
  const raw = (name: string): string =>
    get<any>(theme, `palette.colors.${theme.colors[name as ColorKeys] ?? name}`, name);
  const focusRing = `2px solid ${raw('primary')}`;

  return css`
    ${display('flex')}
    flex-direction: column;
    ${alignItems('flex-start')}
    gap: 6px;
    width: 100%;
    min-width: 0;

    .o-chat-glyph {
      flex: 0 0 auto;
    }

    /* The pill that folds the rail */
    .o-chat-activity-summary {
      ${display('inline-flex')}
      ${alignItems('center')}
      gap: 7px;
      ${fontFamily('mono')}
      font-size: 11.5px;
      ${color('darker')}
      ${backgroundColor('lightest')}
      ${borderWidth(1)}
      ${borderStyle('solid')}
      ${borderColor('lighter')}
      ${borderRadius('full')}
      ${cursor('pointer')}
      padding: 3px 11px 3px 8px;
      animation: ${fadeIn} 0.3s ease;
      ${fontVariantNumeric('tabular-nums')}

      .o-chat-glyph {
        ${color('success')}
      }
      &:hover {
        ${borderColor('gray-300')}
      }
      &:focus-visible {
        outline: ${focusRing};
        outline-offset: 2px;
      }
    }
    .o-chat-activity-summary-warning .o-chat-glyph {
      ${color('warning')}
    }
    .o-chat-activity-failed {
      ${color('red-700')}
    }
    .o-chat-activity-chevron {
      width: 6px;
      height: 6px;
      border-right: 1.5px solid ${raw('dark')};
      border-bottom: 1.5px solid ${raw('dark')};
      transform: translateY(-2px) rotate(45deg);
      transition: transform 0.2s;
    }
    &.o-chat-activity-expanded .o-chat-activity-chevron {
      transform: translateY(1px) rotate(225deg);
    }

    /* The rail: folds with a grid-template-rows transition */
    .o-chat-activity-collapsible {
      display: grid;
      grid-template-rows: 1fr;
      transition:
        grid-template-rows 0.4s ease,
        visibility 0s linear 0s;
      width: 100%;
    }
    .o-chat-activity-inner {
      overflow: hidden;
      min-height: 0;
    }
    &.o-chat-activity-folded .o-chat-activity-collapsible {
      grid-template-rows: 0fr;
      visibility: hidden;
      transition:
        grid-template-rows 0.4s ease,
        visibility 0s linear 0.4s;
    }
    &.o-chat-activity-leaving {
      animation: ${fadeOut} 0.3s ease forwards;
    }

    .o-chat-activity-steps {
      list-style: none;
      margin: 0;
      padding: 2px 0;
      ${display('flex')}
      flex-direction: column;
      gap: 6px;
    }
    .o-chat-activity-item {
      position: relative;
      margin: 0;
      padding: 0;
    }
    &:not(.o-chat-activity-static) .o-chat-activity-item {
      animation: ${stepIn} 0.32s cubic-bezier(0.2, 0.7, 0.3, 1) both;
    }
    /* The connector line between two steps */
    .o-chat-activity-item:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 12.5px;
      top: 29px;
      bottom: -5px;
      width: 1px;
      ${backgroundColor('lighter')}
    }
    .o-chat-activity-result {
      margin: 6px 0 0 36px;
      min-width: 0;
    }

    /* A step */
    .o-chat-step {
      position: relative;
      display: grid;
      grid-template-columns: 26px minmax(0, 1fr) auto;
      gap: 10px;
      align-items: start;
    }
    .o-chat-step-icon {
      position: relative;
      width: 26px;
      height: 26px;
      ${borderRadius('full')}
      ${display('grid')}
      place-items: center;
      ${backgroundColor('lightest')}
      ${borderWidth(1)}
      ${borderStyle('solid')}
      ${borderColor('lighter')}
      ${color('dark')}
      transition: color 0.3s, background-color 0.3s;
    }
    .o-chat-step-active .o-chat-step-icon {
      ${color('primary')}
      ${backgroundColor('white')}
    }
    .o-chat-step-active .o-chat-step-icon::after {
      content: '';
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      border: 1.5px solid transparent;
      border-top-color: ${raw('primary')};
      border-right-color: ${raw('primary')};
      animation: ${spin} 0.9s linear infinite;
    }
    .o-chat-step-error .o-chat-step-icon {
      ${color('danger')}
      ${backgroundColor('red-100')}
      ${borderColor('red-200')}
    }
    .o-chat-step-badge {
      position: absolute;
      right: -4px;
      bottom: -3px;
      width: 13px;
      height: 13px;
      ${borderRadius('full')}
      ${display('grid')}
      place-items: center;
      ${backgroundColor('success')}
      ${color('white')}
      border: 1.5px solid ${raw('white')};
      animation: ${popIn} 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
    }
    .o-chat-step-badge-error {
      ${backgroundColor('danger')}
    }
    .o-chat-step-badge-stopped,
    .o-chat-step-badge-requested {
      ${backgroundColor('dark')}
    }
    &.o-chat-activity-static .o-chat-step-badge {
      animation: none;
    }

    .o-chat-step-body {
      min-width: 0;
      ${display('flex')}
      flex-direction: column;
    }
    .o-chat-step-line {
      min-height: 26px;
      ${display('flex')}
      flex-wrap: wrap;
      ${alignItems('center')}
      column-gap: 5px;
      ${fontSize('sm')}
      ${color('darker')}
    }
    .o-chat-step-active .o-chat-step-line {
      ${color('darkest')}
    }
    .o-chat-step-label {
      ${fontWeight('medium')}
    }
    .o-chat-step-detail {
      ${color('dark')}
      overflow-wrap: anywhere;
    }
    .o-chat-step-requested {
      ${color('dark')}
      font-style: italic;
    }
    .o-chat-step-meta,
    .o-chat-step-time {
      ${fontFamily('mono')}
      font-size: 11.5px;
      ${color('dark')}
    }
    .o-chat-step-meta {
      margin-top: -2px;
      overflow-wrap: anywhere;
      animation: ${fadeIn} 0.45s ease;
    }
    .o-chat-step-error .o-chat-step-meta {
      ${color('red-700')}
    }
    .o-chat-step-time {
      line-height: 26px;
      ${fontVariantNumeric('tabular-nums')}
      min-width: 3.4em;
      text-align: right;
    }
    &.o-chat-activity-notimers .o-chat-step-time {
      display: none;
    }
    .o-chat-step-sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    /* The shimmer on the label of the step in progress */
    &.o-chat-activity-shimmer .o-chat-step-active .o-chat-step-label {
      background: linear-gradient(
        100deg,
        ${raw('dark')} 0%,
        ${raw('dark')} 38%,
        ${raw('darkest')} 50%,
        ${raw('dark')} 62%,
        ${raw('dark')} 100%
      );
      background-size: 260% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      color: transparent;
      animation: ${shimmer} 1.9s linear infinite;
    }

    /* Reasoning: caret, preview and full text */
    .o-chat-step-toggle {
      ${cursor('pointer')}
      ${borderRadius('xs')}
      &:focus-visible {
        outline: ${focusRing};
        outline-offset: 2px;
      }
    }
    .o-chat-step-caret {
      width: 6px;
      height: 6px;
      margin-left: 3px;
      border-right: 1.5px solid ${raw('dark')};
      border-bottom: 1.5px solid ${raw('dark')};
      transform: translateY(-2px) rotate(45deg);
      transition: transform 0.2s;
    }
    .o-chat-step-open .o-chat-step-caret {
      transform: translateY(1px) rotate(225deg);
    }
    .o-chat-step-preview {
      ${fontSize('sm')}
      ${color('dark')}
      font-style: italic;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: -2px;
      animation: ${fadeIn} 0.45s ease;
    }
    .o-chat-step-panel {
      margin-top: 6px;
    }
    .o-chat-step-full {
      max-height: 9.5em;
      overflow-y: auto;
      padding: 2px 0 2px 10px;
      border-left: 2px solid ${raw('lighter')};
      ${fontFamily('mono')}
      font-size: 11.5px;
      ${lineHeight('lg')}
      ${color('dark')}
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    /* The model works between two steps */
    .o-chat-activity-wait {
      display: inline-flex;
      gap: 4px;
      margin: 4px 0 0 36px;
    }
    .o-chat-activity-wait i {
      width: 5px;
      height: 5px;
      ${borderRadius('full')}
      ${backgroundColor('dark')}
      animation: ${pulse} 1.2s ease-in-out infinite;
    }
    .o-chat-activity-wait i:nth-child(2) {
      animation-delay: 0.15s;
    }
    .o-chat-activity-wait i:nth-child(3) {
      animation-delay: 0.3s;
    }

    /* Reassuring message */
    .o-chat-activity-reassure {
      margin: 2px 0 0 36px;
      ${fontSize('sm')}
      ${color('darker')}
      &:empty {
        display: none;
      }
      & > span {
        ${display('flex')}
        ${alignItems('center')}
        gap: 8px;
        animation: ${fadeIn} 0.5s ease;
      }
      & > span::before {
        content: '';
        flex: 0 0 6px;
        width: 6px;
        height: 6px;
        ${borderRadius('full')}
        ${backgroundColor('primary')}
        animation: ${pulse} 1.3s ease-in-out infinite;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      &,
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
      }
      &.o-chat-activity-shimmer .o-chat-step-active .o-chat-step-label {
        background: none;
        -webkit-text-fill-color: currentColor;
        ${color('darkest')}
      }
    }
  `;
};
