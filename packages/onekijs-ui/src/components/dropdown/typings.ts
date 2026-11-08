import { Placement } from '@floating-ui/react';
import { AnyFunction } from 'onekijs-framework';

export type DropdownPlacement = Placement | 'auto' | 'auto-start' | 'auto-end';

export type DropdownProps = {
  /**
   * Renders the dropdown at the end of `document.body` (a React portal), so that a parent with `overflow: hidden`
   * does not clip it
   *
   * @defaultValue false
   */
  attachToBody?: boolean;
  /**
   * A class added to the container of the dropdown
   */
  className?: string;
  /**
   * Displays the dropdown
   */
  open?: boolean;
  /**
   * Moves the dropdown along the trigger, in pixels
   *
   * @defaultValue 0
   */
  skidding?: number;
  /**
   * The distance between the trigger and the dropdown, in pixels
   *
   * @defaultValue 0
   */
  distance?: number;
  /**
   * Called each time the position of the dropdown is computed again
   */
  onUpdate?: AnyFunction<void>;
  /**
   * Called when the dropdown starts to open, with its DOM node. `isAppearing` is `true` when the dropdown is mounted
   * open
   */
  onDropStart?: (node: HTMLElement, isAppearing: boolean) => void;
  /**
   * Called during the opening animation, with the DOM node of the dropdown
   */
  onDropping?: (node: HTMLElement, isAppearing: boolean) => void;
  /**
   * Called when the dropdown is open (end of the animation), with its DOM node
   */
  onDropDone?: (node: HTMLElement, isAppearing: boolean) => void;
  /**
   * Called when the dropdown starts to close, with its DOM node
   */
  onCollapseStart?: (node: HTMLElement) => void;
  /**
   * Called when the dropdown is closed (end of the animation), with its DOM node
   */
  onCollapseDone?: (node: HTMLElement) => void;
  /**
   * Called during the closing animation, with the DOM node of the dropdown
   */
  onCollapsing?: (node: HTMLElement) => void;
  /**
   * The duration of the opening and closing animations, in milliseconds. `0` disables the animation
   *
   * @defaultValue 0
   */
  animationTimeout?: number;
  /**
   * The side of the trigger where the dropdown opens (`bottom-start`, `top`, `right-end`, ...). `auto`, `auto-start`
   * and `auto-end` choose the side with the most room
   *
   * @defaultValue 'auto'
   */
  placement?: DropdownPlacement;
  /**
   * The placements tried when the dropdown does not fit with `placement`. With an `auto` placement, the placements
   * allowed
   */
  fallbackPlacements?: DropdownPlacement[];
  /**
   * Sets the width of the dropdown from the width of the trigger: `same` (equal), `min` (at least), `max` (at most)
   *
   * @defaultValue 'same'
   */
  widthModifier?: DropdownWidthModifier;
  /**
   * A CSS width for the dropdown. With `widthModifier="same"`, the width of the trigger wins
   */
  width?: string;
  /**
   * The z-index of the dropdown
   *
   * @defaultValue 1
   */
  zIndex?: number;
};

export type DropdownWidthModifier = 'same' | 'min' | 'max';

export type DropdownComponentProps = DropdownProps & {
  /**
   * The trigger: the element the dropdown is attached to. Set by the `Dropdown` returned by `useDropdown`
   */
  refElement?: HTMLElement | null;
};
