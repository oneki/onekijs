---
slug: /components/input
title: Input
description: A text input with a prefix, a suffix, sizes and a validation status, and FormInput, its version bound to a form field with validation.
sidebar_position: 1
---

# Input

`Input` is a single-line text field. `FormInput` is the same field inside a [form of Oneki.js](/docs/guides/forms/overview): it adds a label, a help
text, a description and the validation of the value.

```tsx
import { FormInput, Input } from 'onekijs-ui';
```

## Basic usage

`Input` renders a native `<input>` and accepts all its attributes (`placeholder`, `type`, `autoFocus`, `disabled`,
...). Control it with `value` and `onChange`, which receives the native change event.

```tsx live
import { useState } from 'react';
import { Input } from 'onekijs-ui';

export default function Example() {
  const [name, setName] = useState('');
  return (
    <div>
      <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <p>Hello {name || 'stranger'}!</p>
    </div>
  );
}
```

## Prefix and suffix

`PrefixComponent` and `SuffixComponent` are displayed inside the border of the input, before and after the text: an
icon, a unit, a button, ... They receive the props of the input and a `className` (`o-input-prefix` or
`o-input-suffix`).

```tsx live
import { useState } from 'react';
import { Input, InputProps, SearchIcon } from 'onekijs-ui';

const SearchPrefix: React.FC<InputProps> = ({ className }) => (
  <span className={className} style={{ display: 'flex', paddingLeft: 10 }}>
    <SearchIcon width="14px" height="14px" color="dark" />
  </span>
);

const KgSuffix: React.FC<InputProps> = ({ className }) => (
  <span className={className} style={{ paddingRight: 10, color: '#6b7280' }}>
    kg
  </span>
);

export default function Example() {
  const [search, setSearch] = useState('');
  const [weight, setWeight] = useState('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <Input
        placeholder="Search"
        PrefixComponent={SearchPrefix}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <Input
        type="number"
        placeholder="Weight"
        SuffixComponent={KgSuffix}
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
      />
    </div>
  );
}
```

## Sizes

`size` changes the height and the font size: `xsmall`, `small`, `medium` (default), `large` or `xlarge`.

```tsx live
import { Input } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <Input size="xsmall" placeholder="xsmall" />
      <Input size="small" placeholder="small" />
      <Input size="medium" placeholder="medium" />
      <Input size="large" placeholder="large" />
      <Input size="xlarge" placeholder="xlarge" />
    </div>
  );
}
```

In a form, `Form` and the settings of the application can give a default size to all the fields (`fieldSize`).

## Status and disabled

`status` colors the border: `ValidationStatus.Error` in red, `ValidationStatus.Warning` in orange. In a `FormInput`,
the status comes from the validation of the field. `disabled` grays the input out.

```tsx live
import { ValidationStatus } from 'onekijs';
import { Input } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <Input status={ValidationStatus.Error} defaultValue="Invalid value" />
      <Input status={ValidationStatus.Warning} defaultValue="Suspicious value" />
      <Input disabled defaultValue="Disabled" />
    </div>
  );
}
```

## Select on focus

With `selectOnFocus`, the whole text is selected when the input gets the focus: the user replaces the value by typing,
without erasing it first.

```tsx live
import { useState } from 'react';
import { Input } from 'onekijs-ui';

export default function Example() {
  const [quantity, setQuantity] = useState('1');
  return (
    <div style={{ maxWidth: 320 }}>
      <Input selectOnFocus value={quantity} onChange={(e) => setQuantity(e.target.value)} />
    </div>
  );
}
```

## In a form

`FormInput` is bound to the field `name` of the form: the form gives it its value and receives the changes. It must be
inside a `<Form>`. `label` is displayed above the input (a red star marks a `required` field), `help` adds an icon
with a tooltip next to the label and `description` is displayed below the input.

