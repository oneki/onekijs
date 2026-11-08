---
slug: /components/grid
title: Grid
description: A 12-column responsive grid (Row and Col) with gaps, breakpoints and alignment.
sidebar_position: 1
---

# Grid

`Row` and `Col` lay out content on a grid of 12 columns. A column takes a number of these 12 columns, and this number
can change with the width of the window.

```tsx
import { Col, Row } from 'onekijs-ui';
```

## Basic usage

`size` is the number of columns (from 1 to 12) taken by a `Col`. The columns of a `Row` are displayed side by side.

```tsx live
import { Col, Row } from 'onekijs-ui';

const cell = { padding: 12, background: 'rgba(0, 114, 163, 0.12)', border: '1px solid rgba(0, 114, 163, 0.4)' };

export default function Example() {
  return (
    <Row gap="8px">
      <Col size={4}>
        <div style={cell}>size=4</div>
      </Col>
      <Col size={8}>
        <div style={cell}>size=8</div>
      </Col>
      <Col size={3}>
        <div style={cell}>size=3</div>
      </Col>
      <Col size={3}>
        <div style={cell}>size=3</div>
      </Col>
      <Col size={6}>
        <div style={cell}>size=6</div>
      </Col>
    </Row>
  );
}
```

The row wraps: when the sizes of the columns exceed 12, the next columns start a new line. `Row` and `Col` render a
`<div>` and accept all its attributes (`style`, `className`, `onClick`, ...).

## Gaps

`gap` is the space between the columns. `gapX` (between the columns of a line) and `gapY` (between the lines) override
it. The width of a column takes the gap into account, so 12 columns still fit on a line, and the first and last columns
of a line touch the edges of the row.

```tsx live
import { Col, Row } from 'onekijs-ui';

const cell = { padding: 12, background: 'rgba(0, 114, 163, 0.12)', border: '1px solid rgba(0, 114, 163, 0.4)' };

export default function Example() {
  return (
    <Row gapX="24px" gapY="8px">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Col size={4} key={i}>
          <div style={cell}>Column {i}</div>
        </Col>
      ))}
    </Row>
  );
}
```

## Responsive sizes

`xs`, `sm`, `md`, `lg` and `xl` set the size of a column when the window is at least as wide as the breakpoint of the
theme. `size` is the size on the smallest screens, and each breakpoint overrides the previous ones (mobile first).

| Prop   | Applies when the window is at least | Breakpoint of the theme |
| ------ | ----------------------------------- | ----------------------- |
| `size` | always                              |                         |
| `xs`   | 576px                               | `theme.breakpoints.xs`  |
| `sm`   | 768px                               | `theme.breakpoints.sm`  |
| `md`   | 992px                               | `theme.breakpoints.md`  |
| `lg`   | 1200px                              | `theme.breakpoints.lg`  |
| `xl`   | 1850px                              | `theme.breakpoints.xl`  |

In the example below, the cards are stacked on a phone, two by line from 768px and four by line from 992px.

```tsx live
import { Col, Row } from 'onekijs-ui';

const cell = { padding: 12, background: 'rgba(0, 114, 163, 0.12)', border: '1px solid rgba(0, 114, 163, 0.4)' };

export default function Example() {
  return (
    <Row gap="8px">
      {['Users', 'Products', 'Orders', 'Invoices'].map((title) => (
        <Col size={12} sm={6} md={3} key={title}>
          <div style={cell}>{title}</div>
        </Col>
      ))}
    </Row>
  );
}
```

:::note
The breakpoints are compared with the width of the window, not with the width of the row. The preview of this page is
narrower than 768px, so the cards are stacked: click on **StackBlitz** to open the example in a full window.
:::

The breakpoints come from the theme (`theme.breakpoints`): change them in the theme to change the grid.

## Alignment and order

`alignItems` aligns the columns of a line vertically (`stretch` by default: the columns of a line have the same
height). `reverse` displays the columns from right to left.

```tsx live
import { Col, Row } from 'onekijs-ui';

const cell = { padding: 12, background: 'rgba(0, 114, 163, 0.12)', border: '1px solid rgba(0, 114, 163, 0.4)' };

export default function Example() {
  return (
    <>
      <Row gap="8px" alignItems="center" marginBottom="16px">
        <Col size={4}>
          <div style={{ ...cell, height: 80 }}>Tall</div>
        </Col>
        <Col size={4}>
          <div style={cell}>Centered</div>
        </Col>
        <Col size={4}>
          <div style={cell}>Centered</div>
        </Col>
      </Row>
      <Row gap="8px" reverse>
        <Col size={4}>
          <div style={cell}>First</div>
        </Col>
        <Col size={4}>
          <div style={cell}>Second</div>
        </Col>
        <Col size={4}>
          <div style={cell}>Third</div>
        </Col>
      </Row>
    </>
  );
}
```

## Offset

`offset` leaves empty columns before a column: `offset={3}` starts the column after 3 of the 12 columns.

