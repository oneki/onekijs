---
slug: /components/list
title: List
description: A list of items with virtual scrolling, selection, keyboard navigation and local or remote data.
sidebar_position: 2
---

# List

`List` displays a collection of items, one per line. Like the `Table`, it renders only the visible items (virtual
scrolling), loads remote data page by page, and keeps the state of each item: selected, highlighted, active or
disabled. It has no visual style of its own: you style it, or use `DropdownList`.

```tsx
import { List, useListController, DropdownList } from 'onekijs-ui';
```

## Basic usage

`dataSource` is an array of items. An item is a string, a number, or an object.

```tsx live
import { List } from 'onekijs-ui';

export default function Example() {
  return <List dataSource={['Apple', 'Banana', 'Cherry']} />;
}
```

## Items and adapter

The list displays the `text` of each item. For a string or a number, it is the value itself. For an object, it is its
`text` property: when your objects have no `text`, give the list an `adapter`. The adapter receives the data of an
item and returns its metadata: `text`, `id`, `selectable`, `disabled`, ...

```tsx live
import { List } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string };

const users: User[] = [
  { id: 1, firstname: 'Emma', lastname: 'Martin' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois' },
  { id: 3, firstname: 'Olivia', lastname: 'Smith' },
];

export default function Example() {
  return <List dataSource={users} adapter={(user: User) => ({ text: `${user.firstname} ${user.lastname}` })} />;
}
```

The list identifies an item by its `id`: by default, the `id` property of the object (its position when it has
none), or the value itself for a string or a number.

## Selection

An item reacts to a click only when it is `selectable`: return `selectable: true` from the adapter. A click then
selects the item and unselects the others; with `multiSelect`, a click adds the item to the selection or removes it.

The state of an item is rendered as a class: `o-list-item-selected`, `o-list-item-highlighted` (under the mouse),
`o-list-item-active` (keyboard), `o-list-item-disabled` and `o-list-item-selectable`. Style them with
styled-components.

```tsx live
import styled from 'styled-components';
import { List, useListController } from 'onekijs-ui';

const fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Peach'];

const FruitList = styled(List)`
  width: 240px;
  border: 1px solid #ccc;
  .o-list-item {
    padding: 6px 12px;
    cursor: pointer;
  }
  .o-list-item-highlighted {
    background: #f2f2f2;
  }
  .o-list-item-selected {
    background: #0072a3;
    color: white;
  }
` as typeof List;

export default function Example() {
  const controller = useListController(fruits, { adapter: () => ({ selectable: true }) });
  const selected = controller.items.filter((item) => item?.selected).map((item) => item?.text);
  return (
    <>
      <FruitList controller={controller} multiSelect />
      <p>Selected: {selected.join(', ') || 'none'}</p>
    </>
  );
}
```

`useListController` creates the list outside of the component: its `items` give the state of every item. The
controller also changes the state by code: `setSelected`, `addSelected`, `removeSelected`, `setActive`,
`setDisabled`, ... take a target type (`'id'`, `'item'`, `'value'` or `'uid'`) and one target or a list.

## Events

`onItemSelect` and `onItemUnselect` are called when the user clicks on a selectable item that is not selected (or is
selected). They replace the default behaviour: the list no longer changes the selection, you do it (or not).

```tsx live
import { useState } from 'react';
import { List } from 'onekijs-ui';

const fruits = ['Apple', 'Banana', 'Cherry'];

export default function Example() {
  const [clicked, setClicked] = useState<string>();
  return (
    <>
      <List
        dataSource={fruits}
        adapter={() => ({ selectable: true })}
        onItemSelect={(item, index) => setClicked(`${item.text} (index ${index})`)}
      />
      <p>Clicked: {clicked ?? 'nothing'}</p>
    </>
  );
}
```

The same pattern applies to `onItemHighlight` / `onItemUnhighlight` (the mouse enters or leaves an item) and
`onItemActivate` / `onItemDeactivate` (keyboard navigation).

## Keyboard navigation

With `keyboardNavigable`, the arrow keys activate the next or previous item (disabled items are skipped), `Enter`
selects or unselects the active item, and `Escape` deactivates it. The list listens to the keys pressed anywhere in
the page: enable it on one list at a time, for example while a dropdown is open.

```tsx live
import styled from 'styled-components';
import { List } from 'onekijs-ui';

const NavigableList = styled(List)`
  width: 240px;
  .o-list-item {
    padding: 6px 12px;
  }
  .o-list-item-active {
    outline: 2px solid #0072a3;
  }
  .o-list-item-selected {
    font-weight: bold;
  }
