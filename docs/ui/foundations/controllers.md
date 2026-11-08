---
slug: /foundations/controllers
title: Controllers
description: Drive Tabs, Wizard, Dashboard, Table, List, Tree and Select from your code with a controller created by a useXxxController hook.
sidebar_position: 3
---

# Controllers

The stateful components of Oneki UI (`Tabs`, `Wizard`, `Dashboard`, `Table`, `List`, `Tree`, `Select`, `TreeSelect`)
keep their state in a **service**. By default, the component creates this service itself. When you need to act on the
component from outside (activate a tab, filter a table, collapse a panel, ...), create the service yourself with a
`useXxxController` hook and give it to the component with the `controller` prop.

```tsx
import { Tabs, Tab, useTabsController } from 'onekijs-ui';
```

## Uncontrolled and controlled

Without `controller`, the component is **uncontrolled**: it creates its own service from its props, and you only
interact with it through its props and callbacks.

```tsx live
import { Tab, Tabs } from 'onekijs-ui';

export default function Example() {
  return (
    <Tabs>
      <Tab title="Profile">The profile of the user</Tab>
      <Tab title="Billing">The invoices</Tab>
    </Tabs>
  );
}
```

With `controller`, the component is **controlled**: it uses the service you created. You keep a reference to it, so
you can call its methods and read its state from anywhere in your component.

```tsx live
import { Button, Tab, Tabs, useTabsController } from 'onekijs-ui';

export default function Example() {
  const controller = useTabsController();
  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <Button size="small" onClick={() => controller.activate('Billing')}>
          Open Billing
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.disable('Security')}>
          Disable Security
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.enable('Security')}>
          Enable Security
        </Button>
        <Button size="small" pattern="flat" kind="danger" onClick={() => controller.setError('Profile', 'Invalid email')}>
          Flag Profile
        </Button>
      </div>
      <Tabs controller={controller}>
        <Tab title="Profile">The profile of the user</Tab>
        <Tab title="Billing">The invoices</Tab>
        <Tab title="Security">The password and the sessions</Tab>
      </Tabs>
      <p>Active tab: {controller.state.active}</p>
    </>
  );
}
```

The controller re-renders your component when its state changes: `controller.state` is always up to date.

:::note The options are read once
A controller hook reads its arguments when the component mounts, like `useState` reads its initial value. Changing
them later has no effect: call the methods of the controller instead (`setData`, `setTitle`, `disable`, ...).
:::

## The controller hooks

| Component | Hook | Returns |
| --------- | ---- | ------- |
| `Tabs` | `useTabsController(options?)` | A `TabsService`. `options`: `{ animate?: number }` (duration of the transition in ms, default `300`). |
| `Wizard`, `WizardModal` | `useWizardController(options?)` | A `WizardService`. `options`: `animate`, `forwardOnly`, `onNext`, `onPrevious`, `onDone`, `onCancel`. |
| `Dashboard` | `useDashboardController()` | A `DashboardService`. |
| `Table` | `useTableController(dataSource, columns, options?)` | A collection with the methods of a table. |
| `List` | `useListController(dataSource, options?)` | A collection. |
| `Tree` | `useTreeController(dataSource, options?)` | A collection with the methods of a tree. |
| `Select` | `useSelectController(dataSource, options?)` | A collection with the methods of a select. |
| `TreeSelect` | `useTreeSelectController(dataSource, options?)` | A collection with the methods of a tree and a select. |

The last five are **collections**: they hold a list of items, local or remote, with a query (filter, sort, search,
...). They share the same API, described in [Collections](./collections.md).

## Tabs

`TabsService` identifies a tab by its `uid`: the `uid` prop of `<Tab>`, or its `title` when there is no `uid`.

| Method | Description |
| ------ | ----------- |
| `activate(uid)` | Activates a tab. If the tab is not registered yet, it is activated as soon as it is. |
| `disable(uid)`, `enable(uid)` | Disables or enables a tab. |
| `hide(uid)`, `show(uid)` | Hides or shows a tab. |
| `setTitle(uid, title)`, `setIcon(uid, icon)`, `setClosable(uid, closable)` | Change a tab. |
| `setError(uid, message \| null)`, `setWarning(uid, message \| null)`, `setLoading(uid, loading)` | Flag a tab (the title displays the state). |
| `getMember(uid)` | The state of a tab: `{ uid, title, active, disabled, visible, error, warning, loading, ... }`. |
| `getCurrentActiveIndex()` | The index of the active tab. |
| `state` | `{ members: TabState[], active?: string, animate: number }` |

