---
slug: /components/dashboard
title: Dashboard
description: The shell of an application - a header, a footer, collapsible side panels and a scrollable body.
sidebar_position: 2
---

# Dashboard

`Dashboard` lays out the shell of an application: a header, a footer, a left and a right panel around a scrollable
body. The panels can be collapsed, displayed over the body (floating) and resized, and you control them from your code.

```tsx
import {
  Dashboard,
  DashboardBody,
  DashboardFooter,
  DashboardHeader,
  DashboardLeft,
  DashboardRight,
  DashboardToggler,
  useDashboardController,
} from 'onekijs-ui';
```

## Basic usage

Put the areas you need in the `Dashboard`. `DashboardToggler` is a menu icon that collapses or expands a side panel.

```tsx live height=420
import { useState } from 'react';
import styled from 'styled-components';
import {
  Dashboard,
  DashboardBody,
  DashboardContainer,
  DashboardHeader,
  DashboardLeft,
  DashboardToggler,
} from 'onekijs-ui';

// The dashboard fills the window (100vh): the example gives it a fixed height
const Container = styled(DashboardContainer)`
  height: 380px;
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
  padding: 0 16px;
  color: white;
  font-weight: bold;
`;

const MenuItem = styled.div<{ $active: boolean }>`
  padding: 10px 16px;
  cursor: pointer;
  font-weight: ${(props) => (props.$active ? 'bold' : 'normal')};
`;

const pages = ['Users', 'Products', 'Orders'];

export default function Example() {
  const [page, setPage] = useState('Users');
  return (
    <Dashboard ContainerComponent={Container}>
      <DashboardHeader height="48px">
        <Bar>
          <DashboardToggler area="left" />
          My application
        </Bar>
      </DashboardHeader>
      <DashboardLeft width="200px" collapse={false} floating={false}>
        {pages.map((p) => (
          <MenuItem key={p} $active={p === page} onClick={() => setPage(p)}>
            {p}
          </MenuItem>
        ))}
      </DashboardLeft>
      <DashboardBody>
        <div style={{ padding: 16 }}>
          <h3>{page}</h3>
          <p>The content of the page. The body scrolls, the header and the menu stay in place.</p>
        </div>
      </DashboardBody>
    </Dashboard>
  );
}
```

The areas are:

| Component | Area |
| --------- | ---- |
| `DashboardHeader` | A horizontal panel at the top. |
| `DashboardFooter` | A horizontal panel at the bottom. |
| `DashboardLeft` | A vertical panel on the left. |
| `DashboardRight` | A vertical panel on the right. |
| `DashboardBody` | The main content. It takes the remaining space and scrolls. |

The dashboard takes the full height of the window (`height: 100vh`): put it at the root of your layout. To give it
another height, extend `DashboardContainer` and pass it as `ContainerComponent`, as the examples of this page do.

