---
title: 5. Data
description: Load the products from a REST API with useGet, and simulate the API in the browser with Mock Service Worker.
sidebar_position: 5
---

# 5. Data

In this step, the products are no longer hard-coded: they come from a REST API. You load them with `useGet` and
display a loading indicator while the request is in progress.

## What you will build

![The products, loaded from the API](/img/tutorial/step05.png)

- The list of products comes from `GET /api/products`, the details of a product from `GET /api/products/:id`.
- A loading indicator is displayed until the response is received.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step05-data) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step05-data)

## Concepts

- **[`useGet(url, options)`](../guides/data-fetching/use-get.md)** sends a GET request when the component is displayed, and again every time the URL
  changes. It returns `[data, loading, refresh]`: the response (`undefined` until it is received), `true` while the
  request is in progress, and a function to send the request again.
- **A fake backend**: the tutorial has no server. [Mock Service Worker](https://mswjs.io) (MSW) intercepts the
  requests of the browser and answers them with handlers that you write. The code of the application is the same as
  with a real server.

## Create the fake backend

Install MSW and copy its service worker in the `public` folder:

```bash
npm install -D msw
npx msw init public --save
```

The handlers answer the requests. The products move from the application to the "database" of the fake backend:

```ts title="src/mocks/handlers.ts"
import { delay, http, HttpResponse } from 'msw';
import type { Product } from '../data/products';

// The "database" of the fake backend
const products: Product[] = [
  {
    id: 1,
    name: 'Phone XL',
    price: 799,
    description: 'A large phone with one of the best screens',
  },
  {
    id: 2,
    name: 'Phone Mini',
    price: 699,
    description: 'A great phone with one of the best cameras',
  },
  {
    id: 3,
    name: 'Phone Standard',
    price: 299,
  },
];

export const handlers = [
  http.get('/api/products', async () => {
    await delay(500); // a slow network, to see the loading indicator
    return HttpResponse.json(products);
  }),

  http.get('/api/products/:productId', async ({ params }) => {
    await delay(500);
    const product = products.find((p) => p.id === Number(params.productId));
    if (!product) {
      return HttpResponse.json({ message: `The product ${params.productId} does not exist` }, { status: 404 });
    }
    return HttpResponse.json(product);
  }),
];
```

`delay(500)` simulates a slow network: you have time to see the loading indicator.

```ts title="src/mocks/browser.ts"
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

// A fake backend that runs in the browser: a service worker intercepts the requests sent to /api
export const worker = setupWorker(...handlers);
```

Start the fake backend before the application. The top-level `await` waits until the service worker is ready, so the
first requests of the application are intercepted:

```tsx title="src/main.tsx" {5,8-9}
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { worker } from './mocks/browser';
import AppRoutes from './routes';

// Starts the fake backend before the application sends its first request
await worker.start({ onUnhandledRequest: 'bypass' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
```

In `src/data/products.ts`, keep only the type of a product: the array of products is now on the server.

```ts title="src/data/products.ts"
export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
}
```

## Load the products

`useGet` replaces the array of products. Until the response is received, `products` is `undefined`: `products?.map`
displays nothing, and the loading indicator is displayed.

```tsx title="src/pages/ProductsPage.tsx" {1,3,6,15-16,21,23}
import { useGet } from 'onekijs';
import styled from 'styled-components';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import ProductCard from '../components/ProductCard';
import type { Product } from '../data/products';

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
`;

export default function ProductsPage() {
  // Sends GET /api/products when the page is displayed. products is undefined until the response is received
  const [products, loading] = useGet<Product[]>('/api/products');

  return (
    <>
      <PageTitle>Products</PageTitle>
      {loading && <Loading>Loading the products...</Loading>}
      <ProductGrid>
        {products?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onShare={() => window.alert('The product has been shared!')}
            onNotify={() => window.alert('You will be notified when the product goes on sale')}
          />
        ))}
      </ProductGrid>
    </>
  );
}
```

The loading indicator is a small component built with the `LoadingIcon` of Oneki UI:

```tsx title="src/components/Loading.tsx"
import { LoadingIcon } from 'onekijs-ui';
import type { ReactNode } from 'react';
import styled from 'styled-components';

const Wrapper = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export default function Loading({ children }: { children: ReactNode }) {
  return (
    <Wrapper>
      <LoadingIcon width="20px" height="20px" />
      {children}
    </Wrapper>
  );
}
```

The details page loads its product. The URL contains `productId`: when the user opens another product, the URL
changes and a new request is sent.

```tsx title="src/pages/ProductDetailsPage.tsx" {1,3,6,12-13,18}
import { Link, useGet, useGlobalState, useParams } from 'onekijs';
import { Button, Card } from 'onekijs-ui';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import { addToCart, CART_KEY, type CartItem } from '../data/cart';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  // A new request is sent every time the URL changes
  const [product] = useGet<Product>(`/api/products/${productId}`);
  // The cart is read from the global state (an empty cart if it is not there yet)
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);

  if (!product) {
    return <Loading>Loading the product...</Loading>;
  }

  return (
    <>
      <PageTitle>Product details</PageTitle>
      <Card title={product.name} collapsable={false}>
        <p>
          <strong>{formatPrice(product.price)}</strong>
        </p>
        {product.description && <p>{product.description}</p>}
        <p>
          <Button onClick={() => setCart(addToCart(cart, product))}>Buy</Button>
        </p>
      </Card>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
```

## Try it

Open the products: the loading indicator is displayed for half a second, then the products. Open the network tab of
the developer tools of your browser: the requests to `/api/products` are there, answered by the service worker.

## What you learned

- `useGet` loads data when the component is displayed and returns `[data, loading, refresh]`.
- Display a loading indicator while `data` is `undefined` or `loading` is `true`.
- Mock Service Worker simulates a REST API in the browser: the application sends real requests.

The **[Data fetching](../guides/data-fetching/overview.md)** guide describes [`useGet`](../guides/data-fetching/use-get.md),
[`usePost`, `usePut`, `useDelete`](../guides/data-fetching/mutations.md), the [caching](../guides/data-fetching/caching.md)
and the [polling](../guides/data-fetching/use-get.md#polling).

## Next step

In **[step 6](./06-forms.md)**, you add a checkout form and send the order to the API.
