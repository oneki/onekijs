---
title: Rules and watchers
description: React to the changes of a form - compute values with useFormWatcher, show, hide, enable and disable fields, and declare rules with useRule.
sidebar_position: 5
---

# Rules and watchers

A form often reacts to its own values: a field appears when a box is checked, a total is computed from a quantity and
a price, a field is disabled for some roles. Oneki.js gives you two tools: **watchers**, a function called when values
change, and **rules**, the same behaviour declared as data.

## Watch values

`useFormWatcher(form, watch, listener)` calls `listener(value, previousValue, watch)` when the watched field changes,
and once when the form initializes its fields. Watch several fields with an array: `value` is then the array of their
values. The hook returns the last value returned by the listener: a watcher can compute a value to display.

```tsx live height=330
import { Form, useFormController, useFormWatcher } from 'onekijs';
import { FormInput } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ quantity: 2, price: 9.5 });

  // returns the total, recomputed when the quantity or the price changes
  const total = useFormWatcher(form, ['quantity', 'price'], ([quantity, price]) => {
    return (Number(quantity) || 0) * (Number(price) || 0);
  });

  // a watcher can also change the form
  useFormWatcher(form, 'quantity', (quantity) => {
    form.setWarning('quantity', 'bulk', 'Contact us for more than 100 items', Number(quantity) > 100);
  });

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)} layout="vertical">
      <FormInput name="quantity" label="Quantity" type="number" />
      <FormInput name="price" label="Unit price" type="number" />
      <p>Total: {total?.toFixed(2)}</p>
    </Form>
  );
}
```

The watched name can be nested (`address.city`), a parent (`address`: called when any field under it changes) or a
column of a list without index (`phones.number`: called when the number of any phone changes).

## Show, hide, enable and disable

Every field (and every container of Oneki UI, such as [`FormCard` and `FormBlock`](/ui/components/form-card)) has **metadata**: `visible`,
`disabled`, `readOnly` and `editable`. Give the initial metadata as props (`visible={false}`, `disabled`) and change it
with the controller:

| Method | Effect |
| ------ | ------ |
| `form.show(name, match = true)` / `form.hide(name, match = true)` | Shows / hides the field when `match` is true, the opposite otherwise. |
| `form.enable(name, match = true)` / `form.disable(name, match = true)` | Enables / disables the field when `match` is true, the opposite otherwise. A `readOnly` field cannot be enabled. |
| `form.getMetadata(name, key)` | Reads one metadata. |

A hidden or disabled field is not checked by its `required` validator, and its value is kept (it is submitted).
Hiding or disabling a container applies to all the fields in it. The fields of Oneki UI follow their metadata; the
fields of the framework (`Input`, ...) ignore it: read it with `useFormMetadata(name)` in your own component (see
[Custom fields](./custom-field.md)).

```tsx live height=380
import { Form, useFormController, useFormWatcher } from 'onekijs';
import { FormCheckbox, FormInput, FormSelect } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ country: 'BE' });

  useFormWatcher(form, 'company', (company) => {
    form.show('vat', !!company); // the VAT number is only for companies
  });
  useFormWatcher(form, 'country', (country) => {
    form.enable('state', country === 'US'); // states only exist in the United States
  });

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)} layout="vertical">
      <FormCheckbox name="company" label="I order for a company" />
      <FormInput name="vat" label="VAT number" required visible={false} />
      <FormSelect name="country" label="Country" dataSource={['BE', 'FR', 'US']} />
      <FormInput name="state" label="State" required disabled />
    </Form>
  );
}
```

## Declare rules

`useRule(form, rules)` declares the same behaviours as data: when a watched field changes, the condition `when` is
evaluated on the values and the actions are applied. Rules are convenient when the behaviour comes from a
configuration, or when a form has many of them.

```tsx live height=380
import { Form, useFormController, useRule } from 'onekijs';
import { FormInput, FormSelect, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ email: 'emma.martin1@example.com' });

  useRule(form, [
    {
      watch: 'role',
      when: { field: 'role', value: 'admin' },
      show: 'token', // a token is required for an admin
      disable: 'email', // and the email can't be changed
    },
    {
      watch: ['role', 'email'],
      when: { operator: 'and', criterias: [{ field: 'role', value: 'support' }, { field: 'email', operator: 'ew', value: '@example.com', not: true }] },
      set_error: { field: 'email', message: 'The support team uses example.com addresses' },
    },
  ]);

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)} layout="vertical">
      <FormSelect name="role" label="Role (try admin and support)" dataSource={['admin', 'developer', 'support']} />
      <FormInput name="email" label="Email" required email />
      <FormInput name="token" label="Token" required visible={false} />
      <SubmitButton showErrors />
    </Form>
  );
}
```

A rule has:

| Key | Description |
| --- | ----------- |
| `watch` | The field(s) that trigger the rule. Required: a rule without `watch` is never evaluated (unless `event: 'onInit'`). |
| `when` | The condition, evaluated on all the values: a criteria, a filter or an array of criterias, with the operators of the collections (`eq`, `gte`, `in`, `like`, ...). It can also be a string: `'role eq "admin"'`. The context of the form is available under the `$context` field. Without `when`, the condition is true. |
| `event` | `'onInit'`: the rule is evaluated once, when the form initializes its fields. |
| `show`, `hide`, `enable`, `disable` | The field(s) to show, hide, enable or disable when the condition is true. The opposite is applied when it is false. |
| `set_error`, `set_warning` | `{ field, message }` (or an array): the error or warning is set when the condition is true and cleared when it is false. |
| `set_value` | `{ field, value }` (or an array): sets the value when the condition is true. |
| `append_value`, `insert_value`, `remove_value` | Change a list when the condition is true: `{ field, value }`, `{ field, value, position }`, `{ field, position }`. |
| `enable_validator`, `disable_validator` | `{ field, name }`: enables / disables a validator when the condition is true, the opposite when it is false. |

The rules are read once, at the first render.

## Initialization

`useFormInit(form, listener)` calls `listener` once, when the form has initialized its fields (after the initial
values are loaded), and returns what the listener returns. Use it for a logic that only depends on the initial
values: read them with `form.getValue()`.

## Related

- [Validation](./validation.md)
- [Values and submit](./values.md)
- The Collections guide: [the operators of the conditions](../collections/query.md#filter).
