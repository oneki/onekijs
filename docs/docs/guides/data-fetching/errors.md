---
title: Errors
description: How a failed request is reported - HTTPError, the onError callback of the hooks and the default error notification.
sidebar_position: 5
---

# Errors

A request fails when the network is down or when the server answers with a status that is not 2xx. This page explains
what you receive and where.

## HTTPError

When the server answers with an error status, Oneki.js throws an `HTTPError`:

| Property | Value |
| -------- | ----- |
| `code` | The HTTP status (`404`, `500`, ...). |
| `message` | The `message` property of the JSON body, or the text of the body, or the standard name of the status (`Not Found`). |
| `payload` | The JSON body of the response (`{}` if the body is not JSON). |

You receive it as is when you call an async helper:

```tsx live height=200
import { useEffect, useState } from 'react';
import { asyncGet, HTTPError } from 'onekijs';

export default function Example() {
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    asyncGet('/api/users/9999')
      .then((user) => setMessage(user.firstname))
      .catch((error) => {
        if (error instanceof HTTPError && error.code === 404) {
          setMessage(`Not found (${error.message})`);
        } else {
          setMessage(`Unexpected error: ${error.message}`);
        }
      });
  }, []);

  return <p>{message}</p>;
}
```

`HTTPError` extends `DefaultBasicError` (an `Error` with `code` and `payload`). You can throw it from your own code
too: `throw new HTTPError(403, 'Forbidden')`.

## onError in the hooks

The hooks (`useGet`, `usePost`, ...) never throw in your component: pass an `onError` callback. It receives the error
and the application context. Instead of a function, `onError` can be a route to navigate to.

```tsx title="src/pages/order.tsx"
import { useGet, useNotificationService, usePost } from 'onekijs';

export default function OrderPage() {
  const notificationService = useNotificationService();
  // display the error as a notification
  const [user] = useGet('/api/users/1', {
    onError: (error) => notificationService.error(error.message),
  });
  // navigate to the /error page
  const [post] = usePost('/api/orders', { onError: '/error' });

  return <button onClick={() => post({ user: user?.id })}>Order</button>;
}
```

:::caution
In the current version, the error given to the `onError` callback of the hooks is a copy that keeps the `message`
only: its `code` is the name of the error (`'Error'`), not the HTTP status, and its `payload` does not contain the body
of the response. If you need the status, send the request with an [async helper](./async-helpers.md) in a
`try / catch`.
:::

## Without onError

If a hook has no `onError`:

- `loading` becomes `false` and the data of `useGet` keeps its previous value;
- the error is thrown in a promise that nobody catches. `<App>` listens to the unhandled promise rejections and sends
  them to the notification service as an error notification. If your application displays the notifications (see
  [Display notifications](../notifications/display.md)), the user sees the message;
- in development, the error is also logged in the console (`Fetch error`).

So an application that displays its notifications has a sensible default; add `onError` where you want a specific
behaviour.

## Errors of the collections

A collection reports its errors with `onFetchError` (the collection option) and with its status: `collection.status`
is `error`. See [Remote collections](../collections/remote.md#errors).

## Related

- [Async helpers](./async-helpers.md)
- The Error handling guide: [error boundaries](../error-handling/error-boundary.md) and
  [error callbacks](../error-handling/error-callbacks.md).
- The Notifications guide: [display the error notifications](../notifications/display.md).
- [Tutorial, step 9: Error handling](../../tutorial/09-error-handling.md): handle the errors of the API.
