---
title: Display notifications
description: Read the notifications with useNotifications and display them with your own component or with Oneki UI.
sidebar_position: 2
---

# Display notifications

The notifications are stored in the global state: any component can read and display them. In general, one
component of the layout displays them for the whole application.

## With Oneki UI

The `Notifications` component of Oneki UI displays the notifications in a corner of the screen, with an icon per level,
a close button, a timer and an animation. The mouse over a notification suspends its removal. Render it once, in the
layout of the application:

```tsx live height=300
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

export default function NotificationsExample() {
  const notificationService = useNotificationService();
  return (
    <div>
      <Notifications position="top-right" />
      <Button onClick={() => notificationService.success({ message: 'The product has been saved' })}>Success</Button>{' '}
      <Button onClick={() => notificationService.info({ message: 'A new version is available' })}>Info</Button>{' '}
      <Button onClick={() => notificationService.error({ message: 'The server is not reachable' })}>Error</Button>
    </div>
  );
}
```

Its props (`position`, `topics`, `max`, `showTimer`, `NotificationComponent`, ...) are described on the
[page of the Notifications component](/ui/components/notifications).

## With your own component

`useNotifications(topics?)` returns the notifications of some topics (all of them without argument), sorted from the
oldest to the most recent. The component re-renders when a notification is added or removed.

```tsx title="src/modules/core/components/NotificationCenter.tsx"
import { useNotifications } from 'onekijs';

export default function NotificationCenter() {
  const notifications = useNotifications(['success', 'error']);
  return (
    <div className="notification-center">
      {notifications.map((notification, index) => (
        <div
          key={notification.id}
          className={`snackbar ${notification.topic}`}
          style={{ bottom: `${60 * index + 30}px` }}
        >
          <span>{notification.payload.message}</span>
          <span className="close" onClick={() => notification.remove()}>
            ×
          </span>
        </div>
      ))}
    </div>
  );
}
```

```tsx title="src/modules/core/layouts/AppLayout.tsx"
import { Outlet } from 'onekijs';
import NotificationCenter from '../components/NotificationCenter';

export default function AppLayout() {
  return (
    <div>
      <NotificationCenter />
      <Outlet />
    </div>
  );
}
```

`useAllNotifications()` returns the notifications grouped by topic: `{ error: [...], success: [...] }`.

### Display the notifications of a topic where they belong

A topic lets you display some notifications at a specific place: the errors of a form above the form, for example.

```tsx live
import { useNotificationService, useNotifications } from 'onekijs';

const FormErrors = () => {
  const errors = useNotifications('form-errors');
  if (errors.length === 0) return null;
  return (
    <ul style={{ color: 'crimson' }}>
      {errors.map((error) => (
        <li key={error.id}>{error.payload.message}</li>
      ))}
    </ul>
  );
};

export default function TopicExample() {
  const notificationService = useNotificationService();
  const validate = () => {
    notificationService.clearTopic('form-errors');
    notificationService.send({ topic: 'form-errors', ttl: 0, payload: { message: 'The name is required' } });
    notificationService.send({ topic: 'form-errors', ttl: 0, payload: { message: 'The price must be positive' } });
  };
  return (
    <div>
      <FormErrors />
      <button onClick={validate}>Validate</button>{' '}
      <button onClick={() => notificationService.clearTopic('form-errors')}>Clear</button>
    </div>
  );
}
```

### Pause the removal on hover

Call `touch(id)` when the mouse enters the notification and `untouch(id)` when it leaves: the notification is not
removed while the user reads it.

```tsx title="src/modules/core/components/Snackbar.tsx"
import { useNotificationService, type Notification } from 'onekijs';

export default function Snackbar({ notification }: { notification: Notification }) {
  const notificationService = useNotificationService();
  return (
    <div
      className="snackbar"
      onMouseEnter={() => notificationService.touch(notification.id)}
      onMouseLeave={() => notificationService.untouch(notification.id)}
    >
      {notification.payload.message}
    </div>
  );
}
```

## API

### useNotifications

```ts
const notifications: Notification[] = useNotifications(topics?: string | string[]);
```

### useAllNotifications

```ts
const notifications: { [topic: string]: Notification[] } = useAllNotifications();
```

### Notification

<!-- props:start Notification -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `expires` | `number \| null` |  | **Required.** When the notification will be removed, in milliseconds since the epoch. `null` if it is not removed automatically (or if the removal is suspended) |
| `id` | `string \| number` |  | **Required.** The identifier of the notification |
| `payload` | `any` |  | **Required.** The content of the notification |
| `persist` | `boolean` |  | **Required.** `false` if the notification is removed when the route changes |
| `remove` | `() => void` |  | **Required.** Removes the notification |
| `timestamp` | `number` |  | **Required.** The creation time, in milliseconds since the epoch |
| `topic` | `string` |  | **Required.** The topic of the notification |
| `ttl` | `number` |  | The time to live of the notification, in milliseconds |
<!-- props:end -->

## Related

- [Send notifications](./send.md)
- [Layouts](../routing/layouts.md)
- [Tutorial, step 8: Notifications](../../tutorial/08-notifications.md)
