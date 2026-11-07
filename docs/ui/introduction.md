---
sidebar_position: 1
title: Introduction
description: Install Oneki UI, choose a theme and render your first component.
slug: /introduction
---

# Oneki UI

**Oneki UI** (`onekijs-ui`) is a library of React components for data-heavy business applications: tables with
virtual scrolling and filters, trees, selects with remote data, date pickers, wizards, dashboards, ...

- **Themable**: every color, spacing, font and component token comes from a theme you can extend.
- **Integrated with the [Oneki.js forms](/docs/guides/forms/overview)**: each input has a `Form*` version (`FormInput`, `FormSelect`, ...) bound to a
  form field, with its label, validation and help text.
- **Local or remote data**: the data components (`Table`, `List`, `Tree`, `Select`) accept an array or a URL, and
  filter, sort and page the data for you.

## Installation

```bash
npm install onekijs-ui onekijs-theme-clarity styled-components
```

| Package | Role |
| ------- | ---- |
| `onekijs-ui` | The components, the base theme and the style utilities. |
| `onekijs-theme-clarity` | Optional. A theme inspired by the [Clarity Design System](https://clarity.design). |
| `styled-components` | The styling engine (version 6). |

Oneki UI works with the [Oneki.js framework](/docs/introduction) (`onekijs` or `onekijs-next`): the forms, the notifications and the remote
data of the components rely on it.

## Wrap the application in a theme

Every component reads its style from a theme. Wrap your application in a theme component, inside the `<App>` of
Oneki.js:

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';

createRoot(document.getElementById('root')!).render(
  <App>
    <ClarityTheme>
      <AppRoutes />
    </ClarityTheme>
  </App>,
);
```

Two themes are ready to use:

| Theme | Import | Look |
| ----- | ------ | ---- |
| `ClarityTheme` | `onekijs-theme-clarity` | Inspired by the Clarity Design System. |
| `TailwindTheme` | `onekijs-ui` | Based on the Tailwind CSS palette. |

`BaseTheme` (from `onekijs-ui`) holds the default tokens shared by the themes. It has no color palette: it is the
starting point to build your own theme, not a theme to use as is.

Every live example of this documentation has a theme selector: try both.

## TypeScript

Declare that the styled-components theme is the Oneki UI theme. The `theme` received by your styles is then fully
typed:

```ts title="src/styled.d.ts"
import 'styled-components';
import { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

## Your first component

The examples of this documentation are **live**: edit the code below, the preview is updated as you type.

```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return (
    <Button kind="primary" onClick={() => alert('Hello from Oneki UI')}>
      Say hello
    </Button>
  );
}
```

## Next steps

Browse the **[components](./components/index.md)**.

- The [Theming](./foundations/theming.md) and [Styling](./foundations/styling.md) pages explain how to customize the
  look of the components.
- The [Forms](./foundations/forms.md) page explains how to use the inputs in a form.
- The [tutorial](/docs/tutorial/oneki-ui) builds the layout of an application with Oneki UI, step by step.
