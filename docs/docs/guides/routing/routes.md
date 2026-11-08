---
title: Routes
description: Declare the routes of a Vite application with React Router, in JSX or with a data router.
sidebar_position: 1
---

# Routes

A route associates a URL with the page to display. With `onekijs`, the routes are declared with
[React Router](https://reactrouter.com) 8, which `onekijs` includes and re-exports: import `Routes`, `Route`,
`Navigate`, `Outlet`, `useParams`, ... from `onekijs`, not from `react-router` or `react-router-dom`.

With `onekijs-next`, the routes are the folders of `src/app` (the App Router of Next.js): see
[Next.js](#nextjs) below.

## Declare the routes in JSX

`<App>` creates a `BrowserRouter`: render `<Routes>` inside it.

```tsx title="src/main.tsx"
import { App, Navigate, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import CartPage from './pages/cart';
import LoginPage from './pages/login';
import ProductPage from './pages/product';
import ProductsPage from './pages/products';

createRoot(document.getElementById('root')!).render(
  <App>
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="products" element={<ProductsPage />} />
      {/* :productId is a parameter of the path */}
      <Route path="products/:productId" element={<ProductPage />} />
      {/* / redirects to /products */}
      <Route index element={<Navigate to="/products" replace />} />
      {/* any other URL */}
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  </App>,
);
```

Read the parameters of the path with `useParams`:

```tsx title="src/pages/product.tsx"
import { useParams } from 'onekijs';

export default function ProductPage() {
  const { productId } = useParams();
  return <h1>Product {productId}</h1>;
}
```

## Split the routes in several routers

In a large application, each section declares its own routes. The getting-started applications use this convention:
a `_router.tsx` file per folder of `src/pages`, the folders following the URLs.

```text
src/pages
├── _router.tsx              → /, /cart, /products/*
├── cart.tsx                 → /cart
└── products
    ├── _router.tsx          → /products, /products/:productId
    ├── index.tsx            → /products
    └── [productId]
        └── details.tsx      → /products/:productId
```

The root router delegates every URL that starts with `/products/` to the router of the section, with a path that ends
with `/*`:

```tsx title="src/pages/_router.tsx"
import { Navigate, Route, Routes } from 'onekijs';
import CartPage from './cart';
import ProductsRouter from './products/_router';

export default function RootRouter() {
  return (
    <Routes>
      <Route path="cart" element={<CartPage />} />
      <Route path="products/*" element={<ProductsRouter />} />
      <Route index element={<Navigate to="/products" replace />} />
    </Routes>
  );
}
```

The paths of the nested router are relative to `/products`:

```tsx title="src/pages/products/_router.tsx"
import { Route, Routes } from 'onekijs';
import ProductsPage from '.';
import ProductDetailsPage from './[productId]/details';

export default function ProductsRouter() {
  return (
    <Routes>
      {/* /products/:productId */}
      <Route path=":productId" element={<ProductDetailsPage />} />
      {/* /products */}
      <Route index element={<ProductsPage />} />
    </Routes>
  );
}
```

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import RootRouter from './pages/_router';

createRoot(document.getElementById('root')!).render(
  <App>
    <RootRouter />
  </App>,
);
```

A route without `path` and with an `element` is a layout route: its element is displayed around the pages of its
children routes. See [layouts](./layouts.md).

## Use a data router

React Router also offers data routers, with route objects, loaders and actions. Create the router with
`createBrowserRouter` (or `createHashRouter`, `createMemoryRouter`) and render it with `DataRouterProvider`, as the
**direct child** of `<App>`. `DataRouterProvider` keeps `useRouter()`, `useLocation()` and the navigation of Oneki.js
in sync with the data router.

```tsx title="src/main.tsx"
import { App, createBrowserRouter, DataRouterProvider, type RouteObject } from 'onekijs';
import { createRoot } from 'react-dom/client';
import ProductPage from './pages/product';
import ProductsPage from './pages/products';

const routes: RouteObject[] = [
  { path: '/', element: <ProductsPage /> },
  {
    path: '/products/:productId',
    element: <ProductPage />,
    loader: async ({ params }) => fetch(`/api/products/${params.productId}`),
  },
];

const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')!).render(
  <App>
    <DataRouterProvider router={router} />
  </App>,
);
```

Rules:

- `DataRouterProvider` must be a direct child of `<App>` (a fragment is accepted): `<App>` then does not create its own
  `BrowserRouter`. Put the theme and the other providers inside the elements of the routes (a root layout route), not
  around `DataRouterProvider`.
- Don't render JSX `<Routes>` next to a `DataRouterProvider`: choose one style per application.
- The `basename` prop of `<App>` is ignored: pass it to `createBrowserRouter(routes, { basename: '/admin' })`.

The hooks and components of the data routers are exported by `onekijs`: `useLoaderData`, `useActionData`,
`useNavigation`, `useRouteError`, `useFetcher`, `useRevalidator`, `Await`, `ScrollRestoration`, `redirect`, ... Two of
them have the name of an API of Oneki.js and are exported under another name: the `Form` of React Router is
`RouterForm` (`Form` is the form of Oneki.js) and its `useSubmit` is `useRouterSubmit`.

```tsx title="src/pages/product.tsx"
import { RouterForm, useActionData, useLoaderData, useNavigation } from 'onekijs';

export default function ProductPage() {
  const product = useLoaderData() as { name: string };
  const result = useActionData() as { saved?: boolean } | undefined;
  const navigation = useNavigation();
  return (
    // submitted to the action of the route
    <RouterForm method="post">
      <input name="name" defaultValue={product.name} />
      <button type="submit" disabled={navigation.state === 'submitting'}>
        Save
      </button>
      {result?.saved && <p>Saved</p>}
    </RouterForm>
  );
}
```

## Next.js

With `onekijs-next`, Next.js routes the application: a page is a `page.tsx` file in a folder of `src/app`, a layout is a
`layout.tsx` file. The navigation API of Oneki.js (`Link`, `useRouter`, `useLocation`, `useQuery`) works the same way:
see [navigation](./navigation.md).

```tsx title="src/app/products/[productId]/page.tsx"
export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <h1>Product {productId}</h1>;
}
```

In a client component, read the parameters of the path with `useParams` of `onekijs-next` (or of `next/navigation`):

```tsx title="src/app/products/[productId]/ProductTitle.tsx"
'use client';

