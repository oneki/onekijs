---
slug: /components/tag
title: Tag
description: A small colored label for a status, a category or a count.
sidebar_position: 5
---

# Tag

`Tag` is a small colored label: the status of an item, a category, a keyword, ...

```tsx
import { Tag } from 'onekijs-ui';
```

## Basic usage

```tsx live
import { Tag } from 'onekijs-ui';

export default function Example() {
  return <Tag>New</Tag>;
}
```

## Colors

`kind` is a color of the theme (`primary`, `secondary`, `success`, `info`, `warning`, `danger`, `dark`, `light`, ...):
the tag takes the background and font colors of the solid button of this color.

```tsx live
import { Tag } from 'onekijs-ui';

const kinds = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark', 'light'] as const;

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {kinds.map((kind) => (
        <Tag key={kind} kind={kind}>
          {kind}
        </Tag>
      ))}
    </div>
  );
}
```

Without `kind`, `bgColor` and `fontColor` set the colors: a color of the theme or any CSS color. By default, a tag is
`primary` with a white font.

```tsx live
import { Tag } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Tag bgColor="pink">Theme color</Tag>
      <Tag bgColor="#fde68a" fontColor="#92400e">
        CSS colors
      </Tag>
    </div>
  );
}
```

## Sizes

`size` is `small` (default), `medium` or `large`.

```tsx live
import { Tag } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Tag size="small">Small</Tag>
      <Tag size="medium">Medium</Tag>
      <Tag size="large">Large</Tag>
    </div>
  );
}
```

## Icon, click and margins

`icon` is displayed before the label. With `onClick`, the tag is clickable (the cursor becomes a pointer).
`marginLeft`, `marginRight`, `marginTop` and `marginBottom` accept a spacing of the theme (`xs`, `sm`, `md`, ...) or a
CSS length.

```tsx live
import { useState } from 'react';
import { Tag } from 'onekijs-ui';

const languages = ['TypeScript', 'React', 'Node.js'];

export default function Example() {
  const [selected, setSelected] = useState<string[]>(['React']);
  const toggle = (language: string) =>
    setSelected((current) =>
      current.includes(language) ? current.filter((l) => l !== language) : [...current, language],
    );
  return (
    <div>
      {languages.map((language) => {
        const active = selected.includes(language);
        return (
          <Tag
            key={language}
            kind={active ? 'success' : 'light'}
            icon={active ? '✓' : '+'}
            marginRight="sm"
            size="medium"
            onClick={() => toggle(language)}
          >
            {language}
          </Tag>
        );
      })}
    </div>
  );
}
```

## In a table

A tag is often rendered in a cell, to show a status:

```tsx live
import { Table, TableBodyCellProps, Tag } from 'onekijs-ui';

type Server = { id: number; name: string; status: 'running' | 'stopped' | 'starting' };

const servers: Server[] = [
  { id: 1, name: 'api-server-01', status: 'running' },
  { id: 2, name: 'api-server-02', status: 'stopped' },
  { id: 3, name: 'worker-01', status: 'starting' },
];

const colors = { running: 'success', stopped: 'danger', starting: 'warning' } as const;

const StatusCell = ({ data }: TableBodyCellProps<Server>) => <Tag kind={colors[data.status]}>{data.status}</Tag>;

export default function Example() {
  return (
    <Table
      dataSource={servers}
      columns={[
        { id: 'name', title: 'Name' },
        { id: 'status', title: 'Status', CellComponent: StatusCell, width: '160px' },
      ]}
    />
  );
}
```

## Customization

The tag has the class `o-tag` (and `o-tag-icon` for its icon). `Tag` is a styled component: extend it with
`styled(Tag)`.

```tsx live
import styled from 'styled-components';
import { Tag } from 'onekijs-ui';

const PillTag = styled(Tag)`
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export default function Example() {
  return <PillTag kind="info">Beta</PillTag>;
}
```

## Props

<!-- props:start TagProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `bgColor` | `ColorPropertyTheme \| Property.BackgroundColor` | `'primary'` | The background color: a color of the theme or a CSS color. Ignored when `kind` is set |
| `className` | `string` |  |  |
| `fontColor` | `ColorPropertyTheme \| Property.Color` | `'white'` | The font color: a color of the theme or a CSS color. Ignored when `kind` is set |
| `icon` | `ReactNode` |  | An icon displayed before the label |
| `kind` | `ColorPropertyTheme` |  | A color of the theme (`primary`, `success`, `danger`, ...): the tag takes the background and font colors of the solid button of this color. Wins over `bgColor` and `fontColor` |
| `marginBottom` | `SpacingPropertyTheme \| Property.Margin<TLength>` | `0` | The bottom margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |
| `marginLeft` | `SpacingPropertyTheme \| Property.Margin<TLength>` | `0` | The left margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |
| `marginRight` | `SpacingPropertyTheme \| Property.Margin<TLength>` | `0` | The right margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |
| `marginTop` | `SpacingPropertyTheme \| Property.Margin<TLength>` | `0` | The top margin: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |
| `onClick` | `(event: React.MouseEvent<HTMLElement>) => void` |  | Called when the tag is clicked. The cursor becomes a pointer |
| `size` | `'small' \| 'medium' \| 'large'` | `'small'` | The size of the tag |
<!-- props:end -->

## Related

- [`Table`](table.md): display tags in the cells of a column.
- [`Properties`](properties.md): display a tag as the value of a property.
