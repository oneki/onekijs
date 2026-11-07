---
title: Error callbacks
description: Handle the errors of the hooks with onError and onSuccess, and what happens to the errors nobody handles.
sidebar_position: 2
---

# Error callbacks

The hooks of Oneki.js that run an asynchronous operation (`useGet`, `usePost`, `usePut`, `usePatch`, `useDelete`,
`useSecureGet`, ..., `useLogin`, `useLogout`) accept two callbacks: `onError`, called when the operation fails, and
`onSuccess`, called when it succeeds.

## A function or a route

A callback is either a function or a route:

- a **function** receives the result (or the error) and the application context (`router`, `settings`, `store`,
  `i18n`);
- a **string** is a route: the user is sent to this route.

```tsx live
import { useGet, useLocalState } from 'onekijs';

type User = { id: number; firstname: string; lastname: string };

export default function UserPage() {
  const [state, setState] = useLocalState({ error: '' });
  const [user, loading] = useGet<User>('/api/users/999', {
    // a function: (error, context) => void
    onError: (error) => setState('error', error.message),
  });
  if (loading) return <p>Loading...</p>;
  if (state.error) return <p>Cannot load the user: {state.error}</p>;
  return (
    <p>
      {user?.firstname} {user?.lastname}
    </p>
  );
}
```

```tsx title="src/pages/products/new.tsx"
import { usePost, useNotificationService } from 'onekijs';

export default function NewProductPage() {
  const notificationService = useNotificationService();
  const [create, submitting] = usePost('/api/products', {
    // a route: navigate to the list once the product is created
    onSuccess: '/products',
    // a function that uses the context
    onError: (error, { router }) => {
      notificationService.error({ message: `The product was not created: ${error.message}` });
      router.push('/products');
    },
  });
  return (
    <button disabled={submitting} onClick={() => create({ name: 'Phone XL' })}>
      Create
    </button>
  );
}
```

:::caution
The callbacks are read on the first render only: a callback that changes later is ignored. Read the values that
change (a state, a prop) from a ref or from the global state, not from the closure.
:::

:::note
The error given to `onError` by the data fetching hooks keeps the `message` of the error, but not the HTTP status:
its `code` is `'Error'` and its `payload` contains the stack. To read the status, let the promise reject and catch it
(see below), or call the API from a saga (`asyncGet` throws an `HTTPError` with the status in `code`).
:::

## Without onError

When you don't pass `onError`, the error is not swallowed: it is thrown again.

- With `usePost`, `usePut` and `usePatch`, the function you call returns a promise that is rejected with
  the error (an `HTTPError`, whose `code` is the HTTP status). Catch it where you call the function:

  ```tsx title="src/pages/signup.tsx"
  import { HTTPError, usePost } from 'onekijs';

  export default function SignupPage() {
    const [signup] = usePost<{ username: string }>('/api/users');
    const onClick = async () => {
      try {
        await signup({ username: 'ada' });
      } catch (e) {
        if (e instanceof HTTPError && e.code === 409) {
          window.alert('This username is already taken');
        } else {
          throw e;
        }
      }
    };
    return <button onClick={onClick}>Sign up</button>;
  }
  ```

- With `useGet`, `useDelete` and `useCache`, nobody can catch it.

An error that nobody catches becomes an unhandled promise rejection. `<App>` listens to them: it logs the error in the
console and sends it as an **`error` notification** (the payload is the error). So, if you display the notifications
(see [display notifications](../notifications/display.md)), the user sees the message of every error you did not
handle.

The same applies to a saga called from a component: its promise is rejected if the saga throws.

## Write a hook that accepts callbacks

`useErrorCallback(onError, defaultOnError?)` and `useSuccessCallback(onSuccess, defaultOnSuccess?)` turn an
`AppErrorCallback` / `AppSuccessCallback` (a function or a route) into a plain function, with a default when the
caller gives none. Use them to offer the same API in your own hooks:

```ts title="src/modules/cart/useCheckout.ts"
import {
  useErrorCallback,
  useGlobalService,
  useNotificationService,
  useSuccessCallback,
  type AppErrorCallback,
  type AppSuccessCallback,
  type DefaultBasicError,
} from 'onekijs';
import { CartService } from './CartService';

export interface CheckoutOptions {
  onError?: AppErrorCallback;
  onSuccess?: AppSuccessCallback;
}

export const useCheckout = (options: CheckoutOptions = {}) => {
  const cartService = useGlobalService(CartService);
  const notificationService = useNotificationService();
  // by default, an error is sent as a notification
  const onError = useErrorCallback(options.onError, (error) => notificationService.error(error));
  const onSuccess = useSuccessCallback(options.onSuccess);

  return async () => {
    try {
      const result = await cartService.checkout();
      onSuccess?.(result);
    } catch (e) {
      onError?.(e as DefaultBasicError);
    }
  };
};
```

```tsx title="src/pages/cart.tsx"
import { useCheckout } from '../modules/cart/useCheckout';

export default function CartPage() {
  // the user is sent to /thank-you once the order is sent
  const checkout = useCheckout({ onSuccess: '/thank-you' });
  return <button onClick={checkout}>Checkout</button>;
}
```

## API

### Types

```ts
type AppResultCallback<T> = string | ((result: T, context: AppContext) => void);
type AppErrorCallback<E extends BasicError = DefaultBasicError> = AppResultCallback<E>;
type AppSuccessCallback<T = any> = AppResultCallback<T>;
```

### useErrorCallback

```ts
const onError: ((error: E) => void) | undefined = useErrorCallback(callback?: AppErrorCallback, defaultCallback?: AppErrorCallback);
```

Returns a function that calls `callback` (or navigates to it if it is a string), else `defaultCallback`, else
`undefined`. The callbacks are read on the first render.

### useSuccessCallback

```ts
const onSuccess: ((result: T) => void) | undefined = useSuccessCallback(callback?: AppSuccessCallback, defaultCallback?: AppSuccessCallback);
```

The same, for a success.

## Related

- [Error boundary](./error-boundary.md)
- [Errors](./errors.md): `BasicError`, `DefaultBasicError` and `HTTPError`
- [Notifications](../notifications/send.md)
- [Errors of the data fetching hooks](../data-fetching/errors.md)
- [Tutorial, step 9: Error handling](../../tutorial/09-error-handling.md#handle-the-errors-of-the-api): the errors
  of the API.
