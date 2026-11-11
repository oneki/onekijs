---
slug: /components/icons
title: Icons
description: The SVG icons of Oneki UI (including the icons of the chat), their size and color, the animated toggler icon, and how to use an icon in a button.
sidebar_position: 5
---

# Icons

Oneki UI ships a small set of SVG icons, used by its own components (alerts, notifications, filters, trees, ...). Each
icon is a React component: you set its size and its color with props, and it follows the color of the text by default.

```tsx
import { SearchIcon, SuccessIcon, TogglerIcon } from 'onekijs-ui';
```

## Basic usage

```tsx live
import { RefreshIcon, SearchIcon, SuccessIcon } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <SearchIcon width="24px" height="24px" />
      <RefreshIcon width="24px" height="24px" color="primary" />
      <SuccessIcon width="24px" height="24px" />
      <span>Search, refresh, success</span>
    </div>
  );
}
```

## All the icons

```tsx live
import {
  AssistantIcon,
  CalendarIcon,
  CloseAllIcon,
  CloseIcon,
  CrossIcon,
  DebugIcon,
  ErrorIcon,
  FileIcon,
  FilterIcon,
  FolderIcon,
  HelpIcon,
  HideIcon,
  InfoIcon,
  LoadingIcon,
  MenuIcon,
  NewConversationIcon,
  RefreshIcon,
  RemoveIcon,
  SearchIcon,
  SendIcon,
  ShowIcon,
  StopIcon,
  SuccessIcon,
  ThinkingIcon,
  TogglerIcon,
  ToolIcon,
  WarningIcon,
} from 'onekijs-ui';

const icons = {
  AssistantIcon,
  CalendarIcon,
  CloseAllIcon,
  CloseIcon,
  CrossIcon,
  DebugIcon,
  ErrorIcon,
  FileIcon,
  FilterIcon,
  FolderIcon,
  HelpIcon,
  HideIcon,
  InfoIcon,
  LoadingIcon,
  MenuIcon,
  NewConversationIcon,
  RefreshIcon,
  RemoveIcon,
  SearchIcon,
  SendIcon,
  ShowIcon,
  StopIcon,
  SuccessIcon,
  ThinkingIcon,
  TogglerIcon,
  ToolIcon,
  WarningIcon,
};

export default function Example() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 16 }}>
      {Object.entries(icons).map(([name, Icon]) => (
        <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Icon width="28px" height="28px" />
          <code style={{ fontSize: 12 }}>{name}</code>
        </div>
      ))}
    </div>
  );
}
```

The chat icons (`AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon` and `NewConversationIcon`) are the
default icons of the [`Chat`](../data-display/chat.md) component: the assistant, the reasoning, a tool call, the send and
stop buttons, and the button of a new conversation. They follow the same props as the other icons.

## Size and color

`width` and `height` set the size of the icon (any CSS length): the drawing scales with them. Without them, the icons
are 16px; `FolderIcon`, `HelpIcon` and `TogglerIcon` are 24px.

`color` is the name of a color of the theme (`primary`, `danger`, `success`, ...) or any CSS color. By default, an icon
has the color of the text, except the icons of a level: `SuccessIcon` (`success`), `InfoIcon` (`info`), `WarningIcon`
(`warning`), `ErrorIcon` (`danger`) and `LoadingIcon` (`primary`).

```tsx live
import { ErrorIcon, FolderIcon, HelpIcon, InfoIcon } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <InfoIcon />
      <InfoIcon width="32px" height="32px" />
      <ErrorIcon width="32px" height="32px" color="warning" />
      <FolderIcon color="#e6a700" />
      <span style={{ color: 'purple', display: 'flex', alignItems: 'center', gap: 4 }}>
        <HelpIcon width="20px" height="20px" /> follows the text color
      </span>
    </div>
  );
}
```

`marginLeft` and `marginRight` add a space around the icon: a spacing of the theme (`xs`, `sm`, `md`, ...) or a CSS
length.

## Clickable icons

An icon accepts `onClick`. Most icons also forward the other attributes of a `div` (`title`, `role`, `onMouseEnter`,
...) to their root element.

```tsx live
import { useState } from 'react';
import { RefreshIcon } from 'onekijs-ui';

export default function Example() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <RefreshIcon
        width="24px"
        height="24px"
        color="primary"
        title="Refresh"
        style={{ cursor: 'pointer' }}
        onClick={() => setCount(count + 1)}
      />
      <span>Refreshed {count} times</span>
    </div>
  );
}
```

