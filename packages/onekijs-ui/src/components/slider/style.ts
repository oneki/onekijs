import { get } from 'onekijs-framework';
import { css } from 'styled-components';
import { alignItems } from '../../styles/alignment';
import { display } from '../../styles/display';
import { flexDirection, flexGrow } from '../../styles/flex';
import { appearance, cursor, outline } from '../../styles/interactivity';
import { position } from '../../styles/position';
import { width } from '../../styles/size';
import { marginLeft, marginTop } from '../../styles/spacing';
import { ComponentStyle, Formatter } from '../../styles/typings';
import { color, fontSize, whiteSpace } from '../../styles/typography';
import { colorFormatter, pxFormatter, themeFormatter } from '../../utils/formatter';
import { toCss } from '../../utils/style';
import { SliderProps } from './typings';

// resolve a size token (theme.sizes) or a raw css length
const lengthFormatter: Formatter<string | number> = (value, theme) => {
  const size = get<any>(theme.sizes, `${value}`);
  if (size !== undefined) return String(size);
  return pxFormatter(value, theme);
};

const cssVar = (name: string, value: string | number, formatter: Formatter<any>) => toCss(name, formatter, value, {});
const colorVar = (name: string, value: string) => toCss(null, colorFormatter(name), value, {});

export const sliderStyle: ComponentStyle<SliderProps> = ({
  theme,
  anchorColor,
  backgroundColor,
  fillColor,
  width: cssWidth,
}) => {
  const t = theme.slider;
  return css`
    ${colorVar('--o-slider-track-color', backgroundColor ?? t.trackColor)}
    ${colorVar('--o-slider-fill-color', fillColor ?? t.fillColor)}
    ${colorVar('--o-slider-thumb-color', anchorColor ?? t.thumbColor)}
    ${colorVar('--o-slider-thumb-border-color', fillColor ?? t.thumbBorderColor)}
    ${colorVar('--o-slider-focus-color', t.focusColor)}
    ${cssVar('--o-slider-thumb-border-width', t.thumbBorderWidth, pxFormatter)}
    ${cssVar('--o-slider-track-radius', t.trackRadius, themeFormatter('radius'))}
    ${cssVar('--o-slider-thumb-shadow', t.thumbShadow, themeFormatter('shadow'))}
    ${cssVar('--o-slider-track-height', t.mdTrackHeight, lengthFormatter)}
    ${cssVar('--o-slider-thumb-size', t.mdThumbSize, lengthFormatter)}
    ${display('flex')}
    ${alignItems('center')}
    ${width(cssWidth ?? t.width)}

    .o-slider-container {
      ${position('relative')}
      ${display('flex')}
      ${flexDirection('column')}
      ${flexGrow(1)}
      min-width: 0;
    }

    .o-slider-input {
      ${appearance('none')}
      -webkit-appearance: none;
      ${width('full')}
      height: var(--o-slider-thumb-size);
      margin: 0;
      padding: 0;
      background: transparent;
      ${outline('none')}
      ${cursor('pointer')}
    }

    .o-slider-input::-webkit-slider-runnable-track {
      height: var(--o-slider-track-height);
      border-radius: var(--o-slider-track-radius);
      background: linear-gradient(
        to right,
        var(--o-slider-fill-color) var(--o-slider-percent),
        var(--o-slider-track-color) var(--o-slider-percent)
      );
    }

    .o-slider-input::-moz-range-track {
      height: var(--o-slider-track-height);
      border-radius: var(--o-slider-track-radius);
      background: linear-gradient(
        to right,
        var(--o-slider-fill-color) var(--o-slider-percent),
        var(--o-slider-track-color) var(--o-slider-percent)
      );
    }

    .o-slider-input::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      box-sizing: border-box;
      width: var(--o-slider-thumb-size);
      height: var(--o-slider-thumb-size);
      margin-top: calc((var(--o-slider-track-height) - var(--o-slider-thumb-size)) / 2);
      border-radius: 50%;
      border: var(--o-slider-thumb-border-width) solid var(--o-slider-thumb-border-color);
      background: var(--o-slider-thumb-color);
      box-shadow: var(--o-slider-thumb-shadow);
    }

    .o-slider-input::-moz-range-thumb {
      box-sizing: border-box;
      width: var(--o-slider-thumb-size);
      height: var(--o-slider-thumb-size);
      border-radius: 50%;
      border: var(--o-slider-thumb-border-width) solid var(--o-slider-thumb-border-color);
      background: var(--o-slider-thumb-color);
      box-shadow: var(--o-slider-thumb-shadow);
    }

    .o-slider-input:focus-visible::-webkit-slider-thumb {
      box-shadow:
        0 0 0 2px white,
        0 0 0 4px var(--o-slider-focus-color);
    }

    .o-slider-input:focus-visible::-moz-range-thumb {
      box-shadow:
        0 0 0 2px white,
        0 0 0 4px var(--o-slider-focus-color);
    }

    .o-slider-marks {
      ${position('relative')}
      ${marginTop('xs')}
      ${fontSize(t.markFontSize)}
      ${color(t.markColor)}
      height: 1.5em;
    }

    .o-slider-mark {
      position: absolute;
      top: 0;
      transform: translateX(-50%);
      ${whiteSpace('nowrap')}
    }

    .o-slider-mark-active {
      ${color(t.markActiveColor)}
    }

    .o-slider-value {
      ${marginLeft(t.valueMarginLeft)}
      ${fontSize(t.valueFontSize)}
      ${color(t.valueColor)}
      ${whiteSpace('nowrap')}
      font-variant-numeric: tabular-nums;
    }

    &.o-slider-with-marks .o-slider-value {
      align-self: flex-start;
    }

    &.o-slider-size-xsmall {
      ${cssVar('--o-slider-track-height', t.xsTrackHeight, lengthFormatter)}
      ${cssVar('--o-slider-thumb-size', t.xsThumbSize, lengthFormatter)}
    }
    &.o-slider-size-small {
      ${cssVar('--o-slider-track-height', t.smTrackHeight, lengthFormatter)}
      ${cssVar('--o-slider-thumb-size', t.smThumbSize, lengthFormatter)}
    }
    &.o-slider-size-large {
      ${cssVar('--o-slider-track-height', t.lgTrackHeight, lengthFormatter)}
      ${cssVar('--o-slider-thumb-size', t.lgThumbSize, lengthFormatter)}
    }
    &.o-slider-size-xlarge {
      ${cssVar('--o-slider-track-height', t.xlTrackHeight, lengthFormatter)}
      ${cssVar('--o-slider-thumb-size', t.xlThumbSize, lengthFormatter)}
    }

    &.o-slider-status-error {
      ${colorVar('--o-slider-thumb-border-color', 'danger')}
    }
    &.o-slider-status-warning {
      ${colorVar('--o-slider-thumb-border-color', 'warning')}
    }
    &.o-slider-status-success {
      ${colorVar('--o-slider-thumb-border-color', 'success')}
    }

    &.o-slider-disabled {
      ${colorVar('--o-slider-fill-color', t.disabledFillColor)}
      ${colorVar('--o-slider-thumb-color', t.disabledThumbColor)}
      ${colorVar('--o-slider-thumb-border-color', t.disabledFillColor)}
      .o-slider-input {
        ${cursor('not-allowed')}
      }
      .o-slider-value,
      .o-slider-mark {
        ${color('dark')}
      }
    }
  `;
};

export default sliderStyle;
