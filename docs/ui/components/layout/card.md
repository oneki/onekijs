---
slug: /components/card
title: Card
description: A box with a title that groups related content and can be opened and closed.
sidebar_position: 3
---

# Card

`Card` groups related content in a box with a title. By default, a click on the title closes and reopens the card.

```tsx
import { Card } from 'onekijs-ui';
```

## Basic usage

```tsx live
import { Card } from 'onekijs-ui';

export default function Example() {
  return (
    <Card title="Contact">
      <p>Emma Martin</p>
      <p>emma.martin@example.com</p>
    </Card>
  );
}
```

Click on the title: the card closes with an animation (`animate`, 150ms by default). The content of a closed card is
removed from the page, so a component inside it loses its local state.

## Closed by default

`open={false}` displays the card closed. The user opens it with a click on the title.

```tsx live
import { Card } from 'onekijs-ui';

export default function Example() {
  return (
    <Card title="Advanced settings" open={false}>
      <p>Settings that most users never change.</p>
    </Card>
  );
}
```

## Fixed card

With `collapsable={false}`, the card cannot be closed: the toggler icon is hidden and a click on the title does
nothing.

```tsx live
import { Card } from 'onekijs-ui';

export default function Example() {
  return (
    <Card title="Summary" collapsable={false}>
      <p>3 orders, 2 invoices to pay.</p>
    </Card>
  );
}
```

## Without border

`bordered={false}` removes the border and the shadow of the card.

```tsx live
import { Card } from 'onekijs-ui';

export default function Example() {
  return (
    <Card title="Notes" bordered={false}>
      <p>A card without border, for a lighter page.</p>
    </Card>
  );
}
```

## Controlled card

When you pass `onToggle`, the card is controlled: it displays the value of `open`, and a click on the title calls
`onToggle` instead of changing the state of the card. Use it to open or close the card from your code, or to keep
several cards in sync.

```tsx live
import { useState } from 'react';
import { Button, Card } from 'onekijs-ui';

const sections = ['Identity', 'Address', 'Payment'];

export default function Example() {
  const [open, setOpen] = useState<Record<string, boolean>>({ Identity: true });
  const toggle = (name: string) => setOpen((o) => ({ ...o, [name]: !o[name] }));
  const setAll = (value: boolean) => setOpen(Object.fromEntries(sections.map((s) => [s, value])));

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Button size="small" onClick={() => setAll(true)}>
          Open all
        </Button>
        <Button size="small" pattern="outline" onClick={() => setAll(false)}>
          Close all
        </Button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sections.map((name) => (
          <Card key={name} title={name} open={!!open[name]} onToggle={() => toggle(name)}>
            <p>The {name.toLowerCase()} of the customer.</p>
          </Card>
        ))}
      </div>
    </>
  );
}
```

## Icon

`icon` displays an icon before the title. An `<svg>` without a size takes the size of `theme.card.iconWidth` and
`iconHeight` (16px), and the color of `iconColor`. An icon of Oneki UI keeps its own size and color.

```tsx live
import { Card, InfoIcon } from 'onekijs-ui';

export default function Example() {
  return (
    <Card title="About" icon={<InfoIcon />}>
      <p>Oneki.js helps you build business applications with React.</p>
    </Card>
  );
}
```

## Custom title

`TitleComponent` replaces the header of the card. It receives the `title`, the `icon`, the state of the card
(`open`, `collapsable`) and the `onToggle` function to call on a click.

Reuse the classes `o-card-title-container` and `o-card-title` to keep the style of the theme.

```tsx live
import { Card, CardTitleProps, InfoIcon, TogglerIcon } from 'onekijs-ui';

function TitleWithIcon({ title, icon, open, collapsable, onToggle }: CardTitleProps) {
  return (
    <div className="o-card-title-container" onClick={onToggle}>
      {icon}
      <div className="o-card-title">{title}</div>
      {collapsable && <TogglerIcon open={open} />}
    </div>
  );
}

export default function Example() {
  return (
    <Card title="About" icon={<InfoIcon width="16px" height="16px" />} TitleComponent={TitleWithIcon}>
      <p>The toggler is on the right of the custom title.</p>
    </Card>
  );
}
```

## Customization

### Theme tokens

The style of the cards comes from `theme.card`: `bgColor`, `borderColor`, `borderRadius`, `borderStyle`,
`borderWidth`, `shadow`, the font of the title (`fontColor`, `fontSize`, `fontWeight`, `fontCase`, `letterSpacing`),
the paddings (`paddingX`, `paddingY`), the line under the title (`titleBorderBottomWidth`) and the icon
(`iconColor`, `iconWidth`, `iconHeight`).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  card: {
    fontColor: 'dark',
    borderRadius: 'md',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Card` is a styled component: extend it with styled-components. Its elements have the classes `o-card`,
`o-card-title-container`, `o-card-title-icon`, `o-card-title` and `o-card-content`.

```tsx live
import styled from 'styled-components';
import { Card } from 'onekijs-ui';

const CompactCard = styled(Card)`
  .o-card-title-container {
    padding: 8px 12px;
  }
  .o-card-content {
    padding: 8px 12px;
  }
`;

export default function Example() {
  return (
    <CompactCard title="Compact">
      A card with smaller paddings.
    </CompactCard>
  );
}
```

## Props

<!-- props:start CardProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` | `150` | The duration (in ms) of the open / close animation |
| `bordered` | `boolean` | `true` | Displays a border and a shadow around the card |
| `className` | `string` |  | A CSS class added to the root element of the card (`o-card`) |
| `collapsable` | `boolean` | `true` | Allows the user to open and close the card with a click on its title. A toggler icon is displayed before the title |
| `icon` | `ReactNode` |  | An icon displayed before the title (by the default `TitleComponent`) |
| `onToggle` | `() => void` |  | Called when the user clicks on the title of a collapsable card. When defined, the card is controlled: update `open` in this function |
| `open` | `boolean` | `true` | Indicates whether the card is open. Without `onToggle`, it is only the initial state. With `onToggle`, the card is controlled: it displays this value |
| `title` | `string \| ReactNode` |  | **Required.** The title of the card, displayed in its header |
| `TitleComponent` | `FC<CardTitleProps>` | `CardTitle` | The component that renders the header of the card. It receives the title, the icon, the state (`open`) and the `onToggle` function |
<!-- props:end -->

### TitleComponent

The props received by a `TitleComponent`:

<!-- props:start CardTitleProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` |  | The duration (in ms) of the open / close animation |
| `collapsable` | `boolean` |  | **Required.** Indicates whether the card can be opened and closed |
| `icon` | `ReactNode` |  | The `icon` prop of the card |
| `onToggle` | `() => void` |  | **Required.** Opens or closes the card. Call it on a click |
| `open` | `boolean` |  | **Required.** Indicates whether the card is open |
| `title` | `string \| ReactNode` |  | **Required.** The title of the card |
<!-- props:end -->

## Related

- [Accordion](./accordion.md): a list of panels where only one is open at a time.
- [Grid](./grid.md): place cards side by side.
- [`FormCard`](../forms/form-card.md): a card that groups fields of a form.
