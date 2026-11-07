---
title: The App component
description: Bootstrap Oneki.js with the App component and configure it with its props.
sidebar_position: 1
---

# The App component

`<App>` starts Oneki.js. It is the outermost component of your application: it creates the global state (a Redux
store), the router, the dependency injection container of the services and the error boundary, and makes the settings
available everywhere.

## Bootstrap a Vite application

Render `<App>` at the root of the application, and your routes inside it:

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

With `onekijs`, `<App>` also creates a React Router `BrowserRouter`: you don't create one yourself. The
[routing guide](../routing/routes.md) explains how to declare the routes.

## Bootstrap a Next.js application

With `onekijs-next` (App Router only), `<App>` is a client component. Render it in a providers component that starts
with the `'use client'` directive, and use this component in a layout:

```tsx title="src/app/providers.tsx"
'use client';

import { App } from 'onekijs-next';
import settings from '../settings';

export default function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return <App settings={settings}>{children}</App>;
}
```

```tsx title="src/app/layout.tsx"
import { Suspense } from 'react';
import Providers from './providers';

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* <App> reads the search params of the URL: Next.js requires a Suspense boundary around it */}
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
```

The router of `onekijs-next` is the one of Next.js: the routes are the folders of `src/app`. `<App>` of `onekijs-next`
has no `basename` prop and accepts an extra `Theme` prop (a component that wraps the children, for example the theme
of Oneki UI).

## Settings

The `settings` prop is the configuration of the application. By convention, it is the default export of
`src/settings.ts`:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  notification: {
    default: { ttl: 3000 },
  },
};

export default settings;
```

The settings are merged with the default settings of Oneki.js and you read them with `useSettings()` or
`useSetting(key)`. The [settings page](./settings.md) explains how to use them and how to have different values per
environment, the [settings reference](./settings-reference.md) lists the keys read by Oneki.js.

`settings` also accepts a `Promise`: `<App>` renders a loading component until it resolves (see the note in
[loading component](#loading-component)). This lets you load the
settings at runtime (see [settings per environment](./settings.md#load-the-settings-at-runtime)).

:::caution
`<App>` reads `settings` and `initialState` only once, when it is mounted. Create the object or the promise
outside of your components (at the top level of a module): a new value passed later is ignored.
:::

## Initial global state

`initialState` is the initial content of the global state:

```tsx title="src/main.tsx"
import { App, useGlobalProp } from 'onekijs';
import { createRoot } from 'react-dom/client';

const Welcome = () => {
  const appName = useGlobalProp<string>('appName');
  return <h1>Welcome to {appName}</h1>;
};

createRoot(document.getElementById('root')!).render(
  <App initialState={{ appName: 'My shop', cart: [] }}>
    <Welcome />
  </App>,
);
```

Like `settings`, it can be a `Promise`, for example to restore a state saved on the server. The
[global state guide](../state-management/global-state.md) explains how to read and update it.

## Custom Redux store

By default, `<App>` creates the Redux store. To add your own Redux middlewares, create the store with
`createReduxStore(initialState, middlewares)` and pass it in the `store` prop. The store must be created with this
helper: Oneki.js injects the reducers and runs the sagas of the global services in it.

```tsx title="src/main.tsx"
import { App, createReduxStore } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';

// A Redux middleware that logs every action
const store = createReduxStore({ cart: [] }, [
  () => (next) => (action) => {
    console.log('action', action);
    return next(action);
  },
]);

createRoot(document.getElementById('root')!).render(
  <App store={store}>
    <HomePage />
  </App>,
);
```

`createReduxStore` adds the Redux Saga middleware if the list does not contain one. When `store` is set,
`initialState` is ignored: pass the initial state to `createReduxStore`.

## Services

`services` registers service classes in the dependency injection container. A class registered here replaces the
service class it extends everywhere in the application, which is useful to swap an implementation (a mock in a demo,
a variant for a customer). See [replace a service](../services/dependency-injection.md#replace-a-service).

You don't need to register your services to use them: `useGlobalService`, `useLocalService` and `inject` create them
on demand.

## Loading component

`LoadingComponent` is displayed while a lazy component is loading (`<App>` of `onekijs` wraps its children in a
`<Suspense>` whose fallback is this component):

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { lazy } from 'react';
import { createRoot } from 'react-dom/client';

const ReportsPage = lazy(() => import('./pages/reports'));

const Loading = () => <div className="spinner">Loading...</div>;

createRoot(document.getElementById('root')!).render(
  <App LoadingComponent={Loading}>
    <Routes>
      <Route path="reports" element={<ReportsPage />} />
    </Routes>
  </App>,
);
```

:::note
With `onekijs`, the component displayed while a `settings` or `initialState` promise is pending is the default one
(`LOADING ...`), not your `LoadingComponent`. With `onekijs-next`, it is your `LoadingComponent`.
:::