` as typeof List;

export default function Example() {
  return (
    <>
      <p>Press the arrow keys, then Enter.</p>
      <NavigableList
        dataSource={['Apple', 'Banana', 'Cherry', 'Mango']}
        adapter={(fruit: string) => ({ selectable: true, disabled: fruit === 'Cherry' })}
        keyboardNavigable
      />
    </>
  );
}
```

## Custom items

`ItemContentComponent` replaces the content of an item. It receives the `item` (its `text`, `selected`, ...), its
`data` and its `index`. To replace the whole item, including its events, use `ItemComponent`.

```tsx live
import { List, ListItemProps } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string; email: string };

const users: User[] = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', email: 'emma.martin@example.com' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', email: 'liam.dubois@example.com' },
];

const UserItem = ({ data }: ListItemProps<User>) => (
  <div style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
    <strong>
      {data.firstname} {data.lastname}
    </strong>
    <div style={{ fontSize: 12, color: '#777' }}>{data.email}</div>
  </div>
);

export default function Example() {
  return <List dataSource={users} ItemContentComponent={UserItem} />;
}
```

## Remote data and virtual scrolling

When `dataSource` is a URL, the list calls the API, which must answer `{ data: [...], total: 250 }`. With a
`height`, the list scrolls inside, renders only the visible items and loads the next items as the user scrolls.

The API of this example (`/api/users`, 250 users) is simulated in your browser.

```tsx live
import { List } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string };

export default function Example() {
  return (
    <List
      dataSource="/api/users"
      height={240}
      adapter={(user: User) => ({ text: `${user.id}. ${user.firstname} ${user.lastname}` })}
    />
  );
}
```

The virtual scrolling is enabled by `height` (or forced with `virtual`) and tuned with `itemHeight` (the estimated
height of an item: 37 pixels by default, the real height is measured), `preload` (the number of items of the first
request, 50) and `increment` (the number of items of the next requests, 50). When the list is inside another
scrolling element, pass it as `parentRef`.

Like the table, a list refreshes its items with `autoRefresh` (milliseconds) and appends new items with `follow`
(milliseconds) and `tail` (stays scrolled to the last item).

## Filtering and sorting

The controller filters, sorts and searches the items, in the browser or through the API: `addFilterCriteria`,
`addFilter`, `removeFilter`, `sortBy`, `search`, ... See the [collections of Oneki.js](/docs/guides/collections/api) for the full API.

```tsx live
import { ChangeEvent, useState } from 'react';
import { Input, List, useListController } from 'onekijs-ui';

const countries = ['Belgium', 'Brazil', 'Canada', 'France', 'Germany', 'Greece', 'Italy', 'Spain', 'Sweden'];

export default function Example() {
  const controller = useListController(countries);
  const [value, setValue] = useState('');
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    controller.search(e.target.value);
  };
  return (
    <div style={{ width: 240 }}>
      <Input placeholder="Search a country" value={value} onChange={onChange} />
      <List controller={controller} />
      <p>{controller.total} countries</p>
    </div>
  );
}
```

`search(value)` keeps the items whose `text` contains the value (case insensitive) in the browser, and sends a
`search` parameter to an API. `addFilterCriteria(field, operator, value, not, id)` filters on a property of the data
(`'.'` for the data itself, when the items are strings or numbers).

## DropdownList

`DropdownList` is a `List` with the look of a dropdown: a white box with a border and a shadow, highlighted items on
hover and a selected item in bold. It accepts the same props. It does not position itself: render it in your own
dropdown or popover.

```tsx live
import { DropdownList } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ width: 240 }}>
      <DropdownList dataSource={['Apple', 'Banana', 'Cherry']} adapter={() => ({ selectable: true })} />
    </div>
  );
}
```

## Customization

`List` is unstyled. The list has the class `o-list` and each item `o-list-item`, plus the classes of its state
(`o-list-item-selected`, `o-list-item-highlighted`, `o-list-item-active`, `o-list-item-disabled`,
`o-list-item-selectable`). Extend it with `styled(List)`, as in the examples above.

`NotFoundComponent` is displayed when there is no item, `LoadingComponent` while the items are loading and
`ItemLoadingComponent` in place of an item that is loading.

## Props

