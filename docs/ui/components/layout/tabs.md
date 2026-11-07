---
slug: /components/tabs
title: Tabs
description: Tabs split content into sections and display one section at a time, with the titles above or on the left.
sidebar_position: 5
---

# Tabs

`Tabs` splits content into sections (`Tab`) and displays one section at a time. The user switches between the
sections with a click on their titles.

```tsx
import { Tab, Tabs, useTabsController } from 'onekijs-ui';
```

## Basic usage

Each `Tab` has a `title` and a content (its children). The first tab is active at first.

```tsx live
import { Tab, Tabs } from 'onekijs-ui';

export default function Example() {
  return (
    <Tabs>
      <Tab title="Profile">
        <p>Emma Martin, administrator.</p>
      </Tab>
      <Tab title="Security">
        <p>Password changed 3 months ago.</p>
      </Tab>
      <Tab title="Notifications">
        <p>Email notifications are enabled.</p>
      </Tab>
    </Tabs>
  );
}
```

Only the active tab is rendered: the content of the other tabs is removed from the page, so a component inside them
loses its local state when the user switches tabs. The content fades in when a tab is activated (`animate`, 300ms by
default).

`active` makes another tab the active one when the tabs are displayed:

```tsx live
import { Tab, Tabs } from 'onekijs-ui';

export default function Example() {
  return (
    <Tabs>
      <Tab title="Profile">
        <p>Emma Martin, administrator.</p>
      </Tab>
      <Tab title="Security" active>
        <p>Password changed 3 months ago.</p>
      </Tab>
    </Tabs>
  );
}
```

## Vertical tabs

`layout="vertical"` displays the titles on the left of the content.

```tsx live
import { Tab, Tabs } from 'onekijs-ui';

export default function Example() {
  return (
    <Tabs layout="vertical">
      <Tab title="General">
        <p>The name and the language of the application.</p>
      </Tab>
      <Tab title="Users">
        <p>The users and their roles.</p>
      </Tab>
      <Tab title="Billing">
        <p>The plan and the invoices.</p>
      </Tab>
    </Tabs>
  );
}
```

## Icons

`icon` is displayed before the title. It is any React node: give the icons of Oneki UI a size and a margin.

The icons of Oneki UI are block elements: without the style below, the default title displays them above the title.

```tsx live
import styled from 'styled-components';
import { FileIcon, FolderIcon, SearchIcon, Tab, Tabs } from 'onekijs-ui';

// Displays the icon and the title on the same line
const IconTabs = styled(Tabs)`
  .o-tabs-title .o-tab {
    display: flex;
    align-items: center;
  }
`;

const iconProps = { width: '14px', height: '14px', marginRight: 'xs' };

export default function Example() {
  return (
    <IconTabs>
      <Tab title="Search" icon={<SearchIcon {...iconProps} />}>
        <p>Search in the documents.</p>
      </Tab>
      <Tab title="Documents" icon={<FileIcon {...iconProps} />}>
        <p>The recent documents.</p>
      </Tab>
      <Tab title="Folders" icon={<FolderIcon {...iconProps} />}>
        <p>The shared folders.</p>
      </Tab>
    </IconTabs>
  );
}
```

## Disabled tabs

A `disabled` tab cannot be activated by a click on its title. The themes do not change the look of a disabled tab:
style it with the class `o-tab-disabled`, as below.

```tsx live
import styled from 'styled-components';
import { Tab, Tabs } from 'onekijs-ui';

const StyledTabs = styled(Tabs)`
  .o-tab-disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export default function Example() {
  return (
    <StyledTabs>
      <Tab title="Order">
        <p>3 products, 1,298 €.</p>
      </Tab>
      <Tab title="Invoice" disabled>
        <p>The invoice of the order.</p>
      </Tab>
      <Tab title="Delivery">
        <p>Delivered on May 12.</p>
      </Tab>
    </StyledTabs>
  );
}
```

## Controlling the tabs

`useTabsController` creates the tabs outside of the component: pass it as `controller` and change the tabs from your
code. A tab is identified by its `uid`, which is its title by default.

| Method | Description |
| ------ | ----------- |
| `activate(uid)` | Activates a tab. |
| `disable(uid)`, `enable(uid)` | Disables or enables a tab. |
| `hide(uid)`, `show(uid)` | Sets the `visible` flag of a tab (see [closable tabs](#closable-tabs)). |
| `setTitle(uid, title)` | Changes the title of a tab. |
| `setIcon(uid, icon)` | Changes the icon of a tab. |
| `setClosable(uid, closable)` | Sets the `closable` flag of a tab. |
| `getMember(uid)` | The state of a tab: `uid`, `title`, `active`, `disabled`, `visible`, `closable`, ... |
| `state.active` | The `uid` of the active tab. |
| `state.members` | The state of all the tabs, in order. |

```tsx live
import { Button, Tab, Tabs, useTabsController } from 'onekijs-ui';

