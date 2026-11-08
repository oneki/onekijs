---
title: Collections
description: What a collection is, how to create one from a local array or a remote URL with useCollection, and how to read its items.
sidebar_position: 1
---

# Collections

A collection is a list of entries that you can **filter**, **sort**, **search** and **page**. The same API works on a
local array (the queries are executed in the browser) and on a remote URL (every query is sent to the server). Use a
collection for every list that the user explores: a table, a list with a search box, the options of a select, ...

```ts
const collection = useCollection<T>(dataSource, options);
```

- `dataSource` is an array (a **local** collection) or a URL (a **remote** collection). A function that returns the
  array (or a promise of it) also creates a local collection: it is called once, at mount.
- `options` are the initial query (`initialFilter`, `initialSortBy`, `initialSearch`, `initialLimit`, ...) and the
  behaviour of the collection (`adapter`, `dataKey`, ...). They are read once, when the collection is created.
- The component is re-rendered every time the collection changes.

## A local collection

```tsx live height=330
import { useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

type Person = { id: number; name: string; role: string; age: number };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin', age: 31 },
  { id: 2, name: 'Liam', role: 'developer', age: 25 },
  { id: 3, name: 'Olivia', role: 'developer', age: 42 },
  { id: 4, name: 'Noah', role: 'support', age: 25 },
  { id: 5, name: 'Ava', role: 'designer', age: 37 },
];

export default function Example() {
  const collection = useCollection(people, {
    // the text of an item is what `search` looks into
    adapter: (person) => ({ id: person.id, text: person.name }),
  });

  return (
    <div>
      <input placeholder="Search a name" onChange={(e) => collection.search(e.target.value)} />{' '}
      <Button size="small" onClick={() => collection.sortBy({ field: 'age', dir: 'asc' })}>
        Youngest first
      </Button>{' '}
      <Button size="small" onClick={() => collection.filter({ field: 'role', value: 'developer' })}>
        Developers
      </Button>{' '}
      <Button size="small" onClick={() => collection.clearFilter()}>
        Everybody
      </Button>
      <p>{collection.total} people</p>
      <ul>
        {collection.data?.map((person) => (
          <li key={person.id}>
            {person.name}, {person.role}, {person.age}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## A remote collection

With a URL, the collection sends the query to the server (`GET /api/users?sortBy=age,desc&limit=5`) and expects the
entries in the response. Here, the first five users are loaded, and `load` fetches the next page:

```tsx live height=330
import { useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string; age: number };

export default function Example() {
  const collection = useCollection<User>('/api/users', {
    initialSortBy: { field: 'age', dir: 'desc' },
    initialLimit: 5,
  });

  return (
    <div>
      <ul>
        {collection.data?.map((user) => (
          <li key={user.id}>
            {user.firstname} {user.lastname}, {user.age}
          </li>
        ))}
      </ul>
      <p>
        {collection.data?.length ?? 0} of {collection.total ?? '?'} users ({collection.status}){' '}
        {collection.hasMore && (
          <Button size="small" onClick={() => collection.load(5, collection.items.length)}>
            Load more
          </Button>
        )}
      </p>
    </div>
  );
}
```

[Remote collections](./remote.md) describes the query string and the response the server must return.

## Read the collection

| Property | Description |
| -------- | ----------- |
| `data` | The entries that match the query, in order (the entries of the items that are loaded). |
| `items` | The items: an entry wrapped with its metadata (`id`, `text`, `selected`, `loadingStatus`, ...). For a remote collection, an item can be `undefined` or still loading. See [Items and statuses](./items.md). |
| `status` | `loading`, `loaded`, `partial_loaded`, `error`, ... See [Items and statuses](./items.md#statuses). |
| `total` | The number of entries that match the query: the length of `items` for a local collection, the total returned by the server for a remote one. |
| `hasMore` | `true` if the server has more entries (remote paging). |

The query is read with `getFilter()`, `getSortBy()`, `getSearch()`, `getLimit()`, `getOffset()`, `getParams()` and
`isFiltered()`.

## Change the query

Every method that changes the query executes it again: locally, or with a new request.

| Method | Effect |
| ------ | ------ |
| `filter(filter)`, `addFilter(...)`, `addFilterCriteria(...)`, `removeFilter(id)`, `clearFilter()` | Keep the entries that match conditions. See [Filter, sort and search](./query.md#filter). |
| `sortBy(sortBy)`, `addSortBy(...)`, `removeSortBy(id)`, `clearSortBy()`, `sort(dir)`, `clearSort()` | Order the entries. |
| `search(text)`, `clearSearch()` | Keep the entries whose text contains a string. |
| `load(limit, offset)` | Load a page (remote collections). |
| `setFields(fields)`, `setParam(key, value)`, `setParams(params)` | Ask the server for some properties only, send extra parameters. |
| `refresh()`, `reload()` | Execute the current query again (`reload` also forgets the loaded pages). |

## Replace the data

The `dataSource` passed to `useCollection` is read once. When the array changes (or the URL), tell the collection:

```tsx title="src/components/People.tsx"
import { useEffect } from 'react';
import { useCollection } from 'onekijs';

export default function People({ people }: { people: { id: number; name: string }[] }) {
  const collection = useCollection(people);

  useEffect(() => {
    // the query (filter, sort, ...) is kept and applied to the new data
    collection.setData(people);
  }, [people]);

  return <p>{collection.total} people</p>;
}
```

`setUrl(url)` does the same for a remote collection. `setData` throws on a remote collection.

## Collections in Oneki UI

The data components of Oneki UI are collections: `useTableController`, `useListController` and
`useSelectController` create a collection (with the same options as `useCollection`) that the `Table`, `List` and
`Select` components display. Everything in this guide applies to them: `controller.addFilter(...)`,
`controller.sortBy(...)`, `controller.load(...)`, ... The components of Oneki UI are documented in the Oneki UI part of
this site: [Table](/ui/components/table), [List](/ui/components/list), [Select](/ui/components/select) and the
[Collections foundations page](/ui/foundations/collections).

## Related

- [Filter, sort and search](./query.md)
- [Remote collections](./remote.md)
- [Items and statuses](./items.md)
- [Query engine and brokers](./advanced.md)
- [API](./api.md)
