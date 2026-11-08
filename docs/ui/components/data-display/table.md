---
slug: /components/table
title: Table
description: A data table with virtual scrolling, sorting, filtering, local or remote data, expandable rows, custom cells and CSV export.
sidebar_position: 1
---

# Table

`Table` displays a collection of rows. It renders only the visible rows (virtual scrolling), so it handles thousands of
rows, and it sorts, filters and pages the data, either in the browser or by calling your API.

```tsx
import { Table, useTableController, textColumn, numberColumn, enumColumn } from 'onekijs-ui';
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

The `id` of a column accepts a path (`address.city`). The table identifies a row by its `id` property (by its position
when it has none). When your rows have another identifier, give the table an `adapter` that returns it
(`adapter={(row) => ({ id: row.uuid })}`).

## Sizing the columns

By default, the columns share the width of the table equally. Each column accepts:

- `width`: a fixed width (`'80px'`, `'20%'`),
- `minWidth`: the minimal width,
- `weight`: the share of the free width (a column of weight 2 is twice as wide as a column of weight 1).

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

The icon on the left of a filter opens the list of operators: _contains_ (default), _equals_, _starts with_,
_ends with_ and their negations. With local data, the rows are filtered as you type. With remote data, the filter is
sent when you press `Enter`.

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

## Column factories

A column is a plain object, but the factories build columns with the right filter, sorting and export settings for
a type of data:

| Factory | Cell | Filter | Sortable | Use |
| ------- | ---- | ------ | -------- | --- |
| `textColumn(id, options)` | the value as text | text (_contains_, _equals_, ...) | yes | Text |
| `numberColumn(id, options)` | the value as text | number (_equals_, _greater than_, ...) | yes | Numbers |
| `enumColumn(id, options)` | the value as text | a multiple select (`filterDataSource`) | yes | A value among a known list |
| `linkColumn(id, options)` | a link to `href` | text | yes | A link to the detail of a row |
| `inputColumn`, `selectColumn`, `checkboxColumn`, `textareaColumn` | a form field | none | no | Editable rows of a [`FormTable`](#editable-rows-formtable) |

The second argument accepts every property of a column (`title`, `width`, `CellComponent`, ...) and overrides the
defaults of the factory.

```tsx live
import { Table, enumColumn, numberColumn, textColumn } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', age: 31, role: 'admin' },
  { id: 2, firstname: 'Liam', age: 25, role: 'developer' },
  { id: 3, firstname: 'Olivia', age: 42, role: 'designer' },
  { id: 4, firstname: 'Noah', age: 37, role: 'developer' },
];

const columns = [
  numberColumn('id', { title: 'ID', width: '90px' }),
  textColumn('firstname', { title: 'Firstname' }),
  numberColumn('age', { title: 'Age' }),
  enumColumn('role', {
    title: 'Role',
    filterDataSource: [
      ['admin', 'Administrator'],
      ['developer', 'Developer'],
      ['designer', 'Designer'],
    ],
  }),
];

export default function Example() {
  return <Table dataSource={users} columns={columns} />;
}
```

`filterDataSource` lists the values proposed by the filter of an `enumColumn`: plain values, or `[value, label]`
pairs.

`linkColumn` renders the value as a `Link` of the router of Oneki.js. `href` is a URL or a function that receives the
item of the row:

```tsx
import { Table, linkColumn, textColumn } from 'onekijs-ui';

const columns = [
  linkColumn('name', { title: 'Name', href: (item) => `/users/${item.id}` }),
  textColumn('email', { title: 'Email' }),
];

export const UsersTable = () => <Table dataSource="/api/users" columns={columns} height="400px" />;
```

### Inside a component: the use\*Column hooks

The columns must keep the same identity between two renders. Declare them outside of the component, or use the hook
version of the factory inside the component: `useTextColumn`, `useNumberColumn`, `useEnumColumn`, `useLinkColumn`,
`useInputColumn`, `useSelectColumn`, `useCheckboxColumn`, `useTextareaColumn`. A hook creates the column on the first
render and returns the same column afterwards: later changes of its options are ignored.

```tsx
import { Table, useTableController, useTextColumn } from 'onekijs-ui';

