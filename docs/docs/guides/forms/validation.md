---
title: Validation
description: Validate the fields of a form with the built-in validators, custom and asynchronous validators, choose when the errors are displayed and set errors from your code.
sidebar_position: 3
---

# Validation

Every field can have validators. The form validates a field each time its value changes, keeps the result, and
refuses to submit while a field is in error. You decide when the errors become **visible** to the user.

## Built-in validators

Add them as props of the field:

| Prop | Validates that the value | Default message |
| ---- | ------------------------ | --------------- |
| `required` | is not empty (`''`, blank string, `null`, `undefined`, `false`, `[]` and `{}` are empty) | `This field is required` |
| `email` | is an email address | `Invalid email` |
| `regex="^[a-z]+$"` | matches the regular expression (a string or a `RegExp`) | `Invalid value. Should match the regular expression ...` |
| `minLength={3}` / `maxLength={20}` | has at least / at most n characters (n elements for an array) | `Invalid value. Must contain at least 3 characters` |
| `min={18}` / `max={99}` | is a number greater / lower than or equal to n (for an array: at least / at most n elements) | `Invalid value. Must be greater than or equal to 18` |
| `integer` | is an integer | `Invalid value. Must be an integer` |

Each validator has a `<name>Message` prop to change the message: `requiredMessage`, `emailMessage`, `regexMessage`,
`minLengthMessage`, `maxLengthMessage`, `minMessage`, `maxMessage`, `integerMessage`. Except `required`, the validators
accept an empty value: combine them with `required` when the field is mandatory.

```tsx live height=460
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();

  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))} layout="vertical">
      <FormInput name="username" label="Username" required regex="^[a-z0-9]+$" regexMessage="Lowercase letters and digits only" />
      <FormInput name="email" label="Email" required email />
      <FormInput name="age" label="Age" type="number" required integer min={18} minMessage="You must be an adult" />
      <FormInput name="bio" label="Bio" maxLength={20} />
      <SubmitButton showErrors>Register</SubmitButton>
    </Form>
  );
}
```

