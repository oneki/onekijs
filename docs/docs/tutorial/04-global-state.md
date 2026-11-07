---
title: 4. Global state
description: Add a cart to the shop and share it between the pages with the global state of Oneki.js.
sidebar_position: 4
---

# 4. Global state

In this step, you add a cart. The details page adds products to it, the cart page lists them and the header displays
their number: three components share the same data. You store it in the **[global state](../guides/state-management/global-state.md)** of the application.

## What you will build

![The cart](/img/tutorial/step04.png)

- A **Buy** button on the details page adds the product to the cart.
- The header displays the number of items in the cart, and links to the cart page.
- The cart page lists the products in a table, with the total, and a button to empty the cart.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step04-global-state) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step04-global-state)

## Concepts

- **Global state**: an object shared by the whole application, created by `<App>`. Any component can read a property
  of it and is rendered again when this property changes. It is a [Redux](https://redux.js.org) store, but you
  don't need to know Redux: Oneki.js hides it.
- **`useGlobalState(key, defaultValue)`** returns the value of a property of the global state and a function to
  change it, like `useState` of React.
- **`useGlobalProp(key, defaultValue)`** only reads a property.
- The global state is **[immutable](../guides/state-management/choose.md#immutability)**: you never modify a value, you replace it with a new one.

## The cart

The cart is stored in the global state under the key `cart`: an array of items. A constant holds the key, so it is
written only once.

```ts title="src/data/cart.ts"
import type { Product } from './products';

// The key of the cart in the global state
export const CART_KEY = 'cart';

export interface CartItem {
  id: number; // the id of the product
  name: string;
  price: number;
  quantity: number;
}

// The global state is immutable: this function returns a new cart and never modifies the current one
export function addToCart(cart: CartItem[], product: Product): CartItem[] {
  if (cart.some((item) => item.id === product.id)) {
    return cart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
  }
  return [...cart, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
}
```

`addToCart` returns a new array: the current cart is never modified. The values of the global state are frozen: a
`cart.push(...)` would throw an error.

## Add a product to the cart

The details page reads the cart with `useGlobalState` and replaces it when the user clicks on **Buy**:

```tsx title="src/pages/ProductDetailsPage.tsx" {1-2,4,11-12,27-29}
import { Link, useGlobalState, useParams } from 'onekijs';
import { Button, Card } from 'onekijs-ui';
import PageTitle from '../components/PageTitle';
import { addToCart, CART_KEY, type CartItem } from '../data/cart';
import { products } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  // The cart is read from the global state (an empty cart if it is not there yet)
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const product = products.find((p) => p.id === Number(productId));

  if (!product) {
    return <p>This product does not exist.</p>;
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

## Display the number of items

The header only reads the cart: it uses `useGlobalProp`. It is rendered again every time the cart changes.

```tsx title="src/components/TopBar.tsx" {1-13,15,27-29,33,35-36,41-43,52-54}
import { Link, useGlobalProp } from 'onekijs';
import {
  alignItems,
  backgroundColor,
  color,
  DashboardToggler,
  display,
  fontSize,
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
`;

export default function TopBar() {
  // useGlobalProp only reads the global state: the component is rendered again when the cart changes
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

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
    </Header>
  );
}
```

## The cart page

The cart page lists the items in a [`Table`](/ui/components/table) of Oneki UI. `dataSource` is the array of rows (each row needs a unique
`id`), `columns` the columns to display: the `id` of a column is the property of the row it displays. The sorting and
the filters of the table are not needed here.

```tsx title="src/pages/CartPage.tsx"
import { Link, useGlobalState } from 'onekijs';
import { Button, Table } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import { formatPrice } from '../utils/format';

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
`;

export default function CartPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);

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
      </Summary>
    </>
  );
}
```

`setCart([])` empties the cart: the table, the total and the header are updated at once.

Add the route of the page:

```tsx title="src/routes.tsx" {3,14}
import { Navigate, Route, Routes } from 'onekijs';
import AppLayout from './layouts/AppLayout';
import CartPage from './pages/CartPage';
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
      </Route>
    </Routes>
  );
}
```

and a link in the navigation:

```tsx title="src/components/SideNav.tsx" {32-34}
import { Link } from 'onekijs';
import { backgroundColor, borderLeftColor, borderLeftWidth, color, display, paddingX, paddingY } from 'onekijs-ui';
import styled from 'styled-components';

const Nav = styled.nav`
  ${paddingY('lg')}

  a {
    ${display('block')}
    ${paddingX('lg')}
    ${paddingY('sm')}
    ${color('dark')}
    ${borderLeftWidth(3)}
    border-left-style: solid;
    ${borderLeftColor('transparent')}
  }

  a.active {
    ${color('primary')}
    ${backgroundColor('lightest')}
    ${borderLeftColor('primary')}
  }
`;

export default function SideNav() {
  return (
    <Nav>
      {/* activeClassName is used when the URL starts with the href of the link */}
      <Link href="/products" activeClassName="active">
        Products
      </Link>
      <Link href="/cart" activeClassName="active">
        Cart
      </Link>
    </Nav>
  );
}
```

## Try it

Open a product, click on **Buy** twice: the header displays `Cart (2)`. Open the cart: the product is listed with a
quantity of 2. Navigate between the pages: the cart is kept.

Now reload the page: the cart is empty. The global state lives in the memory of the browser. In [step 11](./11-services.md), you save
the cart on the server.

## What you learned

- The global state is shared by all the components. `useGlobalState` reads and changes a property,
  `useGlobalProp` only reads it.
- The components that read a property are rendered again when it changes.
- The global state is immutable: build a new value instead of modifying the current one.
- `Table` displays an array of rows.

The **State management** guide explains the [local](../guides/state-management/local-state.md) and the
[global state](../guides/state-management/global-state.md), and [when to use which](../guides/state-management/choose.md).

## Next step

In **[step 5](./05-data.md)**, the products come from a REST API.