## TogglerIcon

`TogglerIcon` shows the state of a collapsible element (an accordion, a tree node, a dropdown). `open` switches it
between two states, with an animation:

- `model="arrow"` (default): an arrow that points to `closeArrowPosition` when closed (`'e'`, east, by default) and
  to `openArrowPosition` when open (`'s'`, south, by default). The positions are `n`, `s`, `e` and `w`.
- `model="plus"`: a plus that turns into a minus.

`loading` replaces it with a spinner, and `visible={false}` hides it while keeping its space.

```tsx live
import { useState } from 'react';
import { Button, TogglerIcon } from 'onekijs-ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <Button pattern="outline" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Open'}
      </Button>
      <TogglerIcon open={open} />
      <TogglerIcon open={open} closeArrowPosition="s" openArrowPosition="n" />
      <TogglerIcon open={open} model="plus" color="primary" />
      <TogglerIcon loading />
    </div>
  );
}
```

## In a button

`IconComponent` displays an icon before the label of a [`Button`](./button.md). The button gives the icon its `kind`,
`pattern` and `size`; the icon takes the color of the text of the button. To change the size or the color of the
icon, wrap it in a component:

```tsx live
import { Button, FilterIcon, MenuIcon, SearchIcon } from 'onekijs-ui';

const BigFilterIcon = () => <FilterIcon width="18px" height="18px" color="warning" />;

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button IconComponent={SearchIcon}>Search</Button>
      <Button pattern="outline" IconComponent={MenuIcon}>
        Menu
      </Button>
      <Button kind="dark" IconComponent={BigFilterIcon}>
        Filter
      </Button>
    </div>
  );
}
```

## Customization

Each icon is a styled component: extend it with `styled(SearchIcon)`. The SVG of an icon has a class
`o-icon-<name>-svg` (for example `o-icon-search-svg`).

## Props

### Icons

<!-- props:start IconProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `color` | `ColorPropertyTheme \| Property.Color` |  | The color of the icon: the name of a color of the theme (`primary`, `danger`, ...) or a CSS color. By default, the color of the text (`SuccessIcon`, `InfoIcon`, `WarningIcon`, `ErrorIcon` and `LoadingIcon` have the color of their level) |
| `marginLeft` | `SpacingPropertyTheme \| Property.MarginLeft<TLength>` | `'0'` | The space on the left of the icon: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |
| `marginRight` | `SpacingPropertyTheme \| Property.MarginRight<TLength>` | `'0'` | The space on the right of the icon: a spacing of the theme (`xs`, `sm`, ...) or a CSS length |

Also accepts the attributes of the native element (`InputHTMLAttributes`).
<!-- props:end -->

The icons also accept `width` and `height` (CSS lengths).

### TogglerIcon

<!-- props:start TogglerIconProps exclude=color,marginLeft,marginRight -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `closeArrowPosition` | `'e' \| 'w' \| 'n' \| 's'` | `'e'` | The direction of the arrow when the toggler is closed: north, south, east or west |
| `loading` | `boolean` | `false` | Replaces the toggler with a spinner |
| `model` | `'arrow' \| 'plus'` | `'arrow'` | The shape of the toggler: an arrow, or a plus that turns into a minus |
| `open` | `boolean` | `false` | The state of the toggler: the arrow points to `openArrowPosition` (or the plus becomes a minus) |
| `openArrowPosition` | `'e' \| 'w' \| 'n' \| 's'` | `'s'` | The direction of the arrow when the toggler is open: north, south, east or west |
| `visible` | `boolean` | `true` | Hides the toggler while keeping its space |

Also accepts the attributes of the native element (`InputHTMLAttributes`).
<!-- props:end -->

`TogglerIcon` also accepts `width`, `height`, `color`, `marginLeft`, `marginRight`, `className` and `onClick`. Its size
is 24px by default.

## Related

- [`Button`](./button.md): `IconComponent` displays an icon in a button.
- [`Chat`](../data-display/chat.md): the chat displays `AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon`
  and `NewConversationIcon`.
- [`Alert`](./alert.md): an alert displays the icon of its kind.
- [Notifications](./notifications.md): a notification displays the icon of its level.
