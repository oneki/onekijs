---
title: Choose a state
description: When to use a local state, a global state or a service, and the rules of immutability.
sidebar_position: 3
---

# Choose a state

Oneki.js offers four ways to hold a state. They all use the same principles (an object state, updated through
functions that produce a new state with Immer), so you can move from one to the other when a component grows.

## Decision table

| You need | Use | Lifetime |
| -------- | --- | -------- |
| A few values of one component (a toggle, a field, a counter) | `useLocalState` (or React's `useState`) | The component |
| A state of one component with logic: several updates, API calls, debounce | A local service: `useLocalService` | The component |
| A value shared by several components or pages (a cart, preferences) | `useGlobalState` / `useGlobalProp` | The application |
| A shared state with logic: loading it from the API, business rules | A global service: `useGlobalService` | The application |

A few questions help to choose:

- **Is the value needed by another component that is not a child?** Global state. If only the children need it, a
  local state passed as props is enough.
- **Must the value survive a navigation?** A local state is lost when the page component is unmounted; the global
  state is kept until the page is reloaded.
- **Is there more than "set this value"?** As soon as you write a sequence (set loading, call the API, store the
  result, handle the error), put it in a service: the component stays a view, the logic can be reused and tested.

:::note
The data of the server is often better handled by the data fetching hooks (`useGet`, `useCollection`) or by
`useCache` than by a hand-written state: they handle the loading flag, the errors and the refresh.
:::

## Immutability

A state of Oneki.js is never modified in place. Each update produces a new object, which lets React (and React Redux)
detect the change with a simple comparison. Oneki.js uses [Immer](https://immerjs.github.io/immer/) to make it easy:

- **When you read a state** (`state` of `useLocalState`, the value of `useGlobalState`, `this.state` in a saga), you
  get a frozen object. Mutating it throws an error: create a new value instead.

  ```ts
  // ✗ throws: Cannot add property 1, object is not extensible
  cart.push(product);
  // ✓
  setCart([...cart, product]);
  ```

- **In a reducer of a service** (a method decorated with `@reducer`), `this.state` is an Immer draft: you write it as
  if it were mutable, and Oneki.js produces the new state from your changes.

  ```ts
  @reducer
  addToCart(product: Product): void {
    // allowed: this.state is a draft in a reducer
    this.state.cart.push(product);
    this.state.total += product.price;
  }
  ```

- **`setState(key, value)`** (local state) and **`setValue(value)`** (global state) replace the value at `key`: pass a
  new object or a new array.

## Related

- [Local state](./local-state.md)
- [Global state](./global-state.md)
- [Services](../services/introduction.md)
- [Tutorial, step 4: Global state](../../tutorial/04-global-state.md): a cart shared by the pages.
