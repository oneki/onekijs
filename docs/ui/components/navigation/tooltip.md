---
slug: /components/tooltip
title: Tooltip
description: A small floating text displayed when the user hovers or focuses an element.
sidebar_position: 5
---

# Tooltip

A tooltip explains an element in a few words. It appears when the mouse is over the element, or when the element has
the focus, and disappears when the mouse leaves it.

```tsx
import { Tooltip } from 'onekijs-ui';
```

## Basic usage

Wrap the element in a `Tooltip` and give the text in `content`.

```tsx live height=160
import { Button, Tooltip } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ paddingTop: 60 }}>
      <Tooltip content="Saves the document on the server">
        <Button>Save</Button>
      </Tooltip>
    </div>
  );
}
```

`content` accepts any React node: text, links, formatted content. When `content` is empty, no tooltip is displayed,
which is handy to show a tooltip only in some cases.

The tooltip wraps its children in an inline `div`. It opens on hover and on focus, and closes on Escape. Only one
tooltip is visible at a time.

## Placement

`placement` is the side of the element where the tooltip opens: `top` (default), `bottom`, `left`, `right`, aligned
on the start or the end with `-start` and `-end` (`top-start`, `right-end`, ...). When there is not enough room, the
tooltip flips to the opposite side.

```tsx live height=200
import { Button, Tooltip } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', padding: '60px 0' }}>
      <Tooltip content="On top" placement="top">
        <Button pattern="outline">Top</Button>
      </Tooltip>
      <Tooltip content="On the right" placement="right">
        <Button pattern="outline">Right</Button>
      </Tooltip>
      <Tooltip content="Below" placement="bottom">
        <Button pattern="outline">Bottom</Button>
      </Tooltip>
      <Tooltip content="On the left" placement="left">
        <Button pattern="outline">Left</Button>
      </Tooltip>
    </div>
  );
}
```

## Colors

`kind` is the name of a color of the theme: `secondary` (default), `primary`, `success`, `info`, `warning`, `danger`,
`dark`, `light`, ...

```tsx live height=160
import { Tooltip } from 'onekijs-ui';

const kinds = ['secondary', 'primary', 'success', 'warning', 'danger', 'light'] as const;

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 16, paddingTop: 60 }}>
      {kinds.map((kind) => (
        <Tooltip key={kind} kind={kind} content={`A ${kind} tooltip`} placement="top">
          <span style={{ textDecoration: 'underline dotted' }}>{kind}</span>
        </Tooltip>
      ))}
    </div>
  );
}
```

## Delays

`delayShow` (200 ms by default) is the time the mouse must stay on the element before the tooltip appears.
`delayHide` (300 ms by default) is the time the tooltip stays after the mouse leaves: long enough to move the mouse
into the tooltip and click on a link.

```tsx live height=160
import { HelpIcon, Tooltip } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', paddingTop: 60 }}>
      <span>Password policy</span>
      <Tooltip
        delayShow={0}
        delayHide={1000}
        content={
          <>
            At least 12 characters. <a href="#password">Read more</a>
          </>
        }
      >
        <HelpIcon width="18px" height="18px" color="primary" />
      </Tooltip>
    </div>
  );
}
```

## Attach to the body

The tooltip is rendered in its wrapper: a parent with `overflow: hidden` can clip it. With `attachToBody`, it is
rendered at the end of `document.body` (a React portal) and is never clipped.

```tsx
<Tooltip content="Never clipped" attachToBody>
  <Button>Hover me</Button>
</Tooltip>
```

## Customization

The colors, border, shadow, padding and font size of each kind are defined in `theme.tooltip.<kind>`: `bgColor`,
`color`, `linkColor`, `borderColor`, `borderRadius`, `borderStyle`, `borderWidth`, `boxShadow`, `padding`, `fontSize`.

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  tooltip: {
    secondary: {
      fontSize: 'md',
      padding: 'lg',
    },
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

The wrapper has the class `o-tooltip` and the floating element the class `o-tooltip-container`.

## Props

<!-- props:start TooltipProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `attachToBody` | `boolean` | `false` | Renders the tooltip at the end of `document.body` (a React portal), so that a parent with `overflow: hidden` does not clip it |
| `className` | `string` |  | A class added to the wrapper of the children |
| `content` | `ReactNode` |  | The content of the tooltip: a text or any React node. No tooltip is displayed when it is empty |
| `delayHide` | `number` | `300` | The time the tooltip stays visible after the mouse leaves the element, in milliseconds |
| `delayShow` | `number` | `200` | The time the mouse must stay on the element before the tooltip appears, in milliseconds |
| `kind` | `ColorPropertyTheme` | `'secondary'` | The color of the tooltip: the name of a color of the theme (`secondary`, `primary`, `danger`, ...) |
| `placement` | `Placement` | `'top'` | The side of the element where the tooltip opens (`top`, `bottom-start`, `right`, ...). The tooltip flips when there is not enough room |
<!-- props:end -->

## Related

- [`Button`](../feedback/button.md): `SubmitButton` uses a tooltip to explain why a form cannot be submitted.
- [`Dropdown`](./dropdown.md): a floating panel opened by your code.
- [Icons](../feedback/icons.md): `HelpIcon` is a common trigger for a tooltip.
