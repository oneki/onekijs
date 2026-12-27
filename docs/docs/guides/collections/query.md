---
title: Filter, sort and search
description: Build the query of a collection - filters with criterias and operators, sort by one or several fields, search, fields and extra parameters.
sidebar_position: 2
---

# Filter, sort and search

The query of a collection has a filter, a sort, a search text, a page (`offset`, `limit`), a list of fields and extra
parameters. Each part has an `initialXxx` option (the query at creation) and methods to change it. This page uses
local collections: the queries run in the browser. On a remote collection, the same query is
[sent to the server](./remote.md#the-query-sent-to-the-server).

## Filter

A **criteria** is a condition on a field:

```ts
{ field: 'age', operator: 'gte', value: 30 }
```

| Operator | Matches when the field... |
| -------- | ------------------------- |
| `eq` (default) | is equal to the value (compared as strings: `25` equals `'25'`) |
| `like` | contains the value |
| `sw`, `ew` | starts with, ends with the value |
| `regex` | matches the regular expression |
| `i_eq`, `i_like`, `i_sw`, `i_ew`, `i_regex` | same, case-insensitive (all but `i_regex` also ignore the accents) |
| `gt`, `gte`, `lt`, `lte` | is greater (or equal), lower (or equal) than the value |
| `in` | is one of the values (`value` is an array) |
| `is` | is strictly equal (`===`) to the value; `null` matches `null` and `undefined` |
| `contains` | is an array that contains the value |

- `not: true` inverts the criteria.
- `field` is a path: `address.city`. Without `field`, the operator is applied to the entry itself (a collection of
  strings).
- With an array as `value` (and an operator other than `in`), the criteria matches if one of the values matches. With
  an array as field value, it matches if one of the elements matches.

A **filter** combines criterias, or other filters, with `and` (default) or `or`:

```ts
{
  operator: 'or',
  criterias: [
    { field: 'role', value: 'admin' },
    { operator: 'and', criterias: [{ field: 'role', value: 'developer' }, { field: 'age', operator: 'gte', value: 40 }] },
  ],
}
```

`filter()` and `initialFilter` accept a criteria, a filter, or an array of criterias and filters (combined with
`and`):

```tsx live height=300
import { useCollection } from 'onekijs';
import { Button } from 'onekijs-ui';

type Person = { id: number; name: string; role: string; age: number; skills: string[] };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin', age: 31, skills: ['linux', 'sql'] },
  { id: 2, name: 'Liam', role: 'developer', age: 25, skills: ['react', 'sql'] },
  { id: 3, name: 'Olivia', role: 'developer', age: 42, skills: ['java'] },
  { id: 4, name: 'Noah', role: 'support', age: 25, skills: [] },
  { id: 5, name: 'Ava', role: 'designer', age: 37, skills: ['figma', 'react'] },
];

export default function Example() {
  const collection = useCollection(people);

  return (
    <div>
      <Button size="small" onClick={() => collection.filter({ field: 'role', operator: 'in', value: ['admin', 'designer'] })}>
        Admins and designers
      </Button>{' '}
      <Button size="small" onClick={() => collection.filter({ field: 'skills', operator: 'contains', value: 'react' })}>
        React
      </Button>{' '}
      <Button
        size="small"
        onClick={() =>
          collection.filter([
            { field: 'age', operator: 'lt', value: 40 },
            { field: 'name', operator: 'i_sw', value: 'e', not: true },
          ])
        }
      >
        Under 40, name not starting with E
      </Button>{' '}
      <Button size="small" onClick={() => collection.clearFilter()}>
        Clear
      </Button>
      <ul>
        {collection.data?.map((person) => (
          <li key={person.id}>
            {person.name}, {person.role}, {person.age}, {person.skills.join(' ')}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Add and remove criterias

In a screen with several filter controls, each control owns one criteria. Give the criteria an `id`:
`addFilterCriteria` (or `addFilter`) **replaces** the criteria that has the same id, and `removeFilter(id)` removes
it. The other criterias are kept.

```ts
collection.addFilterCriteria(field, operator, value, not?, id?, parentFilterId?);
collection.addFilter(criteriaOrFilter, parentFilterId?);
collection.removeFilter(id);
```

```tsx live height=300
import { useCollection } from 'onekijs';

type Person = { id: number; name: string; role: string; age: number };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin', age: 31 },
  { id: 2, name: 'Liam', role: 'developer', age: 25 },
  { id: 3, name: 'Olivia', role: 'developer', age: 42 },
  { id: 4, name: 'Noah', role: 'support', age: 25 },
  { id: 5, name: 'Ava', role: 'designer', age: 37 },
];