```tsx live
import { Col, Row } from 'onekijs-ui';

const cell = { padding: 12, background: 'rgba(0, 114, 163, 0.12)', border: '1px solid rgba(0, 114, 163, 0.4)' };

export default function Example() {
  return (
    <Row gap="8px">
      <Col size={6} offset={3}>
        <div style={cell}>Centered, size=6 offset=3</div>
      </Col>
      <Col size={4}>
        <div style={cell}>size=4</div>
      </Col>
      <Col size={4} offset={4}>
        <div style={cell}>size=4 offset=4</div>
      </Col>
    </Row>
  );
}
```

The offset is the same on all screens. To change it with the width of the window, use an empty `Col` with responsive
sizes instead.

## Margins and width

`margin`, `marginX`, `marginY`, `marginTop`, `marginBottom`, `marginLeft` and `marginRight` set the margins of the
row: the most specific prop wins. `width` (`100%` by default) sets its width, and `xs`, `sm`, `md`, `lg`, `xl` on a
`Row` set its width from a breakpoint.

## Customization

`Row` and `Col` are styled components: extend them with styled-components. The row has the class `o-row`, and each
column the classes `o-col` and `o-col-<size>` (plus `o-col-<breakpoint>-<size>` for the responsive sizes and
`o-col-offset-<offset>` for the offset).

```tsx live
import styled from 'styled-components';
import { Col, Row } from 'onekijs-ui';

const BorderedRow = styled(Row)`
  padding: 8px 0;
  border-top: 1px solid #ccc;
  border-bottom: 1px solid #ccc;
  .o-col {
    text-align: center;
  }
`;

export default function Example() {
  return (
    <BorderedRow>
      <Col size={4}>Name</Col>
      <Col size={4}>Email</Col>
      <Col size={4}>Role</Col>
    </BorderedRow>
  );
}
```

## Props

### Row

<!-- props:start RowProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `alignItems` | `Property.AlignItems` | `'stretch'` | The vertical alignment of the columns of the row (CSS `align-items`) |
| `gap` | `Property.Width<TLength>` | `'0px'` | The space between the columns, horizontally and vertically (`'16px'`, `'1rem'`, ...) |
| `gapX` | `Property.Width<TLength>` |  | The horizontal space between the columns. Overrides `gap` |
| `gapY` | `Property.Height<TLength>` |  | The vertical space between the lines of columns. Overrides `gap` |
| `lg` | `Property.Width<TLength>` |  | The width of the row when the window is at least as wide as the `lg` breakpoint of the theme (1200px) |
| `margin` | `Property.Margin<TLength>` | `'0px'` | The four margins of the row (a single length) |
| `marginBottom` | `Property.Margin<TLength>` |  | The bottom margin of the row. Overrides `marginY` and `margin` |
| `marginLeft` | `Property.Margin<TLength>` |  | The left margin of the row. Overrides `marginX` and `margin` |
| `marginRight` | `Property.Margin<TLength>` |  | The right margin of the row. Overrides `marginX` and `margin` |
| `marginTop` | `Property.Margin<TLength>` |  | The top margin of the row. Overrides `marginY` and `margin` |
| `marginX` | `Property.Margin<TLength>` |  | The left and right margins of the row. Overrides `margin` |
| `marginY` | `Property.Margin<TLength>` |  | The top and bottom margins of the row. Overrides `margin` |
| `md` | `Property.Width<TLength>` |  | The width of the row when the window is at least as wide as the `md` breakpoint of the theme (992px) |
| `reverse` | `boolean` | `false` | Displays the columns from right to left (`flex-direction: row-reverse`) |
| `sm` | `Property.Width<TLength>` |  | The width of the row when the window is at least as wide as the `sm` breakpoint of the theme (768px) |
| `width` | `Property.Width<TLength>` | `'100%'` | The width of the row |
| `xl` | `Property.Width<TLength>` |  | The width of the row when the window is at least as wide as the `xl` breakpoint of the theme (1850px) |
| `xs` | `Property.Width<TLength>` |  | The width of the row when the window is at least as wide as the `xs` breakpoint of the theme (576px) |

Also accepts the attributes of the native element (`InputHTMLAttributes`).
<!-- props:end -->

### Col

<!-- props:start ColProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `lg` | `GridSize` |  | The number of columns taken when the window is at least 1200px wide (the `lg` breakpoint of the theme) |
| `md` | `GridSize` |  | The number of columns taken when the window is at least 992px wide (the `md` breakpoint of the theme) |
| `offset` | `GridSize` |  | The number of columns (out of 12) left empty before the column |
| `size` | `GridSize` |  | **Required.** The number of columns (out of 12) taken by the column on all screens, unless a breakpoint prop (`xs`, `sm`, `md`, `lg`, `xl`) says otherwise |
| `sm` | `GridSize` |  | The number of columns taken when the window is at least 768px wide (the `sm` breakpoint of the theme) |
| `xl` | `GridSize` |  | The number of columns taken when the window is at least 1850px wide (the `xl` breakpoint of the theme) |
| `xs` | `GridSize` |  | The number of columns taken when the window is at least 576px wide (the `xs` breakpoint of the theme) |

Also accepts the attributes of the native element (`InputHTMLAttributes`).
<!-- props:end -->

## Related

- [`Dashboard`](./dashboard.md): the layout of a whole application (header, side panels, body).
- [`Card`](./card.md): a box with a title, to put in the columns.
