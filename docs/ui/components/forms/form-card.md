---
slug: /components/form-card
title: FormCard and FormBlock
description: Group the fields of a form in a collapsible card or in a block, and show, hide or disable the whole group from the form controller.
sidebar_position: 9
---

# FormCard and FormBlock

`FormCard` and `FormBlock` group the fields of a form. The form controller acts on the group as a whole: hide it,
show it, or (for a card) collapse it, and the required validators of its fields follow. `FormCard` displays the
group in a collapsible card with a title; `FormBlock` has no frame.

```tsx
import { FormBlock, FormCard } from 'onekijs-ui';
```

## Basic usage

Wrap the fields in a `FormCard` with a `name` and a `title`. The `name` identifies the group in the form controller:
it is not a path of the values, the fields keep their own `name`.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCard, FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormCard name="identity" title="Identity">
        <FormInput name="firstname" label="Firstname" required />
        <FormInput name="lastname" label="Lastname" required />
      </FormCard>
      <FormCard name="contact" title="Contact">
        <FormInput name="email" label="Email" required email />
      </FormCard>
      <div style={{ marginTop: 16 }}>
        <SubmitButton>Save</SubmitButton>
      </div>
    </Form>
  );
}
```

The values sent to `onSubmit` are `{ firstname, lastname, email }`: the cards do not change the structure of the
values.

## Optional sections

Clicking on the title of a `FormCard` collapses it, and a collapsed card is **disabled**: the `required` validators
of its fields are turned off, so the form can be submitted without them. Use it for an optional part of a form.
`disabled` collapses the card when the form is displayed.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCard, FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormCard name="account" title="Account" collapsable={false}>
        <FormInput name="username" label="Username" required />
      </FormCard>
      <FormCard name="billing" title="Billing address (optional)" disabled>
        <FormInput name="street" label="Street" required />
        <FormInput name="city" label="City" required />
      </FormCard>
      <div style={{ marginTop: 16 }}>
        <SubmitButton showErrors>Create</SubmitButton>
      </div>
    </Form>
  );
}
```

Open the billing card: its fields become required again. `collapsable={false}` removes the toggle of a card that
must stay open.

The controller does the same: `form.disable('billing')` collapses the card and `form.enable('billing')` opens it.
The values already entered in a collapsed card stay in the values of the form.

## Show and hide a group

`form.hide(name)` and `form.show(name)` hide and show a group with all its fields. A hidden group is not rendered,
and the `required` validators of its fields are turned off. `form.show(name, condition)` shows the group when the
condition is true and hides it otherwise: call it from `useFormWatcher` to follow the value of another field.

`visible={false}` hides the group when the form is displayed. `help` displays a message above the fields.

```tsx live
import { Form, useFormController, useFormWatcher } from 'onekijs';
import { FormBlock, FormCheckbox, FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ otherAddress: false });

  useFormWatcher(form, 'otherAddress', (otherAddress: boolean) => {
    form.show('delivery', otherAddress);
  });

  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="name" label="Name" required />
      <FormCheckbox name="otherAddress" label="Deliver to another address" />
      <FormBlock name="delivery" visible={false} help="The parcel will be delivered to this address.">
        <FormInput name="deliveryStreet" label="Street" required />
        <FormInput name="deliveryCity" label="City" required />
      </FormBlock>
      <SubmitButton showErrors>Order</SubmitButton>
    </Form>
  );
}
```

Groups can be nested: hiding a group hides the groups inside it.

## In the summary of a form

The summary of a form (the last step of a Wizard, or `WizardSummary` inside a `<Form>`) displays the fields grouped
by card: `FormCardDisplayer` displays the title of the card followed by its fields, and `FormBlockDisplayer` displays
the fields of a block. A hidden group is not part of the summary. These displayers are used automatically: they are
exported to build your own summary.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCard, FormInput, WizardSummary } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ firstname: 'Emma', lastname: 'Martin', email: 'emma.martin@example.com' });
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>
          <FormCard name="identity" title="Identity">
            <FormInput name="firstname" label="Firstname" />
            <FormInput name="lastname" label="Lastname" />
          </FormCard>
          <FormCard name="contact" title="Contact">
            <FormInput name="email" label="Email" />
          </FormCard>
        </div>
        <div style={{ flex: 1 }}>
          <WizardSummary />
        </div>
      </div>
    </Form>
  );
}
```

## Customization

`FormCard` renders a `Card` and accepts its props (`bordered`, `collapsable`, `animate`, `TitleComponent`, ...): its
style comes from the theme tokens of the card (`theme.card`), described on the
[Card page](../layout/card.md#customization). `FormBlock` renders a
`<div>` with the class `o-form-block` and the `className` you give.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCard, FormInput } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={() => undefined}>
      <FormCard name="preferences" title="Preferences" bordered={false}>
        <FormInput name="language" label="Language" />
      </FormCard>
    </Form>
  );
}
```

## Props

### FormCard

<!-- props:start FormCardProps only=name,title,help -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The identifier of the group in the form controller (`form.hide(name)`, `form.show(name)`, ...). It is not a path of the values: the fields inside keep their own `name` |
| `title` | `string \| ReactNode` |  | **Required.** The title of the card, displayed in its header |
| `help` | `ReactNode` |  | A message displayed in an info alert above the fields |
<!-- props:end -->

- `visible` (default `true`): `false` hides the card when the form is displayed.
- `disabled` (default `false`): `true` collapses the card when the form is displayed.

Both are initial states: change them later with the controller (`form.show`, `form.hide`, `form.enable`,
`form.disable`). `FormCard` also accepts the props of `Card` (`bordered`, `collapsable`, `animate`, `TitleComponent`,
`className`).

### FormBlock

<!-- props:start FormBlockProps only=name,help -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The identifier of the group in the form controller (`form.hide(name)`, `form.show(name)`, ...). It is not a path of the values: the fields inside keep their own `name` |
| `help` | `ReactNode` |  | A message displayed in an info alert above the fields |
<!-- props:end -->

- `visible` (default `true`): `false` hides the block when the form is displayed. Change it later with `form.show`
  and `form.hide`.
- `disabled` (default `false`): `true` disables the fields of the block when the form is displayed: their inputs are
  disabled and their `required` validators are turned off. Change it later with `form.enable` and `form.disable`. A
  field disabled on its own (its `disabled` prop, `form.disable(field)`) stays disabled when the block is enabled.
- `className`: a class added to the `<div>` of the block.

## Related

- [Input](./input.md), [Checkbox](./checkbox.md): the fields of the examples.
- [Button](../feedback/button.md#submit-a-form): `SubmitButton`, to submit a form.
- [Wizard](../navigation/wizard.md): a form in several steps, with a summary.
