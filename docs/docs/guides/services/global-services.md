---
title: Global services
description: Hold a shared state and its logic in a global service, a singleton connected to the global state.
sidebar_position: 3
---

# Global services

A global service holds a state shared by the whole application, and the logic that changes it. There is **one**
instance for the application, created the first time a component asks for it. Its reducers write in the global state
(the Redux store), so any component can read the result with `useGlobalProp` or `useGlobalState`.

Use a global service for a cart, the profile of the user, reference data loaded once, a business flow used by several
pages. Oneki.js itself is built with global services: `NotificationService`, `AuthService`, `I18nService`.

## Create a global service

Extend `DefaultGlobalService` and decorate the class with `@service`:

```ts title="src/modules/cart/CartService.ts"
import { asyncPost, DefaultGlobalService, reducer, saga, SagaEffect, service } from 'onekijs';

export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface CartState {
  cart: {
    products: Product[];
    saving: boolean;
  };
}

@service
export class CartService extends DefaultGlobalService<CartState> {
  @reducer
  add(product: Product): void {
    // this.state is the whole global state: write under your own key
    this.state.cart = this.state.cart ?? { products: [], saving: false };
    this.state.cart.products.push(product);
  }

  @reducer
  clear(): void {
    this.state.cart = { products: [], saving: false };
  }

  @reducer
  setSaving(saving: boolean): void {
    this.state.cart.saving = saving;
  }

  @saga(SagaEffect.Leading)
  *checkout() {
    yield this.setSaving(true);
    try {
      yield asyncPost('/api/orders', { products: this.state.cart.products });
      yield this.clear();
    } finally {
      yield this.setSaving(false);
    }
  }
}
```

`useGlobalService(ServiceClass)` returns the instance. Read the state with the global state hooks:

```tsx title="src/modules/cart/CartButton.tsx"
import { useGlobalProp, useGlobalService } from 'onekijs';
import { CartService, type Product } from './CartService';

export default function CartButton() {
  const cartService = useGlobalService(CartService);
  const products = useGlobalProp<Product[]>('cart.products', []);
  const saving = useGlobalProp<boolean>('cart.saving', false);
  return (
    <button onClick={() => cartService.checkout()} disabled={saving || products.length === 0}>
      Checkout ({products.length})
    </button>
  );
}
```

:::info The state of a global service is the global state
`this.state` of a global service is the **whole** global state, not a part of it: every global service reads and
writes the same object. Put the data of each service under its own top-level key (`cart`, `products`, ...) and don't
use the keys of Oneki.js (`auth`, `i18n`, `notifications`, `oneki`).
:::

## Try it

The same idea with the function forms of the decorators (the playground cannot compile decorators). The two
components share the state through the service and the global state.

```tsx live
import { asReducer, DefaultGlobalService, service, useGlobalProp, useGlobalService } from 'onekijs';

type Product = { name: string; price: number };

class CartService extends DefaultGlobalService {
  add = asReducer(function (this: CartService, product: Product) {
    this.state.cart = this.state.cart ?? [];
    this.state.cart.push(product);
  });

  clear = asReducer(function (this: CartService) {
    this.state.cart = [];
  });
}
service(CartService);

const products: Product[] = [
  { name: 'Phone XL', price: 799 },
  { name: 'Smartwatch', price: 249 },
];

const Shop = () => {
  const cartService = useGlobalService(CartService);
  return (
    <div>
      {products.map((product) => (
        <button key={product.name} style={{ marginRight: 8 }} onClick={() => cartService.add(product)}>
          Add {product.name}
        </button>
      ))}
      <button onClick={() => cartService.clear()}>Clear</button>
    </div>
  );
};

const CartSummary = () => {
  const cart = useGlobalProp<Product[]>('cart', []);
  const total = cart.reduce((sum, product) => sum + product.price, 0);
  return (
    <p>
      {cart.length} product(s), total: {total} €
    </p>
  );
};

export default function CartExample() {
  return (
    <div>
      <Shop />
      <CartSummary />
    </div>
  );
}
```

## Lifecycle

- The instance is created the first time `useGlobalService` (or `inject`) asks for it, then reused everywhere.
- Its reducers are added to the Redux store and its sagas are started when it is created. They are never stopped: a
  saga of a global service keeps running when the component that started it is unmounted.
- `init()`, if present, is called once at creation. `NotificationService` uses it to listen to the route changes.

## A store-wide loading flag

Global services also work with a custom Redux store and an initial state (from `examples/cra-app-custom-store`):

```ts title="src/LoadingService.ts"
import { DefaultGlobalService, reducer, saga, SagaEffect, service, sleep } from 'onekijs';

export interface LoadingState {
  loading: boolean;
}

@service
export class LoadingService extends DefaultGlobalService<LoadingState> {
  @reducer
  setLoading(loading: boolean): void {
    this.state.loading = loading;
  }

  @saga(SagaEffect.Latest)
  *load() {
    yield this.setLoading(true);
    yield sleep(this.context.settings.loadingDelay);
    yield this.setLoading(false);
  }
}
```

```tsx title="src/main.tsx"
import { App, createReduxStore, useGlobalProp, useGlobalService } from 'onekijs';
import { createRoot } from 'react-dom/client';
import { LoadingService, type LoadingState } from './LoadingService';

const Main = () => {
  const loadingService = useGlobalService(LoadingService);
  const loading = useGlobalProp<boolean>('loading', false);
  return (
    <button onClick={() => loadingService.load()} disabled={loading}>
      {loading ? 'Loading' : 'Load'}
    </button>
  );
};

const initialState: LoadingState = { loading: false };
const store = createReduxStore(initialState);

createRoot(document.getElementById('root')!).render(
  <App settings={{ loadingDelay: 1500 }} store={store}>
    <Main />
  </App>,
);
```

## API

### useGlobalService

```ts
const service = useGlobalService<T extends DefaultGlobalService>(ServiceClass: Class<T>): T;
```

Returns the instance of the service (the same one everywhere). `useReduxService` is an alias.

### DefaultGlobalService

| Member | Description |
| ------ | ----------- |
| `state` | The whole global state. A draft in a reducer, read-only elsewhere. |
| `context` | `{ router, settings, store, i18n }`. |
| `init()` | Optional. Called once, when the service is created. |

## Related

- [Global state](../state-management/global-state.md)
- [Sagas](./sagas.md)
- [Dependency injection](./dependency-injection.md)
- [Tutorial, step 11: Services](../../tutorial/11-services.md): a cart service with reducers and sagas.
