---
slug: /components/form-table
title: FormTable
description: An editable array field of a form, displayed as a table whose cells are form fields, or a table whose selected rows are the value of the field.
sidebar_position: 10
---

# FormTable

`FormTable` binds a table to an array field of a form. In **edition mode**, each row is an item of the array and its
cells are form fields: the user edits the rows, adds and removes them. In **selection mode**, the table lists rows
from a data source and the value of the field is the list of the rows the user checks.

```tsx
import { FormTable, inputColumn, selectColumn, checkboxColumn, textareaColumn, useTableController } from 'onekijs-ui';
```

## Basic usage

Build the columns with the editable column factories, create a table controller without data source
(`useTableController(undefined, columns)`), and give it to a `FormTable` with the `name` of the field. The initial
rows are the initial value of the field.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormTable, SubmitButton, checkboxColumn, inputColumn, selectColumn, useTableController } from 'onekijs-ui';

const columns = [
  inputColumn('street', { title: 'Street', required: true }),
  selectColumn('country', { title: 'Country', dataSource: ['Belgium', 'France', 'Spain'] }),
  checkboxColumn('main', { title: 'Main address' }),
];

export default function Example() {
  const form = useFormController({
    addresses: [{ street: 'Rue Haute 1', country: 'Belgium', main: true }],
  });
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values, null, 2))}>
      <FormTable name="addresses" label="Addresses" controller={table} addLabel="Add an address" />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}
```

The value of the field is an array of objects: `{ addresses: [{ street, country, main }, ...] }`. Each cell is a form
field named `<name>.<row index>.<column id>` (`addresses.0.street`): its validation, its `disabled` state, ... work
like any other field.

## Editable columns

| Factory | Field of the cell | Options |
| ------- | ----------------- | ------- |
| `inputColumn(id, options)` | `FormInput` | The props of an input (`placeholder`, `type`, ...) and of a field (`required`, validators, `defaultValue`, ...). |
| `selectColumn(id, options)` | `FormSelect` | The props of a select (`dataSource`, `adapter`, `multiple`, ...) and of a field. |
| `checkboxColumn(id, options)` | `FormCheckbox` | The props of a checkbox and of a field; `defaultValue` is the value in a new row. |
| `textareaColumn(id, options)` | `FormTextarea` | The props of a textarea and of a field. |

The options also accept the properties of a column (`title`, `width`, `weight`, `help`, ...). These columns are
neither sortable nor filterable, and they work only inside a `FormTable`. Inside a component, use the hook versions
(`useInputColumn`, `useSelectColumn`, `useCheckboxColumn`, `useTextareaColumn`) so that the columns keep their
identity between renders.

`selectColumn` accepts the same `dataSource` as a `Select`: a list of values, a list of `[value, label]` pairs, or the
URL of an API (with an `adapter` that returns the `id` and the `text` of an option). The value stored in the row is
the value of the pair (`'dev'`) or the object returned by the API (`{ id: 4, name: 'Belgium' }`).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormTable, inputColumn, selectColumn, useTableController } from 'onekijs-ui';

type Country = { id: number; name: string };

const columns = [
  inputColumn('name', { title: 'Name' }),
  selectColumn('role', {
    title: 'Role',
    dataSource: [
      ['admin', 'Administrator'],
      ['dev', 'Developer'],
    ],
  }),
  selectColumn('country', {
    title: 'Country',
    dataSource: '/api/countries',
    adapter: (country: Country) => ({ id: country.id, text: country.name }),
  }),
];

export default function Example() {
  const form = useFormController({ members: [{ name: 'Emma', role: 'dev' }] });
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={() => {}}>
      <FormTable name="members" label="Members" controller={table} />
    </Form>
  );
}
```

The column returned by `selectColumn` has a `broker` that filters the options of all its selects at once. With the
options `['Belgium', 'France', 'Spain']`, `column.broker.addFilterCriteria('.', 'eq', 'Belgium', true, 'no-belgium')`
hides Belgium in every row (`'.'` is the option itself; use a property name for objects), and
`column.broker.removeFilter('no-belgium')` shows it again.

## A list of values

A column with an empty `id` edits the row itself: the value of the field is an array of values instead of an array
of objects.

```tsx live
import { Form, useFormController, useValue } from 'onekijs';
import { FormTable, inputColumn, useTableController } from 'onekijs-ui';

const columns = [inputColumn('', { title: 'Email', placeholder: 'name@example.com' })];

const Value = () => <pre>{JSON.stringify(useValue('emails'))}</pre>;

export default function Example() {
  const form = useFormController({ emails: ['emma@example.com'] });
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={() => {}}>
      <FormTable name="emails" label="Emails" controller={table} addLabel="Add an email" />
      <Value />
    </Form>
  );
}
```

## Number of rows

- `required`: the field needs at least one row. Without initial value, the table starts with one empty row.
- `minLength` (or `min`): the minimal number of rows. Without initial value, the table starts with `minLength` empty
  rows.
- `maxLength` (or `max`): the maximal number of rows. The add button disappears when the maximum is reached.

When a row is missing, the field is in error and the error is displayed under the table.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormTable, SubmitButton, inputColumn, useTableController } from 'onekijs-ui';

const columns = [inputColumn('name', { title: 'Name', required: true }), inputColumn('phone', { title: 'Phone' })];

