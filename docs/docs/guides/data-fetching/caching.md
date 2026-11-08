---
title: Caching
description: Share the response of a GET request between components and keep it for a period with useCache.
sidebar_position: 7
---

# Caching

`useGet` keeps its response in the state of the component: two components that fetch the same URL send two requests,
and the response is lost when the component unmounts. `useCache` keeps the response in the **global state**, one
entry per URL. Use it for reference data read by many components: the list of countries, the current configuration,
the profile of the user, ...

```ts
const [data, loading, refresh] = useCache<T>(url, options);
```

The returned values are the same as [`useGet`](./use-get.md).

## Share a response

The first component that mounts fetches the URL. With a `ttl` (time to live, in **seconds**), the other components
use the cached response until it expires, without sending a request. Show the second list: it is displayed at once.

```tsx live height=300
import { useState } from 'react';
import { useCache } from 'onekijs';
import { Button } from 'onekijs-ui';

type Countries = { data: { id: number; name: string }[]; total: number };

function CountryCount({ title }: { title: string }) {
  // cached for 10 minutes
  const [countries, loading] = useCache<Countries>('/api/countries', { ttl: 600 });
  return (
    <p>
      {title}: {loading ? 'loading...' : `${countries?.total} countries, from ${countries?.data[0].name} to ${countries?.data.at(-1)?.name}`}
    </p>
  );
}

export default function Example() {
  const [second, setSecond] = useState(false);
  return (
    <div>
      <CountryCount title="First list" />
      {second && <CountryCount title="Second list" />}
      <Button onClick={() => setSecond(!second)}>{second ? 'Hide' : 'Show'} the second list</Button>
    </div>
  );
}
```

## Expiration

- With `ttl`, the entry is fresh for `ttl` seconds. A component that mounts during this period does not send a request.
- Without `ttl`, the `max-age` of the `Cache-Control` header of the response is used (`no-cache` and `no-store`: the
  entry is not kept fresh).
- Without `ttl` nor `max-age`, the entry expires immediately: the cached response is returned at once, and a new request
  is sent every time a component using the URL mounts. When the response arrives, every component is updated.
- `refresh()` always sends a new request, even if the entry is fresh.

The cache lives in the global state of the application: it is lost when the page is reloaded.

## Options

`useCache` accepts the [request options](./requests.md) (`headers`, `auth`, `delayLoading`, ...) and:

| Option | Description |
| ------ | ----------- |
| `ttl` | Number of seconds the response stays fresh. |
| `defaultValue` | Returned until the response is in the cache. |
| `onFetchSuccess` | Called with the response (note: not `onSuccess` as in the other hooks). |
| `onFetchError` | Called with the error (note: not `onError` as in the other hooks). |

:::note
The `fetcher` option of `useCache` must return the raw `Response` (like `xhr`), not the parsed body: the cache reads
the response itself.
:::

## Related

- [Fetching data](./use-get.md)
- [Global state](../state-management/global-state.md) in the State management guide.
- [Cache](../application/cache.md): `useCache` for any resource, not only a GET request.