export default function Example() {
  const controller = useTabsController();
  const billing = controller.getMember('billing');

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <Button size="small" onClick={() => controller.activate('billing')}>
          Go to billing
        </Button>
        <Button
          size="small"
          pattern="outline"
          onClick={() => (billing?.disabled ? controller.enable('billing') : controller.disable('billing'))}
        >
          {billing?.disabled ? 'Enable billing' : 'Disable billing'}
        </Button>
        <Button size="small" pattern="flat" onClick={() => controller.setTitle('users', 'Members')}>
          Rename "Users"
        </Button>
      </div>
      <Tabs controller={controller}>
        <Tab title="General" uid="general">
          <p>The name and the language of the application.</p>
        </Tab>
        <Tab title="Users" uid="users">
          <p>The users and their roles.</p>
        </Tab>
        <Tab title="Billing" uid="billing">
          <p>The plan and the invoices.</p>
        </Tab>
      </Tabs>
      <p>Active tab: {controller.state.active}</p>
    </>
  );
}
```

`controller.activate()` also activates a disabled tab: `disabled` only blocks the clicks of the user. With a
controller, set the duration of the animation with `useTabsController({ animate: 500 })`.

Inside the tabs, `useTabsService()` returns the same controller and `useTabsState()` its state.

## Intercepting a click

`onActivate` is called when the user clicks on the title of an enabled tab, and replaces the default behaviour: the tab
is not activated until you call `controller.activate()`. Use it to ask a confirmation, or to save the current tab
first.

```tsx live
import { useState } from 'react';
import { Checkbox, Tab, Tabs, useTabsController } from 'onekijs-ui';

export default function Example() {
  const controller = useTabsController();
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <>
      <Tabs
        controller={controller}
        onActivate={(tab) => {
          if (dirty) {
            setMessage(`Save your changes before opening "${tab.title}"`);
          } else {
            setMessage('');
            controller.activate(tab.uid);
          }
        }}
      >
        <Tab title="Edit">
          <Checkbox value={dirty} onChange={setDirty} label="I have unsaved changes" />
        </Tab>
        <Tab title="Preview">
          <p>The preview of the document.</p>
        </Tab>
      </Tabs>
      <p style={{ color: 'crimson' }}>{message}</p>
    </>
  );
}
```

## Closable tabs

`closable` and `visible` are stored in the state of a tab, but the default title neither displays a close button nor
hides an invisible tab. Display them with a custom `TitleComponent`: it receives the state of the tab (`member`) and
the `onActivate` function to call on a click, and finds the controller with `useTabsService()`.

Reuse the classes of the default title (`o-tab`, `o-tab-active` / `o-tab-inactive`, `o-tab-enabled` /
`o-tab-disabled`, `o-tab-title`) to keep the style of the theme.

```tsx live
import { Button, CloseIcon, Tab, TabTitleProps, Tabs, useTabsController, useTabsService } from 'onekijs-ui';

function ClosableTitle({ member, onActivate }: TabTitleProps) {
  const tabs = useTabsService();
  if (!member.visible) return null;

  const close = () => {
    if (member.active) {
      // Activates another visible tab before hiding the active one
      const next = tabs.state.members.find((m) => m.uid !== member.uid && m.visible && !m.disabled);
      if (next) tabs.activate(next.uid);
    }
    tabs.hide(member.uid);
  };

  const classNames = [
    'o-tab',
    member.active ? 'o-tab-active' : 'o-tab-inactive',
    member.disabled ? 'o-tab-disabled' : 'o-tab-enabled',
  ];
  return (
    <div className={classNames.join(' ')} style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => onActivate(member)}>
      <span className="o-tab-title">{member.title}</span>
      {member.closable && (
        <CloseIcon
          width="10px"
          height="10px"
          onClick={(e) => {
            e.stopPropagation();
            close();
          }}
        />
      )}
    </div>
  );
}

