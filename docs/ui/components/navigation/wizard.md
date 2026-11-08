---
slug: /components/wizard
title: Wizard
description: A form split into steps, with a navigation panel, per-step validation, a summary step and a modal version.
sidebar_position: 1
---

# Wizard

A wizard splits a long form into steps. The user fills the steps one after the other: the panel on the left shows the
progress, and a step in error blocks the navigation until it is fixed.

```tsx
import { FormStep, Step, Wizard, WizardModal, WizardSummary, useWizardController } from 'onekijs-ui';
```

## Basic usage

A wizard lives in a [form of Oneki.js](/docs/guides/forms/overview): create the form with `useFormController`, put the `Wizard` in the `<Form>` and
submit the form in `onDone`. Each `FormStep` groups the fields of a step.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit}>
        <FormStep name="identity" title="Identity">
          <FormInput name="firstname" label="Firstname" required />
          <FormInput name="lastname" label="Lastname" required />
        </FormStep>
        <FormStep name="contact" title="Contact">
          <FormInput name="email" label="Email" required />
        </FormStep>
        <FormStep name="company" title="Company">
          <FormInput name="company" label="Company" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

Click **Next** without filling the fields: the step turns red and **Next** is disabled until the required fields are
filled. A completed step turns green. On the last step, **Submit** calls `onDone`.

### Without a form

A wizard whose steps have no fields (an onboarding, a presentation) does not need a `<Form>`: use `Step` only. The
**Submit** button of the last step calls `onDone`. If `onDone` returns a promise, the button shows a loading state
until it is settled.

```tsx live
import { useState } from 'react';
import { Step, Wizard } from 'onekijs-ui';

export default function Example() {
  const [done, setDone] = useState(false);
  if (done) return <p>Welcome aboard!</p>;
  return (
    <Wizard onDone={() => setDone(true)} doneLabel="Start">
      <Step title="Welcome">Oneki.js helps you build business applications with React.</Step>
      <Step title="Projects">Create a project for each of your applications.</Step>
      <Step title="Team">Invite your colleagues from the settings of a project.</Step>
    </Wizard>
  );
}
```

## Steps

There are two kinds of steps:

- `Step` displays any content. Its `title` is its identifier, unless you give it a `uid`.
- `FormStep` displays fields of the form. Its `name` identifies the step in the form: the wizard follows the
  validation of the fields of the step (error, warning, success) and does not leave a step in error.

Only the active step is rendered. The fields of a step are added to the form when the step is displayed for the first
time, and they keep their value when the user moves to another step.

A step accepts a `help` message (displayed in an info `Alert` above its content) and `showTitle={false}` to hide the
title above its content.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Step, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ plan: 'Standard' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit}>
        <Step title="Welcome" showTitle={false}>
          <p>This wizard creates your account in two steps.</p>
        </Step>
        <FormStep name="account" title="Account" help="Choose the name displayed to the other users.">
          <FormInput name="username" label="Username" required />
        </FormStep>
        <FormStep name="plan" title="Plan">
          <FormInput name="plan" label="Plan" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

## Free navigation

By default the wizard is `forwardOnly`: the user goes through the steps in order and can only click on the title of a
step already visited. With `forwardOnly={false}`, every step can be opened from the panel and the **Submit** button
is always displayed.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ firstname: 'Emma', lastname: 'Martin' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit} forwardOnly={false}>
        <FormStep name="identity" title="Identity">
          <FormInput name="firstname" label="Firstname" required />
          <FormInput name="lastname" label="Lastname" required />
        </FormStep>
        <FormStep name="address" title="Address">
          <FormInput name="city" label="City" />
        </FormStep>
        <FormStep name="preferences" title="Preferences">
          <FormInput name="language" label="Language" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

:::caution
The fields of a step that the user never opened are not in the form yet: their validators (`required`, ...) do not
run. With `forwardOnly={false}`, keep the required fields in the steps the user cannot skip, or give them an initial
value.
:::

## Buttons and labels

- `onCancel` displays a **Cancel** button that calls it.
- `nextLabel`, `previousLabel`, `doneLabel` and `cancelLabel` change the labels of the buttons.
- `title` is displayed at the top of the panel of the steps.

