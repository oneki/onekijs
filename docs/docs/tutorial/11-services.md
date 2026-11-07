---
title: 11. Services
description: Move the logic of the cart into a global service with reducers and sagas, and save the cart on the server.
sidebar_position: 11
---

# 11. Services

The logic of the cart is spread over the pages: the details page builds a new cart, the cart page empties it, the
checkout page empties it too. And the cart is lost when the page is reloaded. In this step, you move this logic into a
**service**, which also saves the cart on the server.

## What you will build

![The cart, saved on the server](/img/tutorial/step11.png)

The application looks the same, but:

- the cart is saved on the server: reload the page, the cart is still there,
- the pages no longer manipulate the cart: they call the methods of `CartService`.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step11-services) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step11-services)

## Concepts

A **[service](../guides/services/introduction.md)** is a class that owns a state and the methods that change it. Most features of Oneki.js are services:
`useGet`, the forms, the login, the notifications, ...

- `@service` declares the class as a service.
- A **reducer** (`@reducer`) is the only kind of method that can change the state. It is synchronous. In a reducer,
  `this.state` can be modified like a mutable object: Oneki.js (with [Immer](https://immerjs.github.io/immer)) builds
  the new immutable state.
- A **[saga](../guides/services/sagas.md)** (`@saga`) is an asynchronous method, written as a generator (`function*`): it calls the server with
  `yield` and changes the state by calling the reducers. Under the hood, it is a
  [Redux Saga](https://redux-saga.js.org).
- A **[global service](../guides/services/global-services.md)** (`DefaultGlobalService`) changes the global state, and is shared by the whole application.
  A **[local service](../guides/services/local-services.md)** (`DefaultLocalService`) changes the state of one component.

## Enable the decorators

`@service`, `@reducer` and `@saga` are TypeScript decorators. Enable them in the SWC plugin of Vite:

```ts title="vite.config.ts" {6-7}
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // tsDecorators: SWC compiles the decorators of the services (@service, @reducer, @saga)
  plugins: [react({ tsDecorators: true })],
});
```

and in the configuration of TypeScript (excerpt of `tsconfig.app.json`):

```json title="tsconfig.app.json" {4-5}
    "noEmit": true,
    "jsx": "react-jsx",

    /* Decorators of the services of Oneki.js */
    "experimentalDecorators": true,
```

## The API

The fake backend saves the cart: `GET /api/cart` returns it, `PUT /api/cart` replaces it. Placing an order empties
it.

```ts title="src/mocks/handlers.ts" {1-3}
// The cart is kept in the session storage too
const loadCart = (): CartItem[] => JSON.parse(sessionStorage.getItem('cart') ?? '[]');
const saveCart = (cart: CartItem[]) => sessionStorage.setItem('cart', JSON.stringify(cart));
```

```ts title="src/mocks/handlers.ts" {1-3,5-9}
  http.get('/api/cart', () => {
    return HttpResponse.json(loadCart());
  }),

  http.put('/api/cart', async ({ request }) => {
    const cart = (await request.json()) as CartItem[];
    saveCart(cart);
    return HttpResponse.json(cart);
  }),
];
```

These are excerpts of `src/mocks/handlers.ts`. The handler of `POST /api/orders` also calls `saveCart([])`.

## The service

`CartService` manages the property `cart` of the global state. Its reducers change the cart, its sagas call the server.

```ts title="src/services/CartService.ts"
import { asyncGet, asyncPut, DefaultGlobalService, reducer, saga, SagaEffect, service } from 'onekijs';
import type { CartItem } from '../data/cart';
import type { Product } from '../data/products';

// The part of the global state managed by the service
interface CartState {
  cart: CartItem[];
}

@service
export default class CartService extends DefaultGlobalService<CartState> {
  // A reducer is the only kind of method that can change the state. It is synchronous.
  @reducer
  setItems(items: CartItem[]): void {
    this.state.cart = items;
  }

  @reducer
  addItem(product: Product): void {
    // this.state is a draft: modify it like a mutable object, Oneki.js builds the new immutable state
    const item = this.state.cart.find((i) => i.id === product.id);
    if (item) {
      item.quantity += 1;
    } else {
      this.state.cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }
  }

  // A saga is an asynchronous method: it calls the server and the reducers.
  // SagaEffect.Latest: a new call cancels the call in progress
  @saga(SagaEffect.Latest)
  *load() {
    const items: CartItem[] = yield asyncGet('/api/cart');
    yield this.setItems(items);
  }

  // SagaEffect.Every: every call is executed, even if a previous call is in progress
  @saga(SagaEffect.Every)
  *add(product: Product) {
    yield this.addItem(product);
    // The state is up to date: the reducer has been executed
    yield asyncPut('/api/cart', this.state.cart);
  }

  @saga(SagaEffect.Latest)
  *empty() {
    yield this.setItems([]);
    yield asyncPut('/api/cart', []);
  }
}
```

- `addItem` modifies the draft of the state (`item.quantity += 1`, `push`): compare with the function `addToCart` of
  [step 4](./04-global-state.md), which had to build a new array by hand. Delete `addToCart` from `src/data/cart.ts`.
- `add` calls the reducer `addItem` with `yield`: when it returns, the state is up to date, and the saga sends it to
  the server.
- The effect of a saga decides what happens when it is called while a previous call is in progress:
  `SagaEffect.Latest` cancels the previous call, `SagaEffect.Every` runs both (see
  [Concurrent calls](../guides/services/sagas.md#concurrent-calls)).

```ts title="src/data/cart.ts"
// The key of the cart in the global state
export const CART_KEY = 'cart';

export interface CartItem {
  id: number; // the id of the product
  name: string;
  price: number;
  quantity: number;
}
```

## Use the service

`useGlobalService(CartService)` returns the service. Every component that calls it receives the same instance. Its
methods can be called like any other method: `cartService.add(product)`.

The layout loads the cart when the application starts:

```tsx title="src/layouts/AppLayout.tsx" {1,3,7,14-15,17-20}
import { Outlet, useGlobalService } from 'onekijs';
import { Dashboard, DashboardBody, DashboardHeader, DashboardLeft, Notifications, padding } from 'onekijs-ui';
import { useEffect } from 'react';
import styled from 'styled-components';
import SideNav from '../components/SideNav';
import TopBar from '../components/TopBar';
import CartService from '../services/CartService';

const Content = styled.main`
  ${padding('xl')}
`;

export default function AppLayout() {
  // A global service is shared by the whole application: every component receives the same instance
  const cartService = useGlobalService(CartService);

  // Loads the cart saved on the server when the application starts
  useEffect(() => {
    cartService.load();
  }, [cartService]);

  return (
    <Dashboard>
      {/* The header stays visible on every size of screen */}
      <DashboardHeader height="60px" collapse={false} floating={false}>
        <TopBar />
      </DashboardHeader>
      <DashboardLeft width="220px">
        <SideNav />
      </DashboardLeft>
      <DashboardBody>
        <Content>
          {/* The page that matches the URL is rendered here */}
          <Outlet />
        </Content>
        {/* Displays the notifications of these topics. The login page displays its own errors (topic login-error) */}
        <Notifications topics={['success', 'info', 'warning', 'error']} />
      </DashboardBody>
    </Dashboard>
  );
}
```

The details page adds a product:

```tsx title="src/pages/ProductDetailsPage.tsx" {1,7,20,46}
import { Link, useGet, useGlobalService, useNotificationService, useParams, useTranslation } from 'onekijs';
import { Alert, Button, Card } from 'onekijs-ui';
import { useState } from 'react';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import type { Product } from '../data/products';
import CartService from '../services/CartService';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  const [error, setError] = useState<string>();
  // A new request is sent every time the URL changes
  const [product] = useGet<Product>(`/api/products/${productId}`, {
    // Called when the server answers with an error (404 for an unknown product).
    // Without onError, <App> displays the error in a notification
    onError: (e) => setError(e.message),
  });
  const cartService = useGlobalService(CartService);
  const notificationService = useNotificationService();
  const [T, t, locale] = useTranslation();

  if (error) {
    return (
      <>
        <Alert kind="error">{error}</Alert>
        <p>
          <Link href="/products">
            <T>Back to the products</T>
          </Link>
        </p>
      </>
    );
  }

  if (!product) {
    return (
      <Loading>
        <T>Loading the product...</T>
      </Loading>
    );
  }

  const buy = () => {
    cartService.add(product);
    // {{ name }} is a variable: the key of the translation is "{{name}} has been added to the cart"
    notificationService.success(t(<>{{ name: product.name }} has been added to the cart</>));
  };

  return (
    <>
      <PageTitle>
        <T>Product details</T>
      </PageTitle>
      <Card title={product.name} collapsable={false}>
        <p>
          <strong>{formatPrice(product.price, locale)}</strong>
        </p>
        {product.description && <p>{product.description}</p>}
        <p>
          <Button onClick={buy}>
            <T>Buy</T>
          </Button>
        </p>
      </Card>
      <p>
        <Link href="/products">
          <T>Back to the products</T>
        </Link>
      </p>
    </>
  );
}
```

The cart page reads the cart with `useGlobalProp`, as the header does, and empties it with the service:

```tsx title="src/pages/CartPage.tsx" {1,6,18-20,66}
import { Link, secure, useGlobalProp, useGlobalService, useRouter, useTranslation } from 'onekijs';
import { Button, Table } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import CartService from '../services/CartService';
import { formatPrice } from '../utils/format';

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
`;

function CartPage() {
  // The cart is still in the global state: CartService only changes it
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const cartService = useGlobalService(CartService);
  const router = useRouter();
  const [T, t, locale] = useTranslation();

  if (cart.length === 0) {
    return (
      <>
        <PageTitle>
          <T>Cart</T>
        </PageTitle>
        <p>
          <T>Your cart is empty.</T>{' '}
          <Link href="/products">
            <T>Browse the products</T>
          </Link>
        </p>
      </>
    );
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // The rows of the table, with the prices formatted
  const rows = cart.map((item) => ({
    ...item,
    price: formatPrice(item.price, locale),
    total: formatPrice(item.price * item.quantity, locale),
  }));

  return (
    <>
      <PageTitle>
        <T>Cart</T>
      </PageTitle>
      <Table
        dataSource={rows}
        filterable={false}
        sortable={false}
        columns={[
          { id: 'name', title: t('Product') },
          { id: 'price', title: t('Price') },
          { id: 'quantity', title: t('Quantity') },
          { id: 'total', title: t('Total') },
        ]}
      />
      <Summary>
        <Button kind="danger" pattern="outline" onClick={() => cartService.empty()}>
          <T>Empty the cart</T>
        </Button>
        <strong>
          {/* count chooses the singular or the plural form. The fragment holds the variable {{ count }} */}
          <T count={count}>
            <>{{ count }}</> item
          </T>
          , <T>Total</T>: {formatPrice(total, locale)}
        </strong>
        <Button onClick={() => router.push('/checkout')}>
          <T>Checkout</T>
        </Button>
      </Summary>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CartPage);
```

The checkout page empties the local copy of the cart once the order is placed (the server has already emptied its
own):

```tsx title="src/pages/CheckoutPage.tsx" {5-6,17,25-26,36-37}
import {
  Form,
  secure,
  useFormController,
  useGlobalProp,
  useGlobalService,
  useNotificationService,
  usePost,
  useRouter,
  useTranslation,
} from 'onekijs';
import { Card, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import type { ShippingAddress } from '../data/orders';
import CartService from '../services/CartService';
import { formatPrice } from '../utils/format';

const Wrapper = styled.div`
  max-width: 640px;
`;

function CheckoutPage() {
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const cartService = useGlobalService(CartService);
  const router = useRouter();
  const notificationService = useNotificationService();
  const [T, t, locale] = useTranslation();
  // The form controller holds the values, the validations and the state of the form
  const form = useFormController<ShippingAddress>({ country: 'Belgium' });
  // placeOrder(body) sends POST /api/orders
  const [placeOrder] = usePost('/api/orders', {
    // Called with the response: the order created by the server
    onSuccess: (order) => {
      // The server has emptied the cart: the local copy is emptied too
      cartService.setItems([]);
      router.push(`/orders/${order.id}`);
    },
    // Called with the error when the server rejects the order: the user can fix the form and try again
    onError: (error) => {
      notificationService.error(t(<>Your order could not be placed: {{ message: error.message }}</>));
    },
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Wrapper>
      <PageTitle>
        <T>Checkout</T>
      </PageTitle>
      <p>
        <T>Total of your order</T>: <strong>{formatPrice(total, locale)}</strong>
      </p>
      <Card title={t('Shipping address')} collapsable={false}>
        {/* onSubmit is called with the values, only when all the fields are valid */}
        <Form controller={form} onSubmit={(shipping) => placeOrder({ shipping, items: cart })}>
          <FormInput name="name" label={t('Full name')} required />
          <FormInput name="email" label={t('Email')} required email />
          <FormInput name="address" label={t('Address')} required />
          <FormInput name="city" label={t('City')} required />
          <FormSelect
            name="country"
            label={t('Country')}
            required
            dataSource={['Belgium', 'France', 'Luxembourg', 'Netherlands']}
          />
          <SubmitButton disabled={cart.length === 0}>
            <T>Place the order</T>
          </SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CheckoutPage);
```

## Try it

Add products to the cart and reload the page: the cart is still there. Empty the cart and reload the page: it is
still empty. Place an order: the cart is empty, on the server too.

## What you learned

- A service is a class decorated with `@service`. Its reducers (`@reducer`) change the state, its sagas (`@saga`)
  call the server and the reducers.
- In a reducer, modify `this.state` like a mutable object: Oneki.js builds the new immutable state.
- `useGlobalService` returns a global service, shared by the whole application.
- The decorators need `experimentalDecorators` in TypeScript and `tsDecorators` in the SWC plugin of Vite.

The **[Services](../guides/services/introduction.md)** guide covers the [local services](../guides/services/local-services.md),
the [dependency injection](../guides/services/dependency-injection.md) (`inject`) and the
[effects of the sagas](../guides/services/sagas.md#effects-of-redux-saga).

## Next step

Your application is ready: **[build it and deploy it](./12-build-and-deploy.md)**.
