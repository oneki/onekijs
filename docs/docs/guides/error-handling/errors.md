---
title: Errors
description: The error classes of Oneki.js, BasicError, DefaultBasicError and HTTPError, and how to throw your own.
sidebar_position: 3
---

# Errors

The errors of Oneki.js share one shape, `BasicError`: a `message`, a `code` and a `payload`. The API calls throw an
`HTTPError`, and you can throw your own errors with `DefaultBasicError`, so the code that handles them (an `onError`
callback, a `catch` in a saga, the error notifications) treats them the same way.

## BasicError

`BasicError` is the interface of the errors. It extends `Error`:

| Property | Type | Description |
| -------- | ---- | ----------- |
| `message` | `string` | The message, for the user or the logs. |
| `code` | `string \| number` | A code that identifies the error: the HTTP status for an `HTTPError`. |
| `payload` | `object` | Extra data: the body of the response for an `HTTPError`. |

## HTTPError

`asyncGet`, `asyncPost`, ... throw an `HTTPError` when the server answers with a status that is not 2xx. The data
fetching hooks give it to their `onError` callback (without `onError`, the promise returned by `usePost`, `usePut` and
`usePatch` is rejected with it):

- `code`: the HTTP status (`404`, `500`, ...);
- `message`: the `message` property of the JSON body, or the text of the body if it is not JSON;
- `payload`: the JSON body.

```ts title="src/modules/users/UserService.ts"
import { asyncGet, DefaultLocalService, HTTPError, reducer, saga, SagaEffect, service } from 'onekijs';

interface UserState {
  user?: { name: string };
  notFound: boolean;
}

@service
export class UserService extends DefaultLocalService<UserState> {
  @reducer
  setUser(user?: { name: string }): void {
    this.state.user = user;
    this.state.notFound = user === undefined;
  }

  @saga(SagaEffect.Latest)
  *load(id: number) {
    try {
      const user: { name: string } = yield asyncGet(`/api/users/${id}`);
      yield this.setUser(user);
    } catch (e) {
      if (e instanceof HTTPError && e.code === 404) {
        yield this.setUser(undefined);
      } else {
        // not expected: let it reach the caller (and the error notifications)
        throw e;
      }
    }
  }
}
```

You can also throw an `HTTPError` yourself: `new HTTPError(code, message?, payload?)`. Without a message, the message
is the name of the status (`new HTTPError(404).message` is `'Not Found'`).

## Throw your own errors

`DefaultBasicError` is the class that implements `BasicError`: `new DefaultBasicError(message, code?, payload?)`. The
`code` is `'default'` when you don't give one.

```ts title="src/modules/cart/CartService.ts"
import { DefaultBasicError, DefaultGlobalService, reducer, saga, SagaEffect, service } from 'onekijs';

interface Product {
  id: number;
  stock: number;
}

@service
export class CartService extends DefaultGlobalService {
  @reducer
  addProduct(product: Product): void {
    this.state.cart = [...(this.state.cart ?? []), product];
  }

  @saga(SagaEffect.Every)
  *add(product: Product) {
    if (product.stock === 0) {
      throw new DefaultBasicError('This product is out of stock', 'out_of_stock', { productId: product.id });
    }
    yield this.addProduct(product);
  }
}
```

```tsx title="src/modules/cart/AddToCartButton.tsx"
import { DefaultBasicError, useGlobalService } from 'onekijs';
import { CartService } from './CartService';

export default function AddToCartButton({ product }: { product: { id: number; stock: number } }) {
  const cartService = useGlobalService(CartService);
  const onClick = async () => {
    try {
      await cartService.add(product);
    } catch (e) {
      if (e instanceof DefaultBasicError && e.code === 'out_of_stock') {
        window.alert(e.message);
      } else {
        throw e;
      }
    }
  };
  return <button onClick={onClick}>Add to cart</button>;
}
```

`DefaultBasicError.of(value)` converts any value to a `BasicError`:

| Value | Result |
| ----- | ------ |
| A `DefaultBasicError` (including an `HTTPError`) | The error itself, with its `code` and its `payload` |
| Another `Error` | `message` of the error, `code` = the `name` of the error (`'Error'`, `'TypeError'`...), `payload` = `{ stack }` |
| A plain object `{ message, code, payload }` | A `DefaultBasicError` with these values |
| Anything else | `message` = `'Unexpected exception'`, `code` = `'unexpected'`, `payload` = `{ original: value }` |

## API

| Class | Constructor | Description |
| ----- | ----------- | ----------- |
| `DefaultBasicError` | `new DefaultBasicError(message: string, code?: string \| number, payload?: object)` | The base error class. `code` defaults to `'default'`, `payload` to `{}`. |
| `HTTPError` | `new HTTPError(code: string \| number, message?: string, payload?: object)` | An error of an HTTP request. Extends `DefaultBasicError`. |

`BasicError` (the interface) and `ErrorCallback` (`(error: BasicError) => void`) are exported as types.

## Related

- [Error callbacks](./error-callbacks.md)
- [Error boundary](./error-boundary.md)
- [Sagas](../services/sagas.md#call-an-api)