The values are sent to `onSubmit` when the user clicks on a [`SubmitButton`](../feedback/button.md#submit-a-form).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ firstname: 'Emma' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="firstname" label="Firstname" required />
      <FormInput
        name="username"
        label="Username"
        placeholder="emma.martin"
        help="Your username is visible by the other members"
        description="Letters, digits and dots"
      />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}
```

The initial value of a field comes from the initial values of the form (`useFormController({ firstname: 'Emma' })`),
or from `defaultValue` when the form does not define it. The name is a path: `name="address.city"` reads and writes
`values.address.city`.

The form controls `value`, `onChange`, `onFocus` and `onBlur` of a `FormInput`. To react to a change, watch the
value with `useFormWatcher`; to change it, call `form.setValue('firstname', 'Liam')`.

The layout props of a field (`label`, `layout`, `labelWidth`, `size`, `LabelComponent`, ...) are the same for all the
form components: they are described in the [Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Validation

Each validator is a prop: `required`, `email`, `minLength`, `maxLength`, `regex`, `integer`, `min` and `max`. The
error message replaces the description below the input, and the `SubmitButton` is disabled while a field is in error.
Replace a message with the prop `<validator>Message` (`requiredMessage`, `emailMessage`, `regexMessage`, ...).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="email" label="Email" required email />
      <FormInput name="password" label="Password" type="password" required minLength={8} />
      <FormInput
        name="code"
        label="Product code"
        regex="^[A-Z]{3}-[0-9]{4}$"
        regexMessage="Expected format: ABC-1234"
      />
      <SubmitButton showErrors>Create</SubmitButton>
    </Form>
  );
}
```

By default, the error of a field is displayed when the user leaves it (or clicks on the submit button). `touchOn`
changes this moment: `load`, `focus`, `change`, `blur` (default) or `submit`. The value is always validated: the form
cannot be submitted with an invalid value, even before the error is displayed.

## Numbers

With `type="number"`, the form stores a number (not a string). `min`, `max` and `integer` validate it.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ quantity: 1 });
  return (
    <Form controller={form} onSubmit={(values) => alert(`${JSON.stringify(values)} (${typeof values.quantity})`)}>
      <FormInput name="quantity" label="Quantity" type="number" required integer min={1} max={10} />
      <SubmitButton>Order</SubmitButton>
    </Form>
  );
}
```

## Passwords

A `FormInput` of type `password` is a protected field: the summary of the form (the last step of a Wizard) masks its
value with `************` and an icon to reveal it.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={() => alert('Password changed')}>
      <FormInput name="password" label="New password" type="password" autoComplete="new-password" required minLength={8} />
      <SubmitButton>Change</SubmitButton>
    </Form>
  );
}
```

## Customization

### Theme tokens