const files = ['index.ts', 'App.tsx', 'styles.css'];

export default function Example() {
  const controller = useTabsController();
  return (
    <>
      <Tabs controller={controller} TitleComponent={ClosableTitle}>
        {files.map((file) => (
          <Tab key={file} title={file} closable>
            <p>The content of {file}.</p>
          </Tab>
        ))}
      </Tabs>
      <Button size="small" pattern="outline" onClick={() => files.forEach((file) => controller.show(file))}>
        Reopen all
      </Button>
    </>
  );
}
```

## Customization

### Theme tokens

The style of the tabs comes from `theme.tab`: the colors and the font of the titles (`fontColor`, `fontSize`,
`fontWeight`, `bgColor`, `cursor`) and their `hover*` and `active*` variants, the line under the titles
(`borderColor`, `borderStyle`, `borderWidth`, and `activeBorder*` for the active title), the paddings (`paddingX`,
`paddingY`) and the space between the titles (`marginBefore`, `marginAfter`).

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  tab: {
    activeFontColor: 'success',
    activeBorderColor: 'success',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Tabs` is a styled component: extend it with styled-components. Its elements have the classes `o-tabs`,
`o-tabs-title` (the list of titles), `o-tab` (a title, plus `o-tab-active` or `o-tab-inactive`, `o-tab-enabled` or
`o-tab-disabled`, `o-tab-visible` or `o-tab-hidden`), `o-tab-title` and `o-tabs-content`. The content of the active
tab also has the class `o-tab`, and the `className` of the `Tab`.

## Props

### Tabs

<!-- props:start TabsProps exclude=onAdd -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` | `300` | The duration (in ms) of the fade-in of the content of a tab when it is activated. Ignored when a `controller` is given: pass it to `useTabsController({ animate })` |
| `className` | `string` |  | A CSS class added to the root element (`o-tabs`) |
| `Component` | `FCC<Omit<TabsProps, 'Component'>>` | `TabsContainer` | The component that renders the titles and the content of the tabs |
| `controller` | `TabsService` |  | The controller created by `useTabsController`, to activate, disable, hide or rename the tabs from your code |
| `layout` | `'horizontal' \| 'vertical'` | `'horizontal'` | `horizontal`: the titles are above the content. `vertical`: the titles are on the left of the content |
| `onActivate` | `(tab: TabState) => void` |  | Called when the user clicks on the title of an enabled tab. When defined, it replaces the default behaviour: the tab is not activated, call `controller.activate(tab.uid)` yourself |
| `TitleComponent` | `React.FC<TabTitleProps>` | `TabTitle` | The component that renders the title of a tab |
<!-- props:end -->

### Tab

<!-- props:start TabProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `active` | `boolean` | `false` | Makes this tab the active one when the tabs are displayed. Without it, the first tab is active. Read once: use the controller to activate a tab afterwards |
| `className` | `string` |  | A CSS class added to the content of the tab |
| `closable` | `boolean` | `false` | Stored in the state of the tab (`member.closable`). The default title does not display a close button: use a custom `TitleComponent` |
| `disabled` | `boolean` | `false` | Prevents the user from activating the tab with a click on its title |
| `icon` | `ReactNode` |  | An icon displayed before the title |
| `title` | `string` |  | **Required.** The title of the tab, displayed in the list of titles |
| `uid` | `string` |  | The identifier of the tab, used by the controller (`controller.activate(uid)`, ...). Must be unique. Defaults to the title |
| `visible` | `boolean` | `true` | Stored in the state of the tab (`member.visible`, changed by `controller.hide()` / `controller.show()`). The default title does not hide an invisible tab: use a custom `TitleComponent`. An invisible tab is never activated when the tabs are displayed |
<!-- props:end -->

### TitleComponent

The props received by a `TitleComponent`:

<!-- props:start TabTitleProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `member` | `M` |  | **Required.** The state of the tab: `uid`, `title`, `icon`, `active`, `disabled`, `visible`, `closable`, ... |
| `onActivate` | `(member: M) => void` |  | **Required.** Activates the tab (does nothing if it is disabled). Call it on a click |
<!-- props:end -->

## Related

- [Accordion](./accordion.md): sections stacked vertically.
- [Dashboard](./dashboard.md): the layout of the whole application.
- [`Wizard`](../navigation/wizard.md): tabs that the user goes through in order, with a validation at each step.