```tsx live
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  const [message, setMessage] = useState('');
  return (
    <>
      <Form controller={form} onSubmit={(values) => setMessage(`Created ${values.name}`)}>
        <Wizard
          title="New project"
          onDone={form.submit}
          onCancel={() => setMessage('Cancelled')}
          nextLabel="Continue"
          previousLabel="Back"
          doneLabel="Create"
          cancelLabel="Close"
        >
          <FormStep name="project" title="Project">
            <FormInput name="name" label="Name" required />
          </FormStep>
          <FormStep name="team" title="Team">
            <FormInput name="owner" label="Owner" />
          </FormStep>
        </Wizard>
      </Form>
      <p>{message}</p>
    </>
  );
}
```

## Controlling the navigation

`onNext(currentStep, nextStep)` and `onPrevious(currentStep, previousStep)` are called when the user clicks on
**Next** and **Previous**. They receive the state of the steps (`uid`, `title`, `error`, ...) and return `true` to
accept the move, `false` to stay on the current step.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormCheckbox, FormStep, Step, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ accepted: false });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard
        onDone={form.submit}
        onNext={(current) => {
          if (current.uid === 'terms' && !form.getValue('accepted')) {
            alert('Please accept the terms');
            return false;
          }
          return true;
        }}
      >
        <FormStep name="terms" title="Terms">
          <FormCheckbox name="accepted" label="I accept the terms of use" />
        </FormStep>
        <Step title="Done">You can now submit.</Step>
      </Wizard>
    </Form>
  );
}
```

The wizard always calls the last `onNext` and `onPrevious` it received: they can read the state of your component.

## Summary step

With `hasSummaryStep`, the last step is a review step. With `forwardOnly={false}`, the button of the other steps is
**Review and Submit** (`reviewLabel` changes its label): it opens the summary instead of submitting. Put a
`WizardSummary` in this step: it displays the values of the form, grouped by `FormStep`.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Step, Wizard, WizardSummary } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ firstname: 'Emma', lastname: 'Martin', email: 'emma.martin@example.com' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit} hasSummaryStep forwardOnly={false}>
        <FormStep name="identity" title="Identity">
          <FormInput name="firstname" label="Firstname" required />
          <FormInput name="lastname" label="Lastname" required />
        </FormStep>
        <FormStep name="contact" title="Contact">
          <FormInput name="email" label="Email" required />
        </FormStep>
        <Step title="Summary">
          <WizardSummary />
        </Step>
      </Wizard>
    </Form>
  );
}
```

## Hiding and disabling steps

A disabled step is greyed and skipped by **Next** and **Previous**. A hidden step disappears from the panel and is
skipped too.