:::caution min on an empty field
In the current version, `min` considers an empty field as `0`: an optional field with `min={18}` is in error while it
is empty. Make the field `required`, or write a [custom validator](#custom-validators).
:::

## When the errors are displayed

A field is validated as soon as it is registered, but its error is only shown once the field is **touched**. `touchOn`
decides when a field becomes touched:

| `touchOn` | The error is shown |
| --------- | ------------------ |
| `blur` (default) | when the user leaves the field |
| `change` | as soon as the user changes the value (in the current version, the field is also touched when the form initializes its values: the error is visible immediately, as with `load`) |
| `focus` | as soon as the user enters the field |
| `load` | immediately |
| `submit` | when the user submits |

Set it on `<Form touchOn="submit">` for all the fields, or on one field (`<FormInput touchOn="submit" />`). Whatever the
setting, a submit touches all the fields: the user sees every error.

## Display the errors

The fields of Oneki UI display their error message. With the fields of the framework, or anywhere in the form, read the
validation with a hook:

| Hook | Returns |
| ---- | ------- |
| `useValidation(name, touchedOnly = true)` | The validation of a field: `status` (`'Error'`, `'Warning'`, `'Loading'`, `'OK'` or `''`), `code`, `message`, and `isError()`, `isWarning()`, `isLoading()`. With `touchedOnly`, the validation of a field that is not touched yet is empty. A name that is a prefix (`address`) gives the worst validation of the fields under it. |
| `useFormStatus()` | The validation of the whole form, touched or not, with `fields`: the message of every field in error. |

```tsx live height=330
import { Form, Input, useFormController, useFormStatus, useValidation } from 'onekijs';

function Field({ name, label, ...props }: { name: string; label: string } & Record<string, any>) {
  const validation = useValidation(name);
  return (
    <p>
      <label>{label} </label>
      <Input name={name} {...props} />
      {validation.isError() && <span style={{ color: 'crimson' }}> {validation.message}</span>}
    </p>
  );
}

function Status() {
  const status = useFormStatus();
  return status.isError() ? <pre>Fix these fields first:{'\n' + status.message}</pre> : <p>The form is valid</p>;
}

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Field name="name" label="Name" required />
      <Field name="email" label="Email" required email />
      <Status />
      <button type="submit">Submit</button>
    </Form>
  );
}
```

`form.getValidation(name?, touchedOnly?)` gives the same information from the controller.

## Custom validators

The `validators` prop takes an object of named validators. A validator receives the value and returns
`{ valid, message }`:

```tsx live height=300
import { Form, isNullOrEmpty, useFormController, Validator } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

// an optional even number
const even: Validator = (value) => ({
  valid: isNullOrEmpty(value) || Number(value) % 2 === 0,
  message: 'The number must be even',
});

// no "admin" in the name
const notAdmin: Validator = (value) => ({
  valid: !String(value ?? '').toLowerCase().includes('admin'),
  message: 'This name is reserved',
});

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))} layout="vertical">
      <FormInput name="name" label="Name" required validators={{ notAdmin }} />
      <FormInput name="seats" label="Seats" type="number" validators={{ even }} />
      <SubmitButton />
    </Form>
  );
}
```

The name of a validator (`notAdmin`) identifies it: the controller can disable it and enable it again
(`form.disableValidator('name', 'notAdmin')`, `form.enableValidator(...)`). The built-in validators are named after
their prop (`required`, `email`, ...): a `required` validator is disabled automatically while its field is hidden or
disabled.

The built-in validators also exist as functions, to use with [`useField`](./custom-field.md) or in `validators`:
`required(message?)`, `email(message?)`, `regex(regex, message?)`, `minLength(n, message?)`,
`maxLength(n, message?)`, `min(n, message?)`, `max(n, message?)`, `integer(message?)`.

## Validations that depend on other fields

A validator only receives the value of its field. When the validity depends on another field (a confirmation of
password, an end date after a start date), watch the fields and set the error from your code:

```tsx live height=330
import { Form, useFormController, useFormWatcher } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();

  useFormWatcher(form, ['password', 'confirmation'], ([password, confirmation]) => {
    // setError(field, validator name, message, match): the error is set when match is true, cleared otherwise
    form.setError('confirmation', 'same', 'The passwords are different', !!confirmation && password !== confirmation);
  });

  return (
    <Form controller={form} onSubmit={() => alert('Password changed')} layout="vertical">
      <FormInput name="password" label="Password" type="password" required minLength={8} />
      <FormInput name="confirmation" label="Confirmation" type="password" required />
      <SubmitButton />
    </Form>
  );
}
```

`setError`, `setWarning` and `setPendingValidation` return `true` if the validation changed. `clearError(field, name?)`
and `clearWarning(field, name?)` remove a validation. An error set this way stays until you clear it (or set it with
`match: false`).

[Rules](./rules.md) can also set errors declaratively (`set_error`).

## Asynchronous validation

To validate a value with the server (an existing username, a valid voucher), declare an asynchronous validator: an
object `{ async: true, validator }` whose `validator` returns a promise of `{ valid, message }`. While the promise is
pending, the validation of the field is `Loading`: the form waits before submitting and the Oneki UI
[`SubmitButton`](/ui/components/button#submit-a-form) shows a loading state. When the value changes again, the result of
the previous call is ignored. The fields are validated independently: the validations of several fields can be pending
at the same time.

```tsx live height=300
import { asyncGet, Form, isNullOrEmpty, useFormController, Validator } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

// the manager must exist on the server
const userExists: Validator = {
  async: true,
  validator: async (managerId) => {
    if (isNullOrEmpty(managerId)) return { valid: true };
    try {
      await asyncGet(`/api/users/${managerId}`);
      return { valid: true };
    } catch {
      return { valid: false, message: `There is no user ${managerId}` };
    }
  },
};

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))} layout="vertical">
      <FormInput name="managerId" label="Id of the manager (1 to 250)" required validators={{ userExists }} />
      <SubmitButton />
    </Form>
  );
}
```

When the validation needs more than the value of the field (another field, the context of the form), watch the fields,
mark the validation as pending while the request is in progress, then set or clear the error:

```tsx live height=300
import { asyncGet, Form, useFormController, useFormWatcher } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();

  useFormWatcher(form, 'managerId', async (managerId) => {
    if (!managerId) return form.clearError('managerId', 'exists');
    form.setPendingValidation('managerId', 'exists', true);
    try {
      await asyncGet(`/api/users/${managerId}`);
      form.setError('managerId', 'exists', '', false); // the user exists: no error
    } catch {
      form.setError('managerId', 'exists', `There is no user ${managerId}`);
    }
  });

  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))} layout="vertical">
      <FormInput name="managerId" label="Id of the manager (1 to 250)" required />
      <SubmitButton />
    </Form>
  );
}
```

## Warnings

A warning is a validation that does not block the submit. Set it with `form.setWarning(field, name, message, match?)`.
When the user submits a form with warnings and no error, `onWarning(fields, values)` is called if you passed it to
`<Form>`, otherwise `onSubmit`.

## Errors at submit

When the user submits a form with errors, the fields are touched (their errors become visible) and `onError` is called
instead of `onSubmit`, with the messages of the fields in error (`{ name: message }`) and the values:

```tsx live height=260
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const [message, setMessage] = useState('');
  const form = useFormController();

  return (
    <Form
      controller={form}
      onSubmit={() => setMessage('Saved')}
      onError={(fields) => setMessage(`Invalid: ${Object.keys(fields).join(', ')}`)}
      layout="vertical"
    >
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="lastname" label="Lastname" required />
      {/* a plain submit button: the Oneki UI SubmitButton is disabled while the form has errors */}
      <button type="submit">Save</button>
      <p>{message}</p>
    </Form>
  );
}
```

To show an error returned by the server on a field, set it in the `onError` callback of the request, and clear it when
the user changes the value:

```tsx title="src/pages/signup.tsx"
import { Form, useFormController, useFormWatcher, usePost } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function SignupPage() {
  const form = useFormController();
  const [post] = usePost('/api/signup', {
    // the server answers 409 { message: 'This email is already registered' }
    onError: (error) => form.setError('email', 'server', error.message),
  });
  useFormWatcher(form, 'email', () => form.clearError('email', 'server'));

  return (
    <Form controller={form} onSubmit={post}>
      <FormInput name="email" label="Email" required email />
      <SubmitButton />
    </Form>
  );
}
```

`form.setError(undefined, name, message)` sets an error on the whole form (not on a field): it appears in
`useFormStatus()` and disables the Oneki UI `SubmitButton`.

## Related

- [Rules and watchers](./rules.md)
- [Custom fields](./custom-field.md)
- [API](./api.md#validators)
- [Tutorial, step 6: Forms](../../tutorial/06-forms.md): a checkout form with validations.
