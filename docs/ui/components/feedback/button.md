---
slug: /components/button
title: Button
sidebar_position: 1
description: A button with a color, a pattern (solid, outline, flat), a size, an icon and a loading state.
---

# Button

A button triggers an action. Its color comes from the theme (`kind`), and it can be solid, outlined or flat.

```tsx
import { Button } from 'onekijs-ui';
```

## Basic usage

```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return <Button onClick={() => alert('Clicked')}>Save</Button>;
}
```

`Button` renders a native `<button>` and accepts all its attributes (`onClick`, `disabled`, `type`, `aria-*`, ...).
Its `type` is `button` by default: use [`SubmitButton`](#submit-a-form) to submit a form.

## Colors

`kind` is the name of a color of the theme: `primary` (default), `secondary`, `success`, `info`, `warning`, `danger`,
`dark`, `light`, ... or any other key of `theme.colors`.

```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button kind="primary">Primary</Button>
      <Button kind="secondary">Secondary</Button>
      <Button kind="success">Success</Button>
      <Button kind="info">Info</Button>
      <Button kind="warning">Warning</Button>
      <Button kind="danger">Danger</Button>
      <Button kind="dark">Dark</Button>
    </div>
  );
}
```

## Patterns

`pattern` changes the emphasis of the button: `solid` (default) for the main action, `outline` for a secondary action
and `flat` for a discreet one.

```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button pattern="solid">Solid</Button>
      <Button pattern="outline">Outline</Button>
      <Button pattern="flat">Flat</Button>
    </div>
  );
}
```

## Sizes

```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Button size="small">Small</Button>
      <Button size="medium">Medium</Button>
      <Button size="large">Large</Button>
    </div>
  );
}
```

## Loading and disabled

`loading` replaces the icon with a spinner, for example while a request is pending. `disabled` prevents the clicks.

```tsx live
import { useState } from 'react';
import { Button } from 'onekijs-ui';

export default function Example() {
  const [loading, setLoading] = useState(false);
  const save = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button loading={loading} disabled={loading} onClick={save}>
        {loading ? 'Saving…' : 'Save'}
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}
```

## With an icon

`IconComponent` is displayed before the label. It receives the props of the button.

```tsx live
import { Button, RefreshIcon, SearchIcon } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button IconComponent={SearchIcon}>Search</Button>
      <Button pattern="outline" IconComponent={RefreshIcon}>
        Refresh
      </Button>
    </div>
  );
}
```

## Submit a form

`SubmitButton` is a button of type `submit` for the [forms of Oneki.js](/docs/guides/forms/values#submit-buttons). It follows the state of the form: it is
disabled and red while a field is in error, and shows a spinner while the form is submitting or an asynchronous
validation is pending. With `showErrors`, a tooltip explains why the form cannot be submitted.

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="email" label="Email" required />
      <SubmitButton showErrors>Subscribe</SubmitButton>
    </Form>
  );
}
```

## Customization

### Theme tokens

The style of each color is defined in `theme.buttons.<kind>`: background, font and border colors for each pattern
and their hover variants, paddings, radius, font size and line height for each size, ... Override them in the theme:

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  buttons: {
    primary: {
      borderRadiusMedium: 'full',
      textTransform: 'none',
    },
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Button` is a styled component: extend it with styled-components.

```tsx live
import styled from 'styled-components';
import { Button } from 'onekijs-ui';

const WideButton = styled(Button)`
  width: 100%;
  justify-content: center;
`;

export default function Example() {
  return <WideButton>Continue</WideButton>;
}
```

## Props

### Button

<!-- props:start ButtonProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `IconComponent` | `React.ElementType` |  | An icon displayed before the label, for example one of the icons of Oneki UI (`SearchIcon`, ...). It receives the `kind`, `pattern` and `size` of the button |
| `kind` | `ColorPropertyTheme` | `'primary'` | The color of the button: the name of a color of the theme (`primary`, `success`, `danger`, ...) |
| `loading` | `boolean` | `false` | Displays a spinner in place of the icon, for example while a request is pending |
| `pattern` | `'solid' \| 'outline' \| 'flat'` | `'solid'` | The emphasis of the button: `solid` for the main action, `outline` for a secondary action, `flat` for a discreet one |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | The size of the button |

Also accepts the attributes of the native element (`ButtonHTMLAttributes`).
<!-- props:end -->

### SubmitButton

<!-- props:start SubmitButtonProps only=showErrors -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `showErrors` | `boolean` | `false` | Displays a tooltip that explains why the form cannot be submitted (fields in error) when the button is hovered |
<!-- props:end -->

`SubmitButton` also accepts all the props of `Button`. Its `type` is `submit`.

## Related

- [`DropdownButton`](./dropdown-button.md): a button that opens a menu.
- [Icons](./icons.md): the icons to use in `IconComponent`.
- [Forms](../../foundations/forms.md): the Oneki UI inputs in a form.
