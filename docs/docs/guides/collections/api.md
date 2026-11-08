---
title: API
description: Reference of useCollection - its options, the properties and methods of a collection, and the query types.
sidebar_position: 6
---

# Collections API

## useCollection

```ts
function useCollection<T = any>(
  dataSource: T[] | string | (() => T[] | Promise<T[]>) | CollectionProxy<T> | undefined,
  options?: UseCollectionOptions<T>,
): CollectionProxy<T>;
```

- An array creates a local collection, a URL a remote collection, `undefined` an empty local collection (filled later
  with `setData`, or by a broker). A function creates a local collection filled with what it returns (an array or a
  promise of an array): it is called once, at mount. An existing collection is returned as is.
- The data source and the options are read once.
- `asService()` returns the underlying service (to give to a broker, for example).

## Options

`UseCollectionOptions` is `CollectionOptions` plus the request options (`FetchOptions`: `headers`, `delayLoading`,
`onFetchError`, `onFetchSuccess`, `fetcher`, ...) described in the [Data fetching guide](../data-fetching/requests.md#api). `auth` also accepts `true`
(the token of the logged-in user).

<!-- props:start CollectionOptions -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `active` | `T[]` |  | Entries to mark as active at creation (the entries are matched by id). Later changes: `setActive('value', entries)`. |
| `adapter` | `ItemAdapter<T>` |  | Converts a data entry into the metadata of its item: `id` (unique key), `text` (searched by `search` and displayed by the UI components), `selected`, `disabled`, ... By default, the `id` and `text` are the `id` and `text` properties of the data, or the data itself for a string or a number. |
| `autoload` | `boolean` | `true` | Loads a remote collection when the component mounts. With `false`, the collection waits for a call to `initialLoad()`. |
| `brokerable` | `boolean` |  | The collection is not ready until a broker (`DefaultCollectionBroker`) subscribes it and sends it its data source and query. |
| `comparator` | `QuerySortComparator<T>` | `defaultComparator` | Compares two data entries for `sort('asc' \| 'desc')` (local collections only). The default comparator is case-insensitive for strings. |
| `comparators` | `AnonymousObject<QuerySortComparator<T>>` |  | Named comparators, referenced by the `comparator` property of a `sortBy` (local collections only). |
| `dataKey` | `string` | `'data'` | The property of the server response that contains the array of entries (when the response is an object). |
| `disabled` | `T[]` |  | Entries to mark as disabled at creation (the entries are matched by id). Later changes: `setDisabled('value', entries)`. |
| `fetcher` | `CollectionFetcher<T>` |  | Replaces the function that sends the request (`asyncHttp`). It receives the URL, the method, the body and the fetch options (with the serialized query in `query`). |
| `fetchOnce` | `boolean` |  | Fetches the whole remote collection once (without the paging parameters) and then filters, sorts and searches it locally. |
| `hasMoreKey` | `string` | `'has_more'` | The property of the server response that indicates if more entries are available (`true` / `false`). |
| `highlighted` | `T[]` |  | Entries to mark as highlighted at creation (the entries are matched by id). Later changes: `setHighlighted('value', entries)`. |
| `initialFields` | `string[]` |  | The initial fields: the server is asked to return only these properties (`fields=a,b`). A local collection keeps only these properties. |
| `initialFilter` | `QueryFilter \| QueryFilterCriteria \| QueryFilterOrCriteria[]` |  | The initial filter: a criteria (`{ field, operator, value }`), an array of criterias / filters (combined with `and`) or a filter (`{ operator: 'and' \| 'or', criterias }`). |
| `initialLimit` | `number` |  | The initial number of entries requested to the server (paging). Ignored by a local collection. |
| `initialOffset` | `number` |  | The initial index of the first entry requested to the server (paging). Ignored by a local collection. |
| `initialParams` | `AnonymousObject` |  | Additional query parameters sent to the server (`{ status: 'active' }` adds `status=active`). |
| `initialSearch` | `Primitive` |  | The initial search text. A local collection keeps the items whose `text` contains it (case-insensitive by default, see `searcher`). A remote collection sends it as `search=...`. |
| `initialSort` | `QuerySortDir` |  | The initial direction of a sort on the whole entry (`asc` or `desc`), for a collection of strings or numbers. Use `initialSortBy` for objects. |
| `initialSortBy` | `string \| QuerySortBy \| QuerySortBy[]` |  | The initial sort: a field name (ascending), a `{ field, dir }` object or an array of them (the first one has priority). |
| `method` | `HttpMethod` | `HttpMethod.Get` | The HTTP method of the request. With a method other than GET, the query is sent as a JSON body instead of query parameters. |
| `mutateUrl` | `boolean` | `false` | Synchronizes the query (filter, sort, search, offset, limit) with the URL of the page: the query is written in the URL and read from it at mount (a page reload or a shared link keeps the filters). |
| `onQueryError` | `ErrorCallback` |  | Called when the local query engine throws an error (local collections only). |
| `onQuerySuccess` | `(result: I[]) => I[]` |  | Called with the items returned by a query (local or remote). The returned items replace them. |
| `queryEngine` | `QueryEngine<T, I>` |  | Replaces the engine that filters, searches and sorts a local collection (`defaultQueryEngine`). |
| `searcher` | `QuerySearcher<T>` | `'i_like'` | How `search` matches an item of a local collection: an operator applied to the `text` of the item (`i_like`, `sw`, ...) or a function `(data, search) => boolean`. |
| `selected` | `T[]` |  | Entries to mark as selected at creation (the entries are matched by id). Later changes: `setSelected('value', entries)`. |
| `serializer` | `QuerySerializer` | `defaultSerializer` | Converts the query into the query parameters sent to the server. |
| `throttle` | `number` |  | Minimal number of milliseconds between two requests to the server (the requests in between are dropped, the last one is sent). |
| `totalKey` | `string` | `'total'` | The property of the server response that contains the total number of entries (all pages). |
<!-- props:end -->

## Properties

| Property | Type | Description |
| -------- | ---- | ----------- |
| `data` | `T[] \| undefined` | The loaded entries that match the query. |
| `items` | `(Item<T> \| undefined)[]` | The items (entry + metadata). |
| `status` | `CollectionStatus` | See [statuses](./items.md#statuses). |
| `total` | `number \| undefined` | Number of entries that match the query. |
| `hasMore` | `boolean` | The server has more entries. |
| `dataSource` | `T[] \| string \| undefined` | The data source. |
| `state` | `CollectionState` | The whole state (`selected`, `error`, `limit`, `offset`, ...). |

## Methods

| Method | Description |
| ------ | ----------- |
| `filter(filter)` | Replaces the filter (criteria, filter or array). |
| `addFilter(filterOrCriteria, parentFilterId?)` | Adds a criteria or a filter (replaces the one with the same `id`). |
| `addFilterCriteria(field, operator, value, not?, id?, parentFilterId?)` | Adds a criteria. |
| `removeFilter(id)` | Removes the criteria or filter with this `id`. |
| `clearFilter()` | Removes the filter. |
| `getFilter()`, `getFilterById(id)`, `isFiltered()` | Read the filter (`isFiltered` is also `true` with a search). |
| `sortBy(sortBy)` | Replaces the sort (field name, `{ field, dir }` or array). |
| `addSortBy(sortBy, prepend = true)`, `removeSortBy(id)`, `clearSortBy()` | Change the sort. |
| `getSortBy()`, `getSortByField(field)`, `getSortById(id)` | Read the sort. |
| `sort(dir)`, `clearSort()`, `getSort()` | Sort the whole entries (collection of strings or numbers). |
| `search(text)`, `clearSearch()`, `getSearch()` | The search. |
| `setFields(fields)`, `clearFields()`, `getFields()` | The fields to return. |
| `setParam(key, value)`, `setParams(params)`, `clearParam(key)`, `clearParams()`, `getParam(key)`, `getParams()` | Extra query parameters. |
| `load(limit?, offset?)` | Loads a page (remote). |
| `getLimit()`, `getOffset()` | The current page. |
| `query(query)` | Executes a whole query (`{ filter, sortBy, search, limit, offset, ... }`). |
| `refresh(query?)` | Executes the query again (or a new query), without the cache. |
| `reload()` | Forgets the items and loads the first page again. |
| `reset()` | Goes back to the initial state and query. |
| `initialLoad()` | Sends the first request of a collection created with `autoload: false`. |
| `setData(data, query?)` | Replaces the entries of a local collection. |
| `setUrl(url, query?)` | Replaces the URL (the collection becomes remote). |
| `startAutoRefresh(ms)`, `stopAutoRefresh()` | Refreshes periodically. |
| `startFollow(ms)`, `stopFollow()` | Loads the new entries periodically. |
| `adapt(entry)`, `getItem(uid)` | Get the item of an entry. |
| `setSelected`, `addSelected`, `removeSelected` (and `Active`, `Highlighted`, `Disabled`) | See [items](./items.md#selected-active-highlighted-and-disabled-items). |
| `setMeta(by, target, key, value)` | Sets a property on the items. |
| `setStatus(status)` | Forces the status. |

## Query types

### QueryFilterCriteria

<!-- props:start QueryFilterCriteria -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `field` | `string` |  | The path of the field (`address.city`). Without field, the operator is applied to the entry itself |
| `id` | `QueryFilterId` |  | Identifies the criteria, to replace or remove it later (`removeFilter(id)`) |
| `not` | `boolean` | `false` | Inverts the result of the criteria |
| `operator` | `QueryFilterCriteriaOperator` | `'eq'` | The comparison: `eq`, `like` (contains), `sw` (starts with), `ew` (ends with), `regex`, their case-insensitive versions (`i_eq`, `i_like`, `i_sw`, `i_ew`, `i_regex`), `gt`, `gte`, `lt`, `lte`, `in` (the field is one of the values), `is` (strict equality, `null` matches `null` and `undefined`) and `contains` (the field is an array that contains the value) |
| `value` | `QueryFilterCriteriaValue \| QueryFilterCriteriaValue[]` |  | **Required.** The value to compare with. With an array, the criteria matches if one of the values matches |
<!-- props:end -->

### QueryFilter

<!-- props:start QueryFilter -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `criterias` | `QueryFilterOrCriteria[]` |  | **Required.** The criterias and sub-filters |
| `id` | `QueryFilterId` |  | Identifies the filter, to replace or remove it later (`removeFilter(id)`) or to add a criteria in it |
| `operator` | `'and' \| 'or'` | `'and'` | How the criterias are combined |
<!-- props:end -->

### QuerySortByField

<!-- props:start QuerySortByField -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `comparator` | `string` |  | The name of a comparator declared in the `comparators` option (local collections only) |
| `dir` | `QuerySortDir` | `'asc'` | The direction |
| `field` | `string` |  | **Required.** The path of the field |
| `id` | `string` |  | Identifies the sort, to remove it later (`removeSortBy(id)`) |
<!-- props:end -->

A sort on several fields with the same direction can also be written `{ id, dir, fields: ['lastname', 'firstname'] }`
(`QuerySortByMultiFields`).

### Query

<!-- props:start Query -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `fields` | `string[]` |  | The properties to return |
| `filter` | `QueryFilter` |  | The filter |
| `limit` | `number` |  | The number of entries to return (paging) |
| `offset` | `number` |  | The index of the first entry to return (paging) |
| `params` | `AnonymousObject` |  | Additional parameters sent to the server |
| `search` | `Primitive` |  | The search text |
| `sort` | `QuerySortDir` |  | The sort direction of the whole entry (collection of strings or numbers) |
| `sortBy` | `QuerySortBy[]` |  | The sort, by field |
<!-- props:end -->

## Utilities

| Function | Description |
| -------- | ----------- |
| `defaultQueryEngine(items, query, comparator, comparators, searcher?)` | The engine of the local collections. |
| `applyFilter(item, filter)`, `applyCriteria(item, criteria)`, `applyOperator(operator, left, right)` | Evaluate a filter. |
| `defaultSerializer(query)` | The query parameters sent to a server. |
| `urlSerializer(query)` | The query parameters written in the URL of the page (`mutateUrl`). |
| `parseQuery(params)` | Parses query parameters (`URLSearchParams` or an object of decoded values) into a `Query`. The filter can be in the `defaultSerializer` format (sent to a server) or in the `urlSerializer` format (base64, in the URL of the page). |
| `deserializeFilterOrCriteria(text)` | Parses a filter in the `defaultSerializer` format (`and(role eq "admin";age gte 30)`). |
| `formatFilter(filter)` | Normalizes a criteria, an array or a string into a `QueryFilter`. |
| `defaultComparator(a, b)` | The default comparator (case-insensitive for strings). |
