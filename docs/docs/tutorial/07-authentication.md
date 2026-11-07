---
title: 7. Authentication
description: Add a login page and a logout link, display the logged-in user and reserve the cart and the checkout to the logged-in users.
sidebar_position: 7
---

# 7. Authentication

In this step, the user logs in to see the cart and to place an order. You configure the authentication in the
settings of the application, add a login page and a logout link, and secure the pages.

## What you will build

![The logged-in user in the header](/img/tutorial/step07.png)

- The header displays a **Log in** link, or the name of the logged-in user and a **Log out** link.
- The cart, checkout and order pages are secured: an anonymous user is redirected to the login page, then back to
  the page they wanted to see.
- The login page accepts any username with the password `demo`.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step07-authentication) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step07-authentication)

## Concepts

- **[Settings](../guides/application/settings.md)**: the configuration of the application, given to `<App settings={...}>`. The features of Oneki.js read
  their configuration from it.
- **[Identity provider](../guides/security/concepts.md#identity-providers)** (IDP): the settings `idp` describe how the users log in. Oneki.js supports a login form, an
  external login page, OAuth2 and OpenID Connect. This tutorial uses a [login form](../guides/security/form-login.md).
- **[Security context](../guides/security/security-context.md)**: the logged-in user, as returned by the server. `useSecurityContext` reads it.
- **`useLogin`**, **`useLogout`** log the user in and out. **[`secure(Component)`](../guides/security/secure-pages.md)** reserves a page to the
  logged-in users.

## The API

The fake backend gets three endpoints: login, logout, and the user currently logged in. The logged-in user is kept in
the session storage, like a session on a real server. Placing an order now requires a logged-in user.

```ts title="src/mocks/handlers.ts" {31-32,35-43,45-48,50-56,74-76}
import { delay, http, HttpResponse } from 'msw';
import type { CartItem } from '../data/cart';
import type { Order, ShippingAddress } from '../data/orders';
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

// The orders are kept in the session storage of the browser: they survive a reload of the page
const loadOrders = (): Order[] => JSON.parse(sessionStorage.getItem('orders') ?? '[]');
const saveOrders = (orders: Order[]) => sessionStorage.setItem('orders', JSON.stringify(orders));

// The logged-in user is kept in the session storage, like a session on a real server
const getUser = () => sessionStorage.getItem('user');

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    await delay(500);
    const { username, password } = (await request.json()) as { username: string; password: string };
    if (password !== 'demo') {
      return HttpResponse.json({ message: 'Invalid username or password' }, { status: 401 });
    }
    sessionStorage.setItem('user', username);
    return HttpResponse.json({ username });
  }),

  http.get('/api/auth/logout', () => {
    sessionStorage.removeItem('user');
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/auth/userinfo', () => {
    const username = getUser();
    if (!username) {
      return new HttpResponse(null, { status: 401 });
    }
    return HttpResponse.json({ username });
  }),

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

  http.post('/api/orders', async ({ request }) => {
    await delay(500);
    if (!getUser()) {
      return HttpResponse.json({ message: 'You must be logged in to place an order' }, { status: 401 });
    }
    const { shipping, items } = (await request.json()) as { shipping: ShippingAddress; items: CartItem[] };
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

  http.get('/api/orders/:orderId', ({ params }) => {
    const order = loadOrders().find((o) => o.id === Number(params.orderId));
    if (!order) {
      return HttpResponse.json({ message: `The order ${params.orderId} does not exist` }, { status: 404 });
    }
    return HttpResponse.json(order);
  }),
];
```

## The settings

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  routes: {
    login: '/login', // secure() redirects an anonymous user to this route
    home: '/', // the route displayed after a logout
  },
  idp: {
    // The identity provider used by useLogin() and useLogout()
    default: {
      type: 'form', // a login form that sends the username and the password
      loginEndpoint: '/api/auth/login',
      logoutEndpoint: '/api/auth/logout',
      userinfoEndpoint: '/api/auth/userinfo', // returns the logged-in user (the security context)
    },
  },
};

