---
title: Layouts
description: Share a layout (header, menu, notifications) between pages with layout routes and Outlet.
sidebar_position: 3
---

# Layouts

A layout is the part of the UI that several pages share: a header, a menu, a footer, the notifications. It stays
mounted when the user navigates between these pages, so its state (an open menu, a search field) is kept.

## Layout route (Vite)

With `onekijs`, a layout is a route without `path`: its `element` is the layout, and its children routes are the pages.
The layout renders `<Outlet />` where the page goes.

```tsx title="src/modules/core/layouts/AppLayout.tsx"
import { Link, Outlet } from 'onekijs';

export default function AppLayout() {
  return (
    <div>
      <header>
        <Link href="/products">Products</Link> | <Link href="/cart">Cart</Link>
      </header>
      <main>
        {/* the page of the current route */}
        <Outlet />
      </main>
    </div>
  );
}
```

```tsx title="src/pages/_router.tsx"
import { Navigate, Route, Routes } from 'onekijs';
import AppLayout from '../modules/core/layouts/AppLayout';
import CartPage from './cart';
import LoginPage from './login';
import ProductsRouter from './products/_router';

export default function RootRouter() {
  return (
    <Routes>
      {/* without layout */}
      <Route path="login" element={<LoginPage />} />
      {/* with the layout */}
      <Route element={<AppLayout />}>
        <Route path="products/*" element={<ProductsRouter />} />
        <Route path="cart" element={<CartPage />} />
      </Route>
      <Route index element={<Navigate to="/products" replace />} />
    </Routes>
  );
}
```

Layout routes can be nested: a layout of a section (a side menu) inside the layout of the application.

If every page has the same layout, you can also render the layout around `<Routes>` and its `children`:

```tsx title="src/pages/_router.tsx"
import { Route, Routes } from 'onekijs';
import type { ReactNode } from 'react';
import ProductsRouter from './products/_router';

const AppLayout = ({ children }: { children: ReactNode }) => (
  <div>
    <header>My shop</header>
    <main>{children}</main>
  </div>
);

export default function RootRouter() {
  return (
    <AppLayout>
      <Routes>
        <Route path="products/*" element={<ProductsRouter />} />
      </Routes>
    </AppLayout>
  );
}
```

## Layout file (Next.js)

With `onekijs-next`, a layout is a `layout.tsx` file of the App Router: it wraps the pages of its folder and its
sub-folders. A layout is a server component by default: put the parts that use hooks of Oneki.js in client components.

```tsx title="src/app/(shop)/layout.tsx"
import Navbar from '../../modules/core/components/Navbar';
import NotificationCenter from '../../modules/core/components/NotificationCenter';

export default function ShopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* client components ('use client') that use Oneki.js */}
      <NotificationCenter />
      <Navbar />
      <main>{children}</main>
    </>
  );
}
```

The layout must be rendered inside the providers component that renders `<App>` (see
[the App component](../application/app.md#bootstrap-a-nextjs-application)).

## layout() and withLayout()

`layout(Layout, ParentLayout?)` and `withLayout(Page, Layout)` come from the Pages Router of Next.js: they attach a
`getLayout(page)` function to a component, for an `_app` that calls it. Neither React Router nor the App Router call
`getLayout`: with the current versions, use layout routes or `layout.tsx` files instead.

## Related

- [Routes](./routes.md)
- [Navigation](./navigation.md)
- [Notifications](../notifications/display.md): the notifications are usually displayed by the layout
- [Tutorial, step 2: Navigation](../../tutorial/02-navigation.md): a layout route around the pages.
