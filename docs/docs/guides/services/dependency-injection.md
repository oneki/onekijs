---
title: Dependency injection
description: Use a global service from another service with inject, and replace the implementation of a service.
sidebar_position: 5
---

# Dependency injection

A service often needs another service: send a notification at the end of a saga, read the user from the
`AuthService`, reuse the logic of a global service. Oneki.js creates the services in a container and injects them
where you declare them.

## Inject a service

Declare a property initialized with `inject(ServiceClass)`. When the service is created, the property is replaced by
the instance of the injected service:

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

interface AvailabilityState {
  loading: boolean;
  available?: boolean;
}

@service
export default class AvailabilityService extends DefaultLocalService<AvailabilityState> {
  notificationService = inject(NotificationService);

  @reducer
  setAvailable(available: boolean): void {
    this.state.available = available;
    this.state.loading = false;
  }

  @saga(SagaEffect.Latest)
  *checkAvailability(productId: number) {
    try {
      const data: { available: boolean } = yield asyncGet(`/api/products/${productId}/availability`);
      yield this.setAvailable(data.available);
    } catch (error) {
      this.notificationService.error(error);
    }
  }
}
```

Inject **global services**: they are singletons, so every service that injects one gets the same instance, with the
same state. The global services of Oneki.js can be injected the same way: `NotificationService`, `AuthService`,
`I18nService`, `GlobalStateService` (the service behind `useGlobalState`).

```ts title="src/modules/cart/CheckoutService.ts"
import { DefaultGlobalService, inject, NotificationService, saga, SagaEffect, service } from 'onekijs';
import { CartService } from './CartService';

@service
export class CheckoutService extends DefaultGlobalService {
  cartService = inject(CartService);
  notificationService = inject(NotificationService);

  @saga(SagaEffect.Leading)
  *checkout() {
    yield this.cartService.checkout();
    this.notificationService.success('Your order has been sent');
  }
}
```

:::caution
Don't inject a local service: it is connected to the state of a component by `useLocalService`, which an injected
instance does not have.
:::

:::note Constructor injection
The container can also inject the parameters of the constructor, from the metadata of their types
(`design:paramtypes`). This requires a compiler that emits the decorator metadata: `@vitejs/plugin-react-swc` and
`@babel/plugin-proposal-decorators` don't. Use `inject()`.
:::

## Replace a service

The `services` prop of `<App>` registers service classes in the container. A class registered there replaces, in the
whole application, the service it extends: `useGlobalService(ProductService)` and `inject(ProductService)` return an
instance of the subclass. It lets you swap an implementation without changing the code that uses it, for example to
run a demo without a backend:

```ts title="src/modules/products/MockProductService.ts"
import { saga, SagaEffect, service } from 'onekijs';
import { ProductService } from './ProductService';

@service
export class MockProductService extends ProductService {
  // redeclare the saga with its decorator: it replaces the one of ProductService
  @saga(SagaEffect.Latest)
  *load() {
    yield this.setProducts([{ id: 1, name: 'Demo product' }]);
  }
}
```

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import { MockProductService } from './modules/products/MockProductService';
import HomePage from './pages/home';

const services = import.meta.env.VITE_DEMO === 'true' ? [MockProductService] : [];

createRoot(document.getElementById('root')!).render(
  <App services={services}>
    <HomePage />
  </App>,
);
```

The subclass must be decorated with `@service`: it then keeps the identifier of its parent, which is how the
container finds it. An overridden reducer or saga must be decorated again.

## The container

`useContainer()` returns the container of the application (`Container`). You rarely need it: `useLocalService`,
`useGlobalService` and `inject` use it for you.

| Method | Description |
| ------ | ----------- |
| `addServiceClass(ServiceClass, force = true)` | Registers a class (what the `services` prop of `<App>` does). |
| `getServiceClass(ServiceClass)` | The class registered for this service (the class itself if none is registered). |
| `createService(ServiceClass, context, initialState)` | Creates a service (or returns the instance of a global service that already exists). |

## Related

- [Introduction](./introduction.md)
- [Global services](./global-services.md)
- [The App component](../application/app.md)