export default function Example() {
  const form = useFormController();
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values, null, 2))}>
      <FormTable name="contacts" label="Contacts" controller={table} required maxLength={3} addLabel="Add a contact" />
      <SubmitButton showErrors>Save</SubmitButton>
    </Form>
  );
}
```

## Adding and removing rows

`addLabel` is the label of the add button (`add` by default), `showAddButton={false}` hides it. By default, the add
button appends an empty row and the remove icon removes the row from the field. `onAdd` and `onRemove` replace these
behaviours, for example to add a row with default values or to ask for a confirmation:

- `onAdd(initialValue)`: add the row yourself, with `form.add(name, value)`.
- `onRemove(form, removedValue, index)`: remove the row yourself, with `form.remove(name, index)`.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormTable, inputColumn, useTableController } from 'onekijs-ui';

type Item = { product: string; quantity: number };

const columns = [inputColumn('product', { title: 'Product' }), inputColumn('quantity', { title: 'Quantity', type: 'number' })];

export default function Example() {
  const form = useFormController({ items: [{ product: 'Phone XL', quantity: 1 }] });
  const table = useTableController(undefined, columns);
  return (
    <Form controller={form} onSubmit={() => {}}>
      <FormTable
        name="items"
        label="Order"
        controller={table}
        addLabel="Add a product"
        onAdd={() => form.add('items', { product: '', quantity: 1 })}
        onRemove={(formService, removed: Item, index) => {
          if (window.confirm(`Remove ${removed.product || 'this row'}?`)) formService.remove('items', index);
        }}
      />
    </Form>
  );
}
```

## Selection mode

When the controller has a data source, the `FormTable` lists its rows with a checkbox in front of each one, and the
value of the field is the list of the checked rows. A click on a row checks or unchecks it.

`format` sets what is stored: `object` (the rows) or `id` (the `id` of the rows). With `auto` (default), the format is
`id` when the initial value is a list of primitives, `object` otherwise.

```tsx live
import { Form, useFormController, useValue } from 'onekijs';
import { FormTable, useTableController } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', role: 'admin' },
  { id: 2, firstname: 'Liam', role: 'developer' },
  { id: 3, firstname: 'Olivia', role: 'designer' },
];

const Value = () => <pre>members: {JSON.stringify(useValue('members'))}</pre>;

export default function Example() {
  const form = useFormController({ members: [2] });
  const table = useTableController(users, [
    { id: 'firstname', title: 'Firstname' },
    { id: 'role', title: 'Role' },
  ]);
  return (
    <Form controller={form} onSubmit={() => {}}>
      <FormTable name="members" label="Members" controller={table} format="id" />
      <Value />
    </Form>
  );
}
```

The table keeps the features of a `Table`: the data source can be the URL of an API, and the columns are sortable and
filterable.

:::caution
The checkbox of the header is checked as soon as one row is checked. A click on it unchecks all the rows, or, when no
row is checked, checks all the loaded rows: it then stores the rows themselves, even with `format="id"`.
:::

## Customization

`FormTable` accepts the props of a `Table` (`height`, `stripRows`, toolbars, ...) and of a field layout (`label`,
`description`, `help`, `layout`, ...). `DeleteRowComponent` replaces the cell with the remove icon (edition mode),
`SelectRowComponent` the cell with the checkbox (selection mode); they receive the props of a cell.
`useFormTableContext()` gives them the name of the field and the `onAdd`, `onRemove` and `onSelect` handlers.

The table has the class `o-form-table`; the add button `o-form-table-add` and the remove icon `o-form-table-remove`.

## Props

<!-- props:start FormTableProps only=name,controller,addLabel,showAddButton,onAdd,onRemove,format,minLength,maxLength,DeleteRowComponent,SelectRowComponent,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `controller` | `CollectionProxy<T, I, S, C>` |  | **Required.** A controller created by `useTableController`: it holds the rows and the columns |
| `addLabel` | `string` | `'add'` | The label of the button that adds a row |
| `showAddButton` | `boolean` | `true` | Displays the button that adds a row (edition mode) |
| `onAdd` | `(initialValue: Partial<T> \| undefined) => void` |  | Called when the user clicks on the add button, in place of the default behaviour (a new row is added to the field). Receives the initial value of the new row |
| `onRemove` | `(form: FormService, removedValue: T, index: number) => void` |  | Called when the user removes a row, in place of the default behaviour (`form.remove(name, index)`) |
| `format` | `'id' \| 'object' \| 'auto'` | `'auto'` | Selection mode only (a controller with a `dataSource`): the value of the field is the list of the selected rows (`object`) or of their ids (`id`). With `auto`, the format is `id` when the initial value is a list of primitives, `object` otherwise |
| `minLength` | `number` |  | If it's a single-value field, validate that the value contains at least x characters. If it's a multi-value field, validate that at least x items have been selected. |
| `maxLength` | `number` |  | If it's a single-value field, validate that the value contains at most x characters. If it's a multi-value field, validate that at most x items have been selected. |
| `DeleteRowComponent` | `React.FC<TableBodyCellProps<T, I>>` |  | The cell displayed at the start of each row to remove it (edition mode) |
| `SelectRowComponent` | `React.FC<TableBodyCellProps<T, I>>` |  | The cell displayed at the start of each row to select it (selection mode) |
| `FieldComponent` | `React.FC<FormTableProps<T, I, S, C>>` |  | Replaces the table rendered inside the field layout |
<!-- props:end -->

`FormTable` also accepts the props of a form field (`label`, `required`, `defaultValue`, `disabled`, `description`,
`help`, `layout`, ...) and the props of a [`Table`](../data-display/table.md) (except `dataSource` and `columns`, held
by the controller).

## Related

- [`Table`](../data-display/table.md): the table and the column factories.
- The [forms guide](/docs/guides/forms/overview): `useFormController`, `Form`, [validations](/docs/guides/forms/validation).
