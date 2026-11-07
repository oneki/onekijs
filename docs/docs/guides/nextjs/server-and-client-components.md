---
title: Server and client components
description: Where Oneki.js runs in a Next.js App Router application, and how to split a page between Server Components and Client Components.
sidebar_position: 3
---

# Server and client components

In the App Router, a component is a Server Component unless its module (or a module that imports it) starts with
`'use client'`. Oneki.js runs in the browser: its hooks, its components and the components of Oneki UI are used in
Client Components. Server Components fetch data, read files and choose what to render; they pass the result to Client
Components as props.

## The rule

Import `onekijs-next`, `onekijs-ui` and `onekijs-theme-clarity` only from modules that start with `'use client'` (or
that are only imported by such modules). These packages create React contexts when they are loaded, which Server
Components cannot do. A type import (`import type { AppSettings } from 'onekijs-next'`) is removed at compilation and can
be used anywhere.

| Module | Server or client |
| ------ | ---------------- |
| `app/layout.tsx`, `app/[locale]/layout.tsx` | Server: renders the HTML structure and the provider. |
| `app/providers.tsx` | Client: renders `<App>`. |
| `app/**/page.tsx` | Server, unless the page uses Oneki.js directly (then `'use client'`). |
| `app/api/**/route.ts` | Server: the endpoints of your API (login, user info...). |
| `src/settings.ts` | Imported by the provider: it runs in the browser. Don't put secrets in it. |

## A page split in two

The page reads the data on the server and gives it to a Client Component, which uses the global state of Oneki.js:

```tsx title="src/app/products/[productId]/page.tsx"
import { notFound } from 'next/navigation';
import { products } from '../../../data/products';
import ProductDetailsClient from './ProductDetailsClient';

export function generateStaticParams() {
  return products.map((_, productId) => ({ productId: String(productId) }));
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = products[Number(productId)];
  if (!product) notFound();
  return <ProductDetailsClient product={product} />;
}
```

```tsx title="src/app/products/[productId]/ProductDetailsClient.tsx"
'use client';

import { useGlobalState } from 'onekijs-next';
import { ProductType } from '../../../data/products';

export default function ProductDetailsClient({ product }: { product: ProductType }) {
  const [cart, setCart] = useGlobalState<ProductType[]>('cart', []);
  return (
    <div>
      <h2>{product.name}</h2>
      <button onClick={() => setCart(cart.concat(product))}>Buy</button>
    </div>
  );
}
```

The props passed from a Server Component to a Client Component must be serializable (no functions, no class instances).

## Pages that use Oneki.js

A page that uses a hook of Oneki.js, or `secure()`, is a Client Component:

```tsx title="src/app/cart/page.tsx"
'use client';

import { secure, useGlobalProp } from 'onekijs-next';
import { ProductType } from '../../data/products';

function CartPage() {
  const cart = useGlobalProp<ProductType[]>('cart', []);
  return <p>{cart.length} products in the cart</p>;
}

export default secure(CartPage);
```

## Your API

The endpoints called by Oneki.js (the `loginEndpoint`, the `userinfoEndpoint`, the `tokenEndpoint` of an `oidc_server`
IDP...) can be route handlers of the same application. They run on the server: that is where the secrets (a client
secret, the key of the sessions) belong.

```ts title="src/app/api/userinfo/route.ts"
import { cookies } from 'next/headers';

export async function GET() {
  const username = (await cookies()).get('username')?.value;
  if (!username) return new Response(null, { status: 401 });
  return Response.json({ username });
}
```

The [security guide](../security/concepts.md) describes the endpoints of each kind of login: see [Login with a form](../security/form-login.md)
and [OAuth2 and OpenID Connect](../security/oauth2-oidc.md).

## Rendering

The content of a Client Component is also rendered on the server for the first HTML, then hydrated in the browser.
`<App>` reads the search params of the URL, so Next.js renders the content of the `Suspense` boundary around it in the
browser only on the pages that are rendered statically. Code that uses the browser (`window`, `localStorage`) belongs in
effects or event handlers.

## Related

- [Set up a Next.js application](./setup.md)
- [Routing with Next.js](./routing.md)
- [Internationalization with Next.js](../i18n/nextjs.md)
