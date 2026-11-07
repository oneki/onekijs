---
title: Introduction
description: What a service is, how to declare one with @service, @reducer and @saga, and how to enable the decorators.
sidebar_position: 1
---

# Services

A service is a class that owns a state and the logic that changes it. It replaces the actions, reducers, selectors
and sagas of a Redux application with a single class:

- its **reducers** (`@reducer`) are synchronous methods that update the state;
- its **sagas** (`@saga`) are generator methods for the asynchronous flows: call an API, wait, chain several updates,
  cancel a request that is no longer needed;
- its **context** (`this.context`) gives access to the router, the settings, the Redux store and the i18n.

A component calls the methods of the service like the methods of any object. The service updates its state, and the
components that use the state re-render.

| Kind | Base class | Hook | State | Instances |
| ---- | ---------- | ---- | ----- | --------- |
| Local service | `DefaultLocalService` | `useLocalService(Service, initialState)` | Local to the component | One per component |
| Global service | `DefaultGlobalService` | `useGlobalService(Service)` | The global state (Redux store) | One for the application |

## Enable the decorators

Services are declared with decorators. Enable them in your build.

**Vite**: enable the TypeScript decorators of the SWC plugin of React:

```ts title="vite.config.ts"
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react({ tsDecorators: true })],
});
```

and in the TypeScript configuration (`tsconfig.json`, or `tsconfig.app.json` in a recent Vite project):

```json title="tsconfig.app.json"
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

**Next.js**: install the Babel plugin of the decorators:

```bash
npm install --save-dev @babel/plugin-proposal-decorators
```

and create a `.babelrc` at the root of the project:

```json title=".babelrc"
{
  "presets": ["next/babel"],
  "plugins": [["@babel/plugin-proposal-decorators", { "legacy": true }]]
}
```

and enable `experimentalDecorators` and `emitDecoratorMetadata` in `tsconfig.json` (as in the getting-started
applications of Next.js).

:::tip
The decorators are optional: each decorator has a function form (`asReducer`, `latest`, `every`, ...) that works
without any configuration. See [sagas](./sagas.md#without-decorators).
:::

## Anatomy of a service

This local service checks the availability of a product (from the getting-started application):

```ts title="src/modules/products/services/AvailabilityService.ts"
import {
  asyncGet,
  DefaultLocalService,
  inject,
  NotificationService,
  reducer,
  saga,
  SagaEffect,
  service,
} from 'onekijs';

export interface AvailabilityState {
  loading: boolean;
  available?: boolean;
}

interface AvailabilityResponse {
  available: boolean;
}

// @service gives the class a unique identifier (the prefix of its actions)
@service
export default class AvailabilityService extends DefaultLocalService<AvailabilityState> {
  // a global service injected in this service
  notificationService = inject(NotificationService);

  @reducer
  setLoading(loading: boolean): void {
    // this.state is a draft: update it as if it were mutable
    this.state.loading = loading;
  }

  @reducer
  setData(data: AvailabilityResponse): void {
    this.state.available = data.available;
    // a reducer can call another reducer
    this.setLoading(false);
  }

  // SagaEffect.Latest: a new call cancels the previous one if it is still running
  @saga(SagaEffect.Latest)
  *checkAvailability(productId: number) {
    try {
      yield this.setLoading(true);
      const data: AvailabilityResponse = yield asyncGet(`/products/${productId}/availability`);
      yield this.setData(data);
    } catch (error) {
      yield this.setLoading(false);
      this.notificationService.error(error);
    }
  }
}
```

The component creates the service with `useLocalService` and calls its methods:

```tsx title="src/modules/products/components/ProductDetails.tsx"
import { useLocalService } from 'onekijs';
import AvailabilityService, { type AvailabilityState } from '../services/AvailabilityService';

// typed with the state of the service: useLocalService infers the type of the state from this argument
const initialState: AvailabilityState = { loading: false };

export default function ProductDetails({ productId }: { productId: number }) {
  const [availability, availabilityService] = useLocalService(AvailabilityService, initialState);
  return (
    <div>
      <button onClick={() => availabilityService.checkAvailability(productId)} disabled={availability.loading}>
        Check availability
      </button>
      {availability.loading && <span>Loading...</span>}
      {availability.available === true && <span>The product is available</span>}
      {availability.available === false && <span>The product is not available</span>}
    </div>
  );
}
```

## The rules

- **Decorate the class with `@service`.** It gives the class a unique identifier, used to name its actions and to
  register it in the dependency injection container.
- **A reducer is synchronous** and only updates `this.state`. It can call other reducers. It returns nothing.
- **A saga is a generator** (`*method()`). `yield` waits for a promise (`yield asyncGet(...)`), a reducer
  (`yield this.setLoading(true)`), another saga (`yield this.otherSaga()`) or an effect of
  [Redux Saga](https://redux-saga.js.org) (`yield delay(500)`).
- **Called from a component**, a saga returns a `Promise` of its return value, rejected if the saga throws.
- **`this.state` is read-only outside of a reducer.** In a saga, it is the current state (it changes after each
  `yield this.someReducer()`).
- **`this.context`** contains `router`, `settings`, `store` and `i18n`.
- **An `init()` method**, if present, is called once when the service is created.

## Related

- [Local services](./local-services.md)
- [Global services](./global-services.md)
- [Sagas](./sagas.md)
- [Dependency injection](./dependency-injection.md)
- [Tutorial, step 11: Services](../../tutorial/11-services.md): a cart service with reducers and sagas.