export const UsersTable = ({ title }: { title: string }) => {
  const nameColumn = useTextColumn('name', { title });
  const controller = useTableController('/api/users', [nameColumn]);
  return <Table controller={controller} height="400px" />;
};
```

## Custom cells

`CellComponent` replaces the content of the cells of a column. It receives the item of the row (`item`, with the
row in `item.data`), the row itself (`data`), the `column`, `rowIndex` and `colIndex`.

```tsx live
import { Table, TableBodyCellProps, Tag } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', active: true },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', active: false },
  { id: 3, firstname: 'Olivia', lastname: 'Smith', active: true },
];

type User = { id: number; firstname: string; lastname: string; active: boolean };

const NameCell = ({ data }: TableBodyCellProps<User>) => (
  <strong>
    {data.firstname} {data.lastname.toUpperCase()}
  </strong>
);

const StatusCell = ({ data }: TableBodyCellProps<User>) => (
  <Tag kind={data.active ? 'success' : 'danger'}>{data.active ? 'Active' : 'Inactive'}</Tag>
);

export default function Example() {
  return (
    <Table
      dataSource={users}
      columns={[
        { id: 'lastname', title: 'Name', CellComponent: NameCell },
        { id: 'active', title: 'Status', CellComponent: StatusCell, filterable: false, width: '140px' },
      ]}
    />
  );
}
```

The other slots of a column:

- `TitleComponent` replaces the content of the title cell, `help` adds a tooltip next to the title.
- `FilterComponent` replaces the filter (`TableTextFilterComponent`, `TableNumberFilterComponent`, ... are exported).
- `className` (a string or a function of the item) adds a class to the cells, `headerClassName` to the title.
- `ErrorBoundaryComponent` wraps each cell, to catch the errors of a custom cell.
- `Displayer` renders the value of a cell when the form that contains a [`FormTable`](#editable-rows-formtable) is
  displayed as a summary. It is not used to render the cells of the table.

## Expandable rows

`ExpandedComponent` is displayed under a row when the user expands it. The table adds a first column with a toggler.
The component receives the `item` of the row and its `rowIndex`.

```tsx live
import { Table, TableExpandedProps } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', bio: 'Emma leads the platform team since 2019.' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', bio: 'Liam builds the mobile application.' },
  { id: 3, firstname: 'Olivia', lastname: 'Smith', bio: 'Olivia designs the user interfaces.' },
];

const Details = ({ item }: TableExpandedProps) => <div style={{ padding: '12px 16px' }}>{item.data.bio}</div>;

export default function Example() {
  return (
    <Table
      dataSource={users}
      ExpandedComponent={Details}
      columns={[
        { id: 'firstname', title: 'Firstname' },
        { id: 'lastname', title: 'Lastname' },
      ]}
    />
  );
}
```

The controller toggles a row by code: `controller.toggle(item)`.

## Toolbars

A toolbar is displayed above and under the table. Fill its slots with `ToolbarTopLeftComponent`,
`ToolbarTopCenterComponent`, `ToolbarTopRightComponent` and their `ToolbarBottom*` equivalents, or replace a whole
toolbar with `ToolbarTopComponent` / `ToolbarBottomComponent`.

A toolbar component is rendered inside the table: `useTableService()` returns the controller of the table.

```tsx live
import { Button, Table, numberColumn, textColumn, useTableService } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', role: 'admin' },
  { id: 2, firstname: 'Liam', role: 'developer' },
  { id: 3, firstname: 'Olivia', role: 'designer' },
];

const Count = () => {
  const table = useTableService();
  return <span>{table.total} users</span>;
};

const Actions = () => {
  const table = useTableService();
  return (
    <Button size="small" pattern="outline" onClick={() => table.clearFilter()}>
      Clear the filters
    </Button>
  );
};

