export type ContextMenuProps = {
  /**
   * A class added to the root element of the menu
   */
  className?: string;
  /**
   * The element that opens the menu on a right click: a ref object (`useRef`), whose element must be rendered with
   * the menu, or an element, for example kept in a state by a ref callback (`null` until the element is rendered)
   */
  refElement: HTMLElement | null | React.RefObject<HTMLElement | null>;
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
