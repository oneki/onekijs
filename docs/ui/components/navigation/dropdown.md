---
slug: /components/dropdown
title: Dropdown
description: A floating panel attached to an element, positioned automatically, to build menus, pickers and popovers.
sidebar_position: 3
---

# Dropdown

`Dropdown` displays a floating panel next to an element (the trigger) and keeps it attached to it when the page
scrolls or the trigger moves. It is the building block of `Select`, `DropdownButton` and the date pickers: use it to
build your own menus and popovers.

```tsx
import { Dropdown, useDropdown } from 'onekijs-ui';
```

## Basic usage

`useDropdown()` returns a `Dropdown` component and a ref callback: give the ref to the trigger, and the dropdown is
attached to it. The dropdown is controlled: `open` displays it.

```tsx live height=260
import { useState } from 'react';
import { Button, useDropdown } from 'onekijs-ui';

const panel = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 12 };

export default function Example() {
  const [Dropdown, triggerRef] = useDropdown();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        Toggle the dropdown
      </Button>
      <Dropdown open={open} placement="bottom-start" distance={4}>
        <div style={panel}>Any content: a menu, a form, a calendar, ...</div>
      </Dropdown>
    </>
  );
}
```

The dropdown has no style of its own (no background, no border): style its content. By default its width is the
width of the trigger (see [Width](#width)).

You can also use `Dropdown` directly and give it the trigger element with `refElement`:

```tsx
import { useState } from 'react';
import { Dropdown } from 'onekijs-ui';

const [trigger, setTrigger] = useState<HTMLElement | null>(null);

<button ref={setTrigger}>Trigger</button>
<Dropdown refElement={trigger} open={open}>...</Dropdown>
```

## Placement

`placement` is the side of the trigger where the dropdown opens: `top`, `bottom`, `left` or `right`, optionally
aligned on the start or the end of the trigger (`bottom-start`, `right-end`, ...). When there is not enough room, the
dropdown flips to the opposite side, or to the first placement of `fallbackPlacements` that fits.

With `auto` (the default), `auto-start` or `auto-end`, the dropdown opens on the side with the most room, among
`fallbackPlacements` if they are set.

`distance` moves the dropdown away from the trigger and `skidding` moves it along the trigger, in pixels.

```tsx live height=300
import { useState } from 'react';
import { Button, useDropdown } from 'onekijs-ui';

const panel = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 8, whiteSpace: 'nowrap' as const };
const placements = ['bottom-start', 'bottom-end', 'top', 'right', 'left-start'] as const;

export default function Example() {
  const [Dropdown, triggerRef] = useDropdown();
  const [placement, setPlacement] = useState<(typeof placements)[number]>();
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 90 }}>
        {placements.map((p) => (
          <Button key={p} size="small" pattern={p === placement ? 'solid' : 'outline'} onClick={() => setPlacement(p)}>
            {p}
          </Button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <span ref={triggerRef} style={{ padding: '8px 16px', border: '2px dashed #999' }}>
          Trigger
        </span>
      </div>
      <Dropdown open={placement !== undefined} placement={placement} distance={6} widthModifier="min">
        <div style={panel}>{placement}</div>
      </Dropdown>
    </>
  );
}
```

## Width

`widthModifier` sets the width of the dropdown from the width of the trigger:

- `same` (default): the same width as the trigger,
- `min`: at least the width of the trigger, wider if the content needs it,
- `max`: at most the width of the trigger.

`width` sets a CSS width on the dropdown. With `same`, the width of the trigger wins: combine `width` with `min` or
`max`.

```tsx live height=330
import { useState } from 'react';
import { Button, useDropdown } from 'onekijs-ui';

const trigger = { padding: '8px 16px', border: '2px dashed #999', display: 'inline-block' };
const panel = { background: 'white', border: '1px solid #ccc', padding: 8 };

const Demo = ({ modifier, open }: { modifier: 'same' | 'min' | 'max'; open: boolean }) => {
  const [Dropdown, triggerRef] = useDropdown();
  return (
    <div style={{ width: 200 }}>
      <span ref={triggerRef} style={trigger}>
        {modifier}
      </span>
      <Dropdown open={open} placement="bottom-start" distance={4} widthModifier={modifier}>
        <div style={panel}>A content longer than the trigger</div>
      </Dropdown>
    </div>
  );
};

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button pattern="outline" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Open'} the dropdowns
      </Button>
      <div style={{ display: 'flex', gap: 32, marginTop: 16 }}>
        <Demo modifier="same" open={open} />
        <Demo modifier="min" open={open} />
        <Demo modifier="max" open={open} />
      </div>
    </>
  );
}
```

## Closing on a click outside

The dropdown does not close by itself. To close it when the user clicks elsewhere, use `useClickOutside` (exported by
`onekijs-ui`) with the trigger and the content of the dropdown. Here, a small menu:

```tsx live height=260
import { useRef, useState } from 'react';
import { Button, useClickOutside, useDropdown } from 'onekijs-ui';

const menu = { background: 'white', border: '1px solid #ccc', borderRadius: 4, padding: 4 };
const item = { padding: '6px 12px', cursor: 'pointer' };

export default function Example() {
  const [Dropdown, triggerRef] = useDropdown();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState('nothing');
  const triggerContainer = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useClickOutside([triggerContainer, content], () => setOpen(false));

  const select = (value: string) => {
    setChoice(value);
    setOpen(false);
  };

  return (
    <>
      <span ref={triggerContainer}>
        <Button ref={triggerRef} onClick={() => setOpen(!open)}>
          Sort by
        </Button>
      </span>
      <span style={{ marginLeft: 12 }}>Selected: {choice}</span>
      <Dropdown open={open} placement="bottom-start" widthModifier="min" distance={4}>
        <div ref={content} style={menu}>
          {['Name', 'Date', 'Size'].map((value) => (
            <div key={value} style={item} onClick={() => select(value)}>
              {value}
            </div>
          ))}
        </div>
      </Dropdown>
    </>
  );
}
```

For a button with a menu, [`DropdownButton`](../feedback/dropdown-button.md) does this for you.

## Attach to the body

The dropdown is rendered where it is declared: a positioned parent with `overflow: hidden` (a card, a scrolling
panel, ...) clips it. With `attachToBody`, it is rendered at the end of `document.body` and is never clipped. `zIndex` (`1` by default)
puts it above the other elements of the page. Open both dropdowns below:

```tsx live height=240
import { useState } from 'react';
import { Button, useDropdown } from 'onekijs-ui';

const panel = { background: 'white', border: '1px solid #ccc', padding: 8 };
const box = { position: 'relative' as const, overflow: 'hidden', height: 60, width: 220, border: '1px solid #999', padding: 8 };

const Demo = ({ attachToBody }: { attachToBody: boolean }) => {
  const [Dropdown, triggerRef] = useDropdown();
  const [open, setOpen] = useState(false);
  return (
    <div style={box}>
      <Button ref={triggerRef} size="small" onClick={() => setOpen(!open)}>
        attachToBody={String(attachToBody)}
      </Button>
      <Dropdown open={open} attachToBody={attachToBody} placement="bottom-start" widthModifier="min" zIndex={10}>
        <div style={panel}>
          Line 1<br />
          Line 2<br />
          Line 3
        </div>
      </Dropdown>
    </div>
  );
};

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 32 }}>
      <Demo attachToBody={false} />
      <Demo attachToBody />
    </div>
  );
}
```

## Animation and events

`animationTimeout` (in milliseconds, `0` by default) animates the opening and the closing (a fade and a slide). The
callbacks `onDropStart`, `onDropping`, `onDropDone`, `onCollapseStart`, `onCollapsing` and `onCollapseDone` receive the
DOM node of the dropdown at each phase of the animation, and `onUpdate` is called each time the position is computed
again.

```tsx live height=240
import { useState } from 'react';
import { Button, useDropdown } from 'onekijs-ui';

const panel = { background: 'white', border: '1px solid #ccc', padding: 12 };

export default function Example() {
  const [Dropdown, triggerRef] = useDropdown();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('closed');
  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        Toggle
      </Button>
      <span style={{ marginLeft: 12 }}>{status}</span>
      <Dropdown
        open={open}
        animationTimeout={300}
        placement="bottom-start"
        widthModifier="min"
        distance={4}
        onDropDone={() => setStatus('open')}
        onCollapseDone={() => setStatus('closed')}
      >
        <div style={panel}>Animated content</div>
      </Dropdown>
    </>
  );
}
```

## Customization

`Dropdown` is a styled component: the container has the classes `o-dropdown-container` and `o-dropdown-open` (or
`o-dropdown-close`), and the content is in an element `o-dropdown`. Style your content directly, or extend the
dropdown with `styled(Dropdown)`.

## Props

<!-- props:start DropdownComponentProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animationTimeout` | `number` | `0` | The duration of the opening and closing animations, in milliseconds. `0` disables the animation |
| `attachToBody` | `boolean` | `false` | Renders the dropdown at the end of `document.body` (a React portal), so that a parent with `overflow: hidden` does not clip it |
| `className` | `string` |  | A class added to the container of the dropdown |
| `distance` | `number` | `0` | The distance between the trigger and the dropdown, in pixels |
| `fallbackPlacements` | `DropdownPlacement[]` |  | The placements tried when the dropdown does not fit with `placement`. With an `auto` placement, the placements allowed |
| `onCollapseDone` | `(node: HTMLElement) => void` |  | Called when the dropdown is closed (end of the animation), with its DOM node |
| `onCollapseStart` | `(node: HTMLElement) => void` |  | Called when the dropdown starts to close, with its DOM node |
| `onCollapsing` | `(node: HTMLElement) => void` |  | Called during the closing animation, with the DOM node of the dropdown |
| `onDropDone` | `(node: HTMLElement, isAppearing: boolean) => void` |  | Called when the dropdown is open (end of the animation), with its DOM node |
| `onDropping` | `(node: HTMLElement, isAppearing: boolean) => void` |  | Called during the opening animation, with the DOM node of the dropdown |
| `onDropStart` | `(node: HTMLElement, isAppearing: boolean) => void` |  | Called when the dropdown starts to open, with its DOM node. `isAppearing` is `true` when the dropdown is mounted open |
| `onUpdate` | `AnyFunction<void>` |  | Called each time the position of the dropdown is computed again |
| `open` | `boolean` |  | Displays the dropdown |
| `placement` | `DropdownPlacement` | `'auto'` | The side of the trigger where the dropdown opens (`bottom-start`, `top`, `right-end`, ...). `auto`, `auto-start` and `auto-end` choose the side with the most room |
| `refElement` | `HTMLElement \| null` |  | The trigger: the element the dropdown is attached to. Set by the `Dropdown` returned by `useDropdown` |
| `skidding` | `number` | `0` | Moves the dropdown along the trigger, in pixels |
| `width` | `string` |  | A CSS width for the dropdown. With `widthModifier="same"`, the width of the trigger wins |
| `widthModifier` | `DropdownWidthModifier` | `'same'` | Sets the width of the dropdown from the width of the trigger: `same` (equal), `min` (at least), `max` (at most) |
| `zIndex` | `number` | `1` | The z-index of the dropdown |
<!-- props:end -->

`useDropdown()` returns `[Dropdown, ref]`: a `Dropdown` that accepts the same props, except `refElement`, and the ref
callback to give to the trigger.

## Related

- [`DropdownButton`](../feedback/dropdown-button.md): a button that opens a menu.
- [`ContextMenu`](./context-menu.md): a menu opened by a right click.
- [`Tooltip`](./tooltip.md): a small floating text displayed on hover.
- [`Select`](../forms/select.md): a field with a list of options, built on `Dropdown`.
