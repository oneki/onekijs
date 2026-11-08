---
title: Routing with Next.js
description: Navigate in a Next.js App Router application with the router, the Link and the hooks of onekijs-next.
sidebar_position: 2
---

# Routing with Next.js

With `onekijs-next`, the routes are the files of the `app` directory, as in any Next.js application. Oneki.js keeps its
own router (`useRouter`, `Link`, `useLocation`...) in sync with the router of Next.js, so the features that navigate
(`secure()`, the login, a string `onSuccess` callback...) and your components use the same API as with Vite.

## The router

`useRouter()` returns the router of Oneki.js. It navigates with the router of `next/navigation`:

```tsx title="src/app/products/page.tsx"
'use client';

import { useRouter } from 'onekijs-next';

export default function ProductsPage() {
  const router = useRouter();
  return <button onClick={() => router.push('/cart')}>Go to the cart</button>;
}
```

| Method | Description |
| ------ | ----------- |
| `push(url)` | Navigates to `url`. A URL of another origin is opened with `window.location`. |
| `replace(url)` | Same as `push`, replacing the current entry of the history. |
| `back()`, `forward()` | Moves in the history. |
| `location` | The current location: `pathname`, `query`, `hash`, `href`... |

When the locales are in the path (see [Internationalization with Next.js](../i18n/nextjs.md)), `push` and `replace` keep
the prefix of the current locale: `router.push('/cart')` goes to `/fr/cart` on a French page. They accept the options of
the Vite version: `state` (serialized in the URL, read with `useLocation().state`) and `locale` (the locale of the target
page). `shallow` is not supported by the App Router and is ignored.
The `useRouter` of `next/navigation` works too: use the one you prefer.

## Links

`Link` of `onekijs-next` renders a `next/link`:

```tsx title="src/components/Navbar.tsx"
'use client';

import { Link } from 'onekijs-next';

export default function Navbar() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/cart" prefetch={false}>
        Cart
      </Link>
    </nav>
  );
}
```

`href` is a string or a location of Oneki.js. As with `router.push`, the prefix of the current locale is added when the
locales are in the path: `<Link href="/cart">` points to `/fr/cart` on a French page, and `locale="en"` points to the
English page. A URL of another origin renders a plain `<a>`. `replace`, `scroll` and `prefetch` are passed to
`next/link`, and the props of the Vite version work the same way: `activeClassName`, `activeStyle`, `exact`,
`isActive` and `state` (see [the Link props](../routing/navigation.md#link-props)). You can also use `next/link`
directly: it doesn't add the locale.

## The URL

| Hook | Returns |
| ---- | ------- |
| `useLocation()` (`onekijs-next`) | The current location of Oneki.js: `pathname`, `query`, `hash`, `href`, ... |
| `useQuery()` (`onekijs-next`) | The parameters of the query string, as an object. |
| `useParams()` (`onekijs-next`) | The dynamic segments of the route, as `useParams()` of `next/navigation`: `{ locale: 'en', productId: '1' }` for `app/[locale]/products/[productId]`. A catch-all segment (`[...slug]`) gives an array. |
| `usePathname()`, `useSearchParams()` (`next/navigation`) | The path and the query string, as given by Next.js. |

For the dynamic segments, use the `params` of the page in a Server Component, or `useParams()` in a Client Component.
The query string is not in `useParams()`: read it with `useQuery()`. A Server Component can also give the segments to a
Client Component as props:

```tsx title="src/app/products/[productId]/page.tsx"
import ProductDetails from './ProductDetails';

export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <ProductDetails productId={Number(productId)} />;
}
```

```tsx title="src/app/products/[productId]/ProductDetails.tsx"
'use client';

import { useGet } from 'onekijs-next';

export default function ProductDetails({ productId }: { productId: number }) {
  const [product, loading] = useGet<{ name: string }>(`/api/products/${productId}`);
  if (loading || !product) return <p>Loading...</p>;
  return <h1>{product.name}</h1>;
}
```

## Pages that are not found

Use the conventions of Next.js: call `notFound()` from `next/navigation` in a Server Component and add an
`app/not-found.tsx`. The `withNotFound` helper of the Pages Router no longer exists.

## Related

- [Set up a Next.js application](./setup.md)
- [Server and client components](./server-and-client-components.md)
- [Secure pages](../security/secure-pages.md)
