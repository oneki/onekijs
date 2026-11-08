---
title: Cache
description: Fetch a resource once and share it between components with useCache.
sidebar_position: 5
---

# Cache

`useCache(url)` fetches a resource and keeps it in the global state. Every component that asks for the same URL gets
the cached value: the resource is fetched once, not once per component. Use it for reference data that rarely
changes (countries, categories, the profile of the user...).

## Share a resource between components

```tsx live
import { useCache } from 'onekijs';
import { useState } from 'react';

type Countries = { data: { id: number; name: string }[]; total: number };

const CountryCount = () => {
  // fetched by the first component, then read from the cache for one minute
  const [countries, loading] = useCache<Countries>('/api/countries', { ttl: 60 });
  if (loading && !countries) return <p>Loading...</p>;
  return <p>{countries?.total} countries</p>;
};

const CountryList = () => {
  const [countries, , refresh] = useCache<Countries>('/api/countries', { ttl: 60 });
  return (
    <div>
      <button onClick={refresh}>Refresh</button>
      <ul>
        {countries?.data.slice(0, 5).map((country) => (
          <li key={country.id}>{country.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default function CacheExample() {
  const [showList, setShowList] = useState(false);
  return (
    <div>
      <CountryCount />
      <button onClick={() => setShowList(!showList)}>{showList ? 'Hide' : 'Show'} the list</button>
      {/* mounted later: the countries are already in the cache, no request is sent */}
      {showList && <CountryList />}
    </div>
  );
}
```

`useCache` returns `[value, loading, refresh]`:

- `value`: the cached value, or `defaultValue` while it is not fetched yet.
- `loading`: `true` while the resource is fetched.
- `refresh()`: fetches the resource again, even if the cached entry has not expired.

## Expiration

`ttl` is the time to live of the entry, **in seconds**. Until it expires, a component that uses the URL reads the
cache and no request is sent. When it has expired, the next component that is mounted fetches it again (the previous
value stays available while the request is in flight).

Without `ttl`, the `Cache-Control` header of the response gives the time to live: `max-age=<seconds>` keeps the entry
fresh for this period, `no-cache` and `no-store` don't keep it fresh. Without `ttl` nor `max-age`, the entry never
counts as fresh: each component that is mounted fetches it again, but a request is not sent if one is already in flight
for the same URL.

## Errors

When the request fails, the error is stored in the cache entry and sent to `onFetchError` if you pass it. Without
`onFetchError`, the error is not caught: `<App>` turns it into an `error` notification (see
[error handling](../error-handling/error-callbacks.md)).

```tsx
import { useCache, useNotificationService } from 'onekijs';

const Categories = () => {
  const notificationService = useNotificationService();
  const [categories] = useCache<string[]>('/api/categories', {
    ttl: 3600,
    defaultValue: [],
    onFetchError: (error) => notificationService.warning(`Categories unavailable: ${error.message}`),
  });
  return (
    <ul>
      {categories?.map((category) => (
        <li key={category}>{category}</li>
      ))}
    </ul>
  );
};

export default Categories;
```

## API

```ts
const [value, loading, refresh] = useCache<T>(url?: string | null, options?: CacheOptions<T>);
```

`url`: the URL of the resource. With the `params` and `query` options, it is the key of the cache: `/api/users/:id` with
`params: { id: 1 }` and with `params: { id: 2 }` are two entries. `null` or `undefined`: nothing is fetched.

| Option | Type | Description |
| ------ | ---- | ----------- |
| `ttl` | `number` | The time to live of the entry, in seconds. |
| `defaultValue` | `T` | The value returned while the entry is not in the cache. |
| `delayLoading` | `number` | A number of milliseconds to wait before `loading` becomes `true` (avoids a flash of a loading indicator for fast requests). |
| `onFetchSuccess` | `(result: T) => void` | Called with the result of the request. |
| `onFetchError` | `(error: BasicError) => void` | Called when the request fails. |
| `params`, `query` | `AnonymousObject<string>` | Replace the `:name` placeholders of the URL and add query parameters. They are part of the key of the entry. |
| `headers`, `credentials`, `mode`, ... | | The options of `fetch()`. |
| `auth` | `AnonymousObject` | Adds an `Authorization` header (`{ token }` or `{ basic: { user, password } }`). |
| `fetcher` | `Fetcher` | Replaces the function that sends the request. |

The entries are stored in the global state under the key `oneki.cache`.

## Related

- [Caching](../data-fetching/caching.md) in the Data fetching guide, and [`useGet`](../data-fetching/use-get.md) for data that is not shared
- [Global state](../state-management/global-state.md)
