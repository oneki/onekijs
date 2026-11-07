---
title: Remote collections
description: Page, filter and sort a collection on the server - the query string sent, the response expected, load more, fetchOnce, custom serializer and errors.
sidebar_position: 3
---

# Remote collections

When the data source is a URL, the collection is **remote**: every query is sent to the server, which returns the
matching entries. Use it when the list is too large to be loaded at once, or when the server must apply the filters
(permissions, full-text search, ...). This page describes the contract between the collection and your API.

```ts
const collection = useCollection<User>('/api/users', { initialLimit: 20 });
```

The request is sent when the component mounts (unless `autoload: false`), then every time the query changes.

## The query sent to the server

The collection sends a `GET` request with the query in the query string. The example below does not call a server:
its `fetcher` displays the URL that would be sent. Click the buttons to see how each part of the query is serialized.

```tsx live height=330
import { useState } from 'react';
import { CollectionFetcher, urlBuilder, useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

export default function Example() {
  const [url, setUrl] = useState('');

  // displays the request instead of sending it, and answers with an empty page
  const fetcher: CollectionFetcher<any> = async (url, method, body, options) => {
    setUrl(`${method} ${decodeURIComponent(urlBuilder(url, {}, options?.query))}`);
    return { data: [], total: 0 };
  };

  const collection = useCollection('/api/users', { initialLimit: 20, fetcher });

  return (
    <div>
      <Button size="small" onClick={() => collection.addFilterCriteria('role', 'eq', 'admin', false, 'role')}>
        Role is admin
      </Button>{' '}
      <Button size="small" onClick={() => collection.addFilterCriteria('age', 'gte', 30, false, 'age')}>
        Age ≥ 30
      </Button>{' '}
      <Button size="small" onClick={() => collection.addFilterCriteria('lastname', 'i_sw', 'du', true, 'name')}>
        Name not starting with du
      </Button>{' '}
      <Button size="small" onClick={() => collection.sortBy([{ field: 'age', dir: 'desc' }, { field: 'lastname' }])}>
        Sort
      </Button>{' '}
      <Button size="small" onClick={() => collection.search('emma')}>
        Search
      </Button>{' '}
      <Button size="small" onClick={() => collection.setFields(['id', 'firstname'])}>
        Fields
      </Button>{' '}
      <Button size="small" onClick={() => collection.setParam('archived', true)}>
        Param
      </Button>{' '}
      <Button size="small" onClick={() => collection.load(20, 40)}>
        Page 3
      </Button>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{url}</pre>
    </div>
  );
}
```

| Parameter | Format | Example |
| --------- | ------ | ------- |
| `filter` | One criteria: `<field> [not ]<operator> <value>`. Several: `and(<criteria>;<criteria>)` or `or(...)`, nested. Strings are between double quotes, numbers and booleans are not. | `and(role eq "admin";age gte 30;lastname not i_sw "du")` |
| `sortBy` | `<field>,<asc\|desc>`, separated by `;` (the first one has priority). | `age,desc;lastname,asc` |
| `search` | The search text. | `emma` |
| `offset`, `limit` | The page: index of the first entry and number of entries. Not sent when `0` / undefined. | `offset=40&limit=20` |
| `fields` | The properties to return, separated by `,`. | `id,firstname` |
| `sort` | `asc` or `desc`, for a collection of strings or numbers. | `desc` |
| any other | The parameters of `setParam` / `initialParams`. | `archived=true` |

The values are URL-encoded. On the server, `deserializeFilterOrCriteria` (exported by Oneki.js, and usable in Node.js)
parses the `filter` parameter back into a filter object.

:::note
Some requests also contain `noCache=true` or `noLoading=true`: they are internal flags of the collection (a refresh
that bypasses the cache, an auto-refresh without loading state). In the current version they reach the server: ignore
these parameters in your API.
:::

## The response expected

The server can answer with an array of entries, or with an object:

```json
{
  "data": [{ "id": 1, "firstname": "Emma" }, { "id": 2, "firstname": "Liam" }],
  "total": 250
}
```

| Property | Option to rename it | Description |
| -------- | ------------------- | ----------- |
| `data` | `dataKey` | The entries of the page. |
| `total` | `totalKey` | The number of entries that match the query, all pages included. Optional. |
| `has_more` | `hasMoreKey` | `true` if more entries are available. Optional. |

The collection decides whether more entries are available (`hasMore`):

- without `limit`, never: the response is the whole result;
- if `has_more` is `true`;
- else, if `total` is present: when `total > offset + limit`;
- else (and for an array): when the page is full (`data.length >= limit`).

If your API has another format, adapt the response in `onFetchSuccess`: what it returns replaces the response.

```ts
const collection = useCollection<Product>('/api/v2/products', {
  // the API returns { items: [...], pagination: { count: 120 } }
  onFetchSuccess: (response: any) => ({ data: response.items, total: response.pagination.count }),
});
```

## Paging

`initialLimit` sets the size of the first page. `load(limit, offset)` loads another page: the items already loaded are
kept, so `load(limit, collection.items.length)` implements a "load more" button or an infinite scroll. A change of
filter, sort or search starts again from the first page.

