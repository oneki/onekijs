---
title: Table
description: A data table with virtual scrolling, sorting, filtering, local or remote data, expandable rows and custom cells.
---

# Table

`Table` displays a collection of rows. It renders only the visible rows (virtual scrolling), so it handles thousands of
rows, and it sorts, filters and pages the data, either in the browser or by calling your API.

```tsx
import { Table, useTableController } from 'onekijs-ui';
```

## Basic usage

Give the table the rows (`dataSource`) and the columns to display. The `id` of a column is the property of the row
it displays.

```tsx live
import { Table } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', role: 'admin' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', role: 'developer' },
  { id: 3, firstname: 'Olivia', lastname: 'Smith', role: 'designer' },
];

export default function Example() {
  return (
    <Table
      dataSource={users}
      columns={[
        { id: 'firstname', title: 'Firstname' },
        { id: 'lastname', title: 'Lastname' },
        { id: 'role', title: 'Role' },
      ]}
    />
  );
}
```

## Sizing the columns

By default, the columns share the width of the table equally. Each column accepts:

- `width`: a fixed width (`'80px'`, `'20%'`),
- `minWidth` / `maxWidth`: bounds of the width,
- `weight`: the share of the remaining width (a column of weight 2 is twice as wide as a column of weight 1).

```tsx live
import { Table } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', email: 'emma.martin@example.com' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', email: 'liam.dubois@example.com' },
];

export default function Example() {
  return (
    <Table
      dataSource={users}
      columns={[
        { id: 'id', title: 'ID', width: '60px' },
        { id: 'firstname', title: 'Firstname', weight: 1 },
        { id: 'lastname', title: 'Lastname', weight: 1 },
        { id: 'email', title: 'Email', weight: 2, minWidth: '200px' },
      ]}
    />
  );
}
```

## Sorting and filtering

Sorting (click on a title) and filtering (the field under each title) are enabled by default. Disable them with
`sortable={false}` and `filterable={false}`, on the whole table or on a column. The setting of a column wins over the
setting of the table.

```tsx live
import { Table } from 'onekijs-ui';

const users = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  name: ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava'][i % 5] + ' ' + (i + 1),
  age: 20 + ((i * 7) % 40),
  role: ['admin', 'developer', 'designer'][i % 3],
}));

export default function Example() {
  return (
    <Table
      dataSource={users}
      height="300px"
      columns={[
        { id: 'id', title: 'ID', width: '70px', filterable: false },
        { id: 'name', title: 'Name' },
        { id: 'age', title: 'Age' },
        { id: 'role', title: 'Role' },
      ]}
    />
  );
}
```

## Remote data

When `dataSource` is a URL, the table calls the API and loads the rows as the user scrolls. Sorting and filtering are
sent to the API as query parameters (`sortBy`, `filter`, `offset`, `limit`, ...) and the API must answer
`{ data: [...], total: 250 }`.

The API of this example (`/api/users`) is simulated in your browser.

```tsx live height=360
import { Table } from 'onekijs-ui';

export default function Example() {
  return (
    <Table
      dataSource="/api/users"
      height="320px"
      columns={[
        { id: 'id', title: 'ID', width: '70px' },
        { id: 'firstname', title: 'Firstname' },
        { id: 'lastname', title: 'Lastname' },
        { id: 'email', title: 'Email', weight: 2 },
        { id: 'role', title: 'Role' },
      ]}
    />
  );
}
```

## Controlling the table

`useTableController` creates the table outside of the component. The controller gives access to the data and to the
query: filter, sort, search, refresh, ... from anywhere in your component.

```tsx live
import { Button, Table, useTableController } from 'onekijs-ui';

const users = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  role: ['admin', 'developer', 'designer'][i % 3],
}));

export default function Example() {
  const controller = useTableController(users, [
    { id: 'id', title: 'ID', width: '70px' },
    { id: 'name', title: 'Name' },
    { id: 'role', title: 'Role' },
  ]);

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Button onClick={() => controller.addFilter({ id: 'role', field: 'role', operator: 'eq', value: 'admin' })}>
          Only admins
        </Button>
        <Button pattern="outline" onClick={() => controller.removeFilter('role')}>
          Everybody
        </Button>
        <Button pattern="flat" onClick={() => controller.sortBy({ field: 'name', dir: 'desc' })}>
          Sort by name (desc)
        </Button>
      </div>
      <Table controller={controller} height="260px" />
    </>
  );
}
```

## Row events

`onRowClick`, `onRowEnter`, `onRowLeave`, `onRowOver` and `onRowOut` receive the item of the row. `highlightRow`
highlights the row under the mouse and `stripRows` alternates the background of the rows.

```tsx live
import { useState } from 'react';
import { Table } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois' },
  { id: 3, firstname: 'Olivia', lastname: 'Smith' },
  { id: 4, firstname: 'Noah', lastname: 'Janssens' },
];

export default function Example() {
  const [selected, setSelected] = useState<string>();
  return (
    <>
      <Table
        dataSource={users}
        highlightRow
        stripRows
        onRowClick={(item) => setSelected(`${item.data?.firstname} ${item.data?.lastname}`)}
        columns={[
          { id: 'firstname', title: 'Firstname' },
          { id: 'lastname', title: 'Lastname' },
        ]}
      />
      <p>Selected: {selected ?? 'nobody'}</p>
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `dataSource` | `T[] \| string \| () => T[] \| Promise<T[]>` | | The rows, or the URL of the API that returns them. |
| `columns` | `TableColumn<T>[]` | | The columns. Not needed with a `controller`. |
| `controller` | `TableController` | | A controller created by `useTableController`. Replaces `dataSource` and `columns`. |
| `height` | `string \| number` | | The height of the table. The rows scroll inside. |
| `sortable` | `boolean` | `true` | Enables the sorting on the columns. |
| `filterable` | `boolean` | `true` | Enables the filters on the columns. |
| `fixHeader` | `boolean` | `true` | Keeps the header visible while scrolling. |
| `highlightRow` | `boolean` | | Highlights the row under the mouse. |
| `stripRows` | `boolean` | | Alternates the background color of the rows. |
| `onRowClick` | `(item, rowIndex) => void` | | Called when a row is clicked. Also `onRowEnter`, `onRowLeave`, `onRowOver`, `onRowOut`. |
| `ExpandedComponent` | `React.FC<TableExpandedProps>` | | The content displayed under an expanded row. |
| `autoRefresh` | `number` | | Reloads the data every _n_ milliseconds. |
| `NotFoundComponent` | `React.FC \| null` | | Displayed when there is no row. |
| `ToolbarTopComponent` | `React.FC` | | A toolbar above the table. Also `ToolbarBottomComponent` and the `Left`, `Center`, `Right` variants. |

### Column

| Property | Type | Description |
| -------- | ---- | ----------- |
| `id` | `string` | The property of the row displayed in the column. Supports paths: `address.city`. |
| `title` | `string` | The title of the column. |
| `width`, `minWidth`, `maxWidth` | `string` | The width of the column. |
| `weight` | `number` | The share of the remaining width. |
| `sortable`, `filterable` | `boolean` | Overrides the setting of the table for this column. |
| `CellComponent` | `Cell` | A custom cell. |
| `Displayer` | `React.FC` | Formats the value of a cell. |
