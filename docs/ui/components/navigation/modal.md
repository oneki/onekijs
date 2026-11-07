---
slug: /components/modal
title: Modal
description: A dialog displayed over the page, with a title, buttons, a size and closing by Escape or by a click outside.
sidebar_position: 2
---

# Modal

A modal displays a dialog over the page and darkens the rest of the page. Use it to confirm an action, or to fill a
short form without leaving the page.

```tsx
import { Modal } from 'onekijs-ui';
```

## Basic usage

The modal is controlled: `open` displays it, and `onClose` is called when the user closes it (the close icon, the
Escape key, ...). Update `open` in `onClose`.

```tsx live height=450
import { useState } from 'react';
import { Button, Modal } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Hello">
        <p style={{ padding: '0 24px' }}>Press Escape or click on the cross to close this modal.</p>
      </Modal>
    </>
  );
}
```

The content of the modal has no padding: add it to your content. The content scrolls when it is higher than the modal.

## Buttons

`buttons` is a list of elements displayed at the bottom right of the modal, in this order.

```tsx live height=450
import { useState } from 'react';
import { Button, Modal } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('');
  const close = (answer: string) => {
    setResult(answer);
    setOpen(false);
  };
  return (
    <>
      <Button kind="danger" onClick={() => setOpen(true)}>
        Delete the project
      </Button>
      <p>{result}</p>
      <Modal
        open={open}
        onClose={() => close('Closed')}
        title="Delete the project?"
        width="460px"
        height="auto"
        buttons={[
          <Button key="cancel" pattern="outline" onClick={() => close('Cancelled')}>
            Cancel
          </Button>,
          <Button key="delete" kind="danger" onClick={() => close('Deleted')}>
            Delete
          </Button>,
        ]}
      >
        <p style={{ padding: '0 24px' }}>The project and all its data will be deleted.</p>
      </Modal>
    </>
  );
}
```

## Size

`size` sets the width and the height of the modal, as a share of the window: `xsmall` (20%), `small` (30%), `medium`
(50%, the default), `large` (75%) and `xlarge` (90%). `width` and `height` override it for one dimension: a size
(`'large'`), or any CSS value (`'600px'`, `'auto'`, ...).

```tsx live height=450
import { useState } from 'react';
import { Button, Modal } from 'onekijs-ui';

export default function Example() {
  const [size, setSize] = useState<'small' | 'medium' | 'large' | 'xlarge'>();
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => setSize('small')}>Small</Button>
        <Button onClick={() => setSize('medium')}>Medium</Button>
        <Button onClick={() => setSize('large')}>Large</Button>
        <Button onClick={() => setSize('xlarge')}>Extra large</Button>
      </div>
      <Modal open={size !== undefined} onClose={() => setSize(undefined)} size={size} title={`Size: ${size}`}>
        <p style={{ padding: '0 24px' }}>The modal takes a share of the window.</p>
      </Modal>
    </>
  );
}
```

## Closing the modal

- `closeOnEscape` (`true` by default): the Escape key calls `onClose`. When modals are stacked, only the last one
  opened reacts.
- `closeOnClickOutside` (`false` by default): a click outside the dialog calls `onClose`.
- `closeIcon` (`true` by default): displays the cross at the top right of the dialog.
- `onClosed` is called at the end of the closing animation (`animationDuration`, 150 ms by default), for example to
  reset the content.

```tsx live height=450
import { useState } from 'react';
import { Button, Modal } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <p>{log.join(' → ')}</p>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        onClosed={() => setLog((l) => [...l, 'closed'])}
        closeOnClickOutside
        closeOnEscape={false}
        closeIcon={false}
        title="Click outside to close"
        height="auto"
      >
        <p style={{ padding: '0 24px 24px' }}>Escape does nothing here.</p>
      </Modal>
    </>
  );
}
```

## A form in a modal

Put a [`Form` of Oneki.js](/docs/guides/forms/overview) in the modal and close the modal when the form is submitted. A `SubmitButton` in `buttons`
submits the form only if it is rendered inside the `<Form>`: keep the buttons in the content of the form.

