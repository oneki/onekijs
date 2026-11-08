import { FormDisplayerProps } from 'onekijs-framework';
import { css } from 'styled-components';
import { alignItems } from '../../styles/alignment';
import { backgroundColor } from '../../styles/background';
import {
  borderBottomColor,
  borderBottomStyle,
  borderBottomWidth,
  borderColor,
  borderRadius,
  borderStyle,
  borderWidth,
  boxShadow,
} from '../../styles/border';
import { display } from '../../styles/display';
import { flexGrow } from '../../styles/flex';
import { cursor, userSelect } from '../../styles/interactivity';
import { overflow } from '../../styles/overflow';
import { height, width } from '../../styles/size';
import { fill } from '../../styles/svg';
import { marginLeft, marginTop, paddingBottom, paddingX, paddingY } from '../../styles/spacing';
import { transitionDuration, transitionProperty, transitionTimingFunction } from '../../styles/transition';
import { ComponentStyle } from '../../styles/typings';
import { color, fontSize, fontWeight, letterSpacing, textTransform } from '../../styles/typography';
import { CardProps } from './typings';

export const cardStyle: ComponentStyle<CardProps> = ({
  theme,
  collapsable = true,
  animate = 150,
  bordered = true,
  open,
}) => {
  const t = theme.card;
  return css`
    ${backgroundColor(t.bgColor)}
    ${borderWidth(bordered ? t.borderWidth : 0)}
    ${borderColor(t.borderColor)}
    ${borderStyle(t.borderStyle)}
    ${borderRadius(t.borderRadius)}
    ${boxShadow(bordered ? t.shadow : 'none')}
    .o-card-animate-enter-active, .o-card-animate-exit-active {
      ${overflow('hidden')}
      ${transitionDuration(`${animate}ms`)}
      ${transitionProperty('height,opacity')}
      ${transitionTimingFunction('linear')}
    }
    .o-card-title-container {
      ${display('flex')}
      ${alignItems('center')}
      ${cursor(collapsable ? 'pointer' : 'default')}
      ${color(t.fontColor)}
      ${textTransform(t.fontCase)}
      ${fontWeight(t.fontWeight)}
      ${fontSize(t.fontSize)}
      ${borderBottomWidth(t.titleBorderBottomWidth)}
      ${borderBottomColor(bordered || open ? t.borderColor : 'transparent')}
      ${borderBottomStyle(t.borderStyle)}
      ${paddingX(t.paddingX)}
      ${paddingY(t.paddingY)}
      ${letterSpacing(t.letterSpacing)}
      .o-card-title-icon {
        ${display('flex')}
        ${alignItems('center')}
        ${marginLeft('sm')}
        ${color(t.iconColor)}
        & > svg {
          ${width(t.iconWidth)}
          ${height(t.iconHeight)}
          ${fill('currentColor')}
        }
      }
      .o-card-title {
        ${flexGrow(1)}
        ${marginLeft('sm')}
      }
      ${userSelect('none')}
    }
    .o-card-content {
      ${paddingX(t.paddingX)}
      ${paddingY(t.paddingY)}
    }
  `;
};

export const formCardDisplayerStyle: ComponentStyle<FormDisplayerProps> = () => {
  return css`
    .o-displayer-card-title {
      ${borderBottomColor('primary')}
      ${borderBottomWidth('1px')}
      ${borderBottomStyle('solid')}
      ${paddingBottom('sm')}
      ${marginTop('xl')}
      ${fontWeight('bold')}
      ${color('primary')}
    }
  `;
};