The props of `<Tab>` (`title`, `disabled`, `visible`, ...) are read when the tab registers: use the methods above to
change them later.

`<Tabs onActivate={(tab) => ...}>` replaces the activation by the click: when you set it, call
`controller.activate(tab.uid)` yourself to activate the tab (for example after a confirmation).

## Wizard

`WizardService` extends `TabsService` (the steps are tabs) and adds the navigation:

| Method | Description |
| ------ | ----------- |
| `next()` | Goes to the next step, unless the current step is in error or `onNext(current, next)` returns `false`. |
| `previous()` | Goes to the previous step, unless `onPrevious(current, previous)` returns `false`. |
| `activateNext()`, `activatePrevious()` | Go to the next or previous step without calling `onNext` / `onPrevious`. |
| `getCurrentStep()`, `getNextStep()`, `getPreviousStep()`, `getLastStep()` | The state of a step. |
| `isFirstStep()`, `isLastStep()`, `isCurrentStepInError()` | Where the user is. |

```tsx live
import { Form, useFormController } from 'onekijs';
import { Step, Wizard, useWizardController } from 'onekijs-ui';

export default function Example() {
  const form = useFormController();
  const controller = useWizardController({
    forwardOnly: false,
    // called when the user clicks on Next: return false to stay on the step
    onNext: (current) => {
      console.log(`Leaving ${current.title}`);
      return true;
    },
  });
  return (
    <Form controller={form} onSubmit={() => alert('Done')}>
      <Wizard controller={controller} forwardOnly={false} onDone={form.submit}>
        <Step title="Account">Create your account</Step>
        <Step title="Plan">Choose a plan</Step>
        <Step title="Payment">Enter your card</Step>
      </Wizard>
      <p>
        Step {controller.getCurrentStep()?.title ?? '-'}
        {controller.isLastStep() ? ' (last step)' : ''}
      </p>
    </Form>
  );
}
```

:::note A wizard lives in a form
The Submit button of the wizard follows the state of the enclosing `<Form>`: render the wizard inside a `<Form>`, and
give `form.submit` to `onDone`.
:::

:::note Where to set the callbacks
With a controller, `onNext`, `onPrevious` and `forwardOnly` are read from the options of `useWizardController` (the
values of the last render). `onCancel` is read from the props of `<Wizard>`, and `onDone` from its props or else from
the options. A `forwardOnly` prop of `<Wizard>` overrides the option for the buttons.
:::

## Dashboard

`useDashboardController()` takes no argument. `DashboardService` drives the panels (`header`, `left`, `right`,
`footer`):

| Method | Description |
| ------ | ----------- |
| `toggle(area)` | Collapses or expands a panel, without animation. `area` can also be `'all'`. |
| `collapse(area, collapse = true)` | Collapses (or expands with `false`) a panel, with an animation. |
| `float(area, float = true)` | Displays the panel over the body instead of next to it. |
| `collapseFloating()` | Collapses every floating panel. |
| `isCollapse(area)`, `isFloating(area)` | The state of a panel, for the current size of the dashboard. |
| `setContent(area, content)`, `clearContent(area)` | Replace the content of a panel. |

```tsx title="src/layout/AppLayout.tsx"
import { FCC } from 'onekijs';
import { Dashboard, DashboardBody, DashboardHeader, DashboardLeft, useDashboardController } from 'onekijs-ui';

export const AppLayout: FCC = ({ children }) => {
  const controller = useDashboardController();
  return (
    <Dashboard controller={controller}>
      <DashboardHeader>
        <button onClick={() => controller.toggle('left')}>Menu</button>
      </DashboardHeader>
      <DashboardLeft>{/* the menu */}</DashboardLeft>
      <DashboardBody>{children}</DashboardBody>
    </Dashboard>
  );
};
```

The collapsed and floating states are kept per size of the dashboard (small under 768px, medium under 992px, large
above).

