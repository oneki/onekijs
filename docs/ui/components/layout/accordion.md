---
slug: /components/accordion
title: Accordion
description: A list of panels with a title; a click on a title expands its content and collapses the others.
sidebar_position: 4
---

# Accordion

`Accordion` stacks panels with a title. A click on a title expands the content of the panel, and by default collapses
the other panels: the user sees one section at a time.

```tsx
import { Accordion, AccordionPanel } from 'onekijs-ui';
```

## Basic usage

Each `AccordionPanel` has a `title` and a content (its children). All the panels are collapsed at first.

```tsx live height=260
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  return (
    <Accordion>
      <AccordionPanel title="Shipping">
        <p>Orders are shipped within 2 business days.</p>
      </AccordionPanel>
      <AccordionPanel title="Returns">
        <p>You can return a product within 30 days.</p>
      </AccordionPanel>
      <AccordionPanel title="Warranty">
        <p>All the products have a 2-year warranty.</p>
      </AccordionPanel>
    </Accordion>
  );
}
```

A click on the title of the expanded panel collapses it. The content of a collapsed panel is removed from the page, so
a component inside it loses its local state.

## Expanded at first

`initialActive` expands a panel when the accordion is displayed, and makes it the active panel (highlighted). The
accordion manages the state afterwards: changing `initialActive` later has no effect.

```tsx live height=260
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  return (
    <Accordion>
      <AccordionPanel title="Shipping">
        <p>Orders are shipped within 2 business days.</p>
      </AccordionPanel>
      <AccordionPanel title="Returns" initialActive>
        <p>You can return a product within 30 days.</p>
      </AccordionPanel>
      <AccordionPanel title="Warranty">
        <p>All the products have a 2-year warranty.</p>
      </AccordionPanel>
    </Accordion>
  );
}
```

## Several panels expanded

With `multiExpand`, expanding a panel does not collapse the others. The active panel (highlighted) is the last one
expanded, and every expanded panel has an open arrow.

```tsx live height=320
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  return (
    <Accordion multiExpand>
      <AccordionPanel title="Filters">
        <p>Category, price, brand...</p>
      </AccordionPanel>
      <AccordionPanel title="Sort">
        <p>By name, by price...</p>
      </AccordionPanel>
      <AccordionPanel title="Display">
        <p>Grid or list.</p>
      </AccordionPanel>
    </Accordion>
  );
}
```

A click on the title of an expanded panel collapses it, whether it is the active one or not.

## Filling the height of the container

With `mode="pushToBottom"`, the accordion takes the height of its container, and the expanded panel takes the space
left by the titles of the other panels: the titles of the next panels stay at the bottom, and the content scrolls if it
is higher. The container needs a height. With `multiExpand`, the expanded panels share the space.

```tsx live height=340
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ height: 300 }}>
      <Accordion mode="pushToBottom" border>
        <AccordionPanel title="Inbox" initialActive>
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i}>Message {i + 1}</p>
          ))}
        </AccordionPanel>
        <AccordionPanel title="Archive">
          <p>3 messages</p>
        </AccordionPanel>
        <AccordionPanel title="Trash">
          <p>Empty</p>
        </AccordionPanel>
      </Accordion>
    </div>
  );
}
```

The default `mode` is `push`: the height of a panel is the height of its content, and the next panels move down.

## Border and animation

`border` draws a border around the panels (no border by default). `animate` is the duration of the expand / collapse
animation in milliseconds (150 by default); `0` disables it.

```tsx live height=260
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  return (
    <Accordion border animate={400}>
      <AccordionPanel title="Slow animation" initialActive>
        <p>This panel expands and collapses in 400ms.</p>
      </AccordionPanel>
      <AccordionPanel title="Another panel">
        <p>Content</p>
      </AccordionPanel>
    </Accordion>
  );
}
```

## Navigation menu

With `link`, a click on the title of a panel navigates to a URL (with the router of Oneki.js) and expands the panel.
Combined with the content of the panels, it makes a navigation menu with sections.

```tsx live height=300
import { useLocation } from 'onekijs';
import { Accordion, AccordionPanel } from 'onekijs-ui';

export default function Example() {
  const location = useLocation();
  return (
    <>
      <Accordion>
        <AccordionPanel title="Users" link="/users">
          <p>Create, edit and delete the users.</p>
        </AccordionPanel>
        <AccordionPanel title="Products" link="/products">
          <p>The catalog of products.</p>
        </AccordionPanel>
      </Accordion>
      <p>Current page: {location?.pathname}</p>
    </>
  );
}
```

A click on the active panel does nothing: a panel with a link is not collapsed by its title.

## Custom title

`Component` (on `AccordionPanel`) renders the title of the panel. It receives the `title`, the `active` and `expanded`
states, the `link` and the `onClick` function to call. The title can be any value, not only a string: here, an object with a
label and a counter.

Reuse the class `o-accordion-panel-title` to keep the style of the theme.

