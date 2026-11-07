---
title: 6. Forms
description: Add a checkout form with validations, built with the form controller of Oneki.js and the form fields of Oneki UI, and send the order with usePost.
sidebar_position: 6
---

# 6. Forms

In this step, the user can order the content of the cart. You build a checkout form with validations, send the order
to the API, and display a confirmation page.

## What you will build

![The checkout form](/img/tutorial/step06.png)

- A **Checkout** button on the cart page opens the checkout form: name, email, address, city and country.
- The fields are validated: a required field must be filled in, the email must be valid. The order cannot be placed
  while a field is in error.
- The order is sent to `POST /api/orders`. The cart is emptied, and a confirmation page displays the order.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step06-forms) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step06-forms)

## Concepts

- **[`useFormController(initialValues)`](../guides/forms/overview.md)** creates a form: it holds the values, the validations and the state of the
  form (submitting, ...).
- **`<Form controller={form} onSubmit={...}>`** connects the fields to the controller. `onSubmit` receives the
  values, and is called only when all the fields are valid.
- **[Form fields](/ui/foundations/forms)**: [`FormInput`](/ui/components/input), [`FormSelect`](/ui/components/select), ... of Oneki UI are bound to a field of the form by their `name`.
  They display a label and the validation errors. A [validator](../guides/forms/validation.md) is a prop: `required`, `email`, `minLength`, `regex`,
  ...
- **[`SubmitButton`](/ui/components/button#submit-a-form)** submits the form. It is disabled while a field is in error.
- **[`usePost(url, options)`](../guides/data-fetching/mutations.md#submit-a-form)** returns a function that sends a POST request. `onSuccess` is called with the response.

## The API

Add two handlers to the fake backend: `POST /api/orders` creates an order, `GET /api/orders/:orderId` returns it.
The orders are kept in the session storage of the browser, so they survive a reload of the page.

```ts title="src/mocks/handlers.ts" {2-3,27-29,46-58,60-66}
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

  http.post('/api/orders', async ({ request }) => {
    await delay(500);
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

The types of an order:

```ts title="src/data/orders.ts"
import type { CartItem } from './cart';

export interface ShippingAddress {
  name: string;
  email: string;
  address: string;
  city: string;
  country: string;
}

export interface Order {
  id: number;
  shipping: ShippingAddress;
  items: CartItem[];
  total: number;
}
```

## The checkout form

```tsx title="src/pages/CheckoutPage.tsx"
import { Form, useFormController, useGlobalState, usePost, useRouter } from 'onekijs';
import { Card, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import type { ShippingAddress } from '../data/orders';
import { formatPrice } from '../utils/format';

const Wrapper = styled.div`
  max-width: 640px;
`;

export default function CheckoutPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const router = useRouter();
  // The form controller holds the values, the validations and the state of the form
  const form = useFormController<ShippingAddress>({ country: 'Belgium' });
  // placeOrder(body) sends POST /api/orders
  const [placeOrder] = usePost('/api/orders', {
    // Called with the response: the order created by the server
    onSuccess: (order) => {
      setCart([]);
      router.push(`/orders/${order.id}`);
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
```

- `useFormController<ShippingAddress>({ country: 'Belgium' })`: the initial values of the form. The other fields are
  empty.
- `required` and `email` are validators. The error of a field is displayed when the user leaves it.
- `FormSelect` proposes a list of values: `dataSource` is an array of strings, or of `[value, label]` pairs.
- `placeOrder` sends `POST /api/orders` with the address and the items of the cart. On success, the cart is emptied
  and `router.push` (from `useRouter`) navigates to the confirmation page of the order.

## The confirmation page

The confirmation page loads the order with `useGet`:

```tsx title="src/pages/OrderPage.tsx"
import { Link, useGet, useParams } from 'onekijs';
import { Card } from 'onekijs-ui';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import type { Order } from '../data/orders';
import { formatPrice } from '../utils/format';

export default function OrderPage() {
  const { orderId } = useParams();
  const [order] = useGet<Order>(`/api/orders/${orderId}`);

  if (!order) {
    return <Loading>Loading the order...</Loading>;
  }

  const { name, address, city, country } = order.shipping;
  return (
    <>
      <PageTitle>Thank you for your order!</PageTitle>
      <Card title={`Order ${order.id}`} collapsable={false}>
        <p>
          Total: <strong>{formatPrice(order.total)}</strong>
        </p>
        <p>
          Shipped to {name}, {address}, {city}, {country}.
        </p>
      </Card>
      <p>
        <Link href="/products">Continue shopping</Link>
      </p>
    </>
  );
}
```

## Connect the pages

Add a **Checkout** button to the cart page:

```tsx title="src/pages/CartPage.tsx" {1,11-12,18,58}
import { Link, useGlobalState, useRouter } from 'onekijs';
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

export default function CartPage() {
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
```

and the two routes:

```tsx title="src/routes.tsx" {4-5,17-18}
import { Navigate, Route, Routes } from 'onekijs';
import AppLayout from './layouts/AppLayout';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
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
      </Route>
    </Routes>
  );
}
```

## Try it

Add a product to the cart, open the cart and click on **Checkout**. Type an invalid email and leave the field: the
error is displayed, and **Place the order** is disabled. Fill in the form correctly and place the order: the
confirmation page is displayed and the cart is empty.

## What you learned

- `useFormController` creates a form, `<Form>` connects the fields to it, `onSubmit` receives the valid values.
- The form fields of Oneki UI (`FormInput`, `FormSelect`, ...) are bound to a field by their `name` and validated by
  their props (`required`, `email`, ...).
- `usePost` sends a POST request, `onSuccess` receives the response.
- `useRouter().push(url)` navigates from the code.

The **[Forms](../guides/forms/overview.md)** guide covers the [validations](../guides/forms/validation.md), the
[rules between fields](../guides/forms/rules.md) and the [form controller](../guides/forms/api.md#the-controller) in
depth. The [Forms foundations page](/ui/foundations/forms) of Oneki UI describes the form fields, and each field has
its own page in the [components](/ui/components#forms).

## Next step

In **[step 7](./07-authentication.md)**, only the logged-in users can see their cart and place an order.