The examples also set `collapse={false}` and `floating={false}` on the side panels that must stay visible: by default,
a side panel is collapsed on small and medium screens (see [Responsive behaviour](#responsive-behaviour)). The header
and the footer are visible on every size.

:::tip
Give a `width` to the side panels (and a `height` to the header and the footer) when they can be collapsed. With the
default size (`auto`, the size of the content), the panel is collapsed without an animation.
:::

## Placing the panels

The order of the panels in the `Dashboard` decides who takes the corners: a panel declared before the others takes
the whole side. Below, the left panel is declared first: it takes the full height, and the header only covers the
body. In the first example of this page, the header is declared first and covers the full width.

```tsx live height=420
import styled from 'styled-components';
import { Dashboard, DashboardBody, DashboardContainer, DashboardHeader, DashboardLeft } from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

const Content = styled.div`
  padding: 12px;
`;

export default function Example() {
  return (
    <Dashboard ContainerComponent={Container}>
      <DashboardLeft width="160px" collapse={false} floating={false}>
        <Content>Left (declared first)</Content>
      </DashboardLeft>
      <DashboardHeader height="48px">
        <Content style={{ color: 'white' }}>Header</Content>
      </DashboardHeader>
      <DashboardBody>
        <Content>Body</Content>
      </DashboardBody>
    </Dashboard>
  );
}
```

Any order works: a footer declared before the side panels takes the full width at the bottom, and the side panels stop
above it.

## Collapsing a panel

A side panel is collapsed or expanded by `DashboardToggler`, or by the controller (see below). `collapse` sets its
initial state. When it is collapsed, a panel:

- slides out of the dashboard when its `collapseWidth` (or `collapseHeight` for the header and the footer) is `0`,
  the default;
- shrinks to `collapseWidth` otherwise. Use it for a rail of icons:

```tsx live height=420
import styled from 'styled-components';
import {
  Button,
  Dashboard,
  DashboardBody,
  DashboardContainer,
  DashboardLeft,
  FileIcon,
  FolderIcon,
  SearchIcon,
  useDashboardController,
} from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

const MenuItem = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  height: 40px;
  padding: 0 20px;
  white-space: nowrap;
  overflow: hidden;
`;

const items = [
  { label: 'Search', Icon: SearchIcon },
  { label: 'Documents', Icon: FileIcon },
  { label: 'Folders', Icon: FolderIcon },
];

export default function Example() {
  const controller = useDashboardController();
  const collapsed = controller.isCollapse('left');
  return (
    <Dashboard ContainerComponent={Container} controller={controller}>
      <DashboardLeft width="200px" collapseWidth="56px" collapse={false} floating={false}>
        {items.map(({ label, Icon }) => (
          <MenuItem key={label} title={label}>
            <Icon width="16px" height="16px" />
            {!collapsed && label}
          </MenuItem>
        ))}
      </DashboardLeft>
      <DashboardBody>
        <div style={{ padding: 16 }}>
          <Button onClick={() => controller.collapse('left', !collapsed)}>
            {collapsed ? 'Expand the menu' : 'Collapse the menu'}
          </Button>
        </div>
      </DashboardBody>
    </Dashboard>
  );
}
```

## Floating panels

A floating panel is displayed over the body instead of next to it: the body keeps its width. It is the usual
behaviour of a menu on a phone.

```tsx live height=420
import styled from 'styled-components';
import {
  Dashboard,
  DashboardBody,
  DashboardContainer,
  DashboardHeader,
  DashboardLeft,
  DashboardToggler,
} from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
  padding: 0 16px;
  color: white;
`;

export default function Example() {
  return (
    <Dashboard ContainerComponent={Container}>
      <DashboardHeader height="48px">
        <Bar>
          <DashboardToggler area="left" />
          Click on the menu icon
        </Bar>
      </DashboardHeader>
      <DashboardLeft width="220px" floating collapse>
        <div style={{ padding: 16 }}>A floating menu, over the body</div>
      </DashboardLeft>
      <DashboardBody>
        <div style={{ padding: 16 }}>
          The body keeps its full width when the menu is opened.
        </div>
      </DashboardBody>
    </Dashboard>
  );
}
```

While a floating panel is open, an overlay darkens the dashboard: a click on it closes the floating panels
(`controller.collapseFloating()`). Replace it with the `OverlayComponent` prop (it receives `show` and `onClick`).

## Responsive behaviour

The dashboard has three sizes, computed from its width: `small` (less than 768px), `medium` (from 768px to 991px) and
`large` (992px and more). Each panel has a collapsed state and a floating state for each size, so a menu can be
open next to the body on a desktop and closed, floating, on a phone. By default:

| Size | Side panel (left, right) | Header, footer |
| ---- | ------------------------ | -------------- |
| `small` | collapsed, floating | expanded, not floating |
| `medium` | collapsed, not floating | expanded, not floating |
| `large` | expanded, not floating | expanded, not floating |

- `collapse` and `floating` set the value for the three sizes.
- `collapseSmall`, `collapseMedium`, `collapseLarge`, `floatingSmall`, `floatingMedium` and `floatingLarge` set the
  value of one size, and win over `collapse` and `floating`.
- The controller (`collapse`, `toggle`, `float`) changes the value of the current size only.

The header and the footer stay visible on every size: give them `collapseSmall` (or `collapse`) to hide them on a
phone.

```tsx
<DashboardLeft width="240px" collapseLarge={false} floatingLarge={false}>
  {/* open next to the body on a desktop, closed and floating on a tablet or a phone (the defaults) */}
</DashboardLeft>
```

The props of a panel are read once, when the panel is mounted: change the state of a mounted panel with the
controller.

## Resizable panels

With `resizable`, the inner edge of an expanded panel has a handle: drag it to change the width of a side panel (or
the height of the header and the footer). `minWidth` and `maxWidth` (`minHeight` and `maxHeight` for the header and the
footer) limit the size of the expanded panel, and `resizerGap` moves the handle away from the edge (in px).

```tsx live height=420
import styled from 'styled-components';
import { Dashboard, DashboardBody, DashboardContainer, DashboardLeft } from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

export default function Example() {
  return (
    <Dashboard ContainerComponent={Container}>
      <DashboardLeft width="220px" minWidth="150px" maxWidth="400px" resizable collapse={false} floating={false}>
        <div style={{ padding: 16 }}>Drag my right edge (from 150px to 400px)</div>
      </DashboardLeft>
      <DashboardBody>
        <div style={{ padding: 16 }}>Body</div>
      </DashboardBody>
    </Dashboard>
  );
}
```

## Controlling the dashboard

`useDashboardController` creates the dashboard outside of the component: pass it as `controller` and call its methods
from anywhere in your component.

| Method | Description |
| ------ | ----------- |
| `collapse(area, collapse = true)` | Collapses (or expands with `false`) a panel, with an animation. `area` is `left`, `right`, `header`, `footer` or `all`. |
| `toggle(area)` | Collapses an expanded panel, expands a collapsed one. |
| `float(area, float = true)` | Displays a panel over the body (or next to it with `false`). |
| `collapseFloating()` | Collapses all the floating panels. |
| `isCollapse(area)` | `true` if the panel is collapsed. |
| `isFloating(area)` | `true` if the panel is floating. |
| `setContent(area, node)` | Replaces the content of a panel by `node`. |
| `clearContent(area)` | Restores the content of a panel (its children). |
| `getVerticalPanel(area)`, `getHorizontalPanel(area)` | The state of a panel: width or height, collapsed and floating states for each size, ... |

The example below is a master-detail page: a click on a user opens the right panel with the details of the user.

```tsx live height=420
import styled from 'styled-components';
import {
  Button,
  Dashboard,
  DashboardBody,
  DashboardContainer,
  DashboardRight,
  useDashboardController,
} from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

const users = [
  { id: 1, name: 'Emma Martin', email: 'emma.martin@example.com', role: 'admin' },
  { id: 2, name: 'Liam Dubois', email: 'liam.dubois@example.com', role: 'developer' },
  { id: 3, name: 'Olivia Smith', email: 'olivia.smith@example.com', role: 'designer' },
];

const Row = styled.div`
  padding: 10px 16px;
  cursor: pointer;
  border-bottom: 1px solid #ddd;
`;

export default function Example() {
  const controller = useDashboardController();

  const showUser = (user: (typeof users)[number]) => {
    controller.setContent(
      'right',
      <div style={{ padding: 16 }}>
        <h4>{user.name}</h4>
        <p>{user.email}</p>
        <p>Role: {user.role}</p>
        <Button pattern="outline" onClick={() => controller.collapse('right')}>
          Close
        </Button>
      </div>,
    );
    controller.collapse('right', false);
  };

  return (
    <Dashboard ContainerComponent={Container} controller={controller}>
      <DashboardRight width="260px" collapse floating={false}>
        <div style={{ padding: 16 }}>Select a user</div>
      </DashboardRight>
      <DashboardBody>
        {users.map((user) => (
          <Row key={user.id} onClick={() => showUser(user)}>
            {user.name}
          </Row>
        ))}
      </DashboardBody>
    </Dashboard>
  );
}
```

### From inside the dashboard

The components rendered inside the dashboard read the same controller with `useDashboardService()`, and the state of
the panels with these hooks:

| Hook | Returns |
| ---- | ------- |
| `useDashboardService()` | The controller of the enclosing dashboard. |
| `useDashboardState()` | The state of the dashboard (`left`, `right`, `header`, `footer`, `body`). |
| `useDashboardVerticalPanel(area)` | The state of the `left` or `right` panel. |
| `useDashboardHorizontalPanel(area)` | The state of the `header` or `footer` panel. |
| `useDashoardBodyPanel()` | The state of the body. (The name has a typo: `Dashoard`, without `b`.) |

```tsx live height=420
import styled from 'styled-components';
import {
  Button,
  Dashboard,
  DashboardBody,
  DashboardContainer,
  DashboardLeft,
  useDashboardService,
  useDashboardVerticalPanel,
} from 'onekijs-ui';

const Container = styled(DashboardContainer)`
  height: 380px;
`;

// A component of the body: it finds the dashboard in its context
function MenuButton() {
  const dashboard = useDashboardService();
  // Reading the state of the panel re-renders the button when the panel changes
  useDashboardVerticalPanel('left');
  return (
    <Button pattern="outline" onClick={() => dashboard.toggle('left')}>
      {dashboard.isCollapse('left') ? 'Show the menu' : 'Hide the menu'}
    </Button>
  );
}

export default function Example() {
  return (
    <Dashboard ContainerComponent={Container}>
      <DashboardLeft width="200px" collapse={false} floating={false}>
        <div style={{ padding: 16 }}>Menu</div>
      </DashboardLeft>
      <DashboardBody>
        <div style={{ padding: 16 }}>
          <MenuButton />
        </div>
      </DashboardBody>
    </Dashboard>
  );
}
```

`useDashboard()` is an alternative to `useDashboardController()`: it returns the `Dashboard` component already bound
to its controller.

```tsx
import { DashboardBody, DashboardLeft, useDashboard } from 'onekijs-ui';

export default function Layout() {
  const [Dashboard, controller] = useDashboard();
  return (
    <Dashboard>
      <DashboardLeft width="240px">{/* ... */}</DashboardLeft>
      <DashboardBody>{/* ... */}</DashboardBody>
    </Dashboard>
  );
}
```

## Customization

### Theme tokens

The background color of each area comes from `theme.dashboard.<area>.bgColor` (`header`, `footer`, `left`, `right`,
`body`). The `backgroundColor` prop of a panel overrides it for this panel.

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  dashboard: {
    header: { bgColor: 'primary' },
    left: { bgColor: 'white' },
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

- `ContainerComponent` replaces the root element: extend `DashboardContainer` with styled-components (for its height,
  for example).
- The areas have the classes `o-dashboard`, `o-dashboard-header`, `o-dashboard-footer`, `o-dashboard-left`,
  `o-dashboard-right` and `o-dashboard-body`. `className` on `Dashboard`, `DashboardHeader`, `DashboardFooter` and
  `DashboardBody` adds a class to the area.

## Props

### Dashboard

<!-- props:start DashboardProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | A CSS class added to the root element (`o-dashboard`) |
| `ContainerComponent` | `React.FC<DashboardContainerProps>` | `DashboardContainer` | The component that renders the root element of the dashboard and places the panels. Extend `DashboardContainer` to change its style (for example its height, `100vh` by default) |
| `controller` | `DashboardService` |  | The controller created by `useDashboardController`, to collapse, expand or float the panels from your code |
| `OverlayComponent` | `React.FC<DashboardOverlayProps>` | `DashboardOverlay` | The component displayed over the body while a floating panel is expanded (a click on it collapses the floating panels) |
<!-- props:end -->

### DashboardLeft, DashboardRight

<!-- props:start DashboardVerticalPanelProps exclude=area,autoWidth,resizing -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animation` | `number` | `300` | The duration (in ms) of the collapse / expand animation, used by `controller.collapse()` to sequence the animation (the CSS transition itself lasts 0.3s). `0` disables this sequencing |
| `backgroundColor` | `ColorPropertyTheme \| string` |  | The background color of the panel (a color of the theme or a CSS color). Overrides `theme.dashboard.<area>.bgColor` |
| `collapse` | `boolean` |  | The initial collapsed state of the panel on every size of dashboard. Overridden by `collapseSmall`, `collapseMedium` and `collapseLarge` |
| `collapseLarge` | `boolean` | `false` | The initial collapsed state of the panel when the dashboard is at least 992px wide |
| `collapseMedium` | `boolean` | `true` | The initial collapsed state of the panel when the dashboard is between 768px and 991px wide |
| `collapseSmall` | `boolean` | `true` | The initial collapsed state of the panel when the dashboard is less than 768px wide |
| `collapseWidth` | `string \| 0` | `0` | The width of the panel when it is collapsed (`'56px'` for a rail of icons). With `0`, a collapsed panel slides out of the dashboard |
| `floating` | `boolean` |  | Displays the panel over the body instead of next to it, on every size of dashboard. Overridden by `floatingSmall`, `floatingMedium` and `floatingLarge` |
| `floatingLarge` | `boolean` | `false` | Displays the panel over the body when the dashboard is at least 992px wide |
| `floatingMedium` | `boolean` | `false` | Displays the panel over the body when the dashboard is between 768px and 991px wide |
| `floatingSmall` | `boolean` | `true` | Displays the panel over the body when the dashboard is less than 768px wide |
| `maxWidth` | `string \| 0` |  | The maximum width of the expanded panel (`'400px'`), also when it is resized |
| `minWidth` | `string \| 0` |  | The minimum width of the expanded panel (`'150px'`), also when it is resized |
| `resizable` | `boolean` | `false` | Adds a handle on the inner edge of the panel to resize it with the mouse |
| `resizerGap` | `number` | `0` | The distance (in px) between the resize handle of a `resizable` panel and its inner edge |
| `width` | `string \| 0` | `'auto'` | The width of the panel (`'240px'`). `auto` uses the width of the content |
<!-- props:end -->

### DashboardHeader, DashboardFooter

<!-- props:start DashboardHorizontalPanelProps exclude=area,autoHeight,resizing -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animation` | `number` | `300` | The duration (in ms) of the collapse / expand animation, used by `controller.collapse()` to sequence the animation (the CSS transition itself lasts 0.3s). `0` disables this sequencing |
| `backgroundColor` | `ColorPropertyTheme \| string` |  | The background color of the panel (a color of the theme or a CSS color). Overrides `theme.dashboard.<area>.bgColor` |
| `className` | `string` |  |  |
| `collapse` | `boolean` |  | The initial collapsed state of the panel on every size of dashboard. Overridden by `collapseSmall`, `collapseMedium` and `collapseLarge` |
| `collapseHeight` | `string \| 0` | `0` | The height of the panel when it is collapsed. With `0`, a collapsed panel slides out of the dashboard |
| `collapseLarge` | `boolean` | `false` | The initial collapsed state of the panel when the dashboard is at least 992px wide |
| `collapseMedium` | `boolean` | `false` | The initial collapsed state of the panel when the dashboard is between 768px and 991px wide |
| `collapseSmall` | `boolean` | `false` | The initial collapsed state of the panel when the dashboard is less than 768px wide |
| `floating` | `boolean` |  | Displays the panel over the body instead of next to it, on every size of dashboard. Overridden by `floatingSmall`, `floatingMedium` and `floatingLarge` |
| `floatingLarge` | `boolean` | `false` | Displays the panel over the body when the dashboard is at least 992px wide |
| `floatingMedium` | `boolean` | `false` | Displays the panel over the body when the dashboard is between 768px and 991px wide |
| `floatingSmall` | `boolean` | `false` | Displays the panel over the body when the dashboard is less than 768px wide |
| `height` | `string \| 0` | `'auto'` | The height of the panel (`'60px'`). `auto` uses the height of the content |
| `maxHeight` | `string \| 0` |  | The maximum height of the expanded panel (`'200px'`), also when it is resized |
| `minHeight` | `string \| 0` |  | The minimum height of the expanded panel (`'40px'`), also when it is resized |
| `resizable` | `boolean` | `false` | Adds a handle on the inner edge of the panel to resize it with the mouse |
| `resizerGap` | `number` | `0` | The distance (in px) between the resize handle of a `resizable` panel and its inner edge |
<!-- props:end -->

### DashboardBody

<!-- props:start DashboardBodyPanelProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | A CSS class added to the body (`o-dashboard-body`) |
<!-- props:end -->

### DashboardToggler

<!-- props:start DashboardTogglerProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `area` | `DashboardVerticalArea` |  | **Required.** The side panel collapsed or expanded by a click on the toggler |
<!-- props:end -->

## Related

- [Grid](./grid.md): lay out the content of the body in columns.
- [Tabs](./tabs.md) and [Accordion](./accordion.md): organize the content of a panel.
