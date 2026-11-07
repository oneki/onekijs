import { Property } from 'csstype';
import { ReactNode } from 'react';
import { SizePropertyTheme, TLength, TshirtSize } from '../../styles/typings';

export type ModalProps = {
  /**
   * Renders the modal at the end of `document.body` (a React portal) instead of where it is declared
   *
   * @defaultValue false
   */
  attachToBody?: boolean;
  /**
   * A class added to the mask of the modal (the root element)
   */
  className?: string;
  /**
   * The width and the height of the modal, as a share of the window: `xsmall` (20%), `small` (30%), `medium` (50%),
   * `large` (75%), `xlarge` (90%). The shares are tokens of the theme (`theme.modal.mediumSize`, ...)
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
  /**
   * The width of the modal: a size (`'large'`) or a CSS width (`'600px'`). Overrides `size` for the width
   */
  width?: TshirtSize | SizePropertyTheme | Property.Width<TLength>;
  /**
   * The height of the modal: a size (`'large'`) or a CSS height (`'auto'`, `'400px'`). Overrides `size` for the height
   */
  height?: TshirtSize | SizePropertyTheme | Property.Height<TLength>;
  /**
   * The duration of the opening and closing animations, in milliseconds
   *
   * @defaultValue 150
   */
  animationDuration?: number;
  /**
   * Displays the modal
   */
  open?: boolean;
  /**
   * Displays a close icon (a cross) at the top right of the dialog. A click on it calls `onClose`
   *
   * @defaultValue true
   */
  closeIcon?: boolean;
  /**
   * Calls `onClose` when the user presses Escape. With several open modals, only the last one opened reacts
   *
   * @defaultValue true
   */
  closeOnEscape?: boolean;
  /**
   * Calls `onClose` when the user clicks outside the dialog
   *
   * @defaultValue false
   */
  closeOnClickOutside?: boolean;
  /**
   * Called when the user asks to close the modal (close icon, Escape, click outside). Set `open` to `false` in it
   */
  onClose?: () => void;
  /**
   * Called at the end of the closing animation, when the modal is removed from the page
   */
  onClosed?: () => void;
  /**
   * Elements displayed at the bottom right of the dialog, usually buttons
   *
   * @defaultValue []
   */
  buttons?: ReactNode[];
  /**
   * The title displayed at the top of the dialog
   */
  title?: ReactNode;
};