```tsx live height=260
import { Accordion, AccordionPanel, AccordionPanelTitleProps, Tag, TogglerIcon } from 'onekijs-ui';

type Title = { label: string; count: number };

function TitleWithCount({ title, expanded, onClick }: AccordionPanelTitleProps<Title>) {
  return (
    <div className="o-accordion-panel-title" onClick={onClick}>
      <TogglerIcon open={expanded} />
      <span style={{ flexGrow: 1 }}>{title.label}</span>
      <Tag>{title.count}</Tag>
    </div>
  );
}

export default function Example() {
  return (
    <Accordion>
      <AccordionPanel title={{ label: 'Inbox', count: 12 }} Component={TitleWithCount}>
        <p>12 messages</p>
      </AccordionPanel>
      <AccordionPanel title={{ label: 'Archive', count: 3 }} Component={TitleWithCount}>
        <p>3 messages</p>
      </AccordionPanel>
    </Accordion>
  );
}
```

## Customization

### Theme tokens

The style of the accordion comes from `theme.accordion`: the colors of the titles (`fontColor`, `bgColor`, and their
`hover*` and `active*` variants), `fontWeight`, `fontSize`, the paddings (`paddingX`, `paddingY`), the border
(`borderColor`, `borderRadius`, `borderStyle`, `borderWidth`) and the size of the arrow (`togglerIconWidth`,
`togglerIconHeight`).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  accordion: {
    activeBgColor: 'primary',
    activeFontColor: 'white',
    paddingY: 'md',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Accordion` is a styled component: extend it with styled-components. Its elements have the classes
`o-accordion-container`, `o-accordion-panel` (plus `o-accordion-panel-active` for the active one and
`o-accordion-panel-expanded` for the expanded ones), `o-accordion-panel-title` and `o-accordion-content`.

```tsx live height=200
import styled from 'styled-components';
import { Accordion, AccordionPanel } from 'onekijs-ui';

const PaddedAccordion = styled(Accordion)`
  .o-accordion-content {
    padding: 0 16px;
  }
`;

export default function Example() {
  return (
    <PaddedAccordion>
      <AccordionPanel title="Padded content" initialActive>
        <p>The content is indented.</p>
      </AccordionPanel>
    </PaddedAccordion>
  );
}
```

`Component` (on `Accordion`) replaces the container of the panels (`AccordionContainer`, a `<div>` with the class
`o-accordion-container`).

## Props

### Accordion

<!-- props:start AccordionProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` | `150` | The animation duration when a panel is expanded or collapse A value of 0 disables the animation |
| `border` | `boolean` | `false` | a flag to indicate whether the border of the accordion is visible or not |
| `className` | `string` |  | A CSS class name that is attached to the accordion root element Multiple class names must be separated by spaces |
| `Component` | `FCC<Omit<AccordionProps, 'Component'>>` | `AccordionComponent` | The unstyled component that is used to render the accordion |
| `mode` | `'push' \| 'pushToBottom'` | `'push'` | `push` means that the height of an accordion panel is derived from the height of its content `pushToBottom` means that the accordion takes the height of its container: the expanded panel takes the remaining space after the titles of the other panels (and scrolls if its content is higher). With `multiExpand`, the expanded panels share this space |
| `multiExpand` | `boolean` | `false` | Indicates if multiple panels can be expanded at the same time |
<!-- props:end -->

### AccordionPanel

<!-- props:start AccordionPanelProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `Component` | `FCC<AccordionPanelTitleProps<T>>` | `AccordionPanelTitle` | The component used to render the title |
| `initialActive` | `boolean` | `false` | Indicates if the panel is active. This value cannot be changed afterwards since it's managed by the accordion Active and expand are similar if it's "single-expand" accordion. For a multi-expand accordion, the active panel is the last expanded one Only one panel can be active at the same time |
| `initialExpand` | `boolean` |  | Indicates if the panel is expanded. This value cannot be changed afterwards since it's managed by the accordion. Defaults to the value of `initialActive` |
| `link` | `string` |  | Used to redirect the user to an URL instead of expanding a content (for example `/users`). A click on the title of an inactive panel navigates to this URL with the router of Oneki.js and expands the panel |
| `title` | `T` |  | **Required.** The title of the panel. This value is rendered by the property Component |
<!-- props:end -->

### Title component

The props received by the `Component` of an `AccordionPanel`:

<!-- props:start AccordionPanelTitleProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `active` | `boolean` |  | **Required.** Indicates that the panel is the active one |
| `expanded` | `boolean` |  | Indicates that the content of the panel is displayed. With `multiExpand`, several panels can be expanded but only one is active |
| `link` | `string` |  | Indicates that a click on the title should redirect the user to an URL instead of expanding a content |
| `onClick` | `AnyFunction` |  | **Required.** Listener that is called when the user clicks on the title |
| `title` | `T` |  | **Required.** The title that must be rendered by the Component |
<!-- props:end -->

## Related

- [Card](./card.md): a single box that opens and closes.
- [Tabs](./tabs.md): one section at a time, with the titles side by side.
