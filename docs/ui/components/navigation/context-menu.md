---
slug: /components/context-menu
title: ContextMenu
description: A menu opened by a right click on an element, at the position of the mouse.
sidebar_position: 4
---

# ContextMenu

`ContextMenu` replaces the menu of the browser when the user right-clicks on an element: your menu opens at the
position of the mouse.

```tsx
import { ContextMenu } from 'onekijs-ui';
```

## Basic usage

Give the menu the element to listen to with `refElement` (a ref created by `useRef`), and the content of the menu as
children. A right click on the element opens the menu; a click anywhere (including on an item of the menu) or a scroll
closes it.

```tsx live height=320
import { useRef, useState } from 'react';
import { ContextMenu } from 'onekijs-ui';

const area = {
  height: 200,
  border: '2px dashed #999',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const menu = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 4, minWidth: 140 };
const item = { padding: '6px 12px', cursor: 'pointer' };

export default function Example() {
  const ref = useRef<HTMLDivElement>(null);
  const [action, setAction] = useState('Right-click in the area');
  return (
    <>
      <div ref={ref} style={area}>
        {action}
      </div>
      <ContextMenu refElement={ref}>
        <div style={menu}>
          {['Open', 'Rename', 'Delete'].map((label) => (
            <div key={label} style={item} onClick={() => setAction(`Clicked on ${label}`)}>
              {label}
            </div>
          ))}
        </div>
      </ContextMenu>
    </>
  );
}
```

The menu has no style of its own: style its content. It is rendered with a `z-index` of 9999.

:::note
Pass the ref object itself (`refElement={ref}`), not `ref.current`. Its element must be rendered with the menu. For an
element rendered later (conditionally), keep it in a state with a ref callback (`ref={setElement}`) and pass the state
(`refElement={element}`): the menu listens to the element as soon as it exists.
:::

## Offset

`offsetX` and `offsetY` move the menu from the position of the mouse, in pixels. Near the edges of the window, the menu
flips or shifts to stay visible.

```tsx live height=260
import { useRef } from 'react';
import { ContextMenu } from 'onekijs-ui';

const area = { height: 160, background: '#eef', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const menu = { background: '#333', color: 'white', borderRadius: 4, padding: '6px 12px' };

export default function Example() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={ref} style={area}>
        Right-click here: the menu opens 10px on the right and 10px below the mouse
      </div>
      <ContextMenu refElement={ref} offsetX={10} offsetY={10}>
        <div style={menu}>Copy</div>
      </ContextMenu>
    </>
  );
}
```

## Customization

`ContextMenu` is a styled component: its root element has the class `o-context-menu`. Extend it with
`styled(ContextMenu)` to give the same look to all your menus:

```tsx
import styled from 'styled-components';
import { ContextMenu } from 'onekijs-ui';

const AppContextMenu = styled(ContextMenu)`
  background: white;
  border: 1px solid #ccc;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
`;
```

## Props

<!-- props:start ContextMenuProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | A class added to the root element of the menu |
| `offsetX` | `number` | `0` | Moves the menu horizontally from the position of the mouse, in pixels |
| `offsetY` | `number` | `0` | Moves the menu vertically from the position of the mouse, in pixels |
| `refElement` | `HTMLElement \| null \| React.RefObject<HTMLElement \| null>` |  | **Required.** The element that opens the menu on a right click: a ref object (`useRef`), whose element must be rendered with the menu, or an element, for example kept in a state by a ref callback (`null` until the element is rendered) |
<!-- props:end -->

## Related

- [`Dropdown`](./dropdown.md): a floating panel attached to an element, opened by your code.
- [`DropdownButton`](../feedback/dropdown-button.md): a button that opens a menu.
