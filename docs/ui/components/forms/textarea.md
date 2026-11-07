---
slug: /components/textarea
title: Textarea
description: A multi-line text field with sizes and a validation status, and FormTextarea, its version bound to a form field with validation.
sidebar_position: 2
---

# Textarea

`Textarea` is a multi-line text field, for comments, descriptions or addresses. `FormTextarea` is the same field
inside a [form of Oneki.js](/docs/guides/forms/overview), with a label, a description and the validation of the value.

```tsx
import { FormTextarea, Textarea } from 'onekijs-ui';
```

## Basic usage

`Textarea` renders a native `<textarea>` and accepts all its attributes (`placeholder`, `rows`, `disabled`, ...).
Control it with `value` and `onChange`, which receives the native change event.

```tsx live
import { useState } from 'react';
import { Textarea } from 'onekijs-ui';

export default function Example() {
  const [comment, setComment] = useState('');
  return (
    <div>
      <Textarea placeholder="Your comment" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} />
      <p>{comment.length} characters</p>
    </div>
  );
}
```

## Sizes

`size` changes the padding and the font size: `xsmall`, `small`, `medium` (default), `large` or `xlarge`. The
height is given by `rows`.

```tsx live
import { Textarea } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 400 }}>
      <Textarea size="small" rows={2} placeholder="small" />
      <Textarea size="medium" rows={2} placeholder="medium" />
      <Textarea size="xlarge" rows={2} placeholder="xlarge" />
    </div>
  );
}
```

## Status and disabled

`status` colors the border: `ValidationStatus.Error` in red, `ValidationStatus.Warning` in orange. In a
`FormTextarea`, the status comes from the validation of the field. `disabled` grays the textarea out.

```tsx live
import { ValidationStatus } from 'onekijs';
import { Textarea } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 400 }}>
      <Textarea status={ValidationStatus.Error} rows={2} defaultValue="Invalid value" />
      <Textarea status={ValidationStatus.Warning} rows={2} defaultValue="Suspicious value" />
      <Textarea disabled rows={2} defaultValue="Disabled" />
    </div>
  );
}
```

## In a form

`FormTextarea` is bound to the field `name` of the form, which controls its value. It accepts the same validators as
[`FormInput`](./input.md#validation): `required`, `minLength`, `maxLength`, `regex`, ... and the
same layout props (`label`, `help`, `description`, ...).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormTextarea, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="subject" label="Subject" required />
      <FormTextarea
        name="message"
        label="Message"
        rows={5}
        description="Between 20 and 500 characters"
        required
        minLength={20}
        maxLength={500}
      />
      <SubmitButton showErrors>Send</SubmitButton>
    </Form>
  );
}
```

The value is a string, line breaks included. The summary of the form (the last step of a Wizard) displays each line
on its own row.

## Customization

### Theme tokens

The style of the textareas is defined in `theme.textarea`, with the same tokens as `theme.input`: `bgColor`, `width`,
`borderWidth`, `borderColor`, `borderRadius`, `borderStyle`, `borderFocusColor`, `borderFocusWidth`, `paddingX`,
`paddingY`, `fontColor`, `placeholderColor`, ...

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  textarea: {
    bgColor: 'lightest',
    borderRadius: 'md',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Textarea` is a styled component: extend it with styled-components. The native `<textarea>` has the class
`o-textarea-field`.

```tsx live
import { useState } from 'react';
import styled from 'styled-components';
import { Textarea } from 'onekijs-ui';

const CodeTextarea = styled(Textarea)`
  .o-textarea-field {
    font-family: monospace;
    resize: vertical;
  }
`;

export default function Example() {
  const [code, setCode] = useState('const answer = 42;');
  return <CodeTextarea rows={4} value={code} onChange={(e) => setCode(e.target.value)} />;
}
```

## Props

### Textarea

<!-- props:start TextareaProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `size` | `TshirtSize` | `'medium'` | The size of the textarea (its padding and font size) |
| `status` | `ValidationStatus` |  | The validation status of the textarea: `ValidationStatus.Error` and `ValidationStatus.Warning` color the border. In a `FormTextarea`, the status comes from the validation of the field and this prop is ignored |

Also accepts the attributes of the native element (`DOMAttributes`).
<!-- props:end -->

### FormTextarea

<!-- props:start FormTextareaProps only=name,defaultValue,required,minLength,maxLength,regex,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `defaultValue` | `string` | `''` | The value of the field when the initial values of the form do not define it |
| `required` | `boolean` | `false` | Makes the field mandatory: adds the `required` validation and a red star next to the label |
| `minLength` | `number` |  | If it's a single-value field, validate that the value contains at least x characters. If it's a multi-value field, validate that at least x items have been selected. |
| `maxLength` | `number` |  | If it's a single-value field, validate that the value contains at most x characters. If it's a multi-value field, validate that at most x items have been selected. |
| `regex` | `string \| RegExp` |  | A regular expression that validates the field value |
| `touchOn` | `TouchOnType` | `blur` | Controls when the field becomes active for **visual** validations The field is always validated (to prevent a submit with invalid data) but to avoid overwhelming the user, it's possible to delay the visual effect of an error Valid values are * blur: a possible error or warning is only displayed when the user leaves the field (if he never enters the field, the error is shown when he clicks on the submit button) * load: a possible error or warning is immediately displayed when the field is rendered in the form * focus: a possible error or warning is displayed when the user enters the field (if he never enters the field, the error is shown when he clicks on the submit button) * change: a possible error or warning is displayed when the user makes a modification in the field (if he never enters the field, the error is shown when he clicks on the submit button) * submit: a possible error or warning is only displayed when the user clicks on the submit button |
| `FieldComponent` | `React.FC<TextareaProps>` | `Textarea` | Replaces the component that renders the textarea. It receives the props of `Textarea` |
<!-- props:end -->

Each validator has a `<validator>Message` prop to replace its error message (`requiredMessage`, `minLengthMessage`,
...). `FormTextarea` also accepts the props of `Textarea` (except `value` and `onChange`, controlled by the form) and
the layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Input](./input.md): a single-line text field, and the details of the validation.
- [Button](../feedback/button.md#submit-a-form): `SubmitButton`, to submit a form.
