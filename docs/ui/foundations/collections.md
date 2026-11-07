---
slug: /foundations/collections
title: Collections
description: How List, Table, Tree and Select load their data from an array or an API, and how to filter, sort, search and page it.
sidebar_position: 4
---

# Collections

The data components of Oneki UI (`List`, `Table`, `Tree`, `Select`, `TreeSelect`) display a **collection**: a list
of items with a query (filter, sort, search, offset and limit). The collection comes from the Oneki.js framework
(see the [Collections guide](/docs/guides/collections/overview)).
It works on an array in the browser, or delegates the query to your API.

```tsx
import { List, useListController } from 'onekijs-ui';
```

## The data source

Give the data to the `dataSource` prop of the component, or to the first argument of its
[controller hook](./controllers.md) (`useListController`, `useTableController`, `useTreeController`,
`useSelectController`, `useTreeSelectController`).

| `dataSource` | Mode | What happens |
| ------------ | ---- | ------------ |
| An array | Local | Filtering, sorting and searching run in the browser. |
| A URL (string) | Remote | The collection calls the URL with the query, and loads the items page by page. |
| A URL + `fetchOnce` | Local | The collection calls the URL once to get all the items, then works in the browser. |
| A function `() => T[] \| Promise<T[]>` | Local | `Table` only: the function is called once, its result is used as an array. |

### An array

```tsx live
import { List } from 'onekijs-ui';

const fruits = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];

export default function Example() {
  return <List dataSource={fruits} height={180} />;
}
```

### A URL

```tsx live height=300
import { List } from 'onekijs-ui';

export default function Example() {
  return (
    <List
      dataSource="/api/users"
      adapter={(user) => ({ id: user.id, text: `${user.firstname} ${user.lastname}` })}
      height={260}
    />
  );
}
```

The list calls `/api/users?limit=50`, then the next pages (`offset=50&limit=50`, ...) as the user scrolls. The API of
the examples is simulated in your browser.

:::tip Options of a remote collection
The `dataSource`, `adapter` and `fetchOnce` props cover the common case. For the other options (`dataKey`,
`initialSortBy`, `fetcher`, ...), create the collection with the controller hook and pass it with `controller`.
:::

## The item adapter

A collection wraps each element of the data in an **item**: `{ id, text, data, ... }`. The `adapter` builds the item
from an element:

```ts
const adapter = (user: User) => ({
  id: user.id, // identifies the item (selection, keys, ...)
  text: `${user.firstname} ${user.lastname}`, // the label displayed by List, Select, Tree, and used by the search
  disabled: !user.active, // optional: the item cannot be selected
});
```

| Field | Description |
| ----- | ----------- |
| `id` | The identifier of the item. |
| `text` | The label of the item, and the text matched by the local search. |
| `disabled`, `selectable`, `selected`, `active`, `activable`, `highlighted`, `highlightable`, `visible` | The state of the item. |

Without adapter:

- a string, a number or a boolean is its own `id` and `text`;
- a tuple `[value, label]` gives `id = value`, `text = label` and `data = value`;
- an object gives `id = data.id` (the position in the array when there is no `id`) and `text = data.text`.

