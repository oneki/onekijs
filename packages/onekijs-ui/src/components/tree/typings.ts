import {
  Collection,
  CollectionProxy,
  CollectionState,
  Item,
  ItemAdaptee,
  UseCollectionOptions,
} from 'onekijs-framework';
import React, { FC, ReactNode } from 'react';
import {
  ListItemHandler,
  ListItemProps,
  ListNotFoundProps,
  StandardListProps,
  VirtualListProps,
} from '../list/typings';

export type ArrayTreeProps<T = any, I extends TreeItem<T> = TreeItem<T>> = TreeConfig<T, I> & {
  adapter?: TreeItemAdapter<T>;
  dataSource?: string | T[];
  fetchOnce?: boolean;
  selected?: T[];
};

export type ControllerTreeProps<
  T = any,
  I extends TreeItem<T> = TreeItem<T>,
  S extends TreeState<T, I> = TreeState<T, I>,
  C extends TreeController<T, I, S> = TreeController<T, I, S>,
> = TreeConfig<T, I> & {
  controller: CollectionProxy<T, I, S, C>;
};

export type TreeConfig<T = any, I extends TreeItem<T> = TreeItem<T>> = {
  className?: string;
  /**
   * The maximal height of the tree (`'300px'`, `300`). The items scroll inside and only the visible items are
   * rendered (virtual scrolling)
   */
  height?: string | number;
  /**
   * A class added to every item (`o-tree-item`), or a function that returns the class of an item
   */
  treeItemClassName?: string | ((item: I) => string);
  /**
   * Replaces the component that renders an item (the toggler and the content, indented by level)
   */
  TreeItemComponent?: React.FC<TreeItemProps<T, I>>;
  /**
   * Replaces the content of an item (icon and text). Receives the item and must call `onClick` to keep the
   * selection working
   */
  TreeItemContentComponent?: React.FC<TreeItemProps<T, I>>;
  /**
   * Renders the icon of an item. By default, the `icon` of the item, or a folder / file icon
   */
  TreeIconComponent?: React.FC<TreeItemProps<T, I>>;
  /**
   * Replaces the arrow that expands or collapses a folder
   */
  TreeTogglerComponent?: React.FC<TreeItemToggleProps<T, I>>;
  /**
   * Displayed when there is no item
   */
  NotFoundComponent?: FC<ListNotFoundProps> | null;
  /**
   * Called when an item is activated with the keyboard, in place of the default behaviour (`setActive`)
   */
  onActivate?: TreeItemHandler<T, I>;
  /**
   * Called when the user presses `Escape`, in place of the default behaviour (no active item)
   */
  onDeactivate?: TreeItemHandler<T, I>;
  /**
   * Called when the mouse enters an item, in place of the default behaviour (`setHighlighted`)
   */
  onHighlight?: TreeItemHandler<T, I>;
  /**
   * Called when the mouse leaves an item, in place of the default behaviour (`removeHighlighted`)
   */
  onUnhighlight?: TreeItemHandler<T, I>;
  /**
   * Called when the user clicks on an item that is not selected, in place of the default behaviour (the item is
   * selected)
   */
  onSelect?: TreeItemHandler<T, I>;
  /**
   * Called when the user clicks on an item that is selected, in place of the default behaviour (the item is
   * unselected)
   */
  onUnselect?: TreeItemHandler<T, I>;
  /**
   * Enables the virtual scrolling (only the visible items are rendered). Enabled when the tree has a `height`
   */
  virtual?: boolean;
  /**
   * The indentation of a level, in pixels
   *
   * @defaultValue 20
   */
  gap?: number;
  /**
   * A space before each item, in pixels (added to the indentation)
   *
   * @defaultValue 0
   */
  paddingLeft?: number;
  /**
   * A space after each item, in pixels
   *
   * @defaultValue 0
   */
  paddingRight?: number;
  /**
   * Animates the expansion and the collapse of a folder
   *
   * @defaultValue true
   */
  animate?: boolean;
  /**
   * Navigates in the tree with the keyboard: the arrow keys activate the previous or next visible item, `Enter`
   * selects the active item, `Escape` deactivates it
   *
   * @defaultValue false
   */
  keyboardNavigable?: boolean;
  /**
   * The element that scrolls, when it is not the tree itself
   */
  listRef?: React.RefObject<HTMLDivElement | null>;
};

