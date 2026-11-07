---
title: Requests
description: The options shared by all the requests of Oneki.js - URL parameters, query string, headers, body, authentication and custom fetcher.
sidebar_position: 4
---

# Requests

All the requests of Oneki.js (the hooks, the async helpers, the collections and the cache) are sent by the same
function and accept the same options, `FetchOptions`. This page describes them.

## URL parameters and query string

- `params` replaces the `:name` placeholders of the URL.
- `query` appends a query string. The values are encoded with `encodeURIComponent`.

```tsx live height=200
import { useGet } from 'onekijs';

type Page = { data: { id: number; firstname: string; age: number }[]; total: number };

export default function Example() {
  // GET /api/users?sortBy=age%2Cdesc&limit=3
  const [result] = useGet<Page>('/api/:resource', {
    params: { resource: 'users' },
    query: { sortBy: 'age,desc', limit: '3' },
  });

  return (
    <ul>
      {result?.data.map((user) => (
        <li key={user.id}>
          {user.firstname}, {user.age}
        </li>
      ))}
    </ul>
  );
}
```

Remember that the options of a hook are read once: when the parameters change over time, build the URL with
`urlBuilder` instead (see [Fetching data](./use-get.md#refetch-when-the-url-changes)).

```ts
import { absoluteUrl, urlBuilder } from 'onekijs';

urlBuilder('/api/users/:id/roles', { id: 5 }, { active: true, q: 'a b' });
// '/api/users/5/roles?active=true&q=a%20b'

absoluteUrl('/users', 'https://api.example.com/');
// 'https://api.example.com/users' (an absolute URL is returned unchanged)
```

:::note
`settings.server.baseUrl` is not added to the URL of a request. Use `absoluteUrl(url, baseUrl)` if your API is on
another origin.
:::

## Headers

`Accept: application/json` is always sent, and `Content-Type: application/json` for a request with a body.
Add your own headers with the `headers` option, as a plain object. They are merged with the headers computed by
Oneki.js: a header of the `headers` option replaces the computed header with the same name (names are
case-insensitive), the others are kept.

```ts
// sends Accept: application/json, Content-Type: application/json and X-Request-Id: 42
const [post] = usePost('/api/users', {
  headers: { 'X-Request-Id': '42' },
});
```

An `Authorization` header in `headers` wins over the `auth` option (see [Authentication](#authentication)).

## Body and content type

For `POST`, `PUT` and `PATCH`, the body is serialized according to the `Content-Type` header:

| `Content-Type` | Body sent |
| -------------- | --------- |
| `application/json` (default) | `JSON.stringify(body)` |
| `application/x-www-form-urlencoded` | `a=1&b=2` (see `encodeFormData`) |
| anything else | an error is thrown: send the request with your own `fetcher` |

```ts
import { asyncPost } from 'onekijs';

await asyncPost('/oauth/token', { grant_type: 'client_credentials' }, {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
});
```

## Authentication

The `auth` option adds an `Authorization` header:

| `auth` | Header |
| ------ | ------ |
| `{ token: { access_token: 'abc' } }` | `Authorization: Bearer abc` |
| `{ token: 'abc' }` | `Authorization: Bearer abc` |
| `{ basic: { user: 'u', password: 'p' } }` | `Authorization: Basic dTpw` |

You rarely set it yourself. When the user is logged in with Oneki.js, the `useSecure*` hooks read the token in the
global state and set `auth` for you:

```tsx title="src/pages/profile.tsx"
import { secure, useSecureGet } from 'onekijs';

function ProfilePage() {
  // GET /api/me with "Authorization: Bearer <access token of the logged-in user>"
  const [me] = useSecureGet('/api/me');
  return <p>{me?.email}</p>;
}

export default secure(ProfilePage);
```

| Hook | Same as |
| ---- | ------- |
| `useSecureGet` | `useGet` |
| `useSecurePost`, `useSecurePut`, `useSecurePatch` | `usePost`, `usePut`, `usePatch` |
| `useSecureDelete` | `useDelete` |

The token is read under `auth.<identity>` in the global state; `identity` is `default` unless you pass the
`identity` option (an application with several identity providers). Collections accept `auth: true` to send the token
of the `default` identity. The [Security guide](../security/concepts.md) explains how the user logs in and
[how the token is stored](../security/tokens.md#where-it-is-stored).

## Other fetch options

The standard options of `fetch` are passed through: `credentials` (send the cookies to another origin), `mode`,
`cache`, `redirect`, `referrer`, `referrerPolicy`, `integrity`, `keepalive` and `signal` (cancel a request with an
`AbortController`).

```ts
const [users] = useGet('https://api.example.com/users', { credentials: 'include' });
```

## Delay the loading indicator

`delayLoading` (in milliseconds) delays the moment `loading` becomes `true`. A response faster than this delay never
shows a loading indicator, which avoids a flash on fast networks.

```ts
const [user, loading] = useGet('/api/users/1', { delayLoading: 300 });
```

## Custom fetcher

`fetcher` replaces the function that sends the request. It receives the URL, the method, the body and the options, and
returns the parsed response. Use it to add a behaviour to every request (logging, retry, mock, ...), usually by
wrapping `asyncHttp`:

```tsx live height=200
import { asyncHttp, Fetcher, useGet } from 'onekijs';

// logs the request and its duration, then sends it with the default implementation
const timedFetcher: Fetcher = async (url, method, body, options) => {
  const start = Date.now();
  const result = await asyncHttp(url, method, body, options);
  console.log(`${method} ${url}: ${Date.now() - start} ms`);
  return result;
};

export default function Example() {
  const [user] = useGet('/api/users/4', { fetcher: timedFetcher });
  return <p>{user?.firstname} (open the console of your browser)</p>;
}
```

## API

### FetchOptions

<!-- props:start FetchOptions -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `auth` | `AnonymousObject<any>` |  | The credentials added to the `Authorization` header: `{ token: { access_token } }` or `{ token: '...' }` for `Bearer <token>`, `{ basic: { user, password } }` for `Basic <base64>`. The `useSecure*` hooks set it with the current token of the logged-in user (a token loaded or refreshed after the first render is sent by the next request). |
| `delayLoading` | `number` | `0` | Number of milliseconds to wait before setting the `loading` flag to `true`. A fast response never shows a loading indicator. |
| `fetcher` | `Fetcher<R>` |  | Replaces the function that sends the request (`asyncHttp` by default). It receives the URL, the method, the body and these options and returns the parsed response. |
| `onFetchError` | `ErrorCallback` |  | Called with the error when the request fails. Without this callback, the error is thrown. |
| `onFetchSuccess` | `(result: R) => void \| R \| Promise<undefined \| R>` |  | Called with the parsed response when the request succeeds. For a collection, the callback can return a new value that replaces the response (to adapt the format of the server). |
| `params` | `AnonymousObject<string>` |  | Values of the path parameters of the URL: `{ id: 5 }` replaces `:id` in `/api/users/:id`. |
| `query` | `AnonymousObject<string>` |  | Query parameters appended to the URL (encoded with `encodeURIComponent`): `{ q: 'a b' }` adds `?q=a%20b`. |

Also accepts the attributes of the native element (`RequestInit`).
<!-- props:end -->

## Related

- [Errors](./errors.md)
- [Async helpers](./async-helpers.md): `asyncHttp`, `xhr`, `encodeFormData`.
- The Security guide: [login](../security/concepts.md), [tokens](../security/tokens.md) and
  [secured API calls](../security/secure-api-calls.md).