export default function Example() {
  return (
    <Table
      dataSource={users}
      ToolbarTopLeftComponent={Count}
      ToolbarTopRightComponent={Actions}
      columns={[numberColumn('id', { title: 'ID', width: '90px' }), textColumn('firstname', { title: 'Firstname' }), textColumn('role', { title: 'Role' })]}
    />
  );
}
```

## Export to CSV or JSON

`controller.serialize(rows, 'csv' | 'json')` converts rows to a CSV (with a `sep=,` first line for Excel) or JSON
string. The title of a column is its header.

Only the columns with a `serializer` are exported. The column factories set one (the value of the cell; the label for
an `enumColumn` or a `selectColumn` with `[value, label]` pairs). A plain column is not exported unless you give it a
`serializer`: `(row, column, format) => value`.

```tsx live
import { Button, Table, defaultCellSerializer, textColumn, useTableService } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', role: 'admin' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', role: 'developer' },
];

const columns = [
  textColumn('firstname', { title: 'Firstname' }),
  textColumn('lastname', { title: 'Lastname', serializer: (row) => row.lastname.toUpperCase() }),
  { id: 'role', title: 'Role', serializer: defaultCellSerializer },
  { id: 'id', title: 'Not exported' },
];

const ExportButton = () => {
  const table = useTableService();
  const download = () => {
    const csv = table.serialize(table.data ?? [], 'csv');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = 'users.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <Button size="small" onClick={download}>
      Export to CSV
    </Button>
  );
};

export default function Example() {
  return <Table dataSource={users} columns={columns} ToolbarTopRightComponent={ExportButton} />;
}
```

`table.data` holds the rows currently loaded (filtered and sorted). With remote data, it holds only the pages loaded
so far: fetch all the rows from your API to export them.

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

With `fetchOnce`, the table loads all the rows in one request, then sorts and filters them in the browser. The format
of the request and of the response (`dataKey`, `totalKey`, `method`, a custom `fetcher`, ...) is configured with the
options of `useTableController`: they are the options of the
[collections of Oneki.js](/docs/guides/collections/remote).

`dataSource` also accepts a function that returns the rows or a promise of the rows: the table calls it once, when it
is mounted.

## Virtual scrolling and height

With a `height`, the table scrolls inside and renders only the visible rows. Without a `height`, all the rows are
rendered: keep it for small tables.

```tsx live
import { Table } from 'onekijs-ui';

const rows = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}`, value: (i * 37) % 1000 }));

export default function Example() {
  return (
    <Table
      dataSource={rows}
      height="320px"
      columns={[
        { id: 'id', title: 'ID', width: '100px' },
        { id: 'name', title: 'Name' },
        { id: 'value', title: 'Value' },
      ]}
    />
  );
}
```

The virtual scrolling is tuned with:

- `itemHeight`: the estimated height of a row in pixels (37 by default). The real height of each row is measured once
  it is rendered.
- `preload`: the number of rows loaded by the first request (50 by default).
- `increment`: the number of rows loaded when the user scrolls to rows that are not loaded yet (50 by default).
- `parentRef`: the element that scrolls, when it is not the table itself.

The header stays visible while the rows scroll (`fixHeader`, enabled by default).

## Auto refresh and follow mode

- `autoRefresh={5000}` refreshes the rows every 5 seconds: with a URL, the API is called again with the current
  filters and sort, without the loading indicator.
- `follow={2000}` polls the API every 2 seconds for new rows (the query starts at the current total) and appends
  them, like `tail -f`. Add `tail` to keep the table scrolled to the last row, until the user scrolls up.

```tsx
import { Table } from 'onekijs-ui';

export const Logs = () => (
  <Table
    dataSource="/api/logs"
    height="400px"
    follow={2000}
    tail
    sortable={false}
    columns={[
      { id: 'date', title: 'Date', width: '200px' },
      { id: 'message', title: 'Message' },
    ]}
  />
);
```

The controller starts and stops them by code: `startAutoRefresh(ms)`, `stopAutoRefresh()`, `startFollow(ms)`,
`stopFollow()`.

