import React from 'react';
import { SpacingPropertyTheme, StylableProps } from '../../styles/typings';
import { IconProps } from '../icon/typings';

export type AlertProps = StylableProps & {
  /**
   * The kind of message: it sets the colors and the default icon of the alert
   *
   * @defaultValue 'info'
   */
  kind?: 'success' | 'info' | 'warning' | 'error' | 'debug';
  /**
   * Displays an icon on the left of the message
   *
   * @defaultValue true
   */
  icon?: boolean;
  /**
   * Replaces the icon of the kind (`InfoIcon`, `SuccessIcon`, `WarningIcon`, `ErrorIcon`, `DebugIcon`). It receives
   * `width`, `height`, `marginLeft` and `marginRight`
   */
  IconComponent?: React.FC<IconProps>;
  /**
   * The space below the alert: a spacing of the theme (`xs`, `sm`, `md`, `lg`, ...)
   *
   * @defaultValue '0px'
   */
  marginBottom?: SpacingPropertyTheme;
  /**
   * The space above the alert: a spacing of the theme (`xs`, `sm`, `md`, `lg`, ...)
   *
   * @defaultValue '0px'
   */
  marginTop?: SpacingPropertyTheme;
  /**
   * The padding of the alert and the size of its icon (24px, 36px or 48px)
   *
   * @defaultValue 'medium'
   */
  size?: 'small' | 'medium' | 'large';
};