import { useParams } from 'onekijs-next';

export default function ProductTitle() {
  const { productId } = useParams();
  return <h1>Product {productId}</h1>;
}
```

## Secure a route

To make a page accessible only to logged-in users, wrap it with `secure()`. The
[Security guide](../security/secure-pages.md) explains it.

## API

| Export | From | Description |
| ------ | ---- | ----------- |
| `Routes`, `Route`, `Navigate`, `Outlet`, `useParams`, `useSearchParams`, `useNavigate`, `NavLink`, `matchPath`, ... | `onekijs` | The API of React Router 8, re-exported. |
| `createBrowserRouter`, `createHashRouter`, `createMemoryRouter`, `RouteObject`, `LoaderFunction`, `ActionFunction` | `onekijs` | The data routers of React Router. |
| `useLoaderData`, `useActionData`, `useNavigation`, `useRouteError`, `useFetcher`, `useFetchers`, `useRevalidator`, `useRouteLoaderData`, `useMatches`, `useBlocker`, `useAsyncValue`, `useAsyncError`, `useBeforeUnload`, `useFormAction`, `Await`, `ScrollRestoration`, `redirect`, `redirectDocument`, `data`, `isRouteErrorResponse`, `createRoutesFromElements` | `onekijs` | The hooks and components of the data routers of React Router. |
| `RouterForm`, `useRouterSubmit` | `onekijs` | The `Form` and the `useSubmit` of React Router, renamed (`Form` and `useSubmit` are the forms of Oneki.js). |
| `DataRouterProvider` | `onekijs` | Renders a data router and synchronizes the router of Oneki.js with it. Props: `router` and the other props of React Router's `RouterProvider`. |

## Related

- [Navigation](./navigation.md): links, `useRouter`, `useLocation`, `useQuery`
- [Layouts](./layouts.md)
- [The App component](../application/app.md)
- [Tutorial, step 2: Navigation](../../tutorial/02-navigation.md): the routes of a shop.
