---
title: Values and submit
description: Give initial values to a form (also from an API), read and change the values with the controller, and submit the form.
sidebar_position: 4
---

# Values and submit

The values of a form live in its controller. You give the initial values when you create it, the fields and your code
change them, and the form gives them to `onSubmit`.

## Initial values

The first argument of `useFormController` is the initial values. It is read once. A field displays the value at its
name; a field without initial value uses its `defaultValue`.

```ts
const form = useFormController({ firstname: 'Emma', address: { city: 'Brussels' } });
```

### Load the initial values

Instead of an object, pass a URL or a function: the form loads the values before displaying its fields.

| Initial values | Loaded with |
| -------------- | ----------- |
| `'/api/users/42'` (a string) | `asyncGet(url)` |
| `() => values` or `async () => values` | the function |

While the values are loading, `<Form>` renders its `LoadingComponent` (nothing by default). The `delayLoading` option
(in milliseconds) waits before showing it, to avoid a flash when the response is fast.

```tsx live height=380
import { Form, useFormController, usePut } from 'onekijs';
import { FormInput, FormSelect, SubmitButton } from 'onekijs-ui';

export default function Example() {
  // GET /api/users/12, then display the form
  const form = useFormController('/api/users/12', { delayLoading: 200 });
  const [put] = usePut('/api/users/12', { onSuccess: (user) => alert(`Saved ${user.firstname}`) });

  return (
    <Form controller={form} onSubmit={put} LoadingComponent={() => <p>Loading the user...</p>} layout="vertical">
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="lastname" label="Lastname" required />
      <FormSelect name="role" label="Role" dataSource={['admin', 'developer', 'designer', 'manager', 'support']} />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}
```

With a function, you choose how the values are loaded and you can transform them:

```ts
const form = useFormController(async () => {
  const user = await asyncGet(`/api/users/${id}`);
  return { ...user, fullname: `${user.firstname} ${user.lastname}` };
});
```

:::note TypeScript
The parameter is typed as the values (`Partial<T>`). With a type argument (`useFormController<User>(...)`), cast a URL
or a function: `useFormController<User>('/api/users/12' as any)`.
:::

## Read the values

| From | Use |
| ---- | --- |
| The component that created the controller | `form.getValue('address.city')`, `form.getValue()` (all the values) or `form.state.values`. This component is re-rendered at every change. |
| A component inside `<Form>` | `useValue('address.city')`, `useValue()` for all the values. |
| A change | `useFormWatcher(form, 'address.city', (city) => ...)`, see [Rules and watchers](./rules.md). |

## Change the values

`form.setValue(name, value)` changes one value and `form.setValues({ name: value, ... })` several values (the keys are
field names, possibly nested). The fields are updated and validated, and the watchers are called.

```tsx live height=300
import { Form, useFormController } from 'onekijs';
import { Button, FormInput } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ city: '', zip: '' });

  return (
    <Form controller={form} onSubmit={(values) => console.log(values)} layout="vertical">
      <FormInput name="city" label="City" />
      <FormInput name="zip" label="Zip code" />
      <Button size="small" onClick={() => form.setValues({ city: 'Brussels', zip: '1000' })}>
        I live in Brussels
      </Button>{' '}
      <Button size="small" onClick={() => form.setValue('zip', '')}>
        Clear the zip code
      </Button>
      <p>Values: {JSON.stringify(form.getValue())}</p>
    </Form>
  );
}
```

The controller also has a **context**: an object stored next to the values but not submitted (the user, the mode of
the screen, ...). Give it with the `initialContext` option, read it with `form.getContext(key?)` and change it with
`form.setContext(key, value)`. The [rules](./rules.md) can use it in their conditions.

`form.reset()` starts the form again: the fields get their initial value back (or their `defaultValue`), the values
that are not in the initial values are removed (the rows added to a table, ...), and the fields are no longer touched,
so their errors are hidden until the user touches them again. The fields stay mounted and keep being validated. When
the initial values come from a URL or a function, they are loaded again.

## Submit

The form is submitted when the user presses a submit button (or Enter in a field), or when you call `form.submit()`.

1. All the fields are touched: their errors become visible.
2. If a validation is pending (asynchronous), the form waits for it.
3. If a field is in error, `onError(fields, values)` is called. If there are only warnings, `onWarning(fields, values)`
   if you passed it, otherwise `onSubmit`. Without error, `onSubmit(values)`.

While `onSubmit` runs, the form is **submitting**. If `onSubmit` returns a promise (an `async` function, the function of
`usePost`, ...), the form stays submitting until the promise is settled, and a second submit is ignored.

### Submit buttons

| Button | Behaviour |
| ------ | --------- |
| `SubmitButton` from `onekijs-ui` | Disabled while the form has errors (even on untouched fields) or is submitting, with a loading state while submitting or validating. `showErrors` lists the fields in error in a tooltip. |
| `SubmitButton` from `onekijs` | A plain `<button type="submit">`. Shows `Loading...` and is disabled while submitting. `showErrors` lists the fields in error in its `title`. |
| `<button type="submit">` | Always enabled: a click on a form with errors reveals the errors and calls `onError`. |

Both `SubmitButton`s are named the same: import the one you need.

### Build your own button

`useSubmit()` returns what a submit button needs: `submit`, `submitting` and the status of the form (`status`, `code`,
`fields`, `message`).

```tsx live height=260
import { Form, useFormController, useSubmit } from 'onekijs';
import { FormInput } from 'onekijs-ui';

function SaveButton() {
  const { submit, submitting, status } = useSubmit();
  return (
    <button type="button" onClick={submit} disabled={submitting}>
      {submitting ? 'Saving...' : `Save (${status || 'valid'})`}
    </button>
  );
}

export default function Example() {
  const form = useFormController();
  // a slow save: the form is submitting for 2 seconds
  const save = () => new Promise<void>((resolve) => setTimeout(resolve, 2000));

  return (
    <Form controller={form} onSubmit={save} layout="vertical">
      <FormInput name="title" label="Title" required />
      <SaveButton />
    </Form>
  );
}
```

## Related

- [Validation](./validation.md)
- [Rules and watchers](./rules.md)
- [API](./api.md)
- The Data fetching guide: [`usePost`, `usePut`](../data-fetching/mutations.md).
