---
title: Fetching data
description: Read data from an API with useGet, refetch it when the URL changes, refresh it on demand or poll it.
sidebar_position: 2
---

# Fetching data

`useGet` sends a GET request when the component mounts and every time the URL changes. Use it to display data that
belongs to one component. For data shared by several components, see [Caching](./caching.md).

```ts
const [data, loading, refresh] = useGet<T>(url, options);
```

| Returned | Description |
| -------- | ----------- |
| `data` | The parsed response (JSON, or text if the response is not JSON). `undefined` (or `options.defaultValue`) until the first response. |
| `loading` | `true` while a request is in progress. |
| `refresh` | A function that sends the request again. |

## Basic usage

```tsx live height=250
import { useGet } from 'onekijs';

type User = { id: number; firstname: string; lastname: string; role: string };

export default function Example() {
  const [user, loading] = useGet<User>('/api/users/1');

  if (loading || !user) return <p>Loading...</p>;
  return (
    <p>
      #{user.id} {user.firstname} {user.lastname}, role: {user.role}
    </p>
  );
}
```

## Refetch when the URL changes

The URL is the only dependency of the hook: when it changes, a new request is sent. Build the URL from your state or
from the props, and the data follows. While the new request is in progress, `data` still contains the previous
response.

```tsx live height=250
import { useState } from 'react';
import { useGet } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string; email: string };

export default function Example() {
  const [id, setId] = useState(1);
  const [user, loading] = useGet<User>(`/api/users/${id}`);

  return (
    <div>
      <Button kind="primary" disabled={id === 1} onClick={() => setId(id - 1)}>
        Previous
      </Button>{' '}
      <Button kind="primary" onClick={() => setId(id + 1)}>
        Next
      </Button>
      <p>
        User #{id}: {user ? `${user.firstname} ${user.lastname} (${user.email})` : ''} {loading && '(loading...)'}
      </p>
    </div>
  );
}
```

Query parameters are part of the URL too. `urlBuilder(path, params, query)` builds it for you: it replaces the
`:name` placeholders of the path with `params` and appends the `query` object, encoded.

```tsx live height=300
import { useState } from 'react';
import { urlBuilder, useGet } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string };
type Page = { data: User[]; total: number };

const size = 5;

export default function Example() {
  const [page, setPage] = useState(0);
  // /api/users?limit=5&offset=10
  const url = urlBuilder('/api/users', {}, { limit: size, offset: page * size });
  const [result, loading] = useGet<Page>(url);

  return (
    <div>
      <ul>
        {result?.data.map((user) => (
          <li key={user.id}>
            {user.firstname} {user.lastname}
          </li>
        ))}
      </ul>
      <Button disabled={page === 0 || loading} onClick={() => setPage(page - 1)}>
        Previous
      </Button>{' '}
      <Button disabled={loading} onClick={() => setPage(page + 1)}>
        Next
      </Button>{' '}
      Page {page + 1} of {result ? Math.ceil(result.total / size) : '?'}
    </div>
  );
}
```

:::tip
To display a list that the user filters, sorts or pages, a collection does more for you (cache, load more, query
string): see the [Collections guide](../collections/overview.md).
:::

## Wait before fetching

While the URL is `undefined`, `null` or an empty string, no request is sent. Use it when the URL depends on something
that is not known yet:

```tsx title="src/components/UserCard.tsx"
import { useGet } from 'onekijs';

export default function UserCard({ userId }: { userId?: number }) {
  // nothing is fetched until a user is selected
  const [user] = useGet(userId ? `/api/users/${userId}` : null);
  return user ? <p>{user.firstname}</p> : <p>Select a user</p>;
}
```

## Refresh

`refresh()` sends the request again with the same URL, for example after a change made elsewhere:

```tsx live height=250
import { useGet, usePatch } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; age: number };

export default function Example() {
  const [user, loading, refresh] = useGet<User>('/api/users/2');
  // when the PATCH succeeds, refresh the user
  const [patch, saving] = usePatch('/api/users/2', { onSuccess: () => refresh() });

  return (
    <div>
      <p>
        {user?.firstname} is {user?.age} years old {loading && '(loading...)'}
      </p>
      <Button kind="primary" loading={saving} onClick={() => patch({ age: (user?.age ?? 0) + 1 })}>
        Happy birthday
      </Button>
    </div>
  );
}
```

## Default value

`defaultValue` is returned until the first response arrives. It avoids testing `undefined` in the rendering:

```tsx live height=200
import { useGet } from 'onekijs';

type Page = { data: { id: number; firstname: string }[]; total: number };

export default function Example() {
  const [result] = useGet<Page>('/api/users?limit=3', { defaultValue: { data: [], total: 0 } });

  return (
    <p>
      {result.total} users, the first ones are {result.data.map((user) => user.firstname).join(', ')}
    </p>
  );
}
```

## Polling

`pollingMs` fetches the URL again every `pollingMs` milliseconds, counted from the previous response. The polling
stops when the component unmounts or when the URL changes (and restarts with the new URL).

`loading` is `true` during each request. To avoid a blinking loading indicator, set `delayLoading`: `loading` only
becomes `true` if the request lasts longer than this number of milliseconds.

```tsx live height=200
import { useGet } from 'onekijs';

type User = { id: number; firstname: string };

export default function Example() {
  const [user, loading] = useGet<User>('/api/users/3', { pollingMs: 2000, delayLoading: 1000 });

  return (
    <p>
      {user?.firstname}, checked at {new Date().toLocaleTimeString()} {loading && '(slow request...)'}
    </p>
  );
}
```

## Options are read once

The options of `useGet` (headers, callbacks, `pollingMs`, ...) are read at the first render of the component and
never again. A change of an option, or of a variable used in a callback, is not seen by the hook. Only the URL is
watched: put everything that changes in the URL. The exception is `auth`: the next request (a `refresh()`, a polling)
sends its current value, so `useSecureGet` sends a token loaded or refreshed after the first render.

```tsx
// ✗ the second value of `role` is never sent
const [users] = useGet('/api/users', { query: { role } });

// ✓ the URL changes when `role` changes
const [users] = useGet(urlBuilder('/api/users', {}, { role }));
```

## Errors

When the request fails, `data` keeps its previous value and `loading` becomes `false`. Pass `onError` to handle the
error (display a message, navigate to a page, ...). Without `onError`, the error is reported as an error notification.
See [Errors](./errors.md).

```tsx live height=200
import { useState } from 'react';
import { useGet } from 'onekijs';

export default function Example() {
  const [error, setError] = useState<string>();
  const [user] = useGet('/api/users/9999', { onError: (e) => setError(e.message) });

  return <p>{error ? `Cannot load the user: ${error}` : user?.firstname}</p>;
}
```

`onSuccess` is called with each response (the response is also the value returned by the hook).

## API

```ts
function useGet<T = any>(url?: string | null, options?: UseGetOptions<T>): [T, boolean, () => void];
function useSecureGet<T = any>(url: string, options?: UseGetOptions<T>): [T, boolean, () => void];
```

`useSecureGet` adds the token of the logged-in user, see [Requests](./requests.md#authentication).

### UseGetOptions

<!-- props:start UseGetOptions -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `auth` | `AnonymousObject<any>` |  | The credentials added to the `Authorization` header: `{ token: { access_token } }` or `{ token: '...' }` for `Bearer <token>`, `{ basic: { user, password } }` for `Basic <base64>`. The `useSecure*` hooks set it with the current token of the logged-in user (a token loaded or refreshed after the first render is sent by the next request). |
| `defaultValue` | `T` |  | The value returned by the hook until the first response is received. |
| `delayLoading` | `number` | `0` | Number of milliseconds to wait before setting the `loading` flag to `true`. A fast response never shows a loading indicator. |
| `fetcher` | `Fetcher<R>` |  | Replaces the function that sends the request (`asyncHttp` by default). It receives the URL, the method, the body and these options and returns the parsed response. |
| `identity` | `string` | `'default'` | The identity whose token is sent by `useSecureGet`. |
| `onError` | `AppErrorCallback` |  | Called with the error when the request fails, or a route: the application navigates to it. Without this option, the error is not caught (`<App>` displays it as an error notification). |
| `onSuccess` | `AppSuccessCallback<T>` |  | Called with the parsed response when the request succeeds, or a route: the application navigates to it. |
| `params` | `AnonymousObject<string>` |  | Values of the path parameters of the URL: `{ id: 5 }` replaces `:id` in `/api/users/:id`. |
| `pollingMs` | `number` |  | Fetches the URL again every `pollingMs` milliseconds (after the previous response). |
| `query` | `AnonymousObject<string>` |  | Query parameters appended to the URL (encoded with `encodeURIComponent`): `{ q: 'a b' }` adds `?q=a%20b`. |

Also accepts the attributes of the native element (`RequestInit`).
<!-- props:end -->

## Related

- [Sending data](./mutations.md): `usePost`, `usePut`, `usePatch`, `useDelete`.
- [Requests](./requests.md): headers, query parameters, authentication.
- [Caching](./caching.md): share a response between components.
- [Tutorial, step 5: Data](../../tutorial/05-data.md): load the products of a shop with `useGet`.
