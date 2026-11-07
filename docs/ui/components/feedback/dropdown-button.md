---
slug: /components/dropdown-button
title: DropdownButton
description: A button with an arrow that opens a menu or any content below it, and closes it on a click outside.
sidebar_position: 2
---

# DropdownButton

A `DropdownButton` is a [`Button`](./button.md) with an arrow: a click opens a list of actions (or any content) below
the button, and a click outside closes it.

```tsx
import { DropdownButton } from 'onekijs-ui';
```

## Basic usage

The dropdown is controlled: `open` displays it, `onDrop` is called when the user opens it and `onCollapse` when the
user closes it (a new click on the button, or a click outside). `listElement` is the content of the dropdown.

```tsx live height=260
import { useState } from 'react';
import { DropdownButton } from 'onekijs-ui';

const menu = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 4 };
const item = { padding: '6px 12px', cursor: 'pointer' };

export default function Example() {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState('none');
  const run = (name: string) => {
    setAction(name);
    setOpen(false);
  };
  return (
    <>
      <DropdownButton
        open={open}
        onDrop={() => setOpen(true)}
        onCollapse={() => setOpen(false)}
        listElement={
          <div style={menu}>
            {['Edit', 'Duplicate', 'Archive'].map((name) => (
              <div key={name} style={item} onClick={() => run(name)}>
                {name}
              </div>
            ))}
          </div>
        }
      >
        Actions
      </DropdownButton>
      <p>Last action: {action}</p>
    </>
  );
}
```

The content of the dropdown has no style of its own: style your list. It is at least as wide as the button.

## Split button

With `onClick`, the button has two zones: the label calls `onClick` (the main action), and only the arrow opens the
dropdown (the other actions).

```tsx live height=260
import { useState } from 'react';
import { DropdownButton } from 'onekijs-ui';

const menu = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 4 };
const item = { padding: '6px 12px', cursor: 'pointer' };

export default function Example() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  return (
    <>
      <DropdownButton
        kind="success"
        open={open}
        onClick={() => setMessage('Saved')}
        onDrop={() => setOpen(true)}
        onCollapse={() => setOpen(false)}
        listElement={
          <div style={menu}>
            <div
              style={item}
              onClick={() => {
                setMessage('Saved as a draft');
                setOpen(false);
              }}
            >
              Save as a draft
            </div>
          </div>
        }
      >
        Save
      </DropdownButton>
      <p>{message}</p>
    </>
  );
}
```

## Look of the button

`DropdownButton` accepts the props of `Button`: `kind`, `pattern`, `size`, `IconComponent`, `disabled`, ...

```tsx live height=220
import { useState } from 'react';
import { DropdownButton, MenuIcon } from 'onekijs-ui';

const menu = { background: 'white', border: '1px solid #ccc', padding: '6px 12px' };

export default function Example() {
  const [open, setOpen] = useState<string>();
  const props = (name: string) => ({
    open: open === name,
    onDrop: () => setOpen(name),
    onCollapse: () => setOpen((current) => (current === name ? undefined : current)),
    listElement: <div style={menu}>Menu of {name}</div>,
  });
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <DropdownButton {...props('outline')} pattern="outline">
        Outline
      </DropdownButton>
      <DropdownButton {...props('flat')} pattern="flat" size="small">
        Flat
      </DropdownButton>
      <DropdownButton {...props('icon')} kind="dark" IconComponent={MenuIcon}>
        With an icon
      </DropdownButton>
    </div>
  );
}
```

## Position of the dropdown

The props of [`Dropdown`](../navigation/dropdown.md) position the content: `placement` (`'bottom-start'` by default),
`fallbackPlacements`, `distance`, `skidding`, `widthModifier` (`'min'` by default: at least the width of the button),
`width`, `zIndex` (`1000` by default) and `animationTimeout` (`100` ms by default).

```tsx live height=240
import { useState } from 'react';
import { DropdownButton } from 'onekijs-ui';

const menu = { background: 'white', border: '1px solid #ccc', padding: '6px 12px' };

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <DropdownButton
        open={open}
        onDrop={() => setOpen(true)}
        onCollapse={() => setOpen(false)}
        placement="bottom-end"
        distance={4}
        width="240px"
        listElement={<div style={menu}>Aligned on the right edge of the button, 240px wide</div>}
      >
        Options
      </DropdownButton>
    </div>
  );
}
```

`attachDropdownToBody` (or `attachToBody`) renders the dropdown at the end of `document.body`, so that a parent with
`overflow: hidden` does not clip it.

## Customization

The button has the classes of `Button` plus `o-button-dropdown`. The label is in `o-button-dropdown-content` and the
arrow in `o-button-dropdown-icon`. The theme tokens are the ones of `Button` (`theme.buttons.<kind>`).

## Props

<!-- props:start DropDownButtonProps only=listElement,open,onDrop,onCollapse,attachDropdownToBody -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `listElement` | `ReactNode` |  | **Required.** The content of the dropdown, usually a list of actions |
| `open` | `boolean` |  | Displays the dropdown |
| `onDrop` | `AnyFunction` |  | Called when the user opens the dropdown (a click on the button, or on the arrow with `onClick`). Set `open` to `true` in it |
| `onCollapse` | `AnyFunction` |  | Called when the user closes the dropdown (a new click on the button or the arrow, or a click outside). Set `open` to `false` in it |
| `attachDropdownToBody` | `boolean` | `false` | Renders the dropdown at the end of `document.body` (a React portal). `attachToBody` has the same effect and wins when both are set |
<!-- props:end -->

`DropdownButton` also accepts:

- the props of [`Button`](./button.md#props) (`kind`, `pattern`, `size`, `IconComponent`, `onClick`, ...). With
  `onClick`, only the arrow opens the dropdown;
- the props of [`Dropdown`](../navigation/dropdown.md#props) (`placement`, `distance`, `widthModifier`, the animation
  callbacks, ...), with other defaults: `placement` is `'bottom-start'`, `widthModifier` is `'min'`, `zIndex` is
  `1000` and `animationTimeout` is `100`.

## Related

- [`Button`](./button.md): a simple button.
- [`Dropdown`](../navigation/dropdown.md): the floating panel used by the button, to build other kinds of menus.
- [`ContextMenu`](../navigation/context-menu.md): a menu opened by a right click.