export default function Example() {
  const collection = useCollection(people);

  const onRole = (role: string) => {
    if (role) collection.addFilterCriteria('role', 'eq', role, false, 'role');
    else collection.removeFilter('role');
  };

  const onAge = (age: string) => {
    if (age) collection.addFilterCriteria('age', 'gte', Number(age), false, 'age');
    else collection.removeFilter('age');
  };

  return (
    <div>
      <select onChange={(e) => onRole(e.target.value)}>
        <option value="">All the roles</option>
        <option value="admin">admin</option>
        <option value="developer">developer</option>
        <option value="designer">designer</option>
        <option value="support">support</option>
      </select>{' '}
      <input type="number" placeholder="Minimum age" onChange={(e) => onAge(e.target.value)} />
      <p>
        {collection.total} people {collection.isFiltered() && '(filtered)'}
      </p>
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

`getFilter()` returns the whole filter and `getFilterById(id)` one criteria or filter. A filter can have an `id` too:
pass it as `parentFilterId` to add a criteria inside it (for example in an `or` group).

## Sort

`sortBy` takes a field name (ascending), a `{ field, dir }` object or an array of them. With an array, the first sort
has priority and the next ones break the ties.

```ts
collection.sortBy('name');
collection.sortBy({ field: 'age', dir: 'desc' });
collection.sortBy([{ field: 'age', dir: 'desc' }, { field: 'name' }]);
```

| Method | Effect |
| ------ | ------ |
| `sortBy(sortBy)` | Replaces the sort. |
| `addSortBy(sortBy, prepend = true)` | Adds a sort, first (or last with `prepend: false`). A sort on the same field and direction is moved. |
| `removeSortBy(id)` | Removes the sort that has this `id`. |
| `clearSortBy()` | Removes all the sorts. |
| `getSortBy()`, `getSortByField(field)` | Reads the current sort. |

```tsx live height=300
import { useCollection } from 'onekijs';

type Person = { id: number; name: string; role: string; age: number };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin', age: 31 },
  { id: 2, name: 'Liam', role: 'developer', age: 25 },
  { id: 3, name: 'Olivia', role: 'developer', age: 42 },
  { id: 4, name: 'Noah', role: 'support', age: 25 },
  { id: 5, name: 'Ava', role: 'designer', age: 37 },
];

const columns: (keyof Person)[] = ['name', 'role', 'age'];

export default function Example() {
  const collection = useCollection(people, { initialSortBy: 'name' });

  // click on a header: ascending, then descending
  const toggle = (field: string) => {
    const current = collection.getSortByField(field);
    collection.sortBy({ field, dir: current?.dir === 'asc' ? 'desc' : 'asc' });
  };

  const arrow = (field: string) => {
    const current = collection.getSortByField(field);
    return current ? (current.dir === 'desc' ? ' ▼' : ' ▲') : '';
  };

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} style={{ cursor: 'pointer', textAlign: 'left' }} onClick={() => toggle(column)}>
              {column}
              {arrow(column)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {collection.data?.map((person) => (
          <tr key={person.id}>
            {columns.map((column) => (
              <td key={column}>{person[column]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

Strings are compared case-insensitively. For a custom order on a local collection, declare named comparators and
reference them in the sort:

```ts
const priorities = ['high', 'medium', 'low'];
const collection = useCollection(tasks, {
  comparators: { priority: (a, b) => priorities.indexOf(a) - priorities.indexOf(b) },
  initialSortBy: { field: 'priority', comparator: 'priority' },
});
```

A collection of strings or numbers (no field to sort on) is sorted with `sort('asc' | 'desc')` (and `initialSort`),
using the `comparator` option.

## Search

`search(text)` keeps the entries whose **text** contains the search, case-insensitive. The text of an entry is
defined by the [adapter](./items.md#adapter): without adapter, it is the `text` property of the entry, or the entry
itself for a string or a number. An object without `text` and without adapter never matches a search.

To search in several properties, return them in the text, or replace the matching with `searcher`: an operator applied
to the text (`'i_sw'` to match the beginning) or a function:

```tsx live height=280
import { useCollection } from 'onekijs';

type Person = { id: number; name: string; role: string; email: string };

const people: Person[] = [
  { id: 1, name: 'Emma', role: 'admin', email: 'emma@example.com' },
  { id: 2, name: 'Liam', role: 'developer', email: 'liam@corp.example' },
  { id: 3, name: 'Olivia', role: 'developer', email: 'olivia@example.com' },
  { id: 4, name: 'Noah', role: 'support', email: 'noah@corp.example' },
];

export default function Example() {
  const collection = useCollection(people, {
    // the search matches the name, the role or the email
    searcher: (person, search) => {
      const text = String(search ?? '').toLowerCase();
      return [person.name, person.role, person.email].some((value) => value.toLowerCase().includes(text));
    },
  });

  return (
    <div>
      <input placeholder="Try 'dev' or 'corp'" onChange={(e) => collection.search(e.target.value)} />
      <ul>
        {collection.data?.map((person) => (
          <li key={person.id}>
            {person.name}, {person.role}, {person.email}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

On a remote collection, the search is sent to the server (`search=...`), which decides how to match it.

## Fields and parameters

- `setFields(['id', 'name'])` (or `initialFields`) asks for some properties only: a remote collection sends
  `fields=id,name`, a local collection keeps only these properties in `data`.
- `setParam(key, value)`, `setParams(object)` (or `initialParams`) add query parameters for the server, for the
  parts of your API that are not filters (`?archived=true`, `?tenant=acme`). A local collection ignores them.
- `clearFields()`, `clearParam(key)`, `clearParams()`, `clearSearch()`, `clearSort()` remove a part of the query.

## Paging

`offset` and `limit` page a **remote** collection: see [Remote collections](./remote.md#paging). A local collection
always contains all the entries that match the query (the Oneki UI components virtualize long lists).

## Related

- [Remote collections](./remote.md)
- [Items and statuses](./items.md)
- [API](./api.md)
