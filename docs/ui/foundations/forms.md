---
slug: /foundations/forms
title: Forms
description: Use the Oneki UI inputs in the forms of Oneki.js, with a label, a help, validations, a layout and a read-only summary.
sidebar_position: 5
---

# Forms

Every input of Oneki UI exists in two versions: a plain component (`Input`, `Select`, `Checkbox`, ...) that you
control with `value` and `onChange`, and a **form field** (`FormInput`, `FormSelect`, `FormCheckbox`, ...) bound to
a form of Oneki.js. The form field adds a label, a description, a help tooltip, the validations and the error
message.

```tsx
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';
```

## A first form

Create the form with `useFormController()` and render it with `<Form controller={form}>`. Each `FormXxx` is a field
of the form, identified by its `name`: the form keeps its value, validates it and gives all the values to `onSubmit`.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCheckbox, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values, null, 2))}>
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="email" label="Email" email required />
      <FormSelect name="role" label="Role" dataSource={['admin', 'developer', 'designer']} />
      <FormCheckbox name="newsletter" label="Subscribe to the newsletter" />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}
```

- `name` is the path of the value in the object built by the form: `name="address.city"` gives
  `{ address: { city: '...' } }`.
- `SubmitButton` submits the form. It is disabled while a field is in error.
- `useForm()` (from `onekijs`) reads the form from a component rendered inside `<Form>`. It does not create a form:
  use `useFormController()` for that.

The form itself (initial values, `form.setValue`, `form.submit`, watchers, rules, ...) is documented in the
[guide of the forms of Oneki.js](/docs/guides/forms/overview).

## Xxx or FormXxx

| Plain component | Form field |
| --------------- | ---------- |
| `Input` | `FormInput` |
| `Textarea` | `FormTextarea` |
| `Checkbox` | `FormCheckbox` |
| `Select` | `FormSelect` |
| `TreeSelect` | `FormTreeSelect` |
| `AutoComplete` | `FormAutoComplete` |
| `Slider` | `FormSlider` |
| `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateTimeRangePicker`, `TimePicker`, `TimeRangePicker` | `FormDatePicker`, `FormDateRangePicker`, ... |
| `Table` | `FormTable` (an editable list of rows) |

Use the plain component outside a form, or when you manage the value yourself:

```tsx live
import { useState } from 'react';
import { Input } from 'onekijs-ui';

export default function Example() {
  const [name, setName] = useState('');
  return (
    <>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <p>Hello {name || 'stranger'}</p>
    </>
  );
}
```

A form field is always inside a `<Form>`: it reads its value from the form, never from `value` / `onChange`.

## Label, description and help

All the form fields accept the same layout props:

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <FormInput
        name="username"
        label="Username"
        description="Between 3 and 12 lowercase letters or digits"
        help="The username is public: other users see it next to your messages."
        required
      />
      <FormInput name="company" label="Company" size="small" placeholder="Optional" />
    </Form>
  );
}
```

