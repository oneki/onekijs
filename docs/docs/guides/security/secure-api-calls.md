---
title: Secure API calls
description: Send the token of the logged-in user with your API calls with useSecureGet, useSecurePost and the other secure hooks.
sidebar_position: 8
---

# Secure API calls

When the IDP returns a token, your API expects it in every request. The secure hooks (`useSecureGet`, `useSecurePost`,
`useSecurePut`, `useSecurePatch`, `useSecureDelete`) work like `useGet`, `usePost`, ... and add the token of the
logged-in user to the request.

## Send the token

```tsx title="src/pages/orders.tsx"
import { secure, useSecureGet } from 'onekijs';

type Order = { id: number; total: number };

function OrdersPage() {
  // GET /api/orders with Authorization: Bearer <access token>
  const [orders, loading] = useSecureGet<Order[]>('/api/orders', { defaultValue: [] });
  if (loading) return <p>Loading...</p>;
  return (
    <ul>
      {orders.map((order) => (
        <li key={order.id}>
          Order {order.id}: {order.total} EUR
        </li>
      ))}
    </ul>
  );
}

export default secure(OrdersPage);
```

```tsx title="src/components/CancelOrder.tsx"
import { useSecureDelete } from 'onekijs';

export default function CancelOrder({ id }: { id: number }) {
  const [cancel, loading] = useSecureDelete(`/api/orders/${id}`, { onSuccess: '/orders' });
  return (
    <button disabled={loading} onClick={() => cancel()}>
      Cancel the order
    </button>
  );
}
```

The secure hooks accept the same options and return the same values as their non-secure version (see the [data fetching
guide](../data-fetching/requests.md)). They add an `Authorization` header built from the token of the user:

| Token | Header |
| ----- | ------ |
| An OAuth2 token (an object with an `access_token`) | `Authorization: Bearer <access_token>` |
| A string | `Authorization: Bearer <token>` |
| No token (session cookie, IDP that doesn't keep the token) | No header. |

The token is read when the component is mounted. If it can change while the component stays mounted (a refresh, a
login in a modal...), the request keeps the token it read first. Pass the current authentication in the options of
the call to use the latest token:

```tsx title="src/components/SaveButton.tsx"
import { useAuth, useSecurePost } from 'onekijs';

export default function SaveButton({ data }: { data: object }) {
  const auth = useAuth();
  const [save, loading] = useSecurePost('/api/documents');
  return (
    <button disabled={loading} onClick={() => save(data, { auth })}>
      Save
    </button>
  );
}
```

## Sessions with a cookie

If your server uses a session cookie (a `form` or `external` IDP without token), you don't need the secure hooks: the
browser sends the cookie with every request to the same origin. `useGet`, `usePost`, ... are enough. For an API on
another origin, the cookie is only sent with the `credentials` option of `fetch`, and the API must allow it (CORS):

```tsx title="src/pages/orders.tsx"
import { useGet } from 'onekijs';

export default function OrdersPage() {
  const [orders] = useGet<{ id: number }[]>('https://api.example.com/orders', {
    credentials: 'include',
    defaultValue: [],
  });
  return <p>{orders.length} orders</p>;
}
```

## Outside of a component

`asyncGet`, `asyncPost`, ... accept an `auth` option. Pass them the authentication of the user, in a service for
example (`context.store` is the global state):

```ts title="src/services/OrderService.ts"
import { asyncGet, DefaultGlobalService, saga, SagaEffect, service } from 'onekijs';

@service
export default class OrderService extends DefaultGlobalService {
  @saga(SagaEffect.Latest)
  *loadOrders() {
    const auth = this.context.store.getState().auth?.default;
    const orders: { id: number }[] = yield asyncGet('/api/orders', { auth });
    return orders;
  }
}
```

The `auth` option also accepts `{ token: '...' }` or a basic authentication: `{ basic: { user, password } }`.

## Collections

A collection that loads its data from a URL (`useCollection`, `useTableController` of Oneki UI...)
sends the token of the identity `default` with the option `auth: true`:

```tsx title="src/pages/users.tsx"
import { Table, textColumn, useTableController } from 'onekijs-ui';

const columns = [textColumn('firstname', { title: 'Firstname' }), textColumn('lastname', { title: 'Lastname' })];

export default function UsersPage() {
  const controller = useTableController('/api/users', columns, { auth: true });
  return <Table controller={controller} height="400px" />;
}
```

## Several identities

With [several identities](./tokens.md#several-identities), pass the identity whose token is sent:

```ts
const [orders] = useSecureGet('/api/orders', { identity: 'admin' });
```

## API

| Hook | Returns |
| ---- | ------- |
| `useSecureGet<T>(url, options?)` | `[data, loading, refresh]` |
| `useSecurePost<T>(url, options?)` | `[post(body, extraOptions?), loading]` |
| `useSecurePut<T>(url, options?)` | `[put(body, extraOptions?), loading]` |
| `useSecurePatch<T>(url, options?)` | `[patch(body, extraOptions?), loading]` |
| `useSecureDelete(url, options?)` | `[del(extraOptions?), loading]` |

`options` are the options of `useGet` / `usePost` (`defaultValue`, `onSuccess`, `onError`, `params`, `query`,
`headers`...), plus `identity` (defaults to `default`).

## Related

- [Tokens](./tokens.md)
- [Secure pages](./secure-pages.md)
- The data fetching guide explains [`useGet`](../data-fetching/use-get.md), [`usePost`](../data-fetching/mutations.md)
  and [their options](../data-fetching/requests.md).
