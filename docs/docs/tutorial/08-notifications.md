---
title: 8. Notifications
description: Send notifications from any component with the notification service, and display them with the Notifications component of Oneki UI.
sidebar_position: 8
---

# 8. Notifications

In this step, you replace the alerts of the browser by notifications: small messages displayed in a corner of the
page, that disappear after a few seconds.

## What you will build

![Notifications](/img/tutorial/step08.png)

- **Share** displays a success notification, **Notify me** an information.
- **Buy** confirms that the product has been added to the cart.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step08-notifications) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step08-notifications)

## Concepts

- **[The notification service](../guides/notifications/send.md)** (`useNotificationService`) sends a notification from any component:
  `success(message)`, `info(message)`, `warning(message)`, `error(message)`. A notification has a **topic**: its
  level (`success`, `info`, ...) or any name you choose.
- **The notifications are in the global state**: sending a notification doesn't display it. A component reads them
  and displays them.
- **[`Notifications`](/ui/components/notifications)** of Oneki UI is this component: it displays the notifications in a corner of the page, with a
  close button and a timer.

By default, a notification disappears after 5 seconds. An error or a warning stays until the user closes it.

## Display the notifications

Add `Notifications` to the layout: the notifications are displayed on every page.

```tsx title="src/layouts/AppLayout.tsx" {2,26-27}
import { Outlet } from 'onekijs';
import { Dashboard, DashboardBody, DashboardHeader, DashboardLeft, Notifications, padding } from 'onekijs-ui';
import styled from 'styled-components';
import SideNav from '../components/SideNav';
import TopBar from '../components/TopBar';

const Content = styled.main`
  ${padding('xl')}
`;

export default function AppLayout() {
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

`topics` selects the topics to display. Oneki.js sends the errors of the login on their own topic, `login-error`:
the login page already displays them in an alert, so the layout doesn't.

## Send notifications

The products page sends a notification in place of the alert:

```tsx title="src/pages/ProductsPage.tsx" {1,17,28-29}
import { useGet, useNotificationService } from 'onekijs';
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
  const notificationService = useNotificationService();

  return (
    <>
      <PageTitle>Products</PageTitle>
      {loading && <Loading>Loading the products...</Loading>}
      <ProductGrid>
        {products?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onShare={() => notificationService.success('The product has been shared!')}
            onNotify={() => notificationService.info('You will be notified when the product goes on sale')}
          />
        ))}
      </ProductGrid>
    </>
  );
}
```

The details page confirms that the product has been added to the cart:

```tsx title="src/pages/ProductDetailsPage.tsx" {1,16,22-25,36}
import { Link, useGet, useGlobalState, useNotificationService, useParams } from 'onekijs';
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
  const notificationService = useNotificationService();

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

## Try it

Click on **Share** and **Notify me**: two notifications are displayed at the bottom right of the page, and disappear
after 5 seconds. Open a product and click on **Buy**.

## What you learned

- `useNotificationService()` sends a notification from any component: `success`, `info`, `warning`, `error`.
- The notifications are stored in the global state. `Notifications` displays them: add it once, in the layout.
- `topics` filters the notifications displayed by a `Notifications` component.

The **Notifications** guide describes the [options of a notification](../guides/notifications/send.md#configure-the-topics)
(time to live, persistence, maximal number per topic) and how to
[build your own display](../guides/notifications/display.md#with-your-own-component).

## Next step

In **[step 9](./09-error-handling.md)**, you handle the errors: the errors of the API and the errors of the rendering.
