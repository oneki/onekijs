---
slug: /components/alert
title: Alert
description: A colored message box with an icon, to inform the user of a success, an error, a warning or a hint.
sidebar_position: 3
---

# Alert

An alert is a message that stays in the page: an error that prevents an action, a warning, a hint before a form.
For a message that disappears after a while, use a [notification](./notifications.md).

```tsx
import { Alert } from 'onekijs-ui';
```

## Basic usage

```tsx live
import { Alert } from 'onekijs-ui';

export default function Example() {
  return <Alert>Your trial ends in 5 days.</Alert>;
}
```

The content of the alert accepts any React node: text, links, lists, buttons.

## Kinds

`kind` sets the colors and the icon of the alert: `info` (default), `success`, `warning`, `error` and `debug`.

```tsx live
import { Alert } from 'onekijs-ui';

export default function Example() {
  return (
    <>
      <Alert kind="info" marginBottom="md">
        A new version is available.
      </Alert>
      <Alert kind="success" marginBottom="md">
        The project has been created.
      </Alert>
      <Alert kind="warning" marginBottom="md">
        The disk is almost full.
      </Alert>
      <Alert kind="error" marginBottom="md">
        The server cannot be reached.
      </Alert>
      <Alert kind="debug">Request sent in 120 ms.</Alert>
    </>
  );
}
```

## Sizes

`size` changes the padding and the size of the icon (24px, 36px or 48px): `small`, `medium` (default) and `large`.

```tsx live
import { Alert } from 'onekijs-ui';

export default function Example() {
  return (
    <>
      <Alert size="small" marginBottom="md">
        A small alert.
      </Alert>
      <Alert size="medium" marginBottom="md">
        A medium alert.
      </Alert>
      <Alert size="large">A large alert.</Alert>
    </>
  );
}
```

## Icon

`icon={false}` removes the icon. `IconComponent` replaces it: it receives `width`, `height`, `marginLeft` and
`marginRight` from the alert. Any [icon](./icons.md) of Oneki UI works.

```tsx live
import { Alert, HelpIcon } from 'onekijs-ui';

export default function Example() {
  return (
    <>
      <Alert icon={false} marginBottom="md">
        An alert without icon.
      </Alert>
      <Alert IconComponent={HelpIcon}>
        Need help? <a href="#contact">Contact the support</a>.
      </Alert>
    </>
  );
}
```

## Spacing

The alert has no margin by default. `marginTop` and `marginBottom` add a space above and below it: a spacing of the
theme (`xs`, `sm`, `md`, `lg`, `xl`, ...).

```tsx live
import { Alert, FormInput } from 'onekijs-ui';
import { Form, useFormController } from 'onekijs';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <Alert kind="warning" marginBottom="lg">
        The email cannot be changed after the registration.
      </Alert>
      <FormInput name="email" label="Email" />
    </Form>
  );
}
```

## Customization

The colors of each kind come from the palette of the theme (for example `green-100` for the background of a success
alert, `success` for its border). The root element has the classes `o-alert` and `o-alert-<kind>`: extend the alert
with styled-components to change them.

```tsx live
import styled from 'styled-components';
import { Alert } from 'onekijs-ui';

const RoundedAlert = styled(Alert)`
  border-radius: 12px;
  border-left-width: 6px;
`;

export default function Example() {
  return <RoundedAlert kind="success">Saved.</RoundedAlert>;
}
```

## Props

<!-- props:start AlertProps exclude=className -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `icon` | `boolean` | `true` | Displays an icon on the left of the message |
| `IconComponent` | `React.FC<IconProps>` |  | Replaces the icon of the kind (`InfoIcon`, `SuccessIcon`, `WarningIcon`, `ErrorIcon`, `DebugIcon`). It receives `width`, `height`, `marginLeft` and `marginRight` |
| `kind` | `'success' \| 'info' \| 'warning' \| 'error' \| 'debug'` | `'info'` | The kind of message: it sets the colors and the default icon of the alert |
| `marginBottom` | `SpacingPropertyTheme` | `'0px'` | The space below the alert: a spacing of the theme (`xs`, `sm`, `md`, `lg`, ...) |
| `marginTop` | `SpacingPropertyTheme` | `'0px'` | The space above the alert: a spacing of the theme (`xs`, `sm`, `md`, `lg`, ...) |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | The padding of the alert and the size of its icon (24px, 36px or 48px) |
<!-- props:end -->

## Related

- [Notifications](./notifications.md): temporary messages in a corner of the page.
- [Icons](./icons.md): the icons used by the alerts.
- [`Wizard`](../navigation/wizard.md): the `help` of a step is displayed in an info alert.
