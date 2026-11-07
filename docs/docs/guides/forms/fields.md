---
title: Fields
description: The Input, Select and Textarea fields of the framework, the names of the fields, nested values, lists of values and useValue.
sidebar_position: 2
---

# Fields

A field is a component bound to a value of the form. This page describes the fields of the framework and how the names
of the fields shape the values.

## Input, Select and Textarea

`Input`, `Select` and `Textarea` (from `onekijs`) render the HTML element with its value, `onChange`, `onFocus` and
`onBlur` managed by the form. They accept all the attributes of the HTML element (`placeholder`, `className`,
`autoFocus`, ...) and the [validation props](./validation.md).

```tsx live height=330
import { Form, Input, Select, Textarea, useFormController, useValue } from 'onekijs';

function Values() {
  // all the values, updated at each change
  const values = useValue();
  return <pre>{JSON.stringify(values, null, 2)}</pre>;
}

export default function Example() {
  const form = useFormController({ name: 'Emma', age: 31 });

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)}>
      <p>
        <Input name="name" placeholder="Name" /> <Input name="age" type="number" />{' '}
        <label>
          <Input name="newsletter" type="checkbox" /> Newsletter
        </label>
      </p>
      <p>
        <Select name="country">
          <option value="">Choose a country</option>
          <option value="BE">Belgium</option>
          <option value="FR">France</option>
        </Select>
      </p>
      <Textarea name="comment" placeholder="Comment" />
      <Values />
    </Form>
  );
}
```

| Field | Value |
| ----- | ----- |
| `<Input>` | A string. With `type="number"` (or `range`), a number (an empty input gives `''`). |
| `<Input type="checkbox">` | A boolean (`false` by default). |
| `<Select>` | The `value` of the selected `<option>`, a string. |
| `<Textarea>` | A string. |

`defaultValue` is the value of the field when the initial values of the form don't have one (`''` by default).

:::caution Dates
In the current version, `<Input type="date">` (and the other date and time types) stores the date as a timestamp
(a number) and can no longer display it. Use the [date pickers of Oneki UI](/ui/components/date-time-pickers) (`FormDatePicker`, ...) or a
[custom field](./custom-field.md).
:::

The framework fields render a bare element: no label, no error message. The `o-input-error` class is added to an
`Input` in error. To display the messages, use `useValidation` (see [Validation](./validation.md)) or the fields of
Oneki UI, which do it for you.

## Names and nested values

The name of a field is the path of its value. Use dots to build nested objects, and numbers for the elements of an
array:

| Name | Values |
| ---- | ------ |
| `firstname` | `{ firstname: 'Emma' }` |
| `address.city` | `{ address: { city: 'Brussels' } }` |
| `phones.0.number` | `{ phones: [{ number: '+32...' }] }` |

The initial values follow the same structure: the field `address.city` displays `initialValues.address.city`.

## Lists of values

To let the user add and remove elements (phone numbers, addresses, ...), render one group of fields per element of the
array, and change the array with the controller:

| Method | Effect |
| ------ | ------ |
| `form.add(name, value?)` | Appends an element. |
| `form.insert(name, index, value?)` | Inserts an element at `index`. |
| `form.remove(name, index)` | Removes the element at `index` (with its validations and metadata). |

```tsx live height=330
import { Form, Input, useFormController, useValue } from 'onekijs';
import { Button } from 'onekijs-ui';

type Phone = { label: string; number: string };

export default function Example() {
  const form = useFormController({ phones: [{ label: 'Mobile', number: '+32 470 00 00 00' }] });
  // re-render when the list changes
  const phones: Phone[] = form.getValue('phones') ?? [];

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)}>
      {phones.map((_, index) => (
        <p key={index}>
          <Input name={`phones.${index}.label`} placeholder="Label" required />{' '}
          <Input name={`phones.${index}.number`} placeholder="Number" required />{' '}
          <Button size="small" kind="danger" onClick={() => form.remove('phones', index)}>
            Remove
          </Button>
        </p>
      ))}
      <Button size="small" onClick={() => form.add('phones', { label: '', number: '' })}>
        Add a phone
      </Button>
      <Summary />
    </Form>
  );
}

function Summary() {
  const phones: Phone[] = useValue('phones') ?? [];
  return <p>{phones.length} phone(s): {phones.map((phone) => phone.number).filter(Boolean).join(', ')}</p>;
}
```

The [`FormTable`](/ui/components/form-table) component of Oneki UI implements an editable list (with columns, add and remove buttons) on top of
these methods.

## Read a value in a component

`useValue(name)` returns the value of a field and re-renders the component when it changes. Without a name, it
returns all the values. It must be called in a component rendered inside the `<Form>`.

The component that calls `useFormController` can also read `form.getValue(name)` or `form.state.values` directly:
it is re-rendered at every change of the form.

## Related

- [Validation](./validation.md)
- [Values and submit](./values.md)
- [Custom fields](./custom-field.md)
