---
title: 9. Error handling
description: Handle the errors of the API with the onError callbacks, and the errors of the rendering with an error boundary.
sidebar_position: 9
---

# 9. Error handling

Two kinds of errors happen in an application: an API that answers with an error (a product that doesn't exist, an
order that is rejected), and a bug in a component that throws an error during its rendering. In this step, you handle
both.

## What you will build

![An order rejected by the API](/img/tutorial/step09.png)

- `/products/42` displays a message: the product does not exist.
- The API rejects the orders to Luxembourg: the error is displayed in a notification, and the user can choose another
  country.
- If a component throws an error, an error page replaces the application.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step09-error-handling) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step09-error-handling)

## Concepts

- **[The default handling](../guides/error-handling/error-callbacks.md#without-onerror)**: when a request of `useGet`, `usePost`, ... fails and you don't handle the error, `<App>`
  catches it and displays it in an error notification. Open `/products/42` in the previous step: the notification
  says that the product does not exist, but the page keeps loading.
- **[`onError`](../guides/error-handling/error-callbacks.md)**: the hooks that send a request accept an `onError` callback. It receives the error (with the
  `message` returned by the server) and replaces the default handling.
- **[Error boundary](../guides/error-handling/error-boundary.md)**: when a component throws an error during its rendering, React removes the whole application from
  the page. `<App ErrorBoundaryComponent={...}>` displays your component instead.

## Handle the errors of the API

### A product that doesn't exist

The details page keeps the error in a local state and displays it in an `Alert`:

```tsx title="src/pages/ProductDetailsPage.tsx" {2-3,13,15-19,24-33}
import { Link, useGet, useGlobalState, useNotificationService, useParams } from 'onekijs';
import { Alert, Button, Card } from 'onekijs-ui';
import { useState } from 'react';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import { addToCart, CART_KEY, type CartItem } from '../data/cart';
import type { Product } from '../data/products';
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
  // The cart is read from the global state (an empty cart if it is not there yet)
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const notificationService = useNotificationService();

  if (error) {
    return (
      <>
        <Alert kind="error">{error}</Alert>
        <p>
          <Link href="/products">Back to the products</Link>
        </p>
      </>
    );
  }

  if (!product) {
    return <Loading>Loading the product...</Loading>;
  }

  const buy = () => {
    setCart(addToCart(cart, product));
    notificationService.success(`${product.name} has been added to the cart`);
  };

  return (
    <>
      <PageTitle>Product details</PageTitle>
      <Card title={product.name} collapsable={false}>
        <p>
          <strong>{formatPrice(product.price)}</strong>
        </p>
        {product.description && <p>{product.description}</p>}
        <p>
          <Button onClick={buy}>Buy</Button>
        </p>
      </Card>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
```

### A rejected order

The fake backend rejects the orders to Luxembourg with a `400` error (excerpt of `src/mocks/handlers.ts`):

```ts title="src/mocks/handlers.ts" {7-9}
  http.post('/api/orders', async ({ request }) => {
    await delay(500);
    if (!getUser()) {
      return HttpResponse.json({ message: 'You must be logged in to place an order' }, { status: 401 });
    }
    const { shipping, items } = (await request.json()) as { shipping: ShippingAddress; items: CartItem[] };
    if (shipping.country === 'Luxembourg') {
      return HttpResponse.json({ message: 'We do not deliver to Luxembourg yet' }, { status: 400 });
    }
    const orders = loadOrders();
    const order: Order = {
      id: orders.length + 1,
      shipping,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    };
    saveOrders([...orders, order]);
    return HttpResponse.json(order, { status: 201 });
  }),
```

The checkout page sends the error to the notification service, with a message that explains what happened. The form
stays filled in: the user chooses another country and tries again.

```tsx title="src/pages/CheckoutPage.tsx" {1,16,25-28}
import { Form, secure, useFormController, useGlobalState, useNotificationService, usePost, useRouter } from 'onekijs';
import { Card, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import type { ShippingAddress } from '../data/orders';
import { formatPrice } from '../utils/format';

const Wrapper = styled.div`
  max-width: 640px;
`;

function CheckoutPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const router = useRouter();
  const notificationService = useNotificationService();
  // The form controller holds the values, the validations and the state of the form
  const form = useFormController<ShippingAddress>({ country: 'Belgium' });
  // placeOrder(body) sends POST /api/orders
  const [placeOrder] = usePost('/api/orders', {
    // Called with the response: the order created by the server
    onSuccess: (order) => {
      setCart([]);
      router.push(`/orders/${order.id}`);
    },
    // Called with the error when the server rejects the order: the user can fix the form and try again
    onError: (error) => {
      notificationService.error(`Your order could not be placed: ${error.message}`);
    },
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Wrapper>
      <PageTitle>Checkout</PageTitle>
      <p>
        Total of your order: <strong>{formatPrice(total)}</strong>
      </p>
      <Card title="Shipping address" collapsable={false}>
        {/* onSubmit is called with the values, only when all the fields are valid */}
        <Form controller={form} onSubmit={(shipping) => placeOrder({ shipping, items: cart })}>
          <FormInput name="name" label="Full name" required />
          <FormInput name="email" label="Email" required email />
          <FormInput name="address" label="Address" required />
          <FormInput name="city" label="City" required />
          <FormSelect name="country" label="Country" required dataSource={['Belgium', 'France', 'Luxembourg', 'Netherlands']} />
          <SubmitButton disabled={cart.length === 0}>Place the order</SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CheckoutPage);
```

## Handle the errors of the rendering

Create the component displayed in place of the application. It receives the `error`:

```tsx title="src/components/ErrorPage.tsx"
import type { ErrorBoundaryComponentProps } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { Alert, padding } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from './PageTitle';

const Wrapper = styled.div`
  ${padding('xl')}
  max-width: 640px;

  .o-alert {
    margin-bottom: 16px;
  }
`;

// Displayed by <App> in place of the application when a component throws an error during its rendering
export default function ErrorPage({ error }: ErrorBoundaryComponentProps) {
  return (
    // The error page replaces everything inside <App>, the theme included: it brings its own theme
    <ClarityTheme>
      <Wrapper>
        <PageTitle>Oops, something went wrong</PageTitle>
        <Alert kind="error">{error?.message}</Alert>
        {/* A full reload of the page restarts the application */}
        <a href="/">Back to the home page</a>
      </Wrapper>
    </ClarityTheme>
  );
}
```

The error page replaces everything inside `<App>`, the `<ClarityTheme>` included: it brings its own theme. The link
reloads the page to restart the application.

Give it to `<App>`:

```tsx title="src/main.tsx" {5,15}
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorPage from './components/ErrorPage';
import { worker } from './mocks/browser';
import AppRoutes from './routes';
import settings from './settings';

// Starts the fake backend before the application sends its first request
await worker.start({ onUnhandledRequest: 'bypass' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App settings={settings} ErrorBoundaryComponent={ErrorPage}>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
```

To see it, add `throw new Error('Test of the error boundary');` at the beginning of the `ProductCard` component,
open the products, then remove the line.

## Try it

- Open [http://localhost:5173/products/42](http://localhost:5173/products/42): the error is displayed in the page.
- Log in, add a product to the cart and place an order to Luxembourg: the error notification is displayed. Choose
  Belgium and place the order again.

## What you learned

- Without `onError`, `<App>` displays the errors of the requests in a notification.
- `onError` replaces this default handling: display the error in the page, or send your own notification.
- `<App ErrorBoundaryComponent={...}>` displays your error page when a component throws an error during its
  rendering.

The **Error handling** guide describes the [error boundary](../guides/error-handling/error-boundary.md) and the
[error callbacks](../guides/error-handling/error-callbacks.md) in depth.

## Next step

In **[step 10](./10-i18n.md)**, you translate the application in French.
