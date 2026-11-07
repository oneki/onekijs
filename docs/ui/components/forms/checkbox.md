---
slug: /components/checkbox
title: Checkbox
description: A checkbox with a label, and FormCheckbox, its version bound to a boolean field of a form.
sidebar_position: 3
---

# Checkbox

`Checkbox` toggles a boolean: an option, a consent, a filter. `FormCheckbox` is the same checkbox inside a
[form of Oneki.js](/docs/guides/forms/overview), bound to a field whose value is `true` or `false`.

```tsx
import { Checkbox, FormCheckbox } from 'onekijs-ui';
```

## Basic usage

`Checkbox` is controlled: `value` is `true` when it is checked, and `onChange` receives the new state (a boolean, not
an event). Clicking on the `label` toggles it too.

```tsx live
import { useState } from 'react';
import { Checkbox } from 'onekijs-ui';

export default function Example() {
  const [remember, setRemember] = useState(false);
  return (
    <div>
      <Checkbox label="Remember me" value={remember} onChange={setRemember} />
      <p>remember = {String(remember)}</p>
    </div>
  );
}
```

## Without border

By default, the box has a border. With `bordered={false}`, only the check mark is displayed.

```tsx live
import { useState } from 'react';
import { Checkbox } from 'onekijs-ui';

export default function Example() {
  const [bordered, setBordered] = useState(true);
  const [borderless, setBorderless] = useState(true);
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <Checkbox label="Bordered" value={bordered} onChange={setBordered} />
      <Checkbox label="Without border" bordered={false} value={borderless} onChange={setBorderless} />
    </div>
  );
}
```

## Status and disabled

`status` colors the box: `ValidationStatus.Error` in red, `ValidationStatus.Warning` in orange. In a `FormCheckbox`,
the status comes from the validation of the field. `disabled` prevents the clicks.

```tsx live
import { ValidationStatus } from 'onekijs';
import { Checkbox } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <Checkbox label="Error" status={ValidationStatus.Error} value={true} />
      <Checkbox label="Warning" status={ValidationStatus.Warning} value={true} />
      <Checkbox label="Disabled" disabled value={true} />
      <Checkbox label="Disabled" disabled value={false} />
    </div>
  );
}
```

## In a form

`FormCheckbox` is bound to the field `name` of the form. Its value is `false` until the user checks it (or
`defaultValue={true}`). `label` is the label of the field, displayed above the box like the label of the other
fields.

With `required`, the box must be checked: use it for a consent.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCheckbox, FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="email" label="Email" required email />
      <FormCheckbox name="newsletter" label="Subscribe to the newsletter" defaultValue={true} />
      <FormCheckbox
        name="terms"
        label="I accept the terms of use"
        required
        requiredMessage="You must accept the terms"
      />
      <SubmitButton showErrors>Sign up</SubmitButton>
    </Form>
  );
}
```

The summary of the form (the last step of a Wizard) displays the value as "Yes" or "No".

## Customization

### Theme tokens

`theme.checkbox.color` is the color of the border and of the check mark (`primary` by default).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  checkbox: {
    color: 'success',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Checkbox` is a styled component: extend it with styled-components. The box has the class `o-checkbox-container`
and the label `o-checkbox-label`.

```tsx live
import { useState } from 'react';
import styled from 'styled-components';
import { Checkbox } from 'onekijs-ui';

const BoldCheckbox = styled(Checkbox)`
  .o-checkbox-label {
    font-weight: bold;
  }
  .o-checkbox-container {
    border-radius: 50%;
  }
`;

export default function Example() {
  const [checked, setChecked] = useState(true);
  return <BoldCheckbox label="Round and bold" value={checked} onChange={setChecked} />;
}
```

## Props

### Checkbox

<!-- props:start CheckboxProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `bordered` | `boolean` | `true` | Draws a border around the box. Without border, only the check mark is visible |
| `label` | `ReactNode` |  | The text displayed next to the box. Clicking on it toggles the checkbox |
| `onChange` | `(checked: boolean) => void` |  | Called with the new state (`true` when checked) each time the user clicks on the checkbox |
| `status` | `ValidationStatus` |  | The validation status of the checkbox: `ValidationStatus.Error` and `ValidationStatus.Warning` color the box. In a `FormCheckbox`, the status comes from the validation of the field and this prop is ignored |
| `value` | `boolean` | `false` | `true` if the checkbox is checked. The checkbox is controlled: update this value in `onChange` |

Also accepts the attributes of the native element (`DOMAttributes`).
<!-- props:end -->

### FormCheckbox

<!-- props:start FormCheckboxProps only=name,defaultValue,required,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `defaultValue` | `boolean` | `false` | The value of the field when the initial values of the form do not define it |
| `required` | `boolean` | `false` | Makes the field mandatory: adds the `required` validation and a red star next to the label |
| `touchOn` | `TouchOnType` | `blur` | Controls when the field becomes active for **visual** validations The field is always validated (to prevent a submit with invalid data) but to avoid overwhelming the user, it's possible to delay the visual effect of an error Valid values are * blur: a possible error or warning is only displayed when the user leaves the field (if he never enters the field, the error is shown when he clicks on the submit button) * load: a possible error or warning is immediately displayed when the field is rendered in the form * focus: a possible error or warning is displayed when the user enters the field (if he never enters the field, the error is shown when he clicks on the submit button) * change: a possible error or warning is displayed when the user makes a modification in the field (if he never enters the field, the error is shown when he clicks on the submit button) * submit: a possible error or warning is only displayed when the user clicks on the submit button |
| `FieldComponent` | `React.FC<CheckboxProps>` | `Checkbox` | Replaces the component that renders the checkbox. It receives the props of `Checkbox` |
<!-- props:end -->

`FormCheckbox` also accepts the props of `Checkbox` (except `value` and `onChange`, controlled by the form) and the
layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Input](./input.md): a text field, and the details of the validation.
- [Button](../feedback/button.md#submit-a-form): `SubmitButton`, to submit a form.
- [FormCard and FormBlock](./form-card.md): show a group of fields when a checkbox is checked.
