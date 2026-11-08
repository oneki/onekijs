import {
  Collection,
  CollectionProxy,
  CollectionState,
  Item,
  ItemAdaptee,
  ItemAdapter,
  UseCollectionOptions,
} from 'onekijs-framework';
import React, { FC, ReactNode } from 'react';
import { StylableProps } from '../../styles/typings';

export type ArrayListProps<T = any, I extends ListItem<T> = ListItem<T>> = ListConfig<T, I> & {
  adapter?: ListItemAdapter<T>;
  dataSource: T[] | string;
  fetchOnce?: boolean;
  selected?: T[];
};

export type ListBodyProps<
  T = any,
  I extends ListItem<T> = ListItem<T>,
  S extends ListState<T, I> = ListState<T, I>,
  C extends ListCollection<T, I, S> = ListCollection<T, I, S>,
> = Pick<
  CollectionListProps<T, I>,
  | 'autoRefresh'
  | 'follow'
  | 'onItemSelect'
  | 'onItemUnselect'
  | 'onItemActivate'
  | 'onItemDeactivate'
  | 'onItemHighlight'
  | 'onItemUnhighlight'
  | 'multiSelect'
  | 'ItemComponent'
  | 'NotFoundComponent'
  | 'LoadingComponent'
  | 'height'
  | 'keyboardNavigable'
  | 'tail'
> & {
  bodyRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
  ItemLoadingComponent?: FC;
  ItemComponent?: FC<ListItemProps<T, I>>;
  ItemContentComponent?: FC<ListItemProps<T, I>>;
  items: (I | undefined)[];
  ListComponent?: FC<StandardListProps<T, I>>;
  parentRef?: React.RefObject<HTMLDivElement | null>;
  service: C;
  state: S;
  style?: React.CSSProperties;
  totalSize?: number;
  scrollToIndex?: (index: number, options?: { align: 'start' | 'center' | 'end' | 'auto' }) => void;
  scrollToOffset?: (index: number, options?: { align: 'start' | 'center' | 'end' | 'auto' }) => void;
  virtualItems?: VirtualItem[];
  VirtualListComponent?: FC<VirtualListProps<T, I>>;
};

export type CollectionListProps<
  T = any,
  I extends ListItem<T> = ListItem<T>,
  S extends ListState<T, I> = ListState<T, I>,
  C extends ListCollection<T, I, S> = ListCollection<T, I, S>,
> = ListConfig<T, I> & {
  controller: CollectionProxy<T, I, S, C>;
};

export type ListCollection<
  T,
  I extends ListItem<T> = ListItem<T>,
  S extends ListState<T, I> = ListState<T, I>,
> = Collection<T, I, S>;

export type ListFooterProps = {
  className?: string;
  style?: React.CSSProperties;
};

export type ListHeaderProps = {
  className?: string;
  style?: React.CSSProperties;
};

export type ListItem<T = any> = Item<T>;

export type ListItemAdaptee = ItemAdaptee;

export type ListItemAdapter<T = any> = ItemAdapter<T>;

export type ListItemHandler<T = any, I extends ListItem<T> = ListItem<T>> = (item: I, index: number) => void;

export interface ListItemProps<T = any, I extends ListItem<T> = ListItem<T>> {
  index: number;
  item: I;
  data: T;
  ItemContentComponent?: FC<ListItemProps<T, I>>;
  onClick?: (item: I, index: number) => boolean | void;
  onMouseEnter?: ListItemHandler<T, I>;
  onMouseLeave?: ListItemHandler<T, I>;
  className?: string;
}

export type ListItems<T = any, I extends ListItem<T> = ListItem<T>> = T[] | ListCollection<T, I>;