- `label` is displayed above the field (or on its left, see [Layouts](#layouts)). `required` adds a red star to it.
- `description` is displayed under the field. An error message replaces it.
- `help` adds an icon next to the label, with the help in a tooltip. `HelpComponent` replaces this icon.
- `size` is the size of the input: `xsmall`, `small`, `medium` (default), `large` or `xlarge`.

<!-- props:start FieldLayoutProps exclude=validation,xsLabelWidth,smLabelWidth,mdLabelWidth,lgLabelWidth,xlLabelWidth -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | A CSS class name added to the root element of the field (`o-form-field`). Separate several class names with spaces |
| `description` | `ReactNode` |  | A short text displayed under the field. The error or warning message of the field replaces it |
| `DescriptionComponent` | `React.FC<FieldDescriptionProps>` | `FieldDescription` | Replaces the component that displays the description and the validation message |
| `disabled` | `boolean` | `false` | Disables the field. In a form, it is the initial state only: change it later with `form.disable(name)` / `form.enable(name)` |
| `help` | `ReactNode` |  | A help message displayed in a tooltip, on an icon next to the label. It can be long |
| `HelpComponent` | `React.FC<FieldHelpProps>` | `FieldHelp` | Replaces the icon that displays `help` next to the label. It receives `content` (the `help`), `visible`, `size` and `layout` |
| `id` | `string \| number` |  | The `id` of the input element, also used by the `htmlFor` of the label. Generated by `useId()` by default |
| `label` | `string` |  | The label of the field: above the field (`vertical` layout) or on its left (`horizontal` layout). Also used by the displayer of the field in the summaries |
| `LabelComponent` | `React.FC<LabelProps>` | `Label` | Replaces the component that displays the label |
| `labelWidth` | `GridSize` | `3` | With the `horizontal` layout, the width of the label in columns of a grid of 12 (the field takes the rest). Can also be set on the `<Form>` or in the settings (`form.labelWidth`) |
| `layout` | `FormLayout` | `'vertical'` | The position of the label: `vertical` (above the field), `horizontal` (on the left) or `table` (no label, for the cells of a table). Defaults to the `layout` of the `<Form>`, then to the settings (`form.layout`) |
| `required` | `boolean` | `false` | Makes the field mandatory: adds the `required` validation and a red star next to the label |
| `size` | `TshirtSize` | `'medium'` | The size of the input. Defaults to the `fieldSize` of the `<Form>`, then to the settings (`form.fieldSize`) |
| `visible` | `boolean` | `true` | Shows or hides the field. In a form, it is the initial state only: change it later with `form.show(name)` / `form.hide(name)` |
<!-- props:end -->

`xsLabelWidth`, `smLabelWidth`, `mdLabelWidth`, `lgLabelWidth` and `xlLabelWidth` set `labelWidth` for a size of
screen (see the `breakpoints` of the [theme](./theming.md)).

## Validations

The common validations are props of the form fields. Each one has a `xxxMessage` prop to replace its message.

| Prop | Validates that the value | Message prop |
| ---- | ------------------------ | ------------ |
| `required` | is not empty (`null`, `undefined`, `false`, a blank string, an empty array or object) | `requiredMessage` |
| `email` | is an email | `emailMessage` |
| `regex` | matches a regular expression (`string` or `RegExp`) | `regexMessage` |
| `minLength`, `maxLength` | has at least / at most _n_ characters (or _n_ selected items for a multiple select) | `minLengthMessage`, `maxLengthMessage` |
| `min`, `max` | is greater / lower than or equal to _n_ (or has at least / at most _n_ items) | `minMessage`, `maxMessage` |
| `integer` | is an integer | `integerMessage` |
| `validators` | passes your own validators: `{ [name]: validator }` | |

A validator is a function `(value) => ({ valid, message })`, or a function that returns a promise of this object (an
asynchronous validation, for example a call to your API).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

const noAdmin = (value: string) => ({
  valid: value?.toLowerCase() !== 'admin',
  message: '"admin" is reserved',
});

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput
        name="username"
        label="Username"
        required
        regex="^[a-z0-9]+$"
        regexMessage="Only lowercase letters and digits"
        minLength={3}
        maxLength={12}
        validators={{ noAdmin }}
      />
      <FormInput name="age" label="Age" type="number" integer min={18} minMessage="You must be an adult" />
      <SubmitButton showErrors>Create</SubmitButton>
    </Form>
  );
}
```

The errors are displayed once the field is **touched**: when it loses the focus, by default. Change it with the
`touchOn` prop of the field or of the `<Form>`: `blur`, `change`, `focus`, `load` or `submit`.

## Layouts

The props of `<Form>` set the layout of all its fields. A field can override them.

| Prop of `Form` | Description | Default |
| -------------- | ----------- | ------- |
| `layout` | `vertical`: the label above the field. `horizontal`: the label on the left. `table`: no label (for the cells of a table). | `vertical` |
| `labelWidth` | With the `horizontal` layout, the width of the label, in columns of a grid of 12. | `3` |
| `xsLabelWidth` ... `xlLabelWidth` | The width of the label for a size of screen. | |
| `fieldSize` | The size of the inputs: `xsmall`, `small`, `medium`, `large`, `xlarge`. | `medium` |

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormSelect, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} layout="horizontal" labelWidth={4} fieldSize="small" onSubmit={() => undefined}>
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="lastname" label="Lastname" required />
      <FormSelect name="country" label="Country" dataSource={['Belgium', 'France', 'Luxembourg']} />
      <FormInput name="comment" label="Comment" description="A field can override the layout" layout="vertical" />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}
```

The same values can be set for all the forms of the application in the settings of `<App>`:

```ts title="src/settings.ts"
export default {
  form: {
    layout: 'horizontal',
    labelWidth: 3,
    fieldSize: 'small',
  },
};
```

The order of precedence is: the prop of the field, the prop of `<Form>`, the settings.

## Read-only display: displayers

Each form field also knows how to display its value as text: its **displayer**. The summary step of a `Wizard`
(`hasSummaryStep`), `FormCard` and `FormBlock` use the displayers to show the values the user entered. `WizardSummary`
renders the displayers of all the fields of the enclosing form:

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCheckbox, FormInput, FormSelect, WizardSummary } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <FormInput name="firstname" label="Firstname" defaultValue="Emma" />
      <FormSelect name="role" label="Role" dataSource={['admin', 'developer']} defaultValue="developer" />
      <FormCheckbox name="newsletter" label="Newsletter" defaultValue={true} />
      <h4>Summary</h4>
      <WizardSummary />
    </Form>
  );
}
```

Change the display of a value with `ValueDisplayer` (receives `{ value }`), or of the whole line with `Displayer`:

```tsx
import { FormInput } from 'onekijs-ui';

<FormInput name="price" label="Price" ValueDisplayer={({ value }) => <b>{value} €</b>} />;
```

## Replace the input

`FieldComponent` replaces the component rendered by a form field. It receives the props of the plain component
(`value`, `onChange`, `onFocus`, `onBlur`, `status`, `size`, ...): the form field keeps the label, the validations and
the layout.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, InputProps } from 'onekijs-ui';

const ColorInput: React.FC<InputProps> = ({ value, onChange, onFocus, onBlur, id }) => (
  <input type="color" id={id} value={value as string} onChange={onChange} onFocus={onFocus} onBlur={onBlur} />
);

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <FormInput name="color" label="Favorite color" defaultValue="#3182ce" FieldComponent={ColorInput} />
    </Form>
  );
}
```

## Group the fields

`FormCard` and `FormBlock` group fields in a card or a block, with a title. They are containers of the form: they
show the state of their fields (an error in a field flags the card) and can be hidden or disabled as a whole. They
are described on [their own page](../components/forms/form-card.md).

## Related

- [Controllers](./controllers.md): `useFormController` follows the pattern of the controllers of Oneki UI.
- [Theming](./theming.md): the tokens `label`, `fieldLayout` and `input` style the fields.
- The page of each input lists its own props: see the [form components](../components/index.md#forms).
- The [Forms guide](/docs/guides/forms/overview) of the framework: values, validations, rules and submit.
