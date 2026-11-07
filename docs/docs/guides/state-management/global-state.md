---
title: Global state
description: Share a state between components with useGlobalState, useGlobalProp, useGlobalSelector and useGlobalModifier.
sidebar_position: 2
---

# Global state

The global state is shared by the whole application: a value written by one component is read by every other
component, wherever it is in the tree. It is kept while the user navigates between pages (it is lost when the page is
reloaded). Use it for the cart of a shop, the preferences of the user, the result of a search reused by several pages.

Under the hood, the global state is a Redux store: you don't write actions or reducers, the hooks below do it.

## Read and write a value

`useGlobalState(key, defaultValue)` returns the value at `key` and a function that sets it, like `useState` but
shared. Every component that uses the same key re-renders when the value changes.

```tsx live
import { useGlobalProp, useGlobalState } from 'onekijs';

const products = ['Phone XL', 'Phone Mini', 'Tablet Pro'];

const ProductList = () => {
  const [cart, setCart] = useGlobalState<string[]>('cart', []);
  return (
    <ul>
      {products.map((product) => (
        <li key={product}>
          {product} <button onClick={() => setCart([...cart, product])}>Add to cart</button>
        </li>
      ))}
    </ul>
  );
};

// another component, elsewhere in the tree: it only reads the value
const CartSummary = () => {
  const cart = useGlobalProp<string[]>('cart', []);
  return <p>Cart: {cart.length === 0 ? 'empty' : cart.join(', ')}</p>;
};

export default function GlobalStateExample() {
  return (
    <div>
      <CartSummary />
      <ProductList />
    </div>
  );
}
```

- `useGlobalProp(key, defaultValue)` only reads the value.
- The key is a path: `'user.preferences.theme'` reads or writes a nested property, `'cart.0'` the first element of an
  array. The objects on the path are created if they don't exist.
- `defaultValue` is returned while the key is not defined. It is not written in the global state.

## Compute a value from the state

`useGlobalSelector(selector, defaultValue)` returns the result of a function of the whole global state. The component
re-renders only when the result changes. Return a primitive or an object that is already in the state: a selector
that creates a new object or array on each call re-renders the component on every change of the global state.

```tsx live
import { useGlobalModifier, useGlobalSelector } from 'onekijs';

type Item = { name: string; price: number };

const CartTotal = () => {
  const total = useGlobalSelector<number>(
    (state: any) => (state.order?.items ?? []).reduce((sum: number, item: Item) => sum + item.price, 0),
    0,
  );
  return <p>Total: {total} €</p>;
};

const Actions = () => {
  // a function that writes any key of the global state
  const setGlobalState = useGlobalModifier();
  return (
    <div>
      <button
        onClick={() =>
          setGlobalState('order.items', [
            { name: 'Phone XL', price: 799 },
            { name: 'Smartwatch', price: 249 },
          ])
        }
      >
        Fill the order
      </button>{' '}
      <button onClick={() => setGlobalState('order.items', [])}>Clear</button>
    </div>
  );
};

export default function SelectorExample() {
  return (
    <div>
      <CartTotal />
      <Actions />
    </div>
  );
}
```

`useGlobalModifier()` returns a `(key, value) => void` function that writes any key: use it when a component writes
several keys, or keys that it does not read.

## Initialize the global state

The global state starts with the `initialState` prop of `<App>` (an object, or a `Promise` of an object):

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';

const initialState = {
  cart: [],
  preferences: { theme: 'light' },
};

createRoot(document.getElementById('root')!).render(
  <App initialState={initialState}>
    <HomePage />
  </App>,
);
```

## Keys used by Oneki.js

Oneki.js stores its own data in the global state. Don't write these keys yourself:

| Key | Content |
| --- | ------- |
| `auth` | The tokens and the security context of the logged-in users. |
| `i18n` | The locale and the translations. |
| `notifications` | The notifications, by topic. |
| `oneki` | The cache of `useCache`. |
| `logLevel` | The log level, when it is set (you can write it, see [logging](../application/logging.md)). |

Your global services also write in the global state: choose a top-level key per feature (`cart`, `products`,
`preferences`) to avoid collisions.

## API

### useGlobalState

```ts
const [value, setValue] = useGlobalState<T>(key: string, defaultValue?: T);
```

`setValue(newValue)` writes `newValue` at `key`. Every component that reads the key re-renders.

### useGlobalProp

```ts
const value = useGlobalProp<T>(key: string, defaultValue?: T);
```

Returns the value at `key`, or `defaultValue` when it is `undefined`.

### useGlobalSelector

```ts
const value = useGlobalSelector<T>(selector: (state: unknown) => unknown, defaultValue?: T);
```

Returns the result of `selector(globalState)`, or `defaultValue` when it is `undefined`. It is the `useSelector` hook of
React Redux.

### useGlobalModifier

```ts
const setGlobalState: (key: string, value: unknown) => void = useGlobalModifier();
```

Returns a function that writes `value` at the path `key`.

## Related

- [Local state](./local-state.md)
- [Choose a state](./choose.md)
- [Global services](../services/global-services.md): the global state with reducers and sagas
- [Tutorial, step 4: Global state](../../tutorial/04-global-state.md): a cart shared by the pages.