export type ListConfig<T = any, I extends ListItem<T> = ListItem<T>> = {
  /**
   * Refreshes the items every `autoRefresh` milliseconds: with a URL, the API is called again with the current
   * query, without displaying the loading indicator
   */
  autoRefresh?: number;
  className?: string;
  /**
   * Polls the API every `follow` milliseconds for new items (the next query starts at the current total) and
   * appends them, like `tail -f` on a log
   */
  follow?: number;
  /**
   * The maximal height of the list (`'300px'`, `300`). The items scroll inside and, by default, only the visible
   * items are rendered (virtual scrolling)
   */
  height?: string | number;
  /**
   * Virtual scrolling: the number of items loaded each time the user scrolls to items that are not loaded yet
   *
   * @defaultValue 50
   */
  increment?: number;
  /**
   * Displayed in place of an item that is loading
   */
  ItemLoadingComponent?: FC;
  /**
   * Replaces the component that renders an item (the `div.o-list-item` and its events)
   */
  ItemComponent?: FC<ListItemProps<T, I>>;
  /**
   * Replaces the content of an item. By default, the `text` of the item
   */
  ItemContentComponent?: FC<ListItemProps<T, I>>;
  /**
   * Displayed when there is no item
   */
  NotFoundComponent?: FC<ListNotFoundProps> | null;
  /**
   * Displayed while the items are loading
   */
  LoadingComponent?: FC<StylableProps>;
  /**
   * Virtual scrolling: the estimated height of an item in pixels (the real height is measured once the item is
   * rendered)
   *
   * @defaultValue 37
   */
  itemHeight?: number | ((index: number) => number);
  /**
   * Navigates in the list with the keyboard: the arrow keys activate the previous or next item, `Enter` selects the
   * active item, `Escape` deactivates it
   *
   * @defaultValue false
   */
  keyboardNavigable?: boolean;
  /**
   * A click on an item adds it to the selection (or removes it) instead of replacing the selection
   *
   * @defaultValue false
   */
  multiSelect?: boolean;
  /**
   * Called when an item is activated with the keyboard, in place of the default behaviour (`setActive`)
   */
  onItemActivate?: ListItemHandler<T, I>;
  /**
   * Called when the user presses `Escape`, in place of the default behaviour (no active item)
   */
  onItemDeactivate?: ListItemHandler<T, I>;
  /**
   * Called when the mouse enters an item, in place of the default behaviour (`setHighlighted`)
   */
  onItemHighlight?: ListItemHandler<T, I>;
  /**
   * Called when the mouse leaves an item, in place of the default behaviour (`removeHighlighted`)
   */
  onItemUnhighlight?: ListItemHandler<T, I>;
  /**
   * Called when the user clicks on an item that is not selected, in place of the default behaviour (the item is
   * selected)
   */
  onItemSelect?: ListItemHandler<T, I>;
  /**
   * Called when the user clicks on an item that is selected, in place of the default behaviour (the item is
   * unselected)
   */
  onItemUnselect?: ListItemHandler<T, I>;
  /**
   * Virtual scrolling: a space in pixels after the last item
   */
  paddingEnd?: number;
  /**
   * Virtual scrolling: a space in pixels before the first item
   */
  paddingStart?: number;
  /**
   * Virtual scrolling: the element that scrolls, when it is not the list itself (e.g. a parent container)
   */
  parentRef?: React.RefObject<HTMLDivElement | null>;
  /**
   * Virtual scrolling: the number of items rendered (but not visible) above and below the visible items
   *
   * @defaultValue 1
   */
  overscan?: number;
  /**
   * Virtual scrolling: the number of items loaded by the first request
   *
   * @defaultValue 50
   */
  preload?: number;
  /**
   * The inline style of the list
   */
  style?: React.CSSProperties;
  /**
   * Keeps the list scrolled to the last item when new items arrive (see `follow`), until the user scrolls up
   */
  tail?: boolean;
  /**
   * Enables the virtual scrolling (only the visible items are rendered). By default, enabled when the list has a
   * `height`
   *
   * @defaultValue height !== undefined
   */
  virtual?: boolean;
};

export type ListNotFoundProps = {
  text?: ReactNode | ReactNode[];
};

export type ListProps<
  T = any,
  I extends ListItem<T> = ListItem<T>,
  S extends ListState<T, I> = ListState<T, I>,
  C extends ListCollection<T, I, S> = ListCollection<T, I, S>,
> = ListConfig<T, I> & {
  /**
   * Builds the item from its data: `id`, `text` (the label displayed), `selectable`, `disabled`, ... An item
   * can be clicked only when it is `selectable`
   */
  adapter?: ListItemAdapter<T>;
  /**
   * A controller created by `useListController`. It holds the items: `dataSource`, `adapter`, `fetchOnce` and
   * `selected` are then ignored
   */
  controller?: CollectionProxy<T, I, S, C>;
  /**
   * The items: an array or the URL of an API that returns `{ data, total }`
   */
  dataSource?: T[] | string;
  /**
   * With a URL as `dataSource`: loads all the items in one request, then filters and sorts them in the browser
   *
   * @defaultValue false
   */
  fetchOnce?: boolean;
  /**
   * The items selected at creation (their data, matched by id). Ignored when a `controller` is given
   */
  selected?: T[];
};

export type ListState<T, I extends ListItem<T> = ListItem<T>> = CollectionState<T, I>;

export enum ListStatus {
  NotInitialized = 'not initialized',
  NotLoaded = 'not loaded',
  Loading = 'loading',
  Fetching = 'fetching',
  PartialFetching = 'partial fetching',
  PartialLoading = 'partial loading',
  Loaded = 'loaded',
}

export type StandardListProps<T = any, I extends ListItem<T> = ListItem<T>> = Pick<
  ListBodyProps<T, I>,
  'items' | 'ItemComponent' | 'ItemLoadingComponent' | 'ItemContentComponent' | 'LoadingComponent'
> & {
  onItemClick?: ListItemHandler<T, I>;
  onItemMouseEnter?: ListItemHandler<T, I>;
  onItemMouseLeave?: ListItemHandler<T, I>;
};

export type UseListOptions<T, I extends ListItem<T> = ListItem<T>> = UseCollectionOptions<T, I> & {
  adapter?: ListItemAdapter<T>;
};

export type VirtualItem = {
  end: number;
  index: number;
  start: number;
  size: number;
  measureRef: (el: HTMLElement | null) => void;
};

export type VirtualListProps<T = any, I extends ListItem<T> = ListItem<T>> = StandardListProps<T, I> & {
  virtualItems: VirtualItem[];
};

export type VirtualItemWrapperProps<T = any, I extends ListItem<T> = ListItem<T>> = {
  ItemLoadingComponent?: FC;
  ItemComponent?: FC<ListItemProps<T, I>>;
  ItemContentComponent?: FC<ListItemProps<T, I>>;
  listItem: any;
  onItemClick?: ListItemHandler<T, I>;
  onItemMouseEnter?: ListItemHandler<T, I>;
  onItemMouseLeave?: ListItemHandler<T, I>;
  virtualItem: VirtualItem;
};
