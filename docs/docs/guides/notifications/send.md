---
title: Send notifications
description: Send notifications by level or by topic with the notification service, and configure their lifetime.
sidebar_position: 1
---

# Send notifications

A notification is a message that the application sends to the user: a confirmation ("The product has been saved"), a
warning, an error. Oneki.js stores the notifications in the global state, grouped by **topic**, and removes them
after a delay. Any component or service sends them; one component (usually in the layout) displays them.

## Send a notification

`useNotificationService()` returns the notification service. It has a method per level: `error`, `warning`, `info`,
`success` and `debug`. Each one sends a notification on the topic of the same name, with the argument as payload.

```tsx live
import { useNotificationService, useNotifications } from 'onekijs';

// a minimal display of the notifications: see the next page for a real one
const NotificationList = () => {
  const notifications = useNotifications();
  return (
    <ul>
      {notifications.map((notification) => (
        <li key={notification.id}>
          [{notification.topic}] {notification.payload.message ?? String(notification.payload)}{' '}
          <button onClick={() => notification.remove()}>×</button>
        </li>
      ))}
    </ul>
  );
};

export default function SendExample() {
  const notificationService = useNotificationService();
  return (
    <div>
      <button onClick={() => notificationService.success({ message: 'The product has been saved' })}>Success</button>{' '}
      <button onClick={() => notificationService.info('A plain string is accepted too')}>Info</button>{' '}
      <button onClick={() => notificationService.warning({ message: 'The stock is low' })}>Warning</button>{' '}
      <button onClick={() => notificationService.error(new Error('The server is not reachable'))}>Error</button>
      <NotificationList />
    </div>
  );
}
```

With the default settings, the `success` and `info` notifications disappear after 5 seconds, the `warning` and `error`
notifications stay until they are removed.

The payload is free: a string, a React element, an `Error`, or an object. The `Notifications` component of Oneki UI
displays `payload.message` when it exists, else the payload itself, so `{ message: '...' }` is a good convention.

## Send on a topic

`send(content)` sends a notification with all its options. The `topic` is a channel: a component can display only the
notifications of some topics (the errors of a form in the form itself, for example).

```tsx title="src/pages/products/index.tsx"
import { useNotificationService } from 'onekijs';

export default function ProductsPage() {
  const notificationService = useNotificationService();
  const share = () =>
    notificationService.send({
      topic: 'success',
      ttl: 3000,
      payload: { message: 'The product has been shared!' },
    });
  return <button onClick={share}>Share</button>;
}
```

<!-- props:start NotificationContent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `id` | `string \| number` |  | The identifier of the notification. A notification is not sent if a notification with the same `id` is already present in the topic. By default, an identifier is generated. |
| `payload` | `any` |  | The content of the notification: a string, a React element or any object (for example `{ message: 'Saved' }`). The `Notifications` component of Oneki UI displays `payload.message`, or the payload itself. |
| `persist` | `boolean` |  | `false` removes the notification when the route changes. By default, the setting `notification.<topic>.persist`, else `notification.default.persist`, else `true`. |
| `timestamp` | `number` | `Date.now()` | The creation time of the notification, in milliseconds since the epoch. |
| `topic` | `string` | `'default'` | The topic (the channel) of the notification. The levels `error`, `warning`, `info`, `success` and `debug` are topics. |
| `ttl` | `number` |  | The number of milliseconds before the notification is removed automatically. `0` means never. By default, the setting `notification.<topic>.ttl`, else `notification.default.ttl`. |
<!-- props:end -->

:::caution
`send()` expects a `NotificationContent`: `send({ message: 'Saved' })` sends a notification without payload. Write
`send({ payload: { message: 'Saved' } })`, or use a level method: `success({ message: 'Saved' })`.
:::

Give an `id` to a notification that must not appear twice (a "You are offline" warning, for example): `send()` ignores
it while a notification with the same `id` is in the topic.

## Send from a service

Inject the `NotificationService` in a service:

```ts title="src/modules/products/services/ProductService.ts"
import { asyncPost, DefaultGlobalService, inject, NotificationService, saga, SagaEffect, service } from 'onekijs';

@service
export class ProductService extends DefaultGlobalService {
  notificationService = inject(NotificationService);

  @saga(SagaEffect.Every)
  *save(product: { name: string }) {
    try {
      yield asyncPost('/api/products', product);
      this.notificationService.success({ message: `${product.name} has been saved` });
    } catch (error) {
      this.notificationService.error(error);
    }
  }
}
```

## Configure the topics

The lifetime of the notifications is configured per topic in the setting `notification`. A topic without its own
entry uses `notification.default`.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  notification: {
    // info, success, debug and your own topics
    default: { ttl: 3000, max: 3 },
    // errors stay until they are closed, 5 at most
    error: { ttl: 0, max: 5 },
    // the notifications of this topic are removed when the user leaves the page
    form: { ttl: 0, max: 0, persist: false },
  },
};

export default settings;
```

| Key | Default (`default` topic) | Description |
| --- | ------------------------- | ----------- |
| `ttl` | `5000` | Milliseconds before the notification is removed. `0`: never. The `ttl` of a notification has priority. |
| `max` | `5` | Maximum number of notifications in the topic: the oldest is removed when a new one arrives. `0`: no limit. |
| `persist` | `true` | `false`: the notifications of the topic are removed when the route changes. |

The defaults of the other topics are in the [settings reference](../application/settings-reference.md#notification).

## Remove notifications

| Method | Description |
| ------ | ----------- |
| `notification.remove()` | Removes this notification (each notification read with `useNotifications` has this method). |
| `notificationService.remove(id)` | Removes the notification with this `id`. |
| `notificationService.clearTopic(topic)` | Removes all the notifications of a topic. |
| `notificationService.clearAll()` | Removes all the notifications. |
| `notificationService.touch(id)` | Suspends the automatic removal (when the mouse is over the notification, for example). `touch(id, true)` makes it permanent. |
| `notificationService.untouch(id)` | Restarts the automatic removal, for the time that was left. |

## Notifications sent by Oneki.js

| Topic | Sent when |
| ----- | --------- |
| `error` | A promise is rejected and nobody catches the error (see [error callbacks](../error-handling/error-callbacks.md)), or the translations of a locale cannot be loaded. |
| `login-error` | A login fails (default `onError` of `useLogin`). |
| `logout-error` | A logout fails (default `onError` of `useLogout`). |

## API

### useNotificationService

```ts
const notificationService: NotificationService = useNotificationService();
```

| Method | Description |
| ------ | ----------- |
| `send(content)` | Sends a notification (`NotificationContent`, or a string / React element used as payload on the `default` topic). |
| `error(payload)`, `warning(payload)`, `info(payload)`, `success(payload)`, `debug(payload)` | Sends `payload` on the topic of the level. |
| `remove(id)`, `clearTopic(topic)`, `clearAll()`, `touch(id, permanent?)`, `untouch(id)` | See [remove notifications](#remove-notifications). |

## Related

- [Display notifications](./display.md)
- [Error handling](../error-handling/error-callbacks.md)
- [`Notifications`](/ui/components/notifications): the component of Oneki UI that displays them
- [Tutorial, step 8: Notifications](../../tutorial/08-notifications.md)
