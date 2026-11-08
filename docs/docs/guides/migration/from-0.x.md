---
title: Migrate from 0.x to 1.x
description: Upgrade an application from Oneki.js 0.22 to 1.x - React 19, React Router 8, Next.js 16 App Router, styled-components 6 and the new packaging.
sidebar_position: 1
---

# Migrate from 0.x to 1.x

Oneki.js 1.x moves to the current versions of its platform: React 19, React Router 8, Next.js 16 (App Router only) and
styled-components 6. The API of the framework itself (state, services, data fetching, collections, forms, security,
i18n, notifications) doesn't change between 0.22 and 1.x: most of the work is the upgrade of React, of the router and,
for a Next.js application, the move to the App Router.

This page starts from 0.22. If your application is older than 0.15, also read [Forms before 0.15](#forms-before-015).

## What changes

| | 0.22 | 1.x |
| - | ---- | --- |
| React, React DOM | 18 | 19 |
| React Router (bundled with `onekijs`) | 6, with `react-router-dom` | 8, the `react-router` package only |
| Next.js (`onekijs-next`) | 12 or later, Pages Router (`_app`) | 16, App Router only |
| styled-components (`onekijs-ui`) | 5 | 6 |
| Positioning of the dropdowns, tooltips, menus (`onekijs-ui`) | react-popper | Floating UI |
| Node.js | 10 or later | 22.22 or later |
| `onekijs-ssr` | i18n helpers for the Pages Router | Deprecated |

## 1. Update the dependencies

```bash
npm install onekijs@latest react@^19 react-dom@^19
npm install --save-dev @types/react@^19 @types/react-dom@^19
# with Oneki UI
npm install onekijs-ui@latest onekijs-theme-clarity@latest styled-components@^6
```

For a Next.js application, replace the first line with `npm install onekijs-next@latest next@^16 react@^19 react-dom@^19`.

Remove `react-router-dom` from your dependencies if you added it: `onekijs` depends on `react-router` and re-exports its
API.

## 2. React 19

Follow the [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide). The changes you are most
likely to meet in an Oneki.js application:

- `ReactDOM.render` is removed: start the application with `createRoot` from `react-dom/client`.
- The global `JSX` namespace is gone: write `React.JSX.Element` (or `import('react').JSX.Element`) instead of
  `JSX.Element`.
- `useRef` needs an initial value: `useRef<HTMLDivElement | undefined>(undefined)`.
- `propTypes` and `defaultProps` on function components are ignored: use default parameters.

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <AppRoutes />
  </App>,
);
```

## 3. React Router 8 (Vite applications)

`onekijs` now bundles React Router 8. Import the router API from `onekijs` (as before) or from `react-router`, never from
`react-router-dom`:

```tsx title="src/routes.tsx"
// before: import { Navigate, Route, Routes } from 'react-router-dom';
import { Navigate, Route, Routes } from 'onekijs';
import HomePage from './pages/home';
import ProductsRouter from './pages/products/router';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/products/*" element={<ProductsRouter />} />
      <Route index element={<HomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
```

Your JSX routes inside `<App>` keep working. Read the upgrade guides of React Router (from v6 to v7, then to v8) for the
changes of behaviour, in particular the resolution of relative links inside splat routes (`path="/products/*"`), which
changed in v7.

The types `Hash`, `Pathname` and `Search` are no longer exported by `onekijs`.

### Data routers (new)

`onekijs` now exports the data routers of React Router (`createBrowserRouter`, `createHashRouter`,
`createMemoryRouter`, `RouterProvider`, the loader and action types, the hooks such as `useLoaderData`, `useFetcher`
or `useNavigation`, and the `Form` and `useSubmit` of React Router renamed `RouterForm` and `useRouterSubmit`) and
`DataRouterProvider`. To use a data router,
render `DataRouterProvider` as the direct child of `<App>`; it keeps `useRouter()` of Oneki.js in sync:

```tsx title="src/main.tsx"
import { App, createBrowserRouter, DataRouterProvider, type RouteObject } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import settings from './settings';

const routes: RouteObject[] = [{ path: '/', element: <HomePage /> }];
const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <DataRouterProvider router={router} />
  </App>,
);
```

Don't render `<Routes>` next to `DataRouterProvider`: choose one of the two.

## 4. Next.js: from the Pages Router to the App Router

`onekijs-next` 1.x supports the App Router only. `_app`, `next/router`, `withNotFound`, `getLayout`, the `pageProps`
given to `NextApp` and the locales of the Pages Router are gone.

**Before** (0.22), the application was started in `pages/_app.tsx`:

```tsx title="src/pages/_app.tsx"
import { AppProps } from 'next/app';
import { NextApp } from 'onekijs-next';
import settings from '../settings';

export default function App(props: AppProps) {
  return <NextApp settings={settings} {...props} />;
}
```

**After** (1.x), a client provider renders `<App>` (`NextApp` is still exported, as another name of `App`), and the root
layout renders the provider:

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
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
```

| 0.22 (Pages Router) | 1.x (App Router) |
| ------------------- | ---------------- |
| `pages/_app.tsx` with `<NextApp {...props}>` | `app/providers.tsx` (`'use client'`) rendered by `app/layout.tsx` |
| `pages/cart.tsx` | `app/cart/page.tsx`, with `'use client'` if it uses Oneki.js |
| `pages/api/*.ts` | `app/api/*/route.ts` (route handlers) |
| `Page.getLayout` | `layout.tsx` files |
| `withNotFound(Page)` | `notFound()` from `next/navigation` and `app/not-found.tsx` |
| `next/router`, `useRouter().query` | `useRouter()` of `onekijs-next`, or `next/navigation` |
| `<Link passHref><a>...</a></Link>` | `<Link href="...">...</Link>`: `Link` renders `next/link` without a child `<a>` |
| `Link` with `shallow` or `locale` | Not supported by the App Router |
| `Theme` prop of `NextApp` | `Theme` prop of `App`, with `onekijs-theme-clarity/next` |
| Locales of `next.config.js` (`i18n`), `pageProps.translations` | A `[locale]` segment, `initialLocale` and `translations` given by a layout |
| `onekijs-ssr` (`withI18nStaticProps`, `withI18nStaticPaths`) | Read the translation files in a Server Component |

The [Next.js guide](../nextjs/setup.md) describes the new setup, including the decorators (a `.babelrc`) and Oneki UI,
and [Internationalization with Next.js](../i18n/nextjs.md) the `[locale]` segment.

The `useParams` hook of `onekijs-next` returns the dynamic segments of the route, as `useParams` of `next/navigation`.
It no longer contains the parameters of the query string: read them with `useQuery()`.

## 5. Oneki UI: styled-components 6 and Floating UI

`onekijs-ui` uses styled-components 6. If you write your own styled components with the [theme of Oneki UI](/ui/foundations/theming), declare the
type of the theme:

```ts title="src/styled.d.ts"
import type { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

styled-components 6 no longer filters the props passed to the DOM: a custom prop of your styled components reaches the
HTML element (and React warns about it). Prefix such props with `$` (transient props). See the
[migration guide of styled-components](https://styled-components.com/docs/faqs#what-do-i-need-to-do-to-migrate-to-v6).

The dropdowns, tooltips and context menus are positioned with Floating UI. `react-popper`, `react-window`,
`react-window-infinite-loader`, `react-virtualized-auto-sizer` and `@clr/city` are no longer dependencies of
`onekijs-ui`: install them yourself if your own code imports them. `@clr/city` (the font of the Clarity theme) is a
dependency of `onekijs-theme-clarity`; `import 'onekijs-theme-clarity/font.css'` loads it.

## 6. Packaging

The packages are built differently. Most applications don't notice it; tools that load the packages directly (tests,
scripts, server rendering) may:

- Every package is an ES module package (`"type": "module"`). Its CommonJS build is `dist/*.cjs`, so `require('onekijs')`
  works, and its ES module build can be imported by Node.js.
- The `types` condition comes first in the `exports` of every package, and the TypeScript declarations are generated by
  every build. `onekijs-theme-clarity/next` also has types with `moduleResolution: "node"`.
- `onekijs-theme-clarity/font.css` can be imported by Vite and Next.js.
- The packages require Node.js 22.22 or later.

## New in 1.x

- `DataRouterProvider` and the data routers of React Router (see above).
- The identity of a login can be given with the name of the IDP: `useLogin('google:admin')` (see
  [Tokens](../security/tokens.md#several-identities)).
- The refresh of a token computes its expiration from `expires_in`.
- Oneki UI: `Slider`, `FormSlider`, `FormTimePicker`, `FormTimeRangePicker`, `FormTreeSelect`, and more exported icons and
  types. The `CHANGELOG.md` of the repository lists all the changes.

## Forms before 0.15

Since 0.15, a form is created with `useFormController` and rendered with `<Form controller onSubmit>`. Before, `useForm`
created the form and returned a `Form` component and a `field` function. `useForm()` still exists, but it now returns the
controller of the enclosing `<Form>`.

**Before** (0.14 and older):

```tsx title="src/pages/signup.tsx"
import { required, useForm } from 'onekijs';

export default function SignupPage() {
  const { Form, field } = useForm((values) => console.log(values), { initialValues: { email: '' } });
  return (
    <Form>
      <input {...field('email', [required()])} />
      <button type="submit">Sign up</button>
    </Form>
  );
}
```

**After** (0.15 and 1.x):

```tsx title="src/pages/signup.tsx"
import { Form, Input, SubmitButton, useFormController } from 'onekijs';

export default function SignupPage() {
  const controller = useFormController({ email: '' });
  return (
    <Form controller={controller} onSubmit={(values) => console.log(values)}>
      <Input name="email" required />
      <SubmitButton type="submit">Sign up</SubmitButton>
    </Form>
  );
}
```

| Before 0.15 | Since 0.15 |
| ----------- | ---------- |
| `useForm(onSubmit, options)` | `useFormController(initialValues?, options?)`, and `onSubmit` on `<Form>` |
| `options.initialValues` | The first parameter of `useFormController` |
| `options.onError`, `onWarning`, `touchOn`, `layout`, `labelWidth`... | Props of `<Form>` |
| The `Form` returned by `useForm` | `<Form controller={controller}>` |
| `field(name, validators)` spread on an input | `<Input name>` (or the form components of Oneki UI), or `useField(name, validators)` |
| The other functions returned by `useForm` (`setValue`, `getValue`, `reset`...) | Methods of the controller |

The [forms guide](../forms/overview.md) describes the current API.

## Related

- [Set up a Next.js application](../nextjs/setup.md)
- [Internationalization with Next.js](../i18n/nextjs.md)
- [Quickstart](../../quickstart.md)