export default settings;
```

- `routes.login` is the page where `secure()` redirects an anonymous user, `routes.home` the page displayed after a
  logout.
- `idp.default` is the identity provider used by default. With `type: 'form'`, `useLogin` sends the username and the
  password to `loginEndpoint`. `userinfoEndpoint` returns the logged-in user: Oneki.js calls it when the application
  starts, to know if the user is already logged in.

Give the settings to `<App>`:

```tsx title="src/main.tsx" {7,14}
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { worker } from './mocks/browser';
import AppRoutes from './routes';
import settings from './settings';

// Starts the fake backend before the application sends its first request
await worker.start({ onUnhandledRequest: 'bypass' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App settings={settings}>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
```

## The login page

`useLogin` returns `[error, loading, submit]`. `submit(values)` sends the credentials. On success, the user is
redirected to the page they wanted to see (or to the home page).

```tsx title="src/pages/LoginPage.tsx"
import { Form, useFormController, useLogin } from 'onekijs';
import { Alert, Card, FormInput, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';

const Wrapper = styled.div`
  max-width: 480px;

  .o-alert {
    margin-bottom: 16px;
  }
`;

export default function LoginPage() {
  // submit(values) sends the username and the password to the loginEndpoint of the settings.
  // On success, the user is redirected to the page they wanted to display
  const [error, loading, submit] = useLogin();
  const form = useFormController();

  return (
    <Wrapper>
      <PageTitle>Log in</PageTitle>
      <Card title="Your account" collapsable={false}>
        {error && <Alert kind="error">{error.message}</Alert>}
        <Form controller={form} onSubmit={submit}>
          <FormInput name="username" label="Username" required />
          <FormInput
            name="password"
            label="Password"
            type="password"
            required
            description="Any username is accepted, the password is demo"
          />
          <SubmitButton loading={loading}>Log in</SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}
```

The form is the same as in the previous step: a controller, form fields with validators, and a `SubmitButton`. The
`Alert` of Oneki UI displays the error returned by the server.

## The logout page

[`useLogout`](../guides/security/login-logout-pages.md#uselogout-and-uselogoutcallback) logs the user out when the page is displayed: it calls `logoutEndpoint`, forgets the security context and
redirects to `routes.home`.

```tsx title="src/pages/LogoutPage.tsx"
import { useLogout } from 'onekijs';
import Loading from '../components/Loading';

export default function LogoutPage() {
  // Calls the logoutEndpoint of the settings, clears the security context and redirects to settings.routes.home
  useLogout();
  return <Loading>Logging out...</Loading>;
}
```

Add the two routes:

```tsx title="src/routes.tsx" {5-6,21-22}
import { Navigate, Route, Routes } from 'onekijs';
import AppLayout from './layouts/AppLayout';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import LogoutPage from './pages/LogoutPage';
import OrderPage from './pages/OrderPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ProductsPage from './pages/ProductsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:productId" element={<ProductDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders/:orderId" element={<OrderPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="logout" element={<LogoutPage />} />
      </Route>
    </Routes>
  );
}
```

## Display the user

`useSecurityContext('username')` reads the property `username` of the security context: the response of
`userinfoEndpoint`, `{ "username": "emma" }`. It is `undefined` when no user is logged in.

```tsx title="src/components/TopBar.tsx" {1,9,40-42,49-50,62-69}
import { Link, useGlobalProp, useSecurityContext } from 'onekijs';
import {
  alignItems,
  backgroundColor,
  color,
  DashboardToggler,
  display,
  fontSize,
  fontWeight,
  gap,
  height,
  marginLeft,
  paddingX,
} from 'onekijs-ui';
import styled from 'styled-components';
import { CART_KEY, type CartItem } from '../data/cart';

// The values ('primary', 'xl', 'lg', ...) are keys of the theme
const Header = styled.header`
  ${display('flex')}
  ${alignItems('center')}
  ${gap('lg')}
  ${height('full')}
  ${paddingX('lg')}
  ${backgroundColor('primary')}
  ${color('white')}

  a {
    ${color('white')}
  }

  .brand {
    ${fontSize('xl')}
  }

  .cart {
    ${marginLeft('auto')}
  }

  .user {
    ${fontWeight('bold')}
  }
`;

export default function TopBar() {
  // useGlobalProp only reads the global state: the component is rendered again when the cart changes
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  // The security context is the response of the userinfoEndpoint: { username: '...' }
  const [username] = useSecurityContext<string>('username');

  return (
    <Header>
      {/* Opens or closes the navigation (closed by default on a small screen) */}
      <DashboardToggler area="left" />
      <Link href="/" className="brand">
        My Store
      </Link>
      <Link href="/cart" className="cart">
        Cart ({count})
      </Link>
      {username ? (
        <>
          <span className="user">{username}</span>
          <Link href="/logout">Log out</Link>
        </>
      ) : (
        <Link href="/login">Log in</Link>
      )}
    </Header>
  );
}
```

## Secure the pages

`secure(Component)` returns a component displayed only to a logged-in user. An anonymous user is redirected to
`routes.login`. In the cart page, the component is no longer exported directly: the secured component is.

```tsx title="src/pages/CartPage.tsx" {1,16,64-65}
import { Link, secure, useGlobalState, useRouter } from 'onekijs';
import { Button, Table } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import { formatPrice } from '../utils/format';

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
`;

function CartPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const router = useRouter();

  if (cart.length === 0) {
    return (
      <>
        <PageTitle>Cart</PageTitle>
        <p>
          Your cart is empty. <Link href="/products">Browse the products</Link>
        </p>
      </>
    );
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // The rows of the table, with the prices formatted
  const rows = cart.map((item) => ({
    ...item,
    price: formatPrice(item.price),
    total: formatPrice(item.price * item.quantity),
  }));

  return (
    <>
      <PageTitle>Cart</PageTitle>
      <Table
        dataSource={rows}
        filterable={false}
        sortable={false}
        columns={[
          { id: 'name', title: 'Product' },
          { id: 'price', title: 'Price' },
          { id: 'quantity', title: 'Quantity' },
          { id: 'total', title: 'Total' },
        ]}
      />
      <Summary>
        <Button kind="danger" pattern="outline" onClick={() => setCart([])}>
          Empty the cart
        </Button>
        <strong>Total: {formatPrice(total)}</strong>
        <Button onClick={() => router.push('/checkout')}>Checkout</Button>
      </Summary>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CartPage);
```

Secure the checkout page and the order page the same way: `export default secure(CheckoutPage);` and
`export default secure(OrderPage);`.

## Try it

Add a product to the cart and open the cart: you are redirected to the login page. Log in with the password `wrong`:
the error is displayed. Log in with `demo`: you are redirected to the cart, and your name is in the header. Reload the
page: you are still logged in (Oneki.js calls `userinfoEndpoint` at startup). Click on **Log out**.

## What you learned

- The settings configure the features of Oneki.js. Give them to `<App settings={settings}>`.
- `idp` describes how the users log in. With a login form, `useLogin` sends the credentials and `useLogout` logs the
  user out.
- `useSecurityContext` reads the logged-in user.
- `secure(Component)` reserves a page to the logged-in users.

The **[Security](../guides/security/concepts.md)** guide covers the other identity providers
([external login](../guides/security/external-login.md), [OAuth2, OpenID Connect](../guides/security/oauth2-oidc.md)),
the [roles](../guides/security/secure-pages.md#require-a-role) and the [secured API calls](../guides/security/secure-api-calls.md).

## Next step

In **[step 8](./08-notifications.md)**, you replace the alerts by notifications.
