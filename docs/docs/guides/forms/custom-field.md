---
title: Custom fields
description: Bind your own component to a form with useField, display its validation with useValidation and follow its metadata with useFormMetadata.
sidebar_position: 6
---

# Custom fields

Any component can be a field of a form: a star rating, a color picker, a wrapper around a third-party widget. Three
hooks, used in a component rendered inside `<Form>`, bind it to the controller.

| Hook | Returns |
| ---- | ------- |
| `useField(name, validators?, options?)` | The props to bind: `name`, `value`, `onChange(valueOrEvent)`, `onFocus()`, `onBlur()`. Registers the field and its validators. |
| `useValidation(name)` | The validation of the field (`isError()`, `message`, ...), once it is touched. |
| `useFormMetadata(name)` | Its metadata: `visible`, `disabled`, `readOnly`, `editable`. |
| `useForm()` | The controller of the enclosing form, for anything else (`form.touch(name)`, `form.getValue(...)`). |

## A star rating

```tsx live height=330
import { useState } from 'react';
import {
  extractValidators,
  Form,
  useField,
  useFormController,
  useFormMetadata,
  useValidation,
  ValidatorsType,
} from 'onekijs';
import { SubmitButton } from 'onekijs-ui';

type RatingProps = ValidatorsType & { name: string; label: string; stars?: number; visible?: boolean };

function Rating({ name, label, stars = 5, visible, ...props }: RatingProps) {
  // the validation props (required, min, validators, ...) become validators
  const [validators] = extractValidators(props);
  const field = useField(name, validators, { visible });
  const validation = useValidation(name);
  const metadata = useFormMetadata(name);

  if (metadata.visible === false) return null;
  const value = Number(field.value) || 0;

  return (
    <div>
      <label>{label}</label>{' '}
      {Array.from({ length: stars }, (_, i) => (
        <button
          key={i}
          type="button"
          disabled={metadata.disabled}
          onClick={() => {
            field.onChange(i + 1);
            field.onBlur(); // touch the field: its error becomes visible
          }}
          style={{ border: 'none', background: 'none', fontSize: 24, cursor: 'pointer', color: i < value ? 'orange' : 'gray' }}
        >
          ★
        </button>
      ))}
      {validation.isError() && <span style={{ color: 'crimson' }}>{validation.message}</span>}
    </div>
  );
}

export default function Example() {
  const [values, setValues] = useState('');
  const form = useFormController();

  return (
    <Form controller={form} onSubmit={(values) => setValues(JSON.stringify(values))}>
      <Rating name="food" label="Food" required />
      <Rating name="service" label="Service" required min={3} minMessage="Really? Tell us why below" />
      <SubmitButton showErrors>Send</SubmitButton>
      <p>{values}</p>
    </Form>
  );
}
```

## What useField does

- At the first render, the field is registered in the controller with its validators and options (`defaultValue`,
  `touchOn`, `visible`, `disabled`, `readOnly`, `label`, ...). They are read once: to change a validator later, use the
  controller (`form.addValidator`, `form.removeValidator`, `form.disableValidator`, `form.enableValidator`), and to
  change the metadata, `form.show`, `form.disable`, ...
- `value` is the value of the field (`defaultValue`, `''` by default, while it is `undefined`). The component is
  re-rendered when it changes.
- `onChange` accepts a value or a change event (it reads `event.target.value`, or `valueAsNumber` for a number input).
  The value is stored and validated.
- `onChange`, `onFocus` and `onBlur` touch the field when its `touchOn` is `change`, `focus` or `blur`.

You can spread the result on an input: `<input {...useField('email', { email: email() })} />`.

## Validators

The second argument is an object of named validators. Build it with the validator functions of the framework, your
own functions, or `extractValidators(props)`, which converts the validation props (`required`, `email`, `regex`,
`min`, ..., their messages and `validators`) and returns the other props:

```ts
import { email, required, useField } from 'onekijs';

const field = useField('email', {
  required: required('The email is mandatory'),
  email: email(),
  corporate: (value) => ({ valid: !value || value.endsWith('@example.com'), message: 'Use your corporate email' }),
});
```

## Options

<!-- props:start FieldOptions exclude=Displayer,ValueDisplayer,containers,isUndefined -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `defaultValue` | `T` |  | The value of the field when the initial values of the form don't contain one. |
| `disabled` | `boolean` | `false` | The initial disabled state of the field. Afterwards, use `form.enable()` / `form.disable()`: a change of this prop has no effect. Disabling a container disables the fields inside it. |
| `editable` | `boolean` | `false` | The field stays enabled when the form is a reconfiguration (`<Form reconfigure>`), where the other fields are disabled. |
| `label` | `string` |  | The label of the field, displayed in front of the field (horizontal layout) or above it (vertical layout) by the Oneki UI fields, and used in the error messages of the form. |
| `protected` | `boolean` | `false` | The value is sensitive: it is masked in the summary of the form (Oneki UI). The password inputs set it automatically. |
| `readOnly` | `boolean` | `false` | The field is disabled and can never be enabled (`form.enable()` has no effect). |
| `touchOn` | `TouchOnType` | `'blur'` | When the errors of the field become visible (the field is always validated): `blur` (when the user leaves the field), `change` (at the first change), `focus` (when the user enters the field), `load` (immediately) or `submit`. A submit always shows all the errors. By default, the `touchOn` of the form. |
| `visible` | `boolean` | `true` | The initial visibility of the field. Afterwards, use `form.show()` / `form.hide()`: a change of this prop has no effect. A hidden field is not checked by its `required` validator. |
<!-- props:end -->

## Related

- [Validation](./validation.md)
- [Rules and watchers](./rules.md)
- [API](./api.md)
