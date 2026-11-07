import { Property } from 'csstype';
import { ColorPropertyTheme, SpacingPropertyTheme, TLength } from '../../styles/typings';

export type IconProps = React.InputHTMLAttributes<HTMLDivElement> & {
  /**
   * The color of the icon: the name of a color of the theme (`primary`, `danger`, ...) or a CSS color. By default,
   * the color of the text (`SuccessIcon`, `InfoIcon`, `WarningIcon`, `ErrorIcon` and `LoadingIcon` have the color of
   * their level)
   */
  color?: ColorPropertyTheme | Property.Color;
  /**
   * The space on the right of the icon: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue '0'
   */
  marginRight?: SpacingPropertyTheme | Property.MarginRight<TLength>;
  /**
   * The space on the left of the icon: a spacing of the theme (`xs`, `sm`, ...) or a CSS length
   *
   * @defaultValue '0'
   */
  marginLeft?: SpacingPropertyTheme | Property.MarginLeft<TLength>;
};

export type TogglerIconProps = IconProps & {
  /**
   * The state of the toggler: the arrow points to `openArrowPosition` (or the plus becomes a minus)
   *
   * @defaultValue false
   */
  open?: boolean;
  /**
   * Replaces the toggler with a spinner
   *
   * @defaultValue false
   */
  loading?: boolean;
  /**
   * Hides the toggler while keeping its space
   *
   * @defaultValue true
   */
  visible?: boolean;
  /**
   * The shape of the toggler: an arrow, or a plus that turns into a minus
   *
   * @defaultValue 'arrow'
   */
  model?: 'arrow' | 'plus';
  /**
   * The direction of the arrow when the toggler is closed: north, south, east or west
   *
   * @defaultValue 'e'
   */
  closeArrowPosition?: 'e' | 'w' | 'n' | 's';
  /**
   * The direction of the arrow when the toggler is open: north, south, east or west
   *
   * @defaultValue 's'
   */
  openArrowPosition?: 'e' | 'w' | 'n' | 's';
};
