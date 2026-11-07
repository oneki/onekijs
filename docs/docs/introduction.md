---
title: Introduction
description: What Oneki.js is, the problems it solves and the packages it is made of.
slug: /introduction
---

# Introduction

**Oneki.js** is an opinionated framework to build React web applications. It gives you, in a single
coherent API, the building blocks that every business application needs and that React leaves to you:

- **[Global and local state](./guides/state-management/choose.md)** without Redux boilerplate (Redux, Redux Saga and Immer are used under the hood).
- **[Services](./guides/services/introduction.md)** with dependency injection, synchronous reducers and asynchronous sagas.
- **[Data fetching](./guides/data-fetching/overview.md)**: `useGet`, `usePost`, ... and
  **[collections](./guides/collections/overview.md)** with filtering, sorting, search and paging,
  on local arrays or remote APIs.
- **[Authentication](./guides/security/concepts.md)**: login form, external login, OAuth2 and OpenID Connect (with PKCE), secured pages and API calls.
- **[Forms](./guides/forms/overview.md)** with validation, rules and a form controller.
- **[Internationalization](./guides/i18n/setup.md)**, **[notifications](./guides/notifications/send.md)**,
  **[error handling](./guides/error-handling/error-boundary.md)** and **[settings](./guides/application/settings.md)**
  per environment.

On top of the framework, **[Oneki UI](/ui/introduction)** is a library of components designed for data-heavy applications: a virtualized
table with filters, trees, selects, date pickers, wizards, dashboards, ... All its form components plug into the
Oneki.js forms.

## The packages

| Package | What it is | When to use it |
| ------- | ---------- | -------------- |
| [`onekijs`](https://www.npmjs.com/package/onekijs) | The framework for a client-side React application, bundled with [Vite](https://vite.dev). It includes [React Router](https://reactrouter.com) and re-exports its API. | Most applications. |
| [`onekijs-next`](https://www.npmjs.com/package/onekijs-next) | The same framework for a [Next.js](https://nextjs.org) application (App Router). | When you need server-side rendering. |
| [`onekijs-ui`](https://www.npmjs.com/package/onekijs-ui) | The UI components, styled with [styled-components](https://styled-components.com). | When you want ready-made components. Optional. |
| [`onekijs-theme-clarity`](https://www.npmjs.com/package/onekijs-theme-clarity) | A theme for Oneki UI inspired by the [Clarity Design System](https://clarity.design). | Optional, any Oneki UI theme can be used or customized. |

`onekijs` and `onekijs-next` are built on the same core, `onekijs-framework`. You never install it directly: everything it
exports is available from `onekijs` or `onekijs-next`.

```tsx
// In a Vite application
import { App, useGet, useForm } from 'onekijs';
// In a Next.js application
import { App, useGet, useForm } from 'onekijs-next';
// Components, in both cases
import { Table, FormInput } from 'onekijs-ui';
```

## Requirements

| | Version |
| - | - |
| React | 19 |
| React Router (bundled with `onekijs`) | 8 |
| Next.js (for `onekijs-next`) | 16, App Router |
| styled-components (for `onekijs-ui`) | 6 |
| Node.js | 22.22 or later |
| TypeScript | Recommended. All examples of this documentation are written in TypeScript. |

## How this documentation is organized

- **[Get started](./quickstart.md)**: create your first application in a few minutes.
- **[Tutorial](./tutorial/index.md)**: build a small online shop, one concept at a time.
- **[Guides](./guides/overview.md)**: every feature of the framework, explained with examples.
- **[Oneki UI](/ui/introduction)**: the components, with live examples you can edit in the browser.

:::tip Prerequisites
Oneki.js is built on React: you should be comfortable with components, props and hooks.
The [React documentation](https://react.dev/learn) is the best place to learn them.
You don't need to know Redux, Redux Saga or Immer: Oneki.js hides them.
:::