## Error boundary

`ErrorBoundaryComponent` is displayed in place of the application when a component throws an error during the
rendering. It receives the `error`, the `errorInfo` of React and the application `context`:

```tsx title="src/main.tsx"
import { App, type ErrorBoundaryComponentProps } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';

const ErrorPage = ({ error, errorInfo }: ErrorBoundaryComponentProps) => (
  <div>
    <h1>Something went wrong</h1>
    <p>{error?.message}</p>
    <pre>{errorInfo?.componentStack}</pre>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <App ErrorBoundaryComponent={ErrorPage}>
    <HomePage />
  </App>,
);
```

The [error boundary page](../error-handling/error-boundary.md) explains what is caught and what is not.

## Internationalization

`initialLocale` forces the locale used at startup (by default, the locale is detected from the URL, the global state,
the browser preferences and finally the setting `i18n.defaultLocale`). `translations` and `i18nNs` pass translations
that are already loaded (for example by a server). The [Internationalization guide](../i18n/setup.md) covers them in
detail.

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings} initialLocale="fr">
    <HomePage />
  </App>,
);
```

## Base path

If the application is not served at the root of the domain, set `basename` (`onekijs` only). Routes, links and
`router.push()` are then relative to this path:

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';

// The application is served under https://example.com/admin
createRoot(document.getElementById('root')!).render(
  <App basename="/admin">
    <Routes>
      {/* matches /admin */}
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

Configure the same path in Vite, so the assets are loaded from it:

```ts title="vite.config.ts"
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  base: '/admin/',
  plugins: [react({ tsDecorators: true })],
});
```

With a data router (`DataRouterProvider`), `basename` is ignored: pass it to `createBrowserRouter(routes, { basename })`.
With Next.js, use the `basePath` option of `next.config.js`.

## API

### App props

<!-- props:start AppProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `ErrorBoundaryComponent` | `ComponentType<ErrorBoundaryComponentProps>` | `DefaultErrorBoundaryComponent` | The component displayed in place of the application when an error is thrown during the rendering. It receives the error, the React error info and the application context. The default component displays the error as JSON. |
| `i18nNs` | `string[]` |  | The namespaces of the translations passed in `translations`. |
| `initialLocale` | `string` |  | The locale used when the application starts. It has priority over the locale detected in the URL, the global state or the browser. By default, the locale is detected. |
| `initialState` | `AnyState \| Promise<AnyState>` | `{}` | The initial global state, used to create the Redux store (ignored if `store` is set). A Promise is accepted: the application is rendered once it resolves. |
| `LoadingComponent` | `ElementType` | `DefaultLoadingComponent` | The component displayed while a lazy component is loading (the fallback of the `<Suspense>` of `<App>`). With `onekijs-next`, it is also displayed while the `settings` or `initialState` promises are pending. The default component displays "LOADING ...". |
| `services` | `Class<DefaultService>[]` |  | Classes of services registered in the dependency injection container. A class registered here replaces, everywhere, the service class it extends (a subclass decorated with `@service` keeps the identifier of its parent). |
| `settings` | `AppSettings \| Promise<AppSettings>` | `{}` | The configuration of the application, usually defined in `src/settings.ts`. It is merged with the default settings of Oneki.js and is available everywhere with `useSettings()` / `useSetting(key)`, and in the services with `this.context.settings`. A Promise is accepted: the application is rendered once it resolves. |
| `store` | `AppStore` |  | A Redux store created with `createReduxStore`, to add your own Redux middlewares. The store must be created with this helper: Oneki.js injects the reducers and runs the sagas of the global services in it. By default (recommended), `<App>` creates the store. |
| `translations` | `AnonymousObject<AnonymousObject<string>>` |  | The translations already loaded for the initial locale, by namespace: `{ common: { key: 'text' } }`. Mainly used for server-side rendering. |
<!-- props:end -->

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `basename` | `string` | `'/'` | `onekijs` only. The base path of the application, passed to the `BrowserRouter` created by `<App>`. Ignored with a `DataRouterProvider`. |
| `Theme` | `FCC` | | `onekijs-next` only. A component that wraps the children of `<App>`, for example a theme of Oneki UI. |

### createReduxStore

```ts
createReduxStore(initialState?: AnonymousObject, middlewares?: Middleware[]): AppStore
```

| Parameter | Default | Description |
| --------- | ------- | ----------- |
| `initialState` | `{}` | The initial global state. |
| `middlewares` | `[]` | Redux middlewares. A Redux Saga middleware is added if none is present. |

## Related

- [Settings](./settings.md) and the [settings reference](./settings-reference.md)
- [Routing](../routing/routes.md)
- [Global state](../state-management/global-state.md)
- [Error boundary](../error-handling/error-boundary.md)
- [Tutorial, step 2: Navigation](../../tutorial/02-navigation.md): start an application with `<App>`.