```tsx live height=360
import { useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string; role: string };

const pageSize = 8;

export default function Example() {
  const collection = useCollection<User>('/api/users', {
    initialLimit: pageSize,
    initialSortBy: 'lastname',
  });
  const loading = collection.status === 'loading' || collection.status === 'partial_loading';

  return (
    <div>
      <ul>
        {collection.data?.map((user) => (
          <li key={user.id}>
            {user.lastname} {user.firstname} ({user.role})
          </li>
        ))}
      </ul>
      <Button
        kind="primary"
        loading={loading}
        disabled={!collection.hasMore}
        onClick={() => collection.load(pageSize, collection.items.length)}
      >
        Load more ({collection.data?.length ?? 0} / {collection.total ?? '?'})
      </Button>
    </div>
  );
}
```

`items` has a slot for every entry requested: while a page is loading, its slots contain items with
`loadingStatus: 'loading'`. If you load a page after a gap (`load(20, 100)` on a collection of 20 items), the slots in
between are `undefined`. `data` only contains the entries that are loaded.

## Cache, refresh and reload

The collection remembers the response of every query it sent: going back to a previous query (clearing a filter, for
example) does not send a request.

- `refresh()` executes the current query again, without the cache.
- `reload()` forgets the loaded items and loads the first page again.
- `startAutoRefresh(ms)` refreshes the collection every `ms` milliseconds, without loading state, until
  `stopAutoRefresh()`.
- `startFollow(ms)` asks every `ms` milliseconds for the entries after the last one (`offset = total`), for a list that
  only grows (logs, events), until `stopFollow()`.

## Load everything once

When the list is not too long, `fetchOnce: true` loads all the entries in one request (without `offset` and `limit`)
and then filters, sorts and searches them in the browser, like a local collection. Here, 250 users are loaded once and
searched locally:

```tsx live height=330
import { useCollection } from 'onekijs';

type User = { id: number; firstname: string; lastname: string; role: string };

export default function Example() {
  const collection = useCollection<User>('/api/users', {
    fetchOnce: true,
    adapter: (user) => ({ id: user.id, text: `${user.firstname} ${user.lastname}` }),
  });

  return (
    <div>
      <input placeholder="Search a user" onChange={(e) => collection.search(e.target.value)} />{' '}
      <select onChange={(e) => (e.target.value ? collection.filter({ field: 'role', value: e.target.value }) : collection.clearFilter())}>
        <option value="">All the roles</option>
        <option value="admin">admin</option>
        <option value="developer">developer</option>
        <option value="manager">manager</option>
      </select>
      <p>
        {collection.status === 'loaded' ? `${collection.total} users` : 'Loading...'}
      </p>
      <ul>
        {collection.data?.slice(0, 6).map((user) => (
          <li key={user.id}>
            {user.firstname} {user.lastname} ({user.role})
          </li>
        ))}
      </ul>
    </div>
  );
}
```

The initial query (`initialFilter`, `initialSortBy`, ...) is sent with this single request.

## Adapt the request

| Option | Use it to |
| ------ | --------- |
| `serializer` | Send the query in another format. It receives the query and returns the query parameters (strings). |
| `method` | Send the query with another method: with `POST`, the query object is sent as a JSON body (`{ filter, sortBy, offset, limit, fields, search, sort, params }`) instead of query parameters. |
| `fetcher` | Replace the function that sends the request (it receives the URL, the method, the body, and the options with the serialized query in `query`). |
| `auth` | `true` sends the token of the logged-in user (`Authorization: Bearer ...`), or pass an `auth` object (see [Requests](../data-fetching/requests.md#authentication)). |
| `headers`, `credentials`, ... | Any request option. |
| `throttle` | Send at most one request every `throttle` milliseconds (useful with a search box). |

For example, for an API that pages with `page` and `size`:

```ts
import { Query, useCollection } from 'onekijs';

const pageSerializer = (query: Query) => {
  const size = query.limit ?? 20;
  const params: Record<string, string> = { page: String(Math.floor((query.offset ?? 0) / size)), size: String(size) };
  if (query.search) params.q = String(query.search);
  return params;
};

const collection = useCollection('/api/v2/users', { initialLimit: 20, serializer: pageSerializer });
```

To add parameters to the default format, wrap `defaultSerializer`:
`serializer: (query) => ({ ...defaultSerializer(query), tenant: 'acme' })`.

## Loading state

- `delayLoading: ms` (in milliseconds): during this delay, the status is `fetching` instead of `loading`, so you can
  wait before showing a spinner.
- `autoload: false` creates the collection without sending a request (status `not_ready`) until you call
  `initialLoad()`: for a list displayed in a tab or a dropdown that the user may never open.

## Synchronize with the URL of the page

With `mutateUrl: true`, the query of the collection is written in the URL of the page (and read from it when the page
loads): a reload, the back button or a shared link restore the filters, the sort and the page. Only one collection of
the page should use it. The URL format is the one of the router of the application (the filter is encoded in base64).

## Errors

When a request fails, `collection.status` is `error` and `onFetchError` is called with the error (for an error status,
the `HTTPError` of the request: the status in `code`, the JSON body in `payload`). Without
`onFetchError`, the error is thrown (and reported as an error notification by `<App>`).

```tsx live height=150
import { useState } from 'react';
import { useCollection } from 'onekijs';

export default function Example() {
  const [error, setError] = useState('');
  const collection = useCollection('/api/unknown', { onFetchError: (e) => setError(e.message) });

  return (
    <p>
      Status: {collection.status}. {error}
    </p>
  );
}
```

## Related

- [Filter, sort and search](./query.md)
- [Items and statuses](./items.md)
- [API](./api.md)
- [Requests](../data-fetching/requests.md) in the Data fetching guide: request options and authentication.