<!-- props:start ListProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `ListItemAdapter<T>` |  | Builds the item from its data: `id`, `text` (the label displayed), `selectable`, `disabled`, ... An item can be clicked only when it is `selectable` |
| `autoRefresh` | `number` |  | Refreshes the items every `autoRefresh` milliseconds: with a URL, the API is called again with the current query, without displaying the loading indicator |
| `className` | `string` |  |  |
| `controller` | `CollectionProxy<T, I, S, C>` |  | A controller created by `useListController`. It holds the items: `dataSource`, `adapter`, `fetchOnce` and `selected` are then ignored |
| `dataSource` | `T[] \| string` |  | The items: an array or the URL of an API that returns `{ data, total }` |
| `fetchOnce` | `boolean` | `false` | With a URL as `dataSource`: loads all the items in one request, then filters and sorts them in the browser |
| `follow` | `number` |  | Polls the API every `follow` milliseconds for new items (the next query starts at the current total) and appends them, like `tail -f` on a log |
| `height` | `string \| number` |  | The maximal height of the list (`'300px'`, `300`). The items scroll inside and, by default, only the visible items are rendered (virtual scrolling) |
| `increment` | `number` | `50` | Virtual scrolling: the number of items loaded each time the user scrolls to items that are not loaded yet |
| `ItemComponent` | `FC<ListItemProps<T, I>>` |  | Replaces the component that renders an item (the `div.o-list-item` and its events) |
| `ItemContentComponent` | `FC<ListItemProps<T, I>>` |  | Replaces the content of an item. By default, the `text` of the item |
| `itemHeight` | `number \| ((index: number) => number)` | `37` | Virtual scrolling: the estimated height of an item in pixels (the real height is measured once the item is rendered) |
| `ItemLoadingComponent` | `FC` |  | Displayed in place of an item that is loading |
| `keyboardNavigable` | `boolean` | `false` | Navigates in the list with the keyboard: the arrow keys activate the previous or next item, `Enter` selects the active item, `Escape` deactivates it |
| `LoadingComponent` | `FC<StylableProps>` |  | Displayed while the items are loading |
| `multiSelect` | `boolean` | `false` | A click on an item adds it to the selection (or removes it) instead of replacing the selection |
| `NotFoundComponent` | `FC<ListNotFoundProps> \| null` |  | Displayed when there is no item |
| `onItemActivate` | `ListItemHandler<T, I>` |  | Called when an item is activated with the keyboard, in place of the default behaviour (`setActive`) |
| `onItemDeactivate` | `ListItemHandler<T, I>` |  | Called when the user presses `Escape`, in place of the default behaviour (no active item) |
| `onItemHighlight` | `ListItemHandler<T, I>` |  | Called when the mouse enters an item, in place of the default behaviour (`setHighlighted`) |
| `onItemSelect` | `ListItemHandler<T, I>` |  | Called when the user clicks on an item that is not selected, in place of the default behaviour (the item is selected) |
| `onItemUnhighlight` | `ListItemHandler<T, I>` |  | Called when the mouse leaves an item, in place of the default behaviour (`removeHighlighted`) |
| `onItemUnselect` | `ListItemHandler<T, I>` |  | Called when the user clicks on an item that is selected, in place of the default behaviour (the item is unselected) |
| `overscan` | `number` | `1` | Virtual scrolling: the number of items rendered (but not visible) above and below the visible items |
| `paddingEnd` | `number` |  | Virtual scrolling: a space in pixels after the last item |
| `paddingStart` | `number` |  | Virtual scrolling: a space in pixels before the first item |
| `parentRef` | `React.RefObject<HTMLDivElement \| null>` |  | Virtual scrolling: the element that scrolls, when it is not the list itself (e.g. a parent container) |
| `preload` | `number` | `50` | Virtual scrolling: the number of items loaded by the first request |
| `selected` | `T[]` |  | The items selected at creation (their data, matched by id). Ignored when a `controller` is given |
| `style` | `React.CSSProperties` |  | The inline style of the list |
| `tail` | `boolean` |  | Keeps the list scrolled to the last item when new items arrive (see `follow`), until the user scrolls up |
| `virtual` | `boolean` | `height !== undefined` | Enables the virtual scrolling (only the visible items are rendered). By default, enabled when the list has a `height` |
<!-- props:end -->

## Related

- [`Table`](table.md): the same data features, with columns.
- [`Tree`](tree.md): hierarchical items.
- [`Select`](../forms/select.md): a dropdown built on the list.
- [Collections](../../foundations/collections.md): the data sources, the filters and the remote API.
