---
title: Forms
description: Create a form with useFormController and <Form>, add fields, validate them and submit the values.
sidebar_position: 1
---

# Forms

Oneki.js manages the state of your forms: the values, the validations, the visibility and the disabled state of every
field. You declare the fields with their validators, and you receive the values, valid, when the user submits. The
values can also be read and changed from your code at any time, through the **form controller**.

```tsx live height=420
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { FormInput, FormSelect, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const [submitted, setSubmitted] = useState<object>();
  // 1. create the controller of the form
  const form = useFormController({ role: 'developer' });

  return (
    // 2. give it to <Form>, with the function called with the values
    <Form controller={form} onSubmit={(values) => setSubmitted(values)} layout="vertical">
      {/* 3. declare the fields: the name is the path of the value */}
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="email" label="Email" required email />
      <FormSelect name="role" label="Role" dataSource={['admin', 'developer', 'designer']} />
      <SubmitButton>Save</SubmitButton>
      {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
    </Form>
  );
}
```

## How it works

- `useFormController(initialValues?, options?)` creates the **controller** of the form: an object that holds the
  values, the validations and the metadata of the fields, and has the methods to change them (`setValue`, `submit`,
  `setError`, `hide`, ...). The component that calls it is re-rendered every time the form changes.
- `<Form controller={form} onSubmit={...}>` renders a `<form>` element and gives the controller to the fields, through
  a React context.
- Each field registers itself in the controller under its `name`, with its validators. The name is a path in the
  values: `address.city` is stored in `{ address: { city } }`.
- When the user submits, every field is validated. If there is no error, `onSubmit` receives the values; otherwise
  the errors are displayed and `onError` is called.

:::tip useForm reads the form, it does not create it
`useForm()` returns the controller of the enclosing `<Form>`. Use it in a component rendered inside the form (a custom
field, a summary, a button). To create a form, always use `useFormController`.
:::

## Two families of fields

- **The fields of the framework**, `Input`, `Select` and `Textarea` from `onekijs`: plain HTML elements bound to the
  form. They have no label, no layout and no error message: you style them.
- **The fields of Oneki UI**, `FormInput`, `FormSelect`, `FormTextarea`, `FormCheckbox`, `FormDatePicker`, `FormTable`,
  ... from `onekijs-ui`: a label, a layout, the error message, the help text, and they follow the visibility and the
  disabled state set by the controller. They are documented in the Oneki UI part of this site, starting with
  the [Forms foundations page](/ui/foundations/forms).

Both families use the same validation props (`required`, `email`, `min`, ...) and the same controller.

```tsx live height=240
import { useState } from 'react';
import { Form, Input, SubmitButton, useFormController, useValidation } from 'onekijs';

function FieldError({ name }: { name: string }) {
  // the validation of the field, once the user has left it
  const validation = useValidation(name);
  return validation.isError() ? <span style={{ color: 'crimson' }}> {validation.message}</span> : null;
}

export default function Example() {
  const [values, setValues] = useState('');
  const form = useFormController();

  return (
    <Form controller={form} onSubmit={(values) => setValues(JSON.stringify(values))}>
      <p>
        <label>Username </label>
        <Input name="username" required minLength={3} />
        <FieldError name="username" />
      </p>
      <SubmitButton>Sign up</SubmitButton>
      <p>{values}</p>
    </Form>
  );
}
```

## In this guide

| Page | Content |
| ---- | ------- |
| [Fields](./fields.md) | The fields of the framework, names and nested values, lists of values. |
| [Validation](./validation.md) | Built-in validators, messages, when errors are shown, custom and asynchronous validators. |
| [Values and submit](./values.md) | Initial values (also loaded from an API), reading and writing the values, submitting. |
| [Rules and watchers](./rules.md) | React to a change: show, hide, enable, disable, compute values. |
| [Custom fields](./custom-field.md) | Bind your own component to the form with `useField`. |
| [API](./api.md) | The props of `<Form>`, the options and the methods of the controller. |

## Related

- The Data fetching guide: [submit the values with `usePost`](../data-fetching/mutations.md#submit-a-form).
- The Oneki UI form components: [`FormInput`](/ui/components/input), [`FormSelect`](/ui/components/select),
  [`FormTable`](/ui/components/form-table), [`Wizard`](/ui/components/wizard), ... and the
  [Forms foundations page](/ui/foundations/forms).
- [Tutorial, step 6: Forms](../../tutorial/06-forms.md): a checkout form with validations.
