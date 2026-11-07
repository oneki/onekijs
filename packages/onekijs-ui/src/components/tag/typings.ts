import { Property } from 'csstype';
import { ReactNode } from 'react';
import { ColorPropertyTheme, SpacingPropertyTheme, TLength } from '../../styles/typings';

export type TagProps = {
  /**
   * A color of the theme (`primary`, `success`, `danger`, ...): the tag takes the background and font colors of
   * the solid button of this color. Wins over `bgColor` and `fontColor`
   */
  kind?: ColorPropertyTheme;
  /**
   * The background color: a color of the theme or a CSS color. Ignored when `kind` is set
   *
   * @defaultValue 'primary'
   */
  bgColor?: ColorPropertyTheme | Property.BackgroundColor;
  /**
   * The font color: a color of the theme or a CSS color. Ignored when `kind` is set
   *
   * @defaultValue 'white'
   */
  fontColor?: ColorPropertyTheme | Property.Color;
  /**
   * The size of the tag
   *
   * @defaultValue 'small'
   */
  size?: 'small' | 'medium' | 'large';
  /**
   * Called when the tag is clicked. The cursor becomes a pointer
   */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  className?: string;
  /**
   * The left margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue 0
   */
  marginLeft?: SpacingPropertyTheme | Property.Margin<TLength>;
  /**
   * The right margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue 0
   */
  marginRight?: SpacingPropertyTheme | Property.Margin<TLength>;
  /**
   * The top margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue 0
   */
  marginTop?: SpacingPropertyTheme | Property.Margin<TLength>;
  /**
   * The bottom margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue 0
   */
  marginBottom?: SpacingPropertyTheme | Property.Margin<TLength>;
  /**
   * An icon displayed before the label
   */
  icon?: ReactNode;
};