- For a `Step`, use the `disabled` and `visible` props, or the controller of the wizard
  (see [below](#controlling-the-wizard)): `disable(uid)`, `enable(uid)`, `hide(uid)`, `show(uid)`.
- For a `FormStep`, use the `disabled` and `visible` props, or the form: `form.hide(name)`, `form.show(name)`,
  `form.disable(name)`, `form.enable(name)`. The fields of a hidden or disabled step are hidden or disabled too, and
  they are not required anymore.

```tsx live
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { Checkbox, FormInput, FormStep, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  const [personal, setPersonal] = useState(false);
  const onChange = (checked: boolean) => {
    setPersonal(checked);
    if (checked) form.hide('company');
    else form.show('company');
  };
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Checkbox label="Personal account (no company)" value={personal} onChange={onChange} />
      <Wizard onDone={form.submit}>
        <FormStep name="account" title="Account">
          <FormInput name="email" label="Email" />
        </FormStep>
        <FormStep name="company" title="Company">
          <FormInput name="vat" label="VAT number" required />
        </FormStep>
        <FormStep name="confirm" title="Confirmation">
          <FormInput name="comment" label="Comment" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

## In a modal

`WizardModal` is a wizard in a [`Modal`](./modal.md). It accepts the props of both: `open`, `onClose`, `size`,
`width`, `height`, `closeOnEscape`, ... and the props of `Wizard`. Its `title` is the title of the wizard.

```tsx live height=500
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { Button, FormInput, FormStep, WizardModal } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const form = useFormController();
  return (
    <>
      <Button onClick={() => setOpen(true)}>New virtual machine</Button>
      <Form
        controller={form}
        onSubmit={(values) => {
          setOpen(false);
          alert(JSON.stringify(values));
        }}
      >
        <WizardModal
          open={open}
          onClose={() => setOpen(false)}
          onCancel={() => setOpen(false)}
          onDone={form.submit}
          title="New virtual machine"
          size="xlarge"
        >
          <FormStep name="general" title="General">
            <FormInput name="name" label="Name" required />
          </FormStep>
          <FormStep name="resources" title="Resources">
            <FormInput name="cpu" label="CPU" />
            <FormInput name="memory" label="Memory" />
          </FormStep>
        </WizardModal>
      </Form>
    </>
  );
}
```

## Controlling the wizard

`useWizardController` creates the state of the wizard outside of the component. Give it the same options as the
wizard (`forwardOnly`, `onNext`, `onPrevious`, `onDone`, `animate`; all of them are optional), and pass it to the
wizard with `controller`. The controller
moves between the steps (`next()`, `previous()`, `activate(uid)`), changes them (`hide`, `show`, `disable`, `enable`,
`setTitle`, `setError`, ...) and gives their state (`getCurrentStep()`, `isFirstStep()`, `isLastStep()`, `state`).

```tsx live
import { Form, useFormController } from 'onekijs';
import { Button, FormInput, FormStep, Wizard, useWizardController } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  const wizard = useWizardController({ forwardOnly: false });
  const current = wizard.getCurrentStep();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <span>Current step: {current?.title}</span>
        <Button pattern="outline" size="small" onClick={() => wizard.activate('billing')}>
          Go to billing
        </Button>
      </div>
      <Wizard controller={wizard} forwardOnly={false} onDone={form.submit}>
        <FormStep name="customer" title="Customer">
          <FormInput name="customer" label="Customer" />
        </FormStep>
        <FormStep name="delivery" title="Delivery">
          <FormInput name="address" label="Address" />
        </FormStep>
        <FormStep name="billing" title="Billing">
          <FormInput name="iban" label="IBAN" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

:::note
With a `controller`, `forwardOnly`, `onNext`, `onPrevious` and `animate` are read from the options of
`useWizardController` (they can change between two renders). A `forwardOnly` prop of the wizard overrides the option
for its buttons.
:::

## Customization

### Layout

`stepSize` is the width of the panel of the steps, in columns of the grid (3 out of 12 by default).
`layout="horizontal"` displays the steps in a row above the content.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, Wizard } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit} layout="horizontal" stepSize={12}>
        <FormStep name="identity" title="Identity">
          <FormInput name="firstname" label="Firstname" />
        </FormStep>
        <FormStep name="contact" title="Contact">
          <FormInput name="email" label="Email" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

### Title of a step

`TitleContentComponent` replaces the content of the title of a step in the panel (by default: the number and the
title). It receives the state of the step (`member`) and its position (`index`). `TitleComponent` replaces the whole
title, including its click handler.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormStep, StepTitleProps, Wizard } from 'onekijs-ui';