export type TreeController<
  T = any,
  I extends TreeItem<T> = TreeItem<T>,
  S extends TreeState<T, I> = TreeState<T, I>,
> = Collection<T, I, S> & {
  collapse: TreeItemHandler<T, I>;
  collapsing: TreeItemHandler<T, I>;
  collapsed: TreeItemHandler<T, I>;
  expand: TreeItemHandler<T, I>;
  expanding: TreeItemHandler<T, I>;
  expanded: TreeItemHandler<T, I>;
};

export type TreeItem<T = any> = Item<T> & {
  activable?: boolean;
  children?: string[];
  collapsing?: boolean;
  expanded?: boolean;
  filterExpanded?: boolean;
  expanding?: boolean;
  icon?: ReactNode;
  level: number;
  parent?: string;
  selectable?: boolean;
  type?: 'folder' | 'leaf';
};

export type TreeItemAdaptee<T> = ItemAdaptee & {
  /**
   * The children of the item. By default, the `children` property of the data
   */
  children?: T[];
  /**
   * The icon of the item. By default, the `icon` property of the data
   */
  icon?: ReactNode;
  selectable?: boolean;
  selected?: boolean;
  /**
   * `folder` or `leaf`. By default, an item without `children` or with a non-empty `children` is a folder
   */
  type?: 'folder' | 'leaf';
  /**
   * The item is initially expanded. By default, the `expanded` property of the data
   */
  expanded?: boolean;
};

export type TreeItemAdapter<T> = (data: T) => TreeItemAdaptee<T>;

export type TreeItemHandler<T = any, I extends TreeItem<T> = TreeItem<T>> = ListItemHandler<T, I>;

export type TreeItemContext<T = any, I extends TreeItem<T> = TreeItem<T>> = {
  className?: string;
  onCollapse: TreeItemHandler<T, I>;
  onExpand: TreeItemHandler<T, I>;
};

export type TreeItemProps<T = any, I extends TreeItem<T> = TreeItem<T>> = ListItemProps<T, I>;

export type TreeItemToggleProps<T = any, I extends TreeItem<T> = TreeItem<T>> = Pick<
  TreeItemProps<T, I>,
  'item' | 'index'
> &
  Pick<TreeItemContext<T, I>, 'onCollapse' | 'onExpand'>;

export type TreeListProps<T = any, I extends TreeItem<T> = TreeItem<T>> = StandardListProps<T, I>;

export type TreeProps<
  T = any,
  I extends TreeItem<T> = TreeItem<T>,
  S extends TreeState<T, I> = TreeState<T, I>,
  C extends TreeController<T, I, S> = TreeController<T, I, S>,
> = TreeConfig<T, I> & {
  /**
   * Builds the item from its data: `id`, `text`, `children`, `icon`, `type`, `expanded`, ... By default, these
   * are the properties of the same name of the data
   */
  adapter?: TreeItemAdapter<T>;
  /**
   * A controller created by `useTreeController`. It holds the items: `dataSource`, `adapter`, `fetchOnce` and
   * `selected` are then ignored
   */
  controller?: CollectionProxy<T, I, S, C>;
  /**
   * The root items (with their `children`)
   */
  dataSource?: string | T[];
  fetchOnce?: boolean;
  /**
   * The items selected at creation (their data, matched by id). Ignored when a `controller` is given
   */
  selected?: T[];
};

export type TreeState<T = any, I extends TreeItem<T> = TreeItem<T>> = CollectionState<T, I> & {
  active?: string[];
  adapter?: TreeItemAdapter<T>;
  dataSource?: T[] | string;
  collapsing?: string[];
  expanded?: string[];
  expanding?: string[];
  filterExpanded?: string[];
  selected?: string[];
};

export type UseTreeOptions<T = any, I extends TreeItem<T> = TreeItem<T>> = UseCollectionOptions<T, I> & {
  active?: T[];
  adapter?: TreeItemAdapter<T>;
  dataSource?: T[] | string;
  selected?: T[];
};

export type VirtualTreeListProps<T = any, I extends TreeItem<T> = TreeItem<T>> = VirtualListProps<T, I>;
