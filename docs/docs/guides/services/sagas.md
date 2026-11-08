---
title: Sagas
description: Write asynchronous flows in services with @saga, choose how concurrent calls are handled, and call an API.
sidebar_position: 4
---

# Sagas

A saga is a method of a service that runs an asynchronous flow: call an API, wait, update the state several times.
It is a generator function (`*method()`) run by [Redux Saga](https://redux-saga.js.org): each `yield` waits for a
promise, a reducer, another saga or an effect.

```ts
@saga(SagaEffect.Latest)
*load(id: number) {
  yield this.setLoading(true);                         // a reducer
  const user: User = yield asyncGet(`/api/users/${id}`); // a promise
  yield this.setUser(user);
}
```

## Concurrent calls

The parameter of `@saga` says what happens when the saga is called while a previous call is still running:

| Effect | Behaviour | Typical use |
| ------ | --------- | ----------- |
| `SagaEffect.Latest` | A new call cancels the running one. Only the last call completes. | Search, load the details of the selected row. |
| `SagaEffect.Every` | Every call runs, in parallel. | Independent operations: send a notification, delete an item. |
| `SagaEffect.Leading` | A call made while one is running is ignored. | Submit a form (avoid double submissions). |
| `SagaEffect.Serial` (or `@saga()`) | One call at a time: a call made while one is running waits in a queue, and the calls run one after the other, in order. None is dropped. | Operations that must not overlap and not be lost: save successive edits, append to a log. |
| `SagaEffect.Debounce` | The saga runs once the calls stop for `delay` ms, with the arguments of the last call. | Search as you type. |
| `SagaEffect.Throttle` | The saga runs at most once every `delay` ms. | Save a draft, track the scroll. |

For example, a saga that takes 100 ms, called 5 times in a row: with `Serial` the 5 calls run one after the other
(the last one ends after 500 ms), with `Every` they run together (all end after 100 ms), with `Leading` only the first
one runs, with `Latest` only the last one completes.

```ts
@saga(SagaEffect.Serial)
*save(draft: Draft) {
  // a call made while a save is running starts when it ends: the saves never overlap and arrive in order
  yield asyncPut('/api/draft', draft);
}
```

`Debounce` and `Throttle` take a delay in milliseconds as second parameter (200 ms without it):

```ts
@saga(SagaEffect.Debounce, 300)
*search(text: string) { ... }
```

The delay can also be read from the settings or from the initial state of the service, with a string that starts with
`settings.` or `state.`. The third parameter is the delay used when the key is not defined (200 ms by default):

```ts
// the setting search.debounceMs, or 200 ms if it is not defined
@saga(SagaEffect.Debounce, 'settings.search.debounceMs', 200)
*search(text: string) { ... }
```

The value is read once, when the service is created.

## The result of a saga

Called from a component, a saga returns a `Promise` of the value it returns. The promise is rejected if the saga
throws an error:

```tsx title="src/modules/orders/OrderForm.tsx"
import { useLocalService } from 'onekijs';
import { OrderService } from './OrderService';

export default function OrderForm() {
  const [state, orderService] = useLocalService(OrderService, { submitting: false });
  const onSubmit = async () => {
    try {
      // TypeScript types a saga as a generator: cast its result
      const orderId = (await orderService.submit({ productId: 1 })) as unknown as number;
      console.log('order created', orderId);
    } catch (e) {
      console.error('the order failed', e);
    }
  };
  return (
    <button onClick={onSubmit} disabled={state.submitting}>
      Order
    </button>
  );
}
```

Each call gets its own promise: with `Serial`, the promise of a queued call settles when that call has run (after
the calls made before it). A call cancelled by `Latest`, or ignored by `Leading`, `Debounce` or `Throttle`, returns a
promise that never settles: don't wait for it.

:::tip
An error thrown by a saga that nobody catches ends up as an unhandled promise rejection: `<App>` sends it as an
`error` notification. See [error handling](../error-handling/error-callbacks.md).
:::

## Call an API

`asyncGet`, `asyncPost`, `asyncPut`, `asyncPatch` and `asyncDelete` send a request with `fetch` and return a promise of
the response body (parsed as JSON, or as text if it is not JSON). Yield them in a saga:

```ts title="src/modules/products/ProductService.ts"
import {
  asyncDelete,
  asyncGet,
  asyncPost,
  DefaultGlobalService,
  HTTPError,
  reducer,
  saga,
  SagaEffect,
  service,
} from 'onekijs';

interface Product {
  id: number;
  name: string;
}

@service
export class ProductService extends DefaultGlobalService {
  @reducer
  setProducts(products: Product[]): void {
    this.state.products = products;
  }

  @saga(SagaEffect.Latest)
  *load() {
    const products: Product[] = yield asyncGet('/api/products', { query: { sort: 'name' } });
    yield this.setProducts(products);
  }

  @saga(SagaEffect.Every)
  *create(product: Omit<Product, 'id'>) {
    const created: Product = yield asyncPost('/api/products', product);
    yield this.load();
    return created;
  }

  @saga(SagaEffect.Every)
  *remove(id: number) {
    try {
      yield asyncDelete(`/api/products/${id}`, { headers: { 'X-Reason': 'cleanup' } });
    } catch (e) {
      if (e instanceof HTTPError && e.code === 404) return; // already deleted
      throw e;
    }
    yield this.load();
  }
}
```

| Function | Signature |
| -------- | --------- |
| `asyncGet` | `asyncGet(url, options?)` |
| `asyncDelete` | `asyncDelete(url, options?)` |
| `asyncPost` | `asyncPost(url, body?, options?)` |
| `asyncPut` | `asyncPut(url, body?, options?)` |
| `asyncPatch` | `asyncPatch(url, body?, options?)` |
| `asyncHttp` | `asyncHttp(url, method, body?, options?)` |

- The body is sent as JSON (`Content-Type: application/json` by default), or as a form if you set the header
  `Content-Type: application/x-www-form-urlencoded`.
- `options`: `headers`, `query` (added to the URL), `params` (replaces `:name` in the URL), `auth` (`{ token }` adds a
  `Authorization: Bearer` header, `{ basic: { user, password } }` a basic one), and the options of `fetch()`
  (`credentials`, `mode`, `signal`, ...).
- A response that is not 2xx throws an `HTTPError`: its `code` is the HTTP status, its `message` the `message` of the
  JSON body (or the text of the body), its `payload` the JSON body.
- The URL is used as is: it is not prefixed by the setting `server.baseUrl`. Build it from the settings if needed
  (`` `${this.context.settings.server.baseUrl}/products` ``).

## Effects of Redux Saga

A saga can yield any effect of Redux Saga: `call`, `delay`, `fork`, `all`, `race`... Add `redux-saga` to the
dependencies of your application to import them (it is already installed with Oneki.js):

```ts title="src/modules/dashboard/DashboardService.ts"
import { asyncGet, DefaultLocalService, reducer, saga, SagaEffect, service } from 'onekijs';
import { all, call, delay } from 'redux-saga/effects';

interface DashboardState {
  users?: unknown;
  products?: unknown;
}

@service
export class DashboardService extends DefaultLocalService<DashboardState> {
  @reducer
  setData(users: unknown, products: unknown): void {
    this.state.users = users;
    this.state.products = products;
  }

  @saga(SagaEffect.Latest)
  *refreshForever() {
    while (true) {
      // two requests in parallel
      const [users, products]: unknown[] = yield all([call(asyncGet, '/api/users'), call(asyncGet, '/api/products')]);
      yield this.setData(users, products);
      yield delay(10000);
    }
  }
}
```

The saga is cancelled when the component of the local service is unmounted, which stops the loop. For a simple wait,
`sleep(ms)` from `onekijs` returns a promise: `yield sleep(500)`.

## Without decorators

Each decorator has a function form. Assign the result to a property of the class, and call `service(Class)` after the
class instead of `@service`. You don't need any configuration of the decorators.

| Decorator | Function form |
| --------- | ------------- |
| `@service` | `service(MyService)` |
| `@reducer` | `asReducer(function (this: MyService, ...args) { ... })` |
| `@saga(SagaEffect.Latest)` | `latest(function* (this: MyService, ...args) { ... })` |
| `@saga(SagaEffect.Every)` | `every(function* (...) { ... })` |
| `@saga(SagaEffect.Leading)` | `leading(function* (...) { ... })` |
| `@saga(SagaEffect.Serial)` | `serial(function* (...) { ... })` |
| `@saga(SagaEffect.Debounce, delay)` | `debounce(function* (...) { ... }, delay)` |
| `@saga(SagaEffect.Throttle, delay)` | `throttle(function* (...) { ... }, delay)` |

Use `function` and `function*`, not arrow functions: the methods are called with `this` bound to the service.

```tsx live
import { asReducer, asyncGet, debounce, DefaultLocalService, service, useLocalService } from 'onekijs';

type Country = { id: number; name: string };
type SearchState = { requests: number; results: Country[] };

class CountrySearchService extends DefaultLocalService<SearchState> {
  setResults = asReducer(function (this: CountrySearchService, results: Country[]) {
    this.state.results = results;
    this.state.requests++;
  });

  // runs 300 ms after the last keystroke
  search = debounce(function* (this: CountrySearchService, text: string) {
    const response: { data: Country[] } = yield asyncGet(`/api/countries?search=${encodeURIComponent(text)}`);
    yield this.setResults(response.data);
  }, 300);
}
service(CountrySearchService);

export default function SearchExample() {
  const [state, searchService] = useLocalService(CountrySearchService, { requests: 0, results: [] } as SearchState);
  return (
    <div>
      <input placeholder="Type a country" onChange={(e) => searchService.search(e.target.value)} />
      <p>Requests sent: {state.requests}</p>
      <ul>
        {state.results.slice(0, 5).map((country) => (
          <li key={country.id}>{country.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

## Related

- [Local services](./local-services.md)
- [Global services](./global-services.md)
- [Errors](../error-handling/errors.md): `HTTPError` and `BasicError`
- [Tutorial, step 11: Services](../../tutorial/11-services.md): sagas that save a cart on the server.