Each component adds its own fields: `group` for `Select`, `children`, `icon`, `type` (`'folder'` or `'leaf'`) and
`expanded` for `Tree` and `TreeSelect`. See the page of the component: [Select](../components/forms/select.md),
[Tree](../components/data-display/tree.md#adapter), [TreeSelect](../components/forms/tree-select.md#nodes).

## Filter, sort and search

The controller of a collection exposes its query. In local mode the query runs in the browser:

```tsx live
import { Button, List, useListController } from 'onekijs-ui';

const users = [
  { id: 1, name: 'Emma Martin', role: 'admin', age: 34 },
  { id: 2, name: 'Liam Dubois', role: 'developer', age: 27 },
  { id: 3, name: 'Olivia Smith', role: 'designer', age: 41 },
  { id: 4, name: 'Noah Janssens', role: 'developer', age: 23 },
  { id: 5, name: 'Ava Garcia', role: 'admin', age: 52 },
];

export default function Example() {
  const controller = useListController(users, {
    adapter: (user) => ({ id: user.id, text: `${user.name} (${user.role}, ${user.age})` }),
  });
  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <Button size="small" onClick={() => controller.addFilter({ id: 'role', field: 'role', value: 'developer' })}>
          Developers
        </Button>
        <Button size="small" onClick={() => controller.addFilter({ id: 'age', field: 'age', operator: 'gte', value: 40 })}>
          40 and older
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.clearFilter()}>
          No filter
        </Button>
        <Button size="small" pattern="flat" onClick={() => controller.sortBy({ field: 'age', dir: 'desc' })}>
          Oldest first
        </Button>
        <Button size="small" pattern="flat" onClick={() => controller.search('ma')}>
          Search "ma"
        </Button>
        <Button size="small" pattern="flat" onClick={() => controller.clearSearch()}>
          Clear search
        </Button>
      </div>
      <List controller={controller} height={160} />
      <p>{controller.total} user(s)</p>
    </>
  );
}
```

### Filters

A filter is a criteria, or a group of criterias combined with `and` (default) or `or`:

```ts
// a criteria
{ id: 'role', field: 'role', operator: 'eq', value: 'admin' }

// a group: the users younger than 25 OR named Noah
{
  id: 'young-or-noah',
  operator: 'or',
  criterias: [
    { field: 'age', operator: 'lt', value: 25 },
    { field: 'name', operator: 'i_sw', value: 'noah' },
  ],
}
```

| Property | Description |
| -------- | ----------- |
| `id` | Identifies the filter: `addFilter` with the same `id` replaces it, `removeFilter(id)` removes it. |
| `field` | The property of the data to test. Supports paths: `address.city`. Without `field`, the whole element is tested. |
| `operator` | The operator, `eq` by default (see below). |
| `value` | The value to compare with. |
| `not` | `true` negates the criteria. |

| Operator | Matches when the field... |
| -------- | ------------------------- |
| `eq` | equals the value (compared as strings) |
| `like`, `sw`, `ew` | contains, starts with, ends with the value |
| `regex` | matches the regular expression |
| `i_eq`, `i_like`, `i_sw`, `i_ew`, `i_regex` | the same, case-insensitive |
| `gt`, `gte`, `lt`, `lte` | is greater, greater or equal, lower, lower or equal |
| `in` | is one of the values (the value is an array) |
| `contains` | (an array) contains the value |
| `is` | `is null` matches `null` and `undefined` |

`addFilter` also accepts the text format sent to the API (see below): `controller.addFilter('age gte 40')`.

### Sort

```ts
controller.sortBy({ field: 'lastname', dir: 'desc' }); // replaces the sort
controller.addSortBy({ id: 'firstname', field: 'firstname', dir: 'asc' }); // adds a criteria
controller.removeSortBy('firstname');
controller.clearSortBy();
```

`sortBy` also accepts an array of criterias. In local mode, the values are compared case-insensitively. A criteria
can name a comparator of the `comparators` option: `{ field: 'size', comparator: 'bySize' }`.

### Search

`controller.search(value)` filters the items on a free text:

- in local mode, by default, it keeps the items whose `text` contains the value (case-insensitive). Change it with the
  `searcher` option: an operator (`'i_sw'`, ...) applied to `text`, or a function `(data, search) => boolean`;
- in remote mode, the value is sent to the API as `search`: your API decides what it matches.

## Remote mode: the API contract

When `dataSource` is a URL, each change of the query calls the URL. The method is `GET` and the query is sent as
query parameters:

| Parameter | Sent when | Format | Example |
| --------- | --------- | ------ | ------- |
| `filter` | a filter is set | `<field> [not ]<operator> <value>`, groups `and(...;...)` / `or(...;...)`; strings are double-quoted | `role eq "admin"` |
| `sortBy` | a sort is set | `<field>,<dir>`, several criterias separated by `;` | `lastname,desc;firstname,asc` |
| `offset` | the offset is greater than 0 | a number | `50` |
| `limit` | a limit is set | a number | `50` |
| `search` | a search is set | the text | `emma` |
| `fields` | `setFields` was called | names separated by `,` | `id,firstname` |
| `sort` | `sort(dir)` was called | `asc` or `desc` | `desc` |
| other | `setParam(key, value)` was called | the value | |

Examples (before URL encoding):

```text
GET /api/users?limit=50
GET /api/users?filter=role eq "admin"&sortBy=lastname,desc&limit=50
GET /api/users?filter=and(role eq "admin";age gte 18)&offset=50&limit=50
GET /api/users?filter=or(role eq "admin";and(role eq "editor";active eq true))&search=emma&limit=50
```

`in` sends its values as one quoted list: `role in "admin,editor"`.

:::note
The first request and `reload()` add the parameter `noCache=true`. Ignore the parameters your API does not know.
:::

The API answers with the items of the page and the total number of items (all the pages):

```json
{
  "data": [{ "id": 1, "firstname": "Emma" }, { "id": 2, "firstname": "Liam" }],
  "total": 250
}
```

- The total lets the component know how many rows to display (scroll bar) and when to stop loading. Instead of the
  total, the API can answer `has_more: true` while there are more items.
- A plain array is also accepted: the collection stops loading when the array is shorter than `limit`.
- The names of the keys are options: `dataKey` (default `'data'`), `totalKey` (default `'total'`), `hasMoreKey`
  (default `'has_more'`).

### Change the request

| Option | Description |
| ------ | ----------- |
| `method` | The HTTP method, `GET` by default. With another method, the query is sent as a JSON body (the parsed query object: `{ filter, sortBy, limit, offset, search, ... }`) instead of query parameters. |
| `serializer` | `(query) => Record<string, string>`: builds the query parameters. Default: `defaultSerializer`. |
| `fetcher` | `(url, method, body, options) => Promise<T[] \| object>`: replaces the HTTP call (for a GraphQL API, a SDK, ...). `body` is the query object. |
| `headers`, `auth`, `onFetchSuccess`, `onFetchError` | Fetch options: extra headers, authentication (`true` sends the token of the user), result and error callbacks. |
| `throttle` | The minimal delay between two requests, in ms. |

```tsx title="src/users/UserList.tsx"
import { List, useListController } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string };

export const UserList = () => {
  const controller = useListController<User>('/api/v2/users', {
    adapter: (user) => ({ id: user.id, text: `${user.firstname} ${user.lastname}` }),
    dataKey: 'items', // { items: [...], count: 250 }
    totalKey: 'count',
    initialSortBy: { field: 'lastname', dir: 'asc' },
    auth: true,
  });
  return <List controller={controller} height={400} />;
};
```

### Remote example

```tsx live height=360
import { Button, List, useListController } from 'onekijs-ui';

export default function Example() {
  const controller = useListController<any>('/api/users', {
    adapter: (user) => ({ id: user.id, text: `${user.lastname} ${user.firstname} (${user.age})` }),
    initialSortBy: { field: 'lastname', dir: 'asc' },
  });
  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Button size="small" onClick={() => controller.sortBy({ field: 'age', dir: 'desc' })}>
          Sort by age
        </Button>
        <Button size="small" pattern="outline" onClick={() => controller.sortBy({ field: 'lastname', dir: 'asc' })}>
          Sort by name
        </Button>
      </div>
      <List controller={controller} height={220} />
      <p>
        {controller.total ?? '…'} users, status: {controller.status}
      </p>
    </>
  );
}
```

### Load once

With `fetchOnce`, the collection calls the URL once (without `offset` and `limit`), then filters, sorts and searches
in the browser. Use it for small reference lists (countries, roles, ...):

```tsx live height=300
import { List } from 'onekijs-ui';

export default function Example() {
  return (
    <List
      dataSource="/api/countries"
      fetchOnce
      adapter={(country) => ({ id: country.id, text: country.name })}
      height={260}
    />
  );
}
```

## Status

`controller.status` tells where the collection is:

| Status | Meaning |
| ------ | ------- |
| `not_ready` | Remote collection with `autoload: false`, not loaded yet. Call `controller.initialLoad()`. |
| `not_initialized` | The collection is being created. |
| `loading`, `fetching` | The whole collection is loading (`fetching`: a refresh while items are displayed). |
| `partial_loading`, `partial_fetching` | A page is loading. |
| `partial_loaded` | Some pages are loaded, others are not (remote mode). |
| `loaded` | All the items are loaded. |
| `error` | The last request failed (`controller.state.error`). |

The helpers `isCollectionLoading(collection)`, `isCollectionFetching(collection)` and `isCollectionReady(collection)`
(from `onekijs`) test these values.

## Brokers

A **broker** shares a query between several collections: a filter added to the broker is added to every collection
that subscribes to it. `Table` uses one for its select columns: all the selects of a column share the same options.

```tsx live
import { useEffect, useMemo } from 'react';
import { DefaultCollectionBroker } from 'onekijs';
import { Button, List, useListController } from 'onekijs-ui';

const roles = ['admin', 'developer', 'designer', 'manager'];

export default function Example() {
  const broker = useMemo(() => new DefaultCollectionBroker<string>(roles, {}), []);
  const left = useListController<string>([]);
  const right = useListController<string>([]);

  useEffect(() => {
    broker.addSubscriber('left', left.asService());
    broker.addSubscriber('right', right.asService());
    return () => {
      broker.removeSubscriber('left');
      broker.removeSubscriber('right');
    };
  }, [broker]);

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Button size="small" onClick={() => broker.addFilter({ id: 'no-admin', value: 'admin', not: true })}>
          Hide admin everywhere
        </Button>
        <Button size="small" pattern="outline" onClick={() => broker.removeFilter('no-admin')}>
          Show all
        </Button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <List controller={left} height={140} />
        <List controller={right} height={140} />
      </div>
    </>
  );
}
```

A subscriber receives the data (or the URL) and the query of the broker when it subscribes. The query methods of the
broker (`addFilter`, `removeFilter`, `sortBy`, `search`, ...) accept a last optional `subscriberId` to target one
subscriber.

## API

### Options of the collection hooks

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `adapter` | `(data: T) => ItemAdaptee` | | Builds the item (`id`, `text`, ...) from an element. |
| `autoload` | `boolean` | `true` | Remote mode: loads the data when the component mounts. |
| `fetchOnce` | `boolean` | | Remote mode: loads all the data once, then works locally. |
| `initialFilter` | `QueryFilter \| QueryFilterCriteria \| QueryFilterOrCriteria[]` | | The filter at creation. |
| `initialSortBy` | `string \| QuerySortBy \| QuerySortBy[]` | | The sort at creation. |
| `initialSearch` | `string \| number \| boolean` | | The search at creation. |
| `initialLimit`, `initialOffset` | `number` | | The page at creation. `Select` uses a limit of 20. |
| `initialFields`, `initialParams` | `string[]`, `object` | | The fields and the extra parameters at creation. |
| `searcher` | `QueryFilterCriteriaOperator \| (data, search) => boolean` | `'i_like'` | The local search. |
| `comparator`, `comparators` | `(a, b) => number`, `{ [name]: comparator }` | | Local sort: the default comparator and the named comparators. |
| `queryEngine` | `(items, query, comparator, comparators) => items` | | Replaces the local query (filter, search, sort). |
| `dataKey`, `totalKey`, `hasMoreKey` | `string` | `'data'`, `'total'`, `'has_more'` | The keys of the response. |
| `method` | `HttpMethod` | `GET` | The HTTP method. |
| `serializer` | `(query) => Record<string, string>` | `defaultSerializer` | Builds the query parameters. |
| `fetcher` | `(url, method, body, options) => Promise` | | Replaces the HTTP call. |
| `throttle` | `number` | `1` | Minimal delay between two requests (ms). |
| `mutateUrl` | `boolean` | | Writes the query in the URL of the page (with the router of the application). |
| `onQuerySuccess` | `(items) => items` | | Post-processes the items after a query. |

### Methods of a collection

| Method | Description |
| ------ | ----------- |
| `addFilter(filter, parentId?)` | Adds (or replaces, same `id`) a filter. `parentId` adds it in a group. |
| `addFilterCriteria(field, operator, value, not?, id?, parentId?)` | Adds a criteria. |
| `filter(filter)`, `removeFilter(id)`, `clearFilter()` | Replace, remove, clear the filter. |
| `sortBy(sort)`, `addSortBy(sort)`, `removeSortBy(id)`, `clearSortBy()` | Sort criterias. |
| `sort(dir)`, `clearSort()` | Sorts on the elements themselves (an array of strings, ...). |
| `search(value)`, `clearSearch()` | Free-text search. |
| `setFields(fields)`, `clearFields()`, `setParam(key, value)`, `setParams(params)`, `clearParam(key)`, `clearParams()` | Extra query parameters. |
| `setData(data)` | Replaces the data of a local collection. Throws on a remote collection. |
| `setUrl(url)` | Changes the URL (switches to remote mode). |
| `load(limit?, offset?)`, `initialLoad()` | Loads a page, loads the first page (with `autoload: false`). |
| `refresh()`, `reload()`, `reset()` | Runs the query again, reloads without cache, comes back to the initial query. |
| `startAutoRefresh(ms)`, `stopAutoRefresh()` | Reloads the data periodically. |
| `getQuery()`, `getFilter()`, `getSortBy()`, `getSearch()`, `getLimit()`, `getOffset()`, `isFiltered()` | Read the query. |
| `setSelected(by, target)`, `addSelected`, `removeSelected`, `setDisabled`, `setActive`, `setHighlighted`, ... | Change the state of items. `by` is `'id'`, `'uid'`, `'item'` or `'value'`. |
| `items`, `data`, `total`, `hasMore`, `status`, `url`, `state` | The items, the raw data, the total, the status. |

## Related

- [Controllers](./controllers.md): the controller hooks of the data components.
- The pages of [`List`](../components/data-display/list.md), [`Table`](../components/data-display/table.md),
  [`Tree`](../components/data-display/tree.md) and [`Select`](../components/forms/select.md) show their data sources
  in context.
- The [Collections guide](/docs/guides/collections/overview) of the framework: `useCollection`, the query and the
  remote API.
