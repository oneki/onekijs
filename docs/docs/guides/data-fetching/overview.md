---
title: Data fetching
description: Call a REST API from a component with useGet, usePost, usePut, usePatch and useDelete, or from any async code with asyncGet, asyncPost, ...
sidebar_position: 1
---

# Data fetching

Oneki.js gives you a hook for each HTTP method. A hook sends the request, tracks the `loading` flag, parses the JSON
response and calls your callbacks: you don't write `fetch`, `useEffect` or `useState` yourself.

```tsx live height=250
import { useGet } from 'onekijs';

type User = { id: number; firstname: string; lastname: string; email: string };

export default function Example() {
  // GET /api/users/1 when the component mounts
  const [user, loading] = useGet<User>('/api/users/1');

  if (loading || !user) return <p>Loading...</p>;
  return (
    <p>
      {user.firstname} {user.lastname} ({user.email})
    </p>
  );
}
```

## The tools

| Tool | When to use it | Page |
| ---- | -------------- | ---- |
| `useGet` | Read data when a component is displayed (and again when the URL changes). | [Fetching data](./use-get.md) |
| `usePost`, `usePut`, `usePatch`, `useDelete` | Send a request when the user does something (submit a form, click a button). | [Sending data](./mutations.md) |
| `useSecureGet`, `useSecurePost`, ... | Same hooks, with the token of the logged-in user. | [Requests](./requests.md#authentication) |
| `asyncGet`, `asyncPost`, ..., `asyncHttp` | Send a request from a saga, a service or any async function. | [Async helpers](./async-helpers.md) |
| `useCache` | Read data shared by several components, kept in the global state. | [Caching](./caching.md) |
| `useCollection` | Lists that are filtered, sorted, searched or paged. | [Collections](../collections/overview.md) |

All of them use the same request options (headers, query parameters, authentication, ...), described in
[Requests](./requests.md), and report errors the same way, described in [Errors](./errors.md).

## How the URL is resolved

The URL is passed to `fetch` as is: a relative URL (`/api/users`) is relative to the origin of the page.
`settings.server.baseUrl` is **not** applied by these hooks (it is only used by the authentication endpoints). If your
API is on another origin, build the full URL yourself, for example from a setting:

```tsx title="src/pages/users.tsx"
import { useGet, useSetting } from 'onekijs';

export default function UsersPage() {
  const baseUrl = useSetting('server.baseUrl', '');
  const [users] = useGet(`${baseUrl}/users`);
  return <pre>{JSON.stringify(users, null, 2)}</pre>;
}
```

:::note About the examples
The live examples of this guide call a fake REST API that runs in your browser: `/api/users` (250 users),
`/api/products` and `/api/countries`. `GET /api/users` returns `{ data, total }`, `GET /api/users/:id` returns one user,
and `POST`, `PUT`, `PATCH` and `DELETE` work as on a real API.
:::

## Related

- [Fetching data](./use-get.md), [Sending data](./mutations.md), [Requests](./requests.md), [Errors](./errors.md),
  [Async helpers](./async-helpers.md), [Caching](./caching.md)
- The [Collections guide](../collections/overview.md): lists with filters, sort, search and paging.
- The Forms guide: [submit a form](./mutations.md#submit-a-form) with `usePost`.
- The Security guide: [login](../security/concepts.md) and [secured API calls](../security/secure-api-calls.md).
- [Tutorial, step 5: Data](../../tutorial/05-data.md): load the products of a shop with `useGet`.
