---
slug: /components/tree
title: Tree
description: A tree of folders and leaves with expand and collapse animations, lazy loading of children, selection, keyboard navigation and virtual scrolling.
sidebar_position: 3
---

# Tree

`Tree` displays hierarchical data: folders that the user expands or collapses, and leaves. It loads the children of a
folder when it is expanded, if they are not known yet, and renders only the visible items of a large tree.

```tsx
import { Tree, useTreeController } from 'onekijs-ui';
```

## Basic usage

`dataSource` is the list of the root items. An item has a `text`, an `id` and, for a folder, its `children`.
`expanded: true` expands a folder from the start.

```tsx live
import { Tree } from 'onekijs-ui';

const files = [
  {
    id: 'src',
    text: 'src',
    expanded: true,
    children: [
      { id: 'app', text: 'App.tsx', children: [] },
      {
        id: 'components',
        text: 'components',
        children: [
          { id: 'button', text: 'Button.tsx', children: [] },
          { id: 'table', text: 'Table.tsx', children: [] },
        ],
      },
    ],
  },
  { id: 'readme', text: 'README.md', children: [] },
];

export default function Example() {
  return <Tree dataSource={files} />;
}
```

:::note Folders and leaves
An item is a **leaf** when its `children` is an empty array. An item without `children` is a **folder** whose children
are not loaded yet: the tree loads them when the user expands it (see [Lazy loading](#lazy-loading-of-the-children)).
Give `children: []` (or `folder: false`) to your leaves, or return a `type` (`'folder'` or `'leaf'`) from the adapter.
:::

## Adapter

The tree reads the `id`, `text`, `children`, `icon` and `expanded` properties of each item. When your data uses other
names, give the tree an `adapter`: it receives the data of an item and returns these properties.

```tsx live
import { Tree } from 'onekijs-ui';

type Department = { code: string; name: string; teams?: Department[] };

const departments: Department[] = [
  {
    code: 'ENG',
    name: 'Engineering',
    teams: [
      { code: 'WEB', name: 'Web' },
      { code: 'MOB', name: 'Mobile' },
    ],
  },
  { code: 'HR', name: 'Human resources' },
];

export default function Example() {
  return (
    <Tree
      dataSource={departments}
      adapter={(department: Department) => ({
        id: department.code,
        text: department.name,
        children: department.teams ?? [],
      })}
    />
  );
}
```

## Selection and events

A click on an item selects it and unselects the others; a second click unselects it. The item gets the class
`o-tree-item-selected`. Only the `selectable` items can be selected: by default the leaves (a `selectable` property in
the data, or returned by the adapter, changes it).

`onSelect` and `onUnselect` are called when the user clicks on an item that is not selected (or is selected). They
replace the default behaviour: the tree no longer changes the selection. `onHighlight` / `onUnhighlight` (the mouse
enters or leaves an item) and `onActivate` / `onDeactivate` (keyboard navigation) follow the same pattern.

```tsx live
import { useState } from 'react';
import { Tree, TreeItem } from 'onekijs-ui';

const files = [
  {
    id: 'docs',
    text: 'docs',
    expanded: true,
    children: [
      { id: 'intro', text: 'introduction.md', children: [] },
      { id: 'install', text: 'installation.md', children: [] },
    ],
  },
  { id: 'readme', text: 'README.md', children: [] },
];

export default function Example() {
  const [opened, setOpened] = useState<string>();
  const open = (item: TreeItem) => {
    if (item.type === 'leaf') setOpened(item.text);
  };
  return (
    <>
      <Tree dataSource={files} onSelect={open} />
      <p>Opened: {opened ?? 'nothing'}</p>
    </>
  );
}
```

The handlers receive the item (`item.data` is your data, `item.type`, `item.level`, `item.expanded`, ... its tree
metadata) and its index.

## Keyboard navigation

With `keyboardNavigable`, the arrow keys activate the next or previous visible item, `Enter` selects the active item
and `Escape` deactivates it. The active item gets the class `o-tree-item-active`. The tree listens to the keys pressed
anywhere in the page.

```tsx live
import styled from 'styled-components';
import { Tree } from 'onekijs-ui';

const files = [
  {
    id: 'src',
    text: 'src',
    expanded: true,
    children: [
      { id: 'app', text: 'App.tsx', children: [] },
      { id: 'main', text: 'main.tsx', children: [] },
    ],
  },
  { id: 'readme', text: 'README.md', children: [] },
];

const FileTree = styled(Tree)`
  .o-tree-item-active {
    outline: 2px solid #0072a3;
  }
  .o-tree-item-selected .o-tree-item-text {
    font-weight: bold;
  }
` as typeof Tree;

export default function Example() {
  return (
    <>
      <p>Press the arrow keys, then Enter.</p>
      <FileTree dataSource={files} keyboardNavigable />
    </>
  );
}
```

## Expand and collapse by code

`useTreeController(dataSource, options)` creates the tree outside of the component. `expand(item, index)` and
`collapse(item, index)` open or close a folder. `animate={false}` disables the animation of the tree.

```tsx live
import { Button, Tree, useTreeController } from 'onekijs-ui';

const files = [
  {
    id: 'src',
    text: 'src',
    children: [
      { id: 'app', text: 'App.tsx', children: [] },
      { id: 'main', text: 'main.tsx', children: [] },
    ],
  },
  { id: 'readme', text: 'README.md', children: [] },
];

export default function Example() {
  const controller = useTreeController(files);
  const src = controller.items.find((item) => item?.id === 'src');
  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Button size="small" onClick={() => src && controller.expand(src, 0)}>
          Expand src
        </Button>
        <Button size="small" pattern="outline" onClick={() => src && controller.collapse(src, 0)}>
          Collapse src
        </Button>
      </div>
      <Tree controller={controller} />
    </>
  );
}
```

`controller.items` holds the visible items (the children of a collapsed folder are not listed). The controller also
changes the state of the items, like the other collections: `setSelected`, `addSelected`, `setActive`, `setDisabled`,
... with a target type (`'id'`, `'item'`, `'value'` or `'uid'`) and one target or a list.

## Lazy loading of the children

When the user expands a folder without `children`, the tree fetches them with the `fetcher` of the controller. The
fetcher receives the `id` of the folder in `options.query.parent` and returns the children: an array, or
`{ data: [...] }`. A loading icon replaces the arrow during the request. The children are loaded once.

```tsx live
import { Tree, useTreeController } from 'onekijs-ui';

type Node = { id: string; text: string; children?: Node[] };

const roots: Node[] = [
  { id: 'a', text: 'Folder A' },
  { id: 'b', text: 'Folder B' },
];

// Simulates an API: GET /api/nodes?parent=<id>
const fetchChildren = async (url: string, method: string, body?: unknown, options?: { query?: Record<string, string> }) => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const parent = options?.query?.parent;
  return [
    { id: `${parent}-1`, text: `File ${parent}-1`, children: [] },
    { id: `${parent}-2`, text: `Folder ${parent}-2` },
  ];
};

export default function Example() {
  const controller = useTreeController<Node>(roots, { fetcher: fetchChildren });
  return <Tree controller={controller} />;
}
```

With a URL as `dataSource` (or `useTreeController(url)`), the tree fetches the root items from the URL, and the
children of a folder from the same URL with the query parameter `parent=<id of the folder>`.

In an application, the fetcher calls your API, for example with `asyncGet` from `onekijs`:

```tsx
import { asyncGet } from 'onekijs';
import { Tree, useTreeController } from 'onekijs-ui';

export const FileTree = ({ roots }) => {
  const controller = useTreeController(roots, {
    fetcher: (url, method, body, options) => asyncGet(`/api/files?parent=${options?.query?.parent}`),
  });
  return <Tree controller={controller} />;
};
```

## Icons and custom items

By default, a folder has a folder icon and a leaf a file icon. An `icon` property in the data (or returned by the
adapter) replaces it. `TreeIconComponent` renders the icon of every item: it receives the `item`.

```tsx live
import { Tree, TreeItemProps } from 'onekijs-ui';

const files = [
  {
    id: 'src',
    text: 'src',
    expanded: true,
    children: [
      { id: 'app', text: 'App.tsx', children: [] },
      { id: 'logo', text: 'logo.svg', children: [] },
      { id: 'style', text: 'style.css', children: [] },
    ],
  },
  { id: 'readme', text: 'README.md', icon: '📘', children: [] },
];

const extensionIcons: Record<string, string> = { tsx: '⚛️', svg: '🖼️', css: '🎨' };

const FileIcon = ({ item }: TreeItemProps) => {
  if (item.icon) return <>{item.icon}</>;
  if (item.type === 'folder') return <>📁</>;
  const extension = item.text?.split('.').pop() ?? '';
  return <>{extensionIcons[extension] ?? '📄'}</>;
};

export default function Example() {
  return <Tree dataSource={files} TreeIconComponent={FileIcon} />;
}
```

`TreeItemContentComponent` replaces the whole content of an item (icon and text): it receives the `item`, its `index`
and an `onClick` handler to call to keep the selection working. `TreeTogglerComponent` replaces the arrow, and
`TreeItemComponent` the whole item.

## Large trees

With a `height`, the tree scrolls inside and renders only the visible items (virtual scrolling).

```tsx live
import { Tree } from 'onekijs-ui';

const folders = Array.from({ length: 500 }, (_, i) => ({
  id: `folder-${i}`,
  text: `Folder ${i + 1}`,
  children: Array.from({ length: 5 }, (_, j) => ({ id: `file-${i}-${j}`, text: `File ${i + 1}.${j + 1}`, children: [] })),
}));

export default function Example() {
  return <Tree dataSource={folders} height={300} />;
}
```

## Customization

The tree has no colors of its own: style its classes with styled-components. Each item is a `div.o-tree-item`
(plus `o-tree-item-selected` and `o-tree-item-active`), with a toggler (`o-toggler-icon-container`) and a content
(`o-tree-item-content`, `o-tree-item-icon`, `o-tree-item-text`). A level is indented by `gap` pixels (20 by default);
`paddingLeft` and `paddingRight` add a space around each item.

```tsx live
import styled from 'styled-components';
import { Tree } from 'onekijs-ui';

const files = [
  {
    id: 'src',
    text: 'src',
    expanded: true,
    children: [
      { id: 'app', text: 'App.tsx', children: [] },
      { id: 'main', text: 'main.tsx', children: [] },
    ],
  },
];

const StyledTree = styled(Tree)`
  width: 260px;
  .o-tree-item {
    padding: 4px 0;
    border-radius: 4px;
    cursor: pointer;
  }
  .o-tree-item:hover {
    background: #f2f2f2;
  }
  .o-tree-item.o-tree-item-selected {
    background: #0072a3;
    color: white;
  }
` as typeof Tree;

export default function Example() {
  return <StyledTree dataSource={files} gap={24} paddingLeft={8} />;
}
```

## Props

<!-- props:start TreeProps exclude=fetchOnce -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `TreeItemAdapter<T>` |  | Builds the item from its data: `id`, `text`, `children`, `icon`, `type`, `expanded`, ... By default, these are the properties of the same name of the data |
| `animate` | `boolean` | `true` | Animates the expansion and the collapse of a folder |
| `className` | `string` |  |  |
| `controller` | `CollectionProxy<T, I, S, C>` |  | A controller created by `useTreeController`. It holds the items: `dataSource`, `adapter`, `fetchOnce` and `selected` are then ignored |
| `dataSource` | `string \| T[]` |  | The root items (with their `children`) |
| `gap` | `number` | `20` | The indentation of a level, in pixels |
| `height` | `string \| number` |  | The maximal height of the tree (`'300px'`, `300`). The items scroll inside and only the visible items are rendered (virtual scrolling) |
| `keyboardNavigable` | `boolean` | `false` | Navigates in the tree with the keyboard: the arrow keys activate the previous or next visible item, `Enter` selects the active item, `Escape` deactivates it |
| `listRef` | `React.RefObject<HTMLDivElement \| null>` |  | The element that scrolls, when it is not the tree itself |
| `NotFoundComponent` | `FC<ListNotFoundProps> \| null` |  | Displayed when there is no item |
| `onActivate` | `TreeItemHandler<T, I>` |  | Called when an item is activated with the keyboard, in place of the default behaviour (`setActive`) |
| `onDeactivate` | `TreeItemHandler<T, I>` |  | Called when the user presses `Escape`, in place of the default behaviour (no active item) |
| `onHighlight` | `TreeItemHandler<T, I>` |  | Called when the mouse enters an item, in place of the default behaviour (`setHighlighted`) |
| `onSelect` | `TreeItemHandler<T, I>` |  | Called when the user clicks on an item that is not selected, in place of the default behaviour (the item is selected) |
| `onUnhighlight` | `TreeItemHandler<T, I>` |  | Called when the mouse leaves an item, in place of the default behaviour (`removeHighlighted`) |
| `onUnselect` | `TreeItemHandler<T, I>` |  | Called when the user clicks on an item that is selected, in place of the default behaviour (the item is unselected) |
| `paddingLeft` | `number` | `0` | A space before each item, in pixels (added to the indentation) |
| `paddingRight` | `number` | `0` | A space after each item, in pixels |
| `selected` | `T[]` |  | The items selected at creation (their data, matched by id). Ignored when a `controller` is given |
| `TreeIconComponent` | `React.FC<TreeItemProps<T, I>>` |  | Renders the icon of an item. By default, the `icon` of the item, or a folder / file icon |
| `treeItemClassName` | `string \| ((item: I) => string)` |  | A class added to every item (`o-tree-item`), or a function that returns the class of an item |
| `TreeItemComponent` | `React.FC<TreeItemProps<T, I>>` |  | Replaces the component that renders an item (the toggler and the content, indented by level) |
| `TreeItemContentComponent` | `React.FC<TreeItemProps<T, I>>` |  | Replaces the content of an item (icon and text). Receives the item and must call `onClick` to keep the selection working |
| `TreeTogglerComponent` | `React.FC<TreeItemToggleProps<T, I>>` |  | Replaces the arrow that expands or collapses a folder |
| `virtual` | `boolean` |  | Enables the virtual scrolling (only the visible items are rendered). Enabled when the tree has a `height` |
<!-- props:end -->

## Related

- [`List`](list.md): a flat list of items.
- [`Table`](table.md): data in columns.
- [`TreeSelect`](../forms/tree-select.md): a select whose options are a tree.
