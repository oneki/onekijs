import { AnyFunction } from 'onekijs-framework';
import { ReactNode } from 'react';
import { ColorPropertyTheme } from '../../styles/typings';
import { DropdownProps } from '../dropdown/typings';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * The color of the button: the name of a color of the theme (`primary`, `success`, `danger`, ...)
   *
   * @defaultValue 'primary'
   */
  kind?: ColorPropertyTheme;
  /**
   * The emphasis of the button: `solid` for the main action, `outline` for a secondary action, `flat` for a
   * discreet one
   *
   * @defaultValue 'solid'
   */
  pattern?: 'solid' | 'outline' | 'flat';
  /**
   * An icon displayed before the label, for example one of the icons of Oneki UI (`SearchIcon`, ...). It receives
   * the `kind`, `pattern` and `size` of the button
   */
  IconComponent?: React.ElementType;
  /**
   * Displays a spinner in place of the icon, for example while a request is pending
   *
   * @defaultValue false
   */
  loading?: boolean;
  /**
   * The size of the button
   *
   * @defaultValue 'medium'
   */
  size?: 'small' | 'medium' | 'large';
}

export interface SubmitButtonProps extends ButtonProps {
  /**
   * Displays a tooltip that explains why the form cannot be submitted (fields in error) when the button is hovered
   *
   * @defaultValue false
   */
  showErrors?: boolean;
}

export interface DropDownButtonProps extends ButtonProps, DropdownProps {
  /**
   * Renders the dropdown at the end of `document.body` (a React portal). `attachToBody` has the same effect and wins
   * when both are set
   *
   * @defaultValue false
   */
  attachDropdownToBody?: boolean;
  /**
   * The content of the dropdown, usually a list of actions
   */
  listElement: ReactNode;
  /**
   * Called when the user opens the dropdown (a click on the button, or on the arrow with `onClick`). Set `open` to
   * `true` in it
   */
  onDrop?: AnyFunction;
  /**
   * Called when the user closes the dropdown (a new click on the button or the arrow, or a click outside). Set `open`
   * to `false` in it
   */
  onCollapse?: AnyFunction;
}
