import { Placement } from '@floating-ui/react';
import { ReactNode } from 'react';
import { ColorPropertyTheme } from '../../styles/typings';

export interface TooltipProps {
  /**
   * The content of the tooltip: a text or any React node. No tooltip is displayed when it is empty
   */
  content?: ReactNode;
  /**
   * A class added to the wrapper of the children
   */
  className?: string;
  /**
   * The side of the element where the tooltip opens (`top`, `bottom-start`, `right`, ...). The tooltip flips when
   * there is not enough room
   *
   * @defaultValue 'top'
   */
  placement?: Placement;
  /**
   * The color of the tooltip: the name of a color of the theme (`secondary`, `primary`, `danger`, ...)
   *
   * @defaultValue 'secondary'
   */
  kind?: ColorPropertyTheme;
  /**
   * The time the tooltip stays visible after the mouse leaves the element, in milliseconds
   *
   * @defaultValue 300
   */
  delayHide?: number;
  /**
   * The time the mouse must stay on the element before the tooltip appears, in milliseconds
   *
   * @defaultValue 200
   */
  delayShow?: number;
  /**
   * Renders the tooltip at the end of `document.body` (a React portal), so that a parent with `overflow: hidden`
   * does not clip it
   *
   * @defaultValue false
   */
  attachToBody?: boolean;
}