## Collections: Table, List, Tree, Select

The collection hooks take the data first: an array or the URL of an API. The returned controller is a collection: it
filters, sorts, searches and pages the items, in the browser or through your API.

```tsx live
import { useState } from 'react';
import { Input, List, useListController } from 'onekijs-ui';

const users = [
  { id: 1, firstname: 'Emma', lastname: 'Martin' },
  { id: 2, firstname: 'Liam', lastname: 'Dubois' },
  { id: 3, firstname: 'Olivia', lastname: 'Smith' },
  { id: 4, firstname: 'Noah', lastname: 'Janssens' },
  { id: 5, firstname: 'Ava', lastname: 'Garcia' },
];

export default function Example() {
  const [search, setSearch] = useState('');
  const controller = useListController(users, {
    adapter: (user) => ({ id: user.id, text: `${user.firstname} ${user.lastname}` }),
  });
  return (
    <>
      <Input
        placeholder="Search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          controller.search(e.target.value);
        }}
      />
      <List controller={controller} height={180} />
      <p>{controller.total} user(s)</p>
    </>
  );
}
```

The main methods, common to the five collection controllers:

| Method | Description |
| ------ | ----------- |
| `addFilter(criteria)`, `removeFilter(id)`, `clearFilter()` | Filter the items. |
| `sortBy(sort)`, `addSortBy(sort)`, `removeSortBy(id)`, `clearSortBy()` | Sort the items. |
| `search(value)`, `clearSearch()` | Search in the items. |
| `setData(data)` | Replaces the items of a local collection. |
| `refresh()`, `reload()` | Runs the query again (`reload` also bypasses the cache). |
| `items`, `data`, `total`, `status`, `hasMore` | The current items and their state. |

See [Collections](./collections.md) for the data sources, the remote API and the full list. Each controller adds the
methods of its component:

| Controller | Extra methods |
| ---------- | ------------- |
| Table | `columns`, `addColumn(column, position?)`, `removeColumn(id)`, `toggle(item)` (expands a row), `serialize(data, 'csv' \| 'json')` |
| Tree | `expand(item)`, `collapse(item)` |
| Select | `setDefaultValue(value)` |

To change the data of a local collection after the first render, call `controller.setData(nextData)`: the
`dataSource` argument of the hook is read only once.

## Reading the controller from a child

The component puts its service in a React context. A component rendered **inside** it reads the service with a
hook, without receiving the controller as a prop. This works for controlled and uncontrolled components.

| Component | Hooks |
| --------- | ----- |
| `Tabs` | `useTabsService()`, `useTabsState()` |
| `Wizard` | `useWizardService()`, `useWizardState()` |
| `Dashboard` | `useDashboardService()`, `useDashboardState()` |
| `Table` | `useTableService()` |
| `Tree` | `useTreeService()`, `useTreeState()` |
| `Select` | `useSelectService()` |

```tsx live
import { Button, Tab, Tabs, useTabsService } from 'onekijs-ui';

const NextButton: React.FC<{ to: string }> = ({ to }) => {
  const tabs = useTabsService();
  return (
    <Button size="small" onClick={() => tabs.activate(to)}>
      Continue to {to}
    </Button>
  );
};

export default function Example() {
  return (
    <Tabs>
      <Tab title="Profile">
        <p>The profile of the user.</p>
        <NextButton to="Billing" />
      </Tab>
      <Tab title="Billing">
        <p>The invoices.</p>
        <NextButton to="Profile" />
      </Tab>
    </Tabs>
  );
}
```

Outside the component, these hooks return `null`.

## Related

- [Collections](./collections.md): the data sources, the remote API and the query of the collection controllers.
- [Forms](./forms.md): `useFormController`, the controller of a form, follows the same pattern.
- The pages of [`Tabs`](../components/layout/tabs.md#controlling-the-tabs),
  [`Wizard`](../components/navigation/wizard.md#controlling-the-wizard),
  [`Dashboard`](../components/layout/dashboard.md#controlling-the-dashboard),
  [`Table`](../components/data-display/table.md#controlling-the-table), [`List`](../components/data-display/list.md),
  [`Tree`](../components/data-display/tree.md) and [`Select`](../components/forms/select.md#controlling-the-options) show
  their controller in context.