```tsx live height=450
import { useState } from 'react';
import { Form, useFormController } from 'onekijs';
import { Button, FormInput, Modal, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<string>();
  const form = useFormController();
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add a user</Button>
      {user && <p>Added: {user}</p>}
      <Modal open={open} onClose={() => setOpen(false)} title="New user" height="auto">
        <Form
          controller={form}
          onSubmit={(values) => {
            setUser(`${values.firstname} ${values.lastname}`);
            setOpen(false);
          }}
        >
          <div style={{ padding: '0 24px 24px' }}>
            <FormInput name="firstname" label="Firstname" required />
            <FormInput name="lastname" label="Lastname" required />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button pattern="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <SubmitButton>Add</SubmitButton>
            </div>
          </div>
        </Form>
      </Modal>
    </>
  );
}
```

For a form split into steps, use a `WizardModal` (see [Wizard](./wizard.md#in-a-modal)).

## Attach to the body

The modal is `position: fixed` and is rendered where it is declared. If a parent creates a new containing block (a
`transform`, a `filter`, ...) or clips it, set `attachToBody`: the modal is then rendered at the end of
`document.body` (a React portal), and keeps the React context of its parent (theme, form, ...).

```tsx
<Modal attachToBody open={open} onClose={() => setOpen(false)} title="Settings">
  {/* ... */}
</Modal>
```

## Customization

### Theme tokens

`theme.modal` defines the dialog and the mask: `bgColor`, `maskColor`, `maskOpacity` (`'0.85'`), `zIndex` (`1050`),
`borderRadius`, `boxShadow` and the sizes (`xsmallSize`, `smallSize`, `mediumSize`, `largeSize`, `xlargeSize`).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  modal: {
    maskOpacity: '0.5',
    mediumSize: '600px',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

The parts of the modal have classes: `o-modal` (the mask), `o-modal-dialog`, `o-modal-header`, `o-modal-content`,
`o-modal-footer` and `o-modal-close-icon`. Style them with styled-components:

```tsx live height=450
import { useState } from 'react';
import styled from 'styled-components';
import { Button, Modal } from 'onekijs-ui';

const PaddedModal = styled(Modal)`
  .o-modal-content {
    padding: 0 24px;
  }
  .o-modal-header {
    border-bottom: 1px solid #ddd;
  }
`;

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <PaddedModal open={open} onClose={() => setOpen(false)} title="Styled modal">
        <p>The content has a padding.</p>
      </PaddedModal>
    </>
  );
}
```

## Props

<!-- props:start ModalProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animationDuration` | `number` | `150` | The duration of the opening and closing animations, in milliseconds |
| `attachToBody` | `boolean` | `false` | Renders the modal at the end of `document.body` (a React portal) instead of where it is declared |
| `buttons` | `ReactNode[]` | `[]` | Elements displayed at the bottom right of the dialog, usually buttons |
| `className` | `string` |  | A class added to the mask of the modal (the root element) |
| `closeIcon` | `boolean` | `true` | Displays a close icon (a cross) at the top right of the dialog. A click on it calls `onClose` |
| `closeOnClickOutside` | `boolean` | `false` | Calls `onClose` when the user clicks outside the dialog |
| `closeOnEscape` | `boolean` | `true` | Calls `onClose` when the user presses Escape. With several open modals, only the last one opened reacts |
| `height` | `TshirtSize \| SizePropertyTheme \| Property.Height<TLength>` |  | The height of the modal: a size (`'large'`) or a CSS height (`'auto'`, `'400px'`). Overrides `size` for the height |
| `onClose` | `() => void` |  | Called when the user asks to close the modal (close icon, Escape, click outside). Set `open` to `false` in it |
| `onClosed` | `() => void` |  | Called at the end of the closing animation, when the modal is removed from the page |
| `open` | `boolean` |  | Displays the modal |
| `size` | `TshirtSize` | `'medium'` | The width and the height of the modal, as a share of the window: `xsmall` (20%), `small` (30%), `medium` (50%), `large` (75%), `xlarge` (90%). The shares are tokens of the theme (`theme.modal.mediumSize`, ...) |
| `title` | `ReactNode` |  | The title displayed at the top of the dialog |
| `width` | `TshirtSize \| SizePropertyTheme \| Property.Width<TLength>` |  | The width of the modal: a size (`'large'`) or a CSS width (`'600px'`). Overrides `size` for the width |
<!-- props:end -->

## Related

- [`Wizard`](./wizard.md): `WizardModal` is a wizard in a modal.
- [`DropdownButton`](../feedback/dropdown-button.md): a button that opens a menu, for example to choose the modal to open.
- [`Notifications`](../feedback/notifications.md): a message that does not block the page.
