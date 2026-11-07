---
title: Local services
description: Hold the state and the logic of a component in a local service, created with useLocalService.
sidebar_position: 2
---

# Local services

A local service holds the state of **one** component and the logic that changes it. Each component that calls
`useLocalService` gets its own instance, created when the component is mounted. When the component is unmounted, the
running sagas of the service are cancelled and its state is lost.

Use a local service when `useLocalState` is not enough: several values updated together, a loading flag around an API
call, a debounced search, a flow that must be cancelled.

## Create a local service

Extend `DefaultLocalService<State>` and decorate the class with `@service`:

```ts title="src/modules/users/UserService.ts"
import { asyncGet, DefaultLocalService, reducer, saga, SagaEffect, service } from 'onekijs';

export interface User {
  id: number;
  firstname: string;
  lastname: string;
}

export interface UserState {
  loading: boolean;
  user?: User;
  error?: string;
}

@service
export class UserService extends DefaultLocalService<UserState> {
  @reducer
  setLoading(loading: boolean): void {
    this.state.loading = loading;
  }

  @reducer
  setUser(user: User): void {
    this.state.user = user;
    this.state.error = undefined;
    this.state.loading = false;
  }

  @reducer
  setError(error: string): void {
    this.state.error = error;
    this.state.loading = false;
  }

  @saga(SagaEffect.Latest)
  *load(id: number) {
    yield this.setLoading(true);
    try {
      const user: User = yield asyncGet(`/api/users/${id}`);
      yield this.setUser(user);
    } catch (e) {
      yield this.setError((e as Error).message);
    }
  }
}
```

and use it in the component with `useLocalService(ServiceClass, initialState)`. It returns the current state and the
service:

```tsx title="src/modules/users/UserCard.tsx"
import { useEffect } from 'react';
import { useLocalService } from 'onekijs';
import { UserService, type UserState } from './UserService';

const initialState: UserState = { loading: false };

export default function UserCard({ id }: { id: number }) {
  const [state, userService] = useLocalService(UserService, initialState);

  useEffect(() => {
    userService.load(id);
  }, [id, userService]);

  if (state.loading) return <p>Loading...</p>;
  if (state.error) return <p>Error: {state.error}</p>;
  return <p>{state.user?.firstname} {state.user?.lastname}</p>;
}
```

The service object is stable (the same instance on every render): you can put it in the dependencies of a
`useEffect` or a `useCallback`.

:::tip
TypeScript infers the type of `state` from the initial state you pass, not from the service. Type the initial state
with the state interface of the service (`const initialState: UserState = ...`), otherwise the optional properties
(`state.user`, `state.error`) are unknown to TypeScript.
:::

## Try it

The same service, written with the function forms of the decorators (the playground cannot compile decorators). Click
quickly on several users: `SagaEffect.Latest` cancels the previous request, only the last one updates the state.

```tsx live
import { asReducer, asyncGet, DefaultLocalService, latest, service, useLocalService } from 'onekijs';

type User = { id: number; firstname: string; lastname: string; email: string };
type UserState = { loading: boolean; user?: User; error?: string };

class UserService extends DefaultLocalService<UserState> {
  setLoading = asReducer(function (this: UserService, loading: boolean) {
    this.state.loading = loading;
  });

  setUser = asReducer(function (this: UserService, user: User) {
    this.state.user = user;
    this.state.error = undefined;
    this.state.loading = false;
  });

  setError = asReducer(function (this: UserService, error: string) {
    this.state.error = error;
    this.state.loading = false;
  });

  load = latest(function* (this: UserService, id: number) {
    yield this.setLoading(true);
    try {
      const user: User = yield asyncGet(`/api/users/${id}`);
      yield this.setUser(user);
    } catch (e) {
      yield this.setError((e as Error).message);
    }
  });
}
// the function form of @service
service(UserService);

export default function UserExample() {
  const [state, userService] = useLocalService(UserService, { loading: false } as UserState);
  return (
    <div>
      {[1, 2, 3, 999].map((id) => (
        <button key={id} style={{ marginRight: 8 }} onClick={() => userService.load(id)}>
          User {id}
        </button>
      ))}
      {state.loading && <p>Loading...</p>}
      {!state.loading && state.user && !state.error && (
        <p>
          {state.user.firstname} {state.user.lastname} ({state.user.email})
        </p>
      )}
      {!state.loading && state.error && <p>Error: {state.error}</p>}
    </div>
  );
}
```

## Initial state

The second argument of `useLocalService` is the initial state, or a function that returns it. It is read only on the
first render. The state is typed by the generic parameter of `DefaultLocalService`.

```ts
const [state, service] = useLocalService(UserService, (): UserState => ({ loading: false, user: readUserFromCache() }));
```

## Access the context

`this.context` contains the `router`, the `settings`, the Redux `store` and the `i18n` of the application. A local
service can, for example, navigate at the end of a saga:

```ts title="src/modules/orders/OrderService.ts"
import { asyncPost, DefaultLocalService, reducer, saga, SagaEffect, service } from 'onekijs';

interface OrderState {
  submitting: boolean;
}

@service
export class OrderService extends DefaultLocalService<OrderState> {
  @reducer
  setSubmitting(submitting: boolean): void {
    this.state.submitting = submitting;
  }

  @saga(SagaEffect.Leading)
  *submit(order: unknown) {
    yield this.setSubmitting(true);
    try {
      const { id }: { id: number } = yield asyncPost('/api/orders', order);
      this.context.router.push(`/orders/${id}`);
      // the value returned to the caller of the saga
      return id;
    } finally {
      yield this.setSubmitting(false);
    }
  }
}
```

## Without a context: useService

`useService(ServiceClass, initialState)` creates a service like `useLocalService`, but outside of the dependency
injection container: the service has no `context` and cannot use `inject`. It works with any class that extends
`DefaultService`. The data fetching hooks of Oneki.js use it internally; in an application, prefer `useLocalService`.

## API

### useLocalService

```ts
const [state, service] = useLocalService<S, T extends DefaultLocalService<S>>(
  ServiceClass: Class<T>,
  initialState: S | (() => S),
): [S, T];
```

| Returns | Description |
| ------- | ----------- |
| `state` | The current state of the service (frozen). The component re-renders when it changes. |
| `service` | The instance of the service (stable). Its reducers return nothing, its sagas return a `Promise`. |

### DefaultLocalService

| Member | Description |
| ------ | ----------- |
| `state` | The state. A draft in a reducer, read-only elsewhere. |
| `context` | `{ router, settings, store, i18n }`. |
| `init()` | Optional. Called once, when the service is created. |

## Related

- [Introduction](./introduction.md)
- [Sagas](./sagas.md): the effects and the asynchronous flows
- [Global services](./global-services.md)
- [Local state](../state-management/local-state.md)