## Row events

`onRowClick` is called with the item and the index of a row when the user clicks on it, `onRowEnter` and `onRowLeave`
when the mouse enters and leaves a row. `onRowOver` and `onRowOut` follow the `mouseover` and `mouseout` events:
they are called again each time the mouse moves from a cell of the row to another one.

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
  const [clicked, setClicked] = useState<string>();
  const [hovered, setHovered] = useState<string>();
  return (
    <>
      <Table
        dataSource={users}
        highlightRow
        onRowClick={(item) => setClicked(`${item.data?.firstname} ${item.data?.lastname}`)}
        onRowEnter={(item) => setHovered(item.data?.firstname)}
        onRowLeave={() => setHovered(undefined)}
        columns={[
          { id: 'firstname', title: 'Firstname' },
          { id: 'lastname', title: 'Lastname' },
        ]}
      />
      <p>Clicked: {clicked ?? 'nobody'}</p>
      <p>Under the mouse: {hovered ?? 'nobody'}</p>
    </>
  );
}
```

`onRowClick` replaces the default behavior of a click, which [selects the row](#selecting-rows). `onRowEnter` and
`onRowLeave` replace the default behavior of the mouse, which marks the row under it as `highlighted` in the
controller.

## Row styles

`stripRows` alternates the background of the rows. `highlightRow` adds the class `o-table-body-row-hover` to the row
under the mouse. `rowClassName` adds a class to each row: a string, or a function of the item of the row and its
index.

```tsx live
import styled from 'styled-components';
import { Table } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', active: true },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', active: false },
  { id: 3, firstname: 'Olivia', lastname: 'Smith', active: true },
  { id: 4, firstname: 'Noah', lastname: 'Janssens', active: true },
];

const UsersTable = styled(Table)`
  .inactive {
    color: #999;
    text-decoration: line-through;
  }
`;

export default function Example() {
  return (
    <UsersTable
      dataSource={users}
      stripRows
      rowClassName={(item) => (item?.data?.active ? '' : 'inactive')}
      columns={[
        { id: 'firstname', title: 'Firstname' },
        { id: 'lastname', title: 'Lastname' },
      ]}
    />
  );
}
```

## Selecting rows

Each item of the table has a `selected` flag, managed by the controller: `setSelected`, `addSelected` and
`removeSelected` take a target type (`'id'`, `'item'`, `'value'` or `'uid'`) and one target or a list. A click on a
row selects it and unselects the others, a second click unselects it (unless the table has an `onRowClick`). The
table does not display the selection: render it yourself, for example with a checkbox cell and `rowClassName`.

```tsx live
import styled from 'styled-components';
import { Checkbox, Table, TableBodyCellProps, useTableController, useTableService } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma' },
  { id: 2, firstname: 'Liam' },
  { id: 3, firstname: 'Olivia' },
];

const SelectCell = ({ item }: TableBodyCellProps) => {
  const table = useTableService();
  const toggle = (checked: boolean) =>
    checked ? table.addSelected('item', item) : table.removeSelected('item', item);
  return <Checkbox value={!!item.selected} onChange={toggle} />;
};

const SelectableTable = styled(Table)`
  .selected-row {
    background-color: rgba(0, 114, 163, 0.12);
  }
`;

