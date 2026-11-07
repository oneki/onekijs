---
title: 2. Navigation
description: Turn the React application into an Oneki.js application, declare the routes and add the product details page.
sidebar_position: 2
---

# 2. Navigation

In this step, you turn the React application into an Oneki.js application, and you add a second page: the details of
a product. You navigate between the pages without reloading the application.

## What you will build

![The details of a product](/img/tutorial/step02.png)

- The name of a product is a link to its details: `/products/1`, `/products/2`, ...
- `/` redirects to the list of products (`/products`).

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step02-navigation) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step02-navigation)

## Concepts

- **[`<App>`](../guides/application/app.md)** is the root component of an Oneki.js application. It starts the router, the global state, the services,
  the translations, ... Every feature of the framework needs it.
- **[Routes](../guides/routing/routes.md)**: Oneki.js includes [React Router](https://reactrouter.com) and exports its components (`Routes`, `Route`,
  `Navigate`, `Outlet`, ...) and hooks (`useParams`, ...). You import them from `onekijs`.
- **[`Link`](../guides/routing/navigation.md#links)** navigates to another page without reloading the application. Its destination is the `href` prop.

## Install Oneki.js

```bash
npm install onekijs
```

## Start Oneki.js

Wrap the application in `<App>`. Its children are the routes of the application, declared in a new file
`src/routes.tsx`:

```tsx title="src/main.tsx" {1,5,9-11}
import { App } from 'onekijs';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AppRoutes from './routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App>
      <AppRoutes />
    </App>
  </StrictMode>,
);
```

`App.tsx` is no longer needed: delete it.

## Declare the routes

```tsx title="src/routes.tsx"
import { Navigate, Route, Routes } from 'onekijs';
import AppLayout from './layouts/AppLayout';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ProductsPage from './pages/ProductsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:productId" element={<ProductDetailsPage />} />
      </Route>
    </Routes>
  );
}
```

- The first `<Route>` has no `path`: it is a **[layout route](../guides/routing/layouts.md)**. Its `element`, `AppLayout`, is displayed around all the
  pages declared inside it.
- `index` is the route of `/`: it redirects to `/products`. `replace` replaces `/` in the history of the browser, so
  the back button doesn't come back to it.
- `:productId` is a **dynamic segment**: `products/:productId` matches `/products/1`, `/products/2`, ...

The layout displays the top bar, then the page that matches the URL, in place of `<Outlet />`:

```tsx title="src/layouts/AppLayout.tsx"
import { Outlet } from 'onekijs';
import TopBar from '../components/TopBar';

export default function AppLayout() {
  return (
    <>
      <TopBar />
      <main className="container">
        {/* The page that matches the URL is rendered here */}
        <Outlet />
      </main>
    </>
  );
}
```

## Navigate with links

Replace the `<a>` tags by `Link`. The top bar links to the home page:

```tsx title="src/components/TopBar.tsx" {1,6}
import { Link } from 'onekijs';

export default function TopBar() {
  return (
    <header className="top-bar">
      <Link href="/">My Store</Link>
    </header>
  );
}
```

and the name of a product links to its details:

```tsx title="src/components/ProductCard.tsx" {1,15}
import { Link } from 'onekijs';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onShare: () => void;
  onNotify: () => void;
}

export default function ProductCard({ product, onShare, onNotify }: ProductCardProps) {
  return (
    <article className="product">
      <h3>
        <Link href={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="price">{formatPrice(product.price)}</p>
      {product.description && <p>{product.description}</p>}
      <div className="actions">
        <button onClick={onShare}>Share</button>
        {product.price > 700 && <button onClick={onNotify}>Notify me</button>}
      </div>
    </article>
  );
}
```

:::note href, not to
The destination of a `Link` of Oneki.js is `href`, like a link of HTML (React Router names it `to`). It also accepts
`activeClassName` (used in the next step) and a `locale`.
:::

## The product details page

`useParams` returns the dynamic segments of the URL: `productId` is `'2'` for `/products/2` (a string).

```tsx title="src/pages/ProductDetailsPage.tsx"
import { Link, useParams } from 'onekijs';
import { products } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  const product = products.find((p) => p.id === Number(productId));

  if (!product) {
    return <p>This product does not exist.</p>;
  }

  return (
    <>
      <h2>Product details</h2>
      <article className="product">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)}</p>
        {product.description && <p>{product.description}</p>}
      </article>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
```

## Try it

Run `npm run dev` and open [http://localhost:5173](http://localhost:5173): you are redirected to `/products`.
Click on **Phone Mini**: the URL becomes `/products/2` and the details are displayed, without reloading the page.
The back button of the browser works as expected.

## What you learned

- `<App>` starts Oneki.js: put it at the root of the application.
- The routes are declared with `Routes` and `Route`, imported from `onekijs`. A layout route displays a common layout
  around its pages, with `<Outlet />`.
- `Link` (with `href`) navigates without reloading the page, `useParams` reads the dynamic segments of the URL.

The **[Routing](../guides/routing/routes.md)** guide covers the routes, the
[navigation from the code](../guides/routing/navigation.md#navigate-from-the-code) and the
[layouts](../guides/routing/layouts.md) in depth. The [App component](../guides/application/app.md) guide describes
`<App>`.

## Next step

In **[step 3](./03-oneki-ui.md)**, you give the application a professional look with Oneki UI.
