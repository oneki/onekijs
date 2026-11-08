---
title: Set up a Next.js application
description: Install onekijs-next in a Next.js 16 App Router application, mount App in a client provider, add Oneki UI and enable the decorators.
sidebar_position: 1
---

# Set up a Next.js application

`onekijs-next` is Oneki.js for [Next.js](https://nextjs.org) 16, with the App Router. It exports the same API as
`onekijs` (state, services, data fetching, forms, security, i18n...), with a router that works on top of the router of
Next.js. The Pages Router is not supported.

## Install

In a Next.js application (`npx create-next-app@latest`, with the App Router):

```bash
npm install onekijs-next
```

Add the UI components and their theme if you use them:

```bash
npm install onekijs-ui onekijs-theme-clarity styled-components @clr/city
```

## The provider

`<App>` is a client component: render it in a module that starts with `'use client'`:

```tsx title="src/app/providers.tsx"
'use client';

import { App } from 'onekijs-next';
import settings from '../settings';

export default function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return <App settings={settings}>{children}</App>;
}
```

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs-next';

const settings: AppSettings = {
  // the settings of the application: idp, i18n, routes, notification...
};

export default settings;
```

Render the provider in the root layout, inside a `Suspense` boundary:

```tsx title="src/app/layout.tsx"
import type { Metadata } from 'next';
import { Suspense } from 'react';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'My application',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
```

`<App>` reads the search params of the URL (with `useSearchParams` of `next/navigation`): Next.js requires a `Suspense`
boundary around such a component, otherwise `next build` fails on the pages that are rendered statically. On these
pages, the content of the boundary is rendered in the browser.

`NextApp` is another name of `App`, kept for compatibility.

### Props of App

| Prop | Description |
| ---- | ----------- |
| `settings` | The settings of the application (or a promise of the settings). See [The App component](../application/app.md). |
| `services` | The global services created when the application starts. |
| `initialState` | The initial value of the global state (or a promise). |
| `store` | A Redux store created with `createReduxStore`, instead of the one created by `<App>`. |
| `LoadingComponent` | Displayed while `settings` or `initialState` (promises) are loading. |
| `ErrorBoundaryComponent` | Displayed when a component throws while rendering. |
| `initialLocale`, `translations`, `i18nNs` | The locale and the preloaded translations (see [Internationalization with Next.js](../i18n/nextjs.md)). |
| `Theme` | A component that wraps the children, typically the theme of Oneki UI. |

`onekijs-next` has no `basename` prop: use the `basePath` option of Next.js.

## Oneki UI

To use [Oneki UI](/ui/introduction), use the theme entry point for Next.js, `onekijs-theme-clarity/next`, and give it to the `Theme` prop:

```tsx title="src/app/providers.tsx"
'use client';

import { App } from 'onekijs-next';
import { ClarityTheme } from 'onekijs-theme-clarity/next';
import settings from '../settings';

export default function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <App settings={settings} Theme={ClarityTheme}>
      {children}
    </App>
  );
}
```

The main entry point of `onekijs-theme-clarity` imports the font of the theme from JavaScript; the `next` entry point
doesn't, so you import the CSS of the font in the root layout, where Next.js expects global CSS:

```tsx title="src/app/layout.tsx"
import type { Metadata } from 'next';
import '@clr/city/css/index.css';
import { Suspense } from 'react';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'My application',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
```

`import 'onekijs-theme-clarity/font.css'` imports the same font.

Declare the type of the theme of styled-components, so the `theme` of your own styled components is typed:

```ts title="src/styled.d.ts"
import type { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

The components of Oneki UI are client components too: use them in modules that start with `'use client'`.

styled-components injects the styles in the browser. To also render them in the HTML generated on the server, follow
the styled-components section of the CSS-in-JS guide of Next.js (a style registry).

## Decorators

The services of Oneki.js are declared with decorators (`@service`, `@reducer`, `@saga`). The Next.js examples of the
repository (`getting-started/next`) compile them with Babel: add a Babel configuration, which Next.js then uses to compile
your code instead of SWC.

```bash
npm install --save-dev @babel/plugin-proposal-decorators
```

```json title=".babelrc"
{
  "presets": ["next/babel"],
  "plugins": [["@babel/plugin-proposal-decorators", { "legacy": true }]]
}
```

```json title="tsconfig.json"
{
  "compilerOptions": {
    // ...
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

Babel doesn't emit the metadata of the decorators (`emitDecoratorMetadata`): the types of the parameters of the
constructor of a service are not known. Inject the other services with `inject()` in a property, or list the classes
of the parameters of the constructor in `static inject` (see
[constructor injection](../services/dependency-injection.md#constructor-injection)):

```ts title="src/modules/products/AvailabilityService.ts"
import { asyncGet, DefaultLocalService, inject, NotificationService, reducer, saga, SagaEffect, service } from 'onekijs-next';

interface AvailabilityState {
  loading: boolean;
  available?: boolean;
}

@service
export default class AvailabilityService extends DefaultLocalService<AvailabilityState> {
  // or: static inject = [NotificationService] and constructor(notificationService: NotificationService)
  notificationService = inject(NotificationService);

  @reducer
  setLoading(loading: boolean): void {
    this.state.loading = loading;
  }

  @reducer
  setAvailable(available: boolean): void {
    this.state.available = available;
    this.state.loading = false;
  }

  @saga(SagaEffect.Latest)
  *checkAvailability(productId: number) {
    try {
      yield this.setLoading(true);
      const data: { available: boolean } = yield asyncGet(`/api/products/${productId}/availability`);
      yield this.setAvailable(data.available);
    } catch (error) {
      yield this.notificationService.error(error);
    }
  }
}
```

The services of Oneki.js itself (`NotificationService`, `AuthService`...) are already compiled: you only need Babel for
your own services.

## What differs from the Vite version

| | `onekijs` (Vite) | `onekijs-next` (Next.js) |
| - | ---------------- | ------------------------ |
| Routes | Declared with React Router (`<Routes>`, `<Route>`, data routers), exported by `onekijs`. | The files of the `app` directory. |
| `<App>` | Rendered once in `main.tsx`. Creates a `BrowserRouter`. Wraps its children in `Suspense`. | Rendered in a `'use client'` provider, in a layout, inside your `Suspense`. |
| `Link` | A React Router link. Adds the prefix of the locale. | A `next/link`. Adds the prefix of the locale. |
| `useParams` | The parameters of the route (React Router). | The dynamic segments of the route (see [Routing](./routing.md)). |
| Decorators | `react({ tsDecorators: true })` in the Vite configuration. | A `.babelrc`, and `inject()` instead of constructor parameters. |
| Server code | None: a separate API. | Route handlers and Server Components (see [Server and client components](./server-and-client-components.md)). |
| Locale in the URL | The path strategy of Oneki.js. | A `[locale]` segment (see [Internationalization with Next.js](../i18n/nextjs.md)). |

The rest of the API (global and local state, services, `useGet`..., collections, forms, notifications, security,
`useTranslation`) is the same: import it from `onekijs-next` instead of `onekijs`.

## Related

- [Routing](./routing.md)
- [Server and client components](./server-and-client-components.md)
- [Internationalization with Next.js](../i18n/nextjs.md)