export default function Example() {
  const controller = useTableController(users, [
    { id: 'select', width: '50px', CellComponent: SelectCell, sortable: false, filterable: false },
    { id: 'firstname', title: 'Firstname' },
  ]);
  const selected = controller.items.filter((item) => item?.selected).map((item) => item?.data?.firstname);
  return (
    <>
      <SelectableTable controller={controller} rowClassName={(item) => (item?.selected ? 'selected-row' : '')} />
      <p>Selected: {selected.join(', ') || 'nobody'}</p>
    </>
  );
}
```

To select rows as the value of a form field, use a [`FormTable`](#editable-rows-formtable) with a `dataSource`: it adds
the checkboxes and stores the selection in the form.

## Controlling the table

`useTableController(dataSource, columns, options)` creates the table outside of the component. The controller gives
access to the data and to the query: filter, sort, search, refresh, ... from anywhere in your component. Pass it to
the table with `controller`: `dataSource` and `columns` of the table are then ignored.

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

Give a filter the `id` of the column it applies to: the filter field of the column then shows it. Inside the table
(a cell, a toolbar, an expanded row), `useTableService()` returns the same controller.

The options (third argument) are the options of the collections of Oneki.js: `adapter`, `fetchOnce`,
`initialFilter`, `initialSortBy`, `initialSearch`, `initialLimit`, `initialParams`, `fetcher`, `method`, `dataKey`,
`totalKey`, `throttle`, ...

### Controller API

| Member | Description |
| ------ | ----------- |
| `items`, `data`, `total`, `status` | The items (with their metadata), the rows, the number of rows and the loading status. |
| `columns`, `addColumn(column, position?)`, `removeColumn(id)` | The columns, and adds or removes a column. |
| `addFilter(filter)`, `addFilterCriteria(field, operator, value, not?, id?)`, `removeFilter(id)`, `filter(filter)`, `clearFilter()` | Filters the rows. |
| `sortBy(sortBy)`, `addSortBy(sortBy)`, `removeSortBy(id)`, `clearSortBy()` | Sorts the rows (`{ field, dir: 'asc' \| 'desc', id? }`). |
| `search(value)`, `clearSearch()` | A full-text search, sent as `search` to an API. In the browser, it applies to the `text` of the items (see `adapter`). |
| `setParam(key, value)`, `setParams(params)`, `clearParam(key)` | Extra query parameters sent to the API. |
| `setData(rows)`, `setUrl(url)` | Replaces the rows, or the URL of the API. |
| `refresh()`, `reload()` | Runs the current query again, or reloads from the start. |
| `setSelected`, `addSelected`, `removeSelected` | Changes the `selected` flag of items. Same for `active`, `highlighted` and `disabled` (`setActive`, ...). |
| `toggle(item)` | Expands or collapses a row (with an `ExpandedComponent`). |
| `serialize(rows, format)` | Converts rows to a CSV or JSON string. |
| `startAutoRefresh(ms)`, `stopAutoRefresh()`, `startFollow(ms)`, `stopFollow()` | Starts or stops the auto refresh and the follow mode. |
| `getFilter()`, `getFilterById(id)`, `getSortBy()`, `getSearch()`, `getParams()` | Reads the current query. |

## Editable rows: FormTable

`FormTable` is a table bound to an array field of a form: each row is an item of the array, and its cells are form
fields built with `inputColumn`, `selectColumn`, `checkboxColumn` and `textareaColumn`. The user adds and removes
rows. These column factories work only inside a `FormTable`.

```tsx
import { Form, useFormController } from 'onekijs';
import { FormTable, SubmitButton, inputColumn, useTableController } from 'onekijs-ui';

const columns = [inputColumn('street', { title: 'Street', required: true })];