const TitleContent = ({ member, index }: StepTitleProps) => (
  <span className="o-step-title">
    Step {index} – {member.title}
    {member.touchingError ? ' (to fix)' : ''}
  </span>
);

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Wizard onDone={form.submit} TitleContentComponent={TitleContent}>
        <FormStep name="identity" title="Identity">
          <FormInput name="firstname" label="Firstname" required />
        </FormStep>
        <FormStep name="contact" title="Contact">
          <FormInput name="email" label="Email" />
        </FormStep>
      </Wizard>
    </Form>
  );
}
```

### Theme tokens

The colors, borders and paddings of the steps are defined in `theme.wizard`: `activeBgColor`, `activeBorderColor`,
`activeFontColor`, `errorBgColor`, `errorBorderColor`, `successBorderColor`, `warningBorderColor`, `stepsBgColor`,
`stepsBorderColor`, `modalStepsBgColor`, `paddingLeft`, ... Override them in the theme:

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  wizard: {
    activeBgColor: 'lighter',
    activeBorderColor: 'success',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

## Props

### Wizard

<!-- props:start WizardProps exclude=onAdd,onActivate,animate,className,layout -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `cancelLabel` | `ReactNode` | `'Cancel'` | The label of the Cancel button (displayed only with `onCancel`) |
| `Component` | `FCC<Omit<WizardProps, 'Component'>>` |  | Replaces the component that renders the wizard (the panel of the steps, the content and the buttons) |
| `controller` | `WizardService` |  | A controller created by `useWizardController`, to drive the wizard from outside |
| `doneLabel` | `ReactNode` | `'Submit'` | The label of the button of the last step, that calls `onDone` |
| `forwardOnly` | `boolean` | `true` | The user goes through the steps in order and can only open a step already visited. With `false`, every step can be opened from the panel and the Submit button is always displayed |
| `hasSummaryStep` | `boolean` | `false` | The last step is a summary. With `forwardOnly={false}`, the Submit button of the other steps becomes a Review and Submit button that opens it |
| `inModal` | `boolean` | `false` | Uses the style of a wizard in a modal. Set by `WizardModal` |
| `nextLabel` | `ReactNode` | `'Next'` | The label of the Next button |
| `onCancel` | `AnyFunction` |  | Called when the user clicks on Cancel. The Cancel button is displayed only when this prop is set |
| `onDone` | `AnyFunction` |  | Called when the user clicks on the Submit button of the wizard. Usually `form.submit`. The wizard is submitting (its button is disabled) until the promise returned is settled |
| `onNext` | `(currentStep: M, nextStep: M) => boolean` |  | Called when the user clicks on Next. Returns `false` to stay on the current step |
| `onPrevious` | `(currentStep: M, previousStep: M) => boolean` |  | Called when the user clicks on Previous. Returns `false` to stay on the current step |
| `previousLabel` | `string` | `'Previous'` | The label of the Previous button |
| `reviewLabel` | `ReactNode` | `'Review and Submit'` | The label of the button that opens the summary step (with `hasSummaryStep`) |
| `stepSize` | `GridSize` | `3` | The width of the panel of the steps, in columns of a grid of 12 |
| `title` | `ReactNode` |  | A title displayed at the top of the panel of the steps |
| `TitleComponent` | `React.FC<StepTitleProps>` | `StepTitle` | Replaces the title of a step in the panel, including its click handler |
| `TitleContentComponent` | `React.FC<StepTitleProps>` |  | Replaces the content of the title of a step in the panel (by default: its number and its title) |
<!-- props:end -->

The wizard also accepts these props:

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` | `300` | The duration of the fade-in of a step, in milliseconds |
| `className` | `string` | | A class added to the root element of the wizard |
| `layout` | `'horizontal' \| 'vertical'` | `'vertical'` | `vertical`: the steps are in a column on the left. `horizontal`: the steps are in a row above the content |

### Step

<!-- props:start StepProps exclude=closable,active,className,disabled,icon,title,uid,visible -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `help` | `ReactNode` |  | A help message displayed in an info `Alert` above the content of the step |
| `onTouch` | `() => void` |  | Called when the step is marked as touched (the user left it or clicked on Next). `FormStep` uses it to touch all its fields |
| `optional` | `boolean` | `false` | Flags the step as optional in its state (`StepState.optional`). The default components of the wizard do not change their display for an optional step |
| `showTitle` | `boolean` | `true` | Displays the title of the step above its content |
<!-- props:end -->

The step also accepts these props:

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `title` | `string` | | **Required.** The title of the step, in the panel and above the content |
| `uid` | `string` | the `title` | The identifier of the step, used by the controller (`activate(uid)`, `hide(uid)`, ...) |
| `active` | `boolean` | `false` | Opens this step first, instead of the first step |
| `disabled` | `boolean` | `false` | A disabled step is greyed and skipped by Next and Previous. A change of the prop is applied to the step |
| `visible` | `boolean` | `true` | A hidden step is not in the panel and is skipped. A change of the prop is applied to the step |
| `icon` | `ReactNode` | | Displayed before the title of the step, in the panel |
| `className` | `string` | | A class added to the content of the step |

### FormStep

<!-- props:start FormStepProps only=name -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the step in the form: the identifier of the step, and the name used to hide or disable it (`form.hide(name)`, `form.disable(name)`, ...) |
<!-- props:end -->

`FormStep` also accepts the props of `Step`, except `uid`: its `name` is its identifier. `disabled` and `visible` are
the metadata of the step in the form: a change of the prop calls `form.disable(name)`, `form.show(name)`, ..., and the
form can change them too.

### WizardModal

`WizardModal` accepts the props of `Wizard` and of [`Modal`](./modal.md#props). `title` is the title of the wizard, not
of the modal. `doneLabel` is `'Submit'` by default.

### WizardSummary

`WizardSummary` has no props. It must be rendered inside a `<Form>`.

## Related

- [`Modal`](./modal.md): a dialog over the page.
- [`Tabs`](../layout/tabs.md): the same steps, without the order and the validation.
- The [forms guide](/docs/guides/forms/overview): `useFormController`, [validators](/docs/guides/forms/validation) and the
  [`Form*` inputs](../../foundations/forms.md).
