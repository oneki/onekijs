---
title: Query engine and brokers
description: Replace the query engine of local collections, reuse it on the server, and drive several collections at once with a broker.
sidebar_position: 5
---

# Query engine and brokers

This page is for advanced use cases: a custom engine for local queries, and brokers that apply the same query to
several collections.

## The query engine

A local collection executes its queries with `defaultQueryEngine`: it filters the items (`applyFilter`), keeps the
ones that match the search (`applySearch`), sorts them (`applySortBy`, or `applySort` for `sort`) and keeps the
requested fields (`applyFields`). All these functions are exported.

Replace it with the `queryEngine` option, for example to search in a precomputed index. The engine receives the
items, the query (without `offset` and `limit`), the comparator, the named comparators and the searcher, and returns
the items to display:

```tsx live height=260
import { defaultQueryEngine, QueryEngine, useCollection } from 'onekijs';

type Word = { id: number; word: string };

const words: Word[] = ['été', 'Écran', 'école', 'arbre', 'Zèbre', 'élève'].map((word, i) => ({ id: i, word }));

// removes the accents, so that "ecole" finds "école"
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const accentInsensitiveEngine: QueryEngine<Word, any> = (items, query, comparator, comparators, searcher) => {
  const search = query.search ? normalize(String(query.search)) : undefined;
  const result = defaultQueryEngine(items, { ...query, search: undefined }, comparator, comparators, searcher);
  return search ? result.filter((item) => normalize(item.data!.word).includes(search)) : result;
};

export default function Example() {
  const collection = useCollection(words, { queryEngine: accentInsensitiveEngine });

  return (
    <div>
      <input placeholder="Try 'ecole' or 'e'" onChange={(e) => collection.search(e.target.value)} />
      <p>{collection.data?.map((w) => w.word).join(', ')}</p>
    </div>
  );
}
```

The same functions run in Node.js: an API written in JavaScript can parse the query string with `parseQuery` (it
expects the filter as JSON encoded in base64, the format of `urlSerializer`) or `deserializeFilterOrCriteria` (the
`filter` parameter sent by the collections), and execute it with `defaultQueryEngine`.

## Brokers

A broker drives several collections with one query. The Oneki UI [table](/ui/components/table) uses one for its select columns: every row has
its own select, and a filter added to the broker is applied to all of them.

Create a `DefaultCollectionBroker` with a data source (array or URL) and the initial query options. A collection
subscribes with `addSubscriber(id, collection)`: it receives the data source and the query of the broker. Create the
subscribed collections with `brokerable: true`, so they wait for the broker instead of loading on their own.

```tsx live height=260
import { useEffect, useMemo } from 'react';
import { DefaultCollectionBroker, useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

type Person = { id: number; name: string; role: string };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin' },
  { id: 2, name: 'Liam', role: 'developer' },
  { id: 3, name: 'Olivia', role: 'developer' },
  { id: 4, name: 'Noah', role: 'support' },
];

function PeopleList({ broker, id }: { broker: DefaultCollectionBroker<Person>; id: string }) {
  const collection = useCollection<Person>(undefined, { brokerable: true });

  useEffect(() => {
    broker.addSubscriber(id, collection.asService());
    return () => broker.removeSubscriber(id);
  }, []);

  return (
    <p>
      {id}: {collection.data?.map((person) => person.name).join(', ')}
    </p>
  );
}

export default function Example() {
  const broker = useMemo(() => new DefaultCollectionBroker<Person>(people, {}), []);

  return (
    <div>
      <PeopleList broker={broker} id="first" />
      <PeopleList broker={broker} id="second" />
      <Button size="small" onClick={() => broker.addFilterCriteria('role', 'eq', 'developer', false, 'role')}>
        Developers in both lists
      </Button>{' '}
      <Button size="small" onClick={() => broker.removeFilter('role')}>
        Everybody
      </Button>{' '}
      <Button size="small" onClick={() => broker.sortBy({ field: 'name', dir: 'desc' }, 'second')}>
        Sort the second list only
      </Button>
    </div>
  );
}
```

The methods of a broker (`filter`, `addFilter`, `addFilterCriteria`, `removeFilter`, `sortBy`, `search`, `setData`,
`setUrl`, `setParam`, ...) are those of a collection, with an optional last argument `subscriberId`: without it,
the change is applied to every subscriber (and to the subscribers that come later), with it, to one subscriber.

## Related

- [Filter, sort and search](./query.md)
- [API](./api.md)