export const AddressesForm = () => {
  const form = useFormController({ addresses: [{ street: 'Rue Haute 1' }] });
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={(values) => console.log(values)}>
      <FormTable name="addresses" label="Addresses" controller={table} />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
};
```

See [FormTable](../forms/form-table.md) for the editable columns, the selection mode and the options.

## Customization

### Theme tokens

The style of the tables comes from `theme.table`: `bgColor`, `shadow`, the header (`thBgColor`, `thFontColor`,
`thFontSize`, `thFontWeigth`, `thFontCase`, `thPaddingX`, `thPaddingY`, `thBorderBottomColor`, `thBorderBottomWidth`,
`thFilterInputBgColor`, ...), the cells (`tdFontColor`, `tdFontSize`, `tdPaddingX`, `tdPaddingY`,
`tdBorderBottomColor`, ...), the rows (`tdStripBgColor`, `tdHoverBgColor`, `tdHoverFontColor`, `tdExpandedBgColor`)
and the loading rows (`loadingRowBgColor`, `loadingRowMinHeight`).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  table: {
    thFontCase: 'none',
    tdStripBgColor: 'lightest',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Class names

Every part of the table has a class: `o-table`, `o-table-header`, `o-table-header-title-container`,
`o-table-header-filter`, `o-table-body`, `o-table-body-row`, `o-table-body-row-even` / `-odd` (with `stripRows`),
`o-table-body-row-expanded`, `o-table-body-cell`, `o-table-footer`, `o-table-actions-top`, `o-table-actions-bottom`,
... `Table` is a styled component: extend it with `styled(Table)` to target them, as in the examples above.

## Props

### Table

<!-- props:start TableProps exclude=fit -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `TableItemAdapter<T>` |  | Builds the metadata of the item of a row from its data: `id`, `text`, `disabled`, ... By default, the `id` is the `id` property of the row |
| `autoRefresh` | `number` |  | Refreshes the rows every `autoRefresh` milliseconds: with a URL, the API is called again with the current query (filters, sort, ...), without displaying the loading indicator |
| `bodyClassName` | `string` |  | A CSS class added to the body of the table |
| `BodyComponent` | `React.FC<TableBodyProps<T, I>>` |  | Replaces the body of the table (the rows) |
| `className` | `string` |  |  |
| `columns` | `TableColumn<T, I>[]` |  | The columns of the table. Ignored when a `controller` is given |
| `controller` | `CollectionProxy<T, I, S, C>` |  | A controller created by `useTableController`. It holds the rows and the columns: `dataSource`, `columns`, `adapter`, `fetchOnce` and `selected` are then ignored |
| `dataSource` | `string \| T[] \| (() => T[] \| Promise<T[]>)` |  | The rows: an array, the URL of an API that returns `{ data, total }`, or a function that returns the rows (synchronously or as a promise). Ignored when a `controller` is given |
| `ExpandedComponent` | `React.FC<TableExpandedProps<T, I>>` |  | The content displayed under a row when it is expanded. When set, the table adds a first column with a toggler to expand or collapse each row |
| `fetchOnce` | `boolean` | `false` | With a URL as `dataSource`: loads all the rows in one request, then sorts and filters them in the browser |
| `filterable` | `boolean` | `true` | Displays a filter under the title of each column. A column can override it with its own `filterable` |
| `fixHeader` | `boolean` | `true` | Keeps the header visible while the rows scroll. Applies when the table has a `height` |
| `follow` | `number` |  | Polls the API every `follow` milliseconds for new rows (the next query starts at the current total) and appends them, like `tail -f` on a log |
| `footer` | `boolean` | `false` | Displays a footer row (see the `FooterComponent` of a column) |
| `footerClassName` | `string` |  | A CSS class added to the footer |
| `FooterComponent` | `React.FC<TableFooterProps<T, I>>` |  | Replaces the footer of the table |
| `grow` | `string` |  | The `id` of the column that takes the remaining width. The other columns keep their `width` / `minWidth` |
| `header` | `boolean` | `true` | Displays the header (titles and filters) |
| `headerClassName` | `string` |  | A CSS class added to the header |
| `HeaderComponent` | `React.FC<TableHeaderProps<T, I>>` |  | Replaces the header of the table |
| `height` | `string \| number` |  | The maximal height of the table (`'400px'`, `400`). The rows scroll inside and only the visible rows are rendered (virtual scrolling). Without a height, all the rows are rendered |
| `highlightRow` | `boolean` |  | Adds the class `o-table-body-row-hover` to the row under the mouse |
| `increment` | `number` | `50` | Virtual scrolling: the number of rows loaded each time the user scrolls to rows that are not loaded yet |
| `itemHeight` | `number \| ((index: number) => number)` | `37` | Virtual scrolling: the estimated height of a row in pixels (the real height is measured once the row is rendered) |
| `LoadingComponent` | `React.FC` |  | Displayed while the first rows are loading |
| `LoadingRowComponent` | `React.FC` |  | Displayed in place of a row that is loading |
| `NotFoundComponent` | `React.FC<TableNotFoundProps> \| null` |  | Displayed when there is no row. `null` displays nothing |
| `onRowClick` | `TableRowHandler<T, I>` |  | Called with the item and the index of a row when the user clicks on it. Without it, a click selects the row (and unselects the others) and a second click unselects it |
| `onRowEnter` | `TableRowHandler<T, I>` |  | Called when the mouse enters a row (`mouseenter`). Without it, the row is marked as highlighted in the controller |
| `onRowLeave` | `TableRowHandler<T, I>` |  | Called when the mouse leaves a row (`mouseleave`). Without it, the row is no longer marked as highlighted |
| `onRowOut` | `TableRowHandler<T, I>` |  | Called when the mouse moves out of a row or out of one of its elements (`mouseout`: called again for each cell) |
| `onRowOver` | `TableRowHandler<T, I>` |  | Called when the mouse moves onto a row or onto one of its elements (`mouseover`: called again for each cell) |
| `paddingEnd` | `number` |  | Virtual scrolling: a space in pixels after the last row |
| `paddingStart` | `number` |  | Virtual scrolling: a space in pixels before the first row |
| `parentRef` | `React.MutableRefObject<HTMLDivElement \| null>` |  | Virtual scrolling: the element that scrolls, when it is not the table itself (e.g. the page) |
| `preload` | `number` | `50` | Virtual scrolling: the number of rows loaded by the first request |
| `rowClassName` | `string \| ((item: I \| undefined, rowIndex: number, columns: TableColumn<T, I>[]) => string)` |  | A CSS class added to each row, or a function that returns the class of a row |
| `RowComponent` | `React.FC<TableBodyRowProps<T, I>>` |  | Replaces the component that renders a row |
| `selected` | `T[]` |  | The rows selected at creation (their data, matched by id): their item has `selected: true`. The table does not display the selection (see `rowClassName`). Ignored when a `controller` is given |
| `serializer` | `(data: T[], format: TableSerializerFormat) => string` |  | Replaces the export of the rows (`controller.serialize(rows, format)`): receives the rows and the format (`csv` or `json`) and returns the exported text. By default, the columns with a `serializer` are exported |
| `sortable` | `boolean` | `true` | Sorts the rows when the user clicks on the title of a column. A column can override it with its own `sortable` |
| `stripRows` | `boolean` |  | Alternates the background color of the rows |
| `tail` | `boolean` |  | Keeps the table scrolled to the last row when new rows arrive (see `follow`), until the user scrolls up |
| `ToolbarBottomCenterComponent` | `React.FC` |  | Displayed in the center of the toolbar under the table |
| `ToolbarBottomComponent` | `React.FC` |  | Replaces the bottom toolbar (and its `Left`, `Center` and `Right` slots) |
| `ToolbarBottomLeftComponent` | `React.FC` |  | Displayed on the left of the toolbar under the table |
| `ToolbarBottomRightComponent` | `React.FC` |  | Displayed on the right of the toolbar under the table |
| `ToolbarTopCenterComponent` | `React.FC` |  | Displayed in the center of the toolbar above the table |
| `ToolbarTopComponent` | `React.FC` |  | Replaces the top toolbar (and its `Left`, `Center` and `Right` slots) |
| `ToolbarTopLeftComponent` | `React.FC` |  | Displayed on the left of the toolbar above the table |
| `ToolbarTopRightComponent` | `React.FC` |  | Displayed on the right of the toolbar above the table |
<!-- props:end -->

### Column

<!-- props:start TableColumnSpec -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `CellComponent` | `Cell<T, I>` |  | The component that renders a cell. It receives the item of the row (`item`), its data (`data`), the column and the indexes. By default, the cell displays the value of the property `id` of the row |
| `className` | `string \| ((item: I, column: TableColumn<T, I>, rowIndex: number) => string)` |  | A CSS class added to the cells of the column, or a function that returns the class of a cell |
| `Displayer` | `React.FC<TableCellDisplayerProps<T>>` |  | Renders the value of the cell when a form that contains the table (`FormTable`) is displayed as a summary |
| `ErrorBoundaryComponent` | `ComponentType<PropsWithChildren<TableBodyCellProps<T, I>>>` |  | Wraps each cell: an error boundary that catches the errors of a cell |
| `filterable` | `boolean` |  | Displays a filter under the title. Overrides the `filterable` of the table |
| `FilterComponent` | `React.FC<TableHeaderCellProps<T, I>>` | `TableTextFilterComponent` | The filter displayed under the title. By default, a text filter (contains, equals, starts with, ...) |
| `footerClassName` | `string \| ((column: TableColumn<T, I>) => string)` |  | A CSS class added to the footer cell of the column |
| `FooterComponent` | `React.FC<TableFooterCellProps<T, I>>` |  | The footer cell of the column (displayed when the table has `footer`) |
| `headerClassName` | `string \| ((column: TableColumn<T, I>) => string)` |  | A CSS class added to the title of the column |
| `help` | `ReactNode` |  | A help text displayed in a tooltip next to the title |
| `id` | `string` |  | **Required.** The property of the row displayed in the column. Accepts a path (`address.city`). It is also the field used to sort and filter the column |
| `maxWidth` | `string` |  | The maximal width of the column (`'300px'`) |
| `minWidth` | `string` |  | The minimal width of the column (`'150px'`) |
| `serializer` | `TableCellSerializer<T, I>` |  | Converts the value of a cell when the table is exported (`controller.serialize(data, 'csv' \| 'json')`). Only the columns with a serializer are exported. The column factories (`textColumn`, ...) set one by default |
| `sortable` | `boolean` |  | Sorts the rows when the user clicks on the title. Overrides the `sortable` of the table |
| `title` | `string` |  | The title of the column |
| `TitleComponent` | `React.FC<TableHeaderCellProps<T, I>>` |  | Replaces the content of the title cell |
| `weight` | `number` | `1` | The share of the free width taken by the column: a column of weight 2 is twice as wide as a column of weight 1 |
| `width` | `string` |  | A fixed width (`'80px'`, `'20%'`) |
<!-- props:end -->

### Cell component

The props received by a `CellComponent`:

<!-- props:start TableBodyCellProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | The CSS class of the cell (the `className` of the column) |
| `colIndex` | `number` |  | **Required.** The index of the column |
| `column` | `TableColumn<T, I>` |  | **Required.** The column of the cell |
| `data` | `T` |  | **Required.** The data of the row (same as `item.data`) |
| `item` | `I` |  | **Required.** The item of the row: its data (`item.data`) and its metadata (`id`, `selected`, `expanded`, ...) |
| `rowId` | `string \| number` |  | The `id` of the item of the row |
| `rowIndex` | `number` |  | **Required.** The index of the row |
<!-- props:end -->

### Expanded component

<!-- props:start TableExpandedProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `item` | `I` |  | **Required.** The item of the expanded row (its data is `item.data`) |
| `rowId` | `string \| number` |  | The `id` of the item of the row |
| `rowIndex` | `number` |  | **Required.** The index of the row |
<!-- props:end -->

### Options of the factories

`enumColumn`:

<!-- props:start EnumColumnOptions only=filterDataSource -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `filterDataSource` | `[Primitive, string][] \| string[]` |  | **Required.** The values proposed by the filter of the column (a multiple select): a list of values, or a list of `[value, label]` pairs. With pairs, the export (`serialize`) uses the label |
<!-- props:end -->

`linkColumn`:

<!-- props:start LinkColumnOptions only=href -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `href` | `string \| ((item: I) => string)` |  | **Required.** The URL of the link, or a function that receives the item of the row and returns the URL |
<!-- props:end -->

## Related

- [`List`](list.md): a list of items with the same data features, without columns.
- [`Tree`](tree.md): hierarchical data.
- [`FormTable`](../forms/form-table.md): an editable array field of a form.
