---
title: Local state
description: Keep the state of a component with useLocalState, and move to a local service when the logic grows.
sidebar_position: 1
---

# Local state

A local state belongs to one component: it is created when the component is mounted and lost when it is unmounted.
Oneki.js offers `useLocalState` for a simple state, and local services when the state comes with logic (several
updates, API calls).

## useLocalState

`useLocalState(initialState)` returns the state and a `setState(key, value)` function. The state is an **object**:
`setState` updates one of its properties.

```tsx live
import { useLocalState } from 'onekijs';

export default function Counter() {
  const [state, setState] = useLocalState({ count: 0, step: 1 });
  return (
    <div>
      <p>Count: {state.count}</p>
      <label>
        Step{' '}
        <input type="number" value={state.step} onChange={(e) => setState('step', Number(e.target.value))} />
      </label>{' '}
      <button onClick={() => setState('count', state.count + state.step)}>Add</button>{' '}
      <button onClick={() => setState('count', 0)}>Reset</button>
    </div>
  );
}
```

The key is a path: use dots to update a nested property or an element of an array. The objects on the path are
created if they don't exist.

```tsx live
import { useLocalState } from 'onekijs';

type ProfileState = {
  user: { name: string; address: { city: string } };
  tags: string[];
};

export default function Profile() {
  const [state, setState] = useLocalState<ProfileState>({
    user: { name: 'Ada', address: { city: 'London' } },
    tags: ['math'],
  });
  return (
    <div>
      <input value={state.user.name} onChange={(e) => setState('user.name', e.target.value)} />{' '}
      <input value={state.user.address.city} onChange={(e) => setState('user.address.city', e.target.value)} />{' '}
      <button onClick={() => setState('tags', [...state.tags, `tag${state.tags.length}`])}>Add a tag</button>{' '}
      <button onClick={() => setState('tags.0', 'science')}>Rename the first tag</button>
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </div>
  );
}
```

`setState` never mutates the state: it produces a new state (with [Immer](https://immerjs.github.io/immer/)) and the
component re-renders. The state you read is frozen: create new arrays and objects (`[...state.tags, tag]`) instead of
mutating them (`state.tags.push(tag)` throws an error).

:::tip
`useLocalState` is the equivalent of `useState` with an object, without having to copy the object on each update
(`setUser({ ...user, address: { ...user.address, city } })`). For a single primitive value, React's `useState` is
perfectly fine.
:::

## When the logic grows: a local service

When the updates of the state become more than `setState(key, value)` (several properties updated together, a
loading flag around an API call, a debounced search), move the logic to a local service: a class with reducers
(synchronous updates) and sagas (asynchronous flows), used with `useLocalService`.

```ts title="src/modules/search/SearchService.ts"
import { asyncGet, DefaultLocalService, reducer, saga, SagaEffect, service } from 'onekijs';

export interface SearchState {
  loading: boolean;
  results: string[];
}

@service
export class SearchService extends DefaultLocalService<SearchState> {
  @reducer
  setResults(results: string[]): void {
    this.state.results = results;
    this.state.loading = false;
  }

  @reducer
  setLoading(loading: boolean): void {
    this.state.loading = loading;
  }

  // a new search cancels the previous one
  @saga(SagaEffect.Latest)
  *search(text: string) {
    yield this.setLoading(true);
    const results: string[] = yield asyncGet(`/api/search?q=${encodeURIComponent(text)}`);
    yield this.setResults(results);
  }
}
```

```tsx title="src/modules/search/Search.tsx"
import { useLocalService } from 'onekijs';
import { SearchService, type SearchState } from './SearchService';

const initialState: SearchState = { loading: false, results: [] };

export default function Search() {
  const [state, service] = useLocalService(SearchService, initialState);
  return (
    <div>
      <input onChange={(e) => service.search(e.target.value)} />
      {state.loading && <p>Searching...</p>}
      <ul>
        {state.results.map((result) => (
          <li key={result}>{result}</li>
        ))}
      </ul>
    </div>
  );
}
```

In a reducer, you update `this.state` as if it were mutable: Oneki.js records the changes with Immer and produces a
new state. The [local services page](../services/local-services.md) explains them in detail.

## API

### useLocalState

```ts
const [state, setState] = useLocalState<T>(initialState: T);
```

| Returns | Description |
| ------- | ----------- |
| `state` | The current state (frozen). |
| `setState(key, value)` | Sets `value` at the path `key` (`'count'`, `'user.address.city'`, `'tags.0'`) and re-renders the component. The function is stable: it never changes between renders. |

`initialState` is read only on the first render.

### useLocalReducer

`useLocalReducer(service, initialState)` is the low-level hook used by `useLocalService`: it connects an instance of a
service, already created, to the state of the component. You don't need it in an application: use `useLocalService`.

## Related

- [Global state](./global-state.md)
- [Choose a state](./choose.md)
- [Local services](../services/local-services.md)
