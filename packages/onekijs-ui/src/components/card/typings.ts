import { FormDecoratorOptions } from 'onekijs-framework';
import { FC, ReactNode } from 'react';
import { StylableProps } from '../../styles/typings';

export type CardProps = {
  /**
   * Displays a border and a shadow around the card
   *
   * @defaultValue true
   */
  bordered?: boolean;
  /**
   * A CSS class added to the root element of the card (`o-card`)
   */
  className?: string;
  /**
   * Allows the user to open and close the card with a click on its title. A toggler icon is displayed before the title
   *
   * @defaultValue true
   */
  collapsable?: boolean;
  /**
   * The duration (in ms) of the open / close animation
   *
   * @defaultValue 150
   */
  animate?: number;
  /**
   * The title of the card, displayed in its header
   */
  title: string | ReactNode;
  /**
   * The component that renders the header of the card. It receives the title, the icon, the state (`open`) and the
   * `onToggle` function
   *
   * @defaultValue CardTitle
   */
  TitleComponent?: FC<CardTitleProps>;
  /**
   * An icon given to the `TitleComponent`. The default title (`CardTitle`) does not display it
   */
  icon?: ReactNode;
  /**
   * Indicates whether the card is open. Without `onToggle`, it is only the initial state. With `onToggle`, the card
   * is controlled: it displays this value
   *
   * @defaultValue true
   */
  open?: boolean;
  /**
   * Called when the user clicks on the title of a collapsable card. When defined, the card is controlled: update
   * `open` in this function
   */
  onToggle?: () => void;
};

export type CardTitleProps = {
  /**
   * The title of the card
   */
  title: string | ReactNode;
  /**
   * The `icon` prop of the card
   */
  icon?: ReactNode;
  /**
   * Opens or closes the card. Call it on a click
   */
  onToggle: () => void;
  /**
   * Indicates whether the card is open
   */
  open: boolean;
  /**
   * Indicates whether the card can be opened and closed
   */
  collapsable: boolean;
  /**
   * The duration (in ms) of the open / close animation
   */
  animate?: number;
};

export type FormCardProps = CardProps & FormBlockProps;

export type FormBlockProps = StylableProps &
  FormDecoratorOptions & {
    /**
     * The identifier of the group in the form controller (`form.hide(name)`, `form.show(name)`, ...). It is not a path of the values: the fields inside keep their own `name`
     */
    name: string;
    /**
     * A message displayed in an info alert above the fields
     */
    help?: ReactNode;
  };
