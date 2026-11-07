export type ContextMenuProps = {
  /**
   * A class added to the root element of the menu
   */
  className?: string;
  /**
   * The element that opens the menu on a right click: a ref object (`useRef`) or an element. It must exist when the
   * menu is mounted
   */
  refElement: HTMLElement | React.RefObject<HTMLDivElement | null>;
  /**
   * Moves the menu horizontally from the position of the mouse, in pixels
   *
   * @defaultValue 0
   */
  offsetX?: number;
  /**
   * Moves the menu vertically from the position of the mouse, in pixels
   *
   * @defaultValue 0
   */
  offsetY?: number;
};