The style of the inputs is defined in `theme.input`: `bgColor`, `width`, `borderWidth`, `borderColor`,
`borderRadius`, `borderStyle`, `borderFocusColor`, `borderFocusWidth`, `paddingX`, `paddingY`, `fontColor`,
`placeholderColor`, ... Override them in the theme:

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  input: {
    borderRadius: 'none',
    borderFocusColor: 'success',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Input` is a styled component: extend it with styled-components. The native `<input>` has the class `o-input-field`.

```tsx live
import { useState } from 'react';
import styled from 'styled-components';
import { Input } from 'onekijs-ui';

const UnderlinedInput = styled(Input)`
  border-width: 0 0 2px 0;
  border-radius: 0;
  .o-input-field {
    font-size: 18px;
  }
`;

export default function Example() {
  const [title, setTitle] = useState('');
  return <UnderlinedInput placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />;
}
```

### Replace the input of a FormInput

`FieldComponent` replaces the component rendered by a `FormInput`. It receives the props of `Input` (`value`,
`onChange`, `status`, `size`, ...): wrap `Input` to add something around it, or render your own component.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, Input, InputProps } from 'onekijs-ui';

const CountedInput: React.FC<InputProps> = (props) => (
  <div>
    <Input {...props} />
    <small style={{ float: 'right' }}>{String(props.value ?? '').length} / 40</small>
  </div>
);

export default function Example() {
  const form = useFormController({ title: 'Oneki UI' });
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <FormInput name="title" label="Title" maxLength={40} FieldComponent={CountedInput} />
    </Form>
  );
}
```

## Props

### Input

<!-- props:start InputProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `PrefixComponent` | `React.FC<InputProps>` |  | A component displayed before the text, inside the border of the input (an icon, a unit, ...). It receives the props of the input and the class name `o-input-prefix` |
| `selectOnFocus` | `boolean` | `false` | Selects the whole text when the input gets the focus |
| `size` | `TshirtSize` | `'medium'` | The size of the input (its height and font size) |
| `status` | `ValidationStatus` |  | The validation status of the input: `ValidationStatus.Error` and `ValidationStatus.Warning` color the border. In a `FormInput`, the status comes from the validation of the field and this prop is ignored |
| `SuffixComponent` | `React.FC<InputProps>` |  | A component displayed after the text, inside the border of the input. It receives the props of the input and the class name `o-input-suffix` |

Also accepts the attributes of the native element (`DOMAttributes`).
<!-- props:end -->

### FormInput

<!-- props:start FormInputProps only=name,defaultValue,required,email,minLength,maxLength,regex,integer,min,max,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `defaultValue` | `string \| number` | `''` | The value of the field when the initial values of the form do not define it |
| `required` | `boolean` | `false` | Makes the field mandatory: adds the `required` validation and a red star next to the label |
| `email` | `boolean` |  | Validates that the field value is a valid email |
| `minLength` | `number` |  | If it's a single-value field, validate that the value contains at least x characters. If it's a multi-value field, validate that at least x items have been selected. |
| `maxLength` | `number` |  | If it's a single-value field, validate that the value contains at most x characters. If it's a multi-value field, validate that at most x items have been selected. |
| `regex` | `string \| RegExp` |  | A regular expression that validates the field value |
| `integer` | `boolean` |  | Validates that the field value is an integer |
| `min` | `number` |  | If it's a single-value field, validate that the value is greater than or equals to x. If it's a multi-value field, validate that at least x items have been selected (minLength and min are equivalent in this case). |
| `max` | `number` |  | If it's a single-value field, validate that the value is lesser than or equals to x. If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case). |
| `touchOn` | `TouchOnType` | `blur` | Controls when the field becomes active for **visual** validations The field is always validated (to prevent a submit with invalid data) but to avoid overwhelming the user, it's possible to delay the visual effect of an error Valid values are * blur: a possible error or warning is only displayed when the user leaves the field (if he never enters the field, the error is shown when he clicks on the submit button) * load: a possible error or warning is immediately displayed when the field is rendered in the form * focus: a possible error or warning is displayed when the user enters the field (if he never enters the field, the error is shown when he clicks on the submit button) * change: a possible error or warning is displayed when the user makes a modification in the field (if he never enters the field, the error is shown when he clicks on the submit button) * submit: a possible error or warning is only displayed when the user clicks on the submit button |
| `FieldComponent` | `React.FC<InputProps>` | `Input` | Replaces the component that renders the input. It receives the props of `Input` |
<!-- props:end -->

Each validator has a `<validator>Message` prop to replace its error message (`requiredMessage`, `emailMessage`, ...).
`FormInput` also accepts the props of `Input` (except `value` and `onChange`, controlled by the form) and the layout
props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Textarea](./textarea.md): a multi-line text field.
- [Button](../feedback/button.md#submit-a-form): `SubmitButton`, to submit a form.
- [FormCard and FormBlock](./form-card.md): groups of fields shown, hidden or disabled together.
- [Select](./select.md) and [AutoComplete](./autocomplete.md): a value chosen in a list.
