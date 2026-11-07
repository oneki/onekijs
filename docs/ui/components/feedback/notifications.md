---
slug: /components/notifications
title: Notifications
description: Display the notifications sent by the notification service of Oneki.js in a corner of the page.
sidebar_position: 4
---

# Notifications

A notification is a short message displayed in a corner of the page, above the content: "Saved", "The server cannot
be reached", ... Your code sends notifications with the
**[notification service](/docs/guides/notifications/send)** of Oneki.js, and the
`Notifications` component displays them.

```tsx
import { useNotificationService } from 'onekijs';
import { Notifications } from 'onekijs-ui';
```

## Basic usage

Render `Notifications` once, near the root of the application. Then send a notification from anywhere with
`useNotificationService()`: `success`, `info`, `warning`, `error` and `debug` send a message with the level of the
method.

```tsx live height=520
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button kind="success" onClick={() => notificationService.success('The project has been saved')}>
          Success
        </Button>
        <Button kind="info" onClick={() => notificationService.info('A new version is available')}>
          Info
        </Button>
        <Button kind="warning" onClick={() => notificationService.warning('The disk is almost full')}>
          Warning
        </Button>
        <Button kind="danger" onClick={() => notificationService.error('The server cannot be reached')}>
          Error
        </Button>
        <Button kind="dark" onClick={() => notificationService.debug('Request sent in 120 ms')}>
          Debug
        </Button>
      </div>
      <Notifications />
    </>
  );
}
```

With the default settings, the `success`, `info` and `debug` notifications disappear after 5 seconds (a countdown is
displayed), while the `error` and `warning` notifications stay until the user closes them (the cross). When several
notifications are displayed, a **Close all** link removes them all.

The message is a string or any React node. It can also be an object with a `message` property: the component displays
`payload.message` when it exists, the payload itself otherwise.

```tsx
notificationService.error(
  <>
    The file <b>report.pdf</b> cannot be opened
  </>,
);
```

## Time to live

`send` gives full control on a notification: its `topic` (the level: `success`, `info`, `warning`, `error`, `debug`,
or your own topic), its `payload` (the message) and its `ttl` (time to live, in milliseconds). After its `ttl`, the
notification is removed; `0` keeps it until the user closes it. While the mouse is over a notification, its countdown
is paused.

```tsx live height=450
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button
        onClick={() =>
          notificationService.send({
            topic: 'warning',
            payload: 'The session expires soon. This warning disappears in 10 seconds',
            ttl: 10000,
          })
        }
      >
        Send a warning
      </Button>
      <Button
        pattern="outline"
        onClick={() => notificationService.send({ topic: 'success', payload: 'This success stays', ttl: 0 })}
      >
        Send a success that stays
      </Button>
      <Notifications />
    </div>
  );
}
```

A notification with a `ttl` shows a countdown at its bottom right. `showTimer={false}` hides it.

The default `ttl` of each topic comes from the `notification` key of the settings of the application. Oneki.js
defines `default: { ttl: 5000, max: 5 }` (used by every topic without its own entry), `error: { ttl: 0, max: 0 }` and
`warning: { ttl: 0, max: 5 }`. Change them in your settings:

```ts title="src/settings.ts"
export default {
  notification: {
    default: { ttl: 3000 }, // the notifications disappear after 3 seconds...
    warning: { ttl: 10000 }, // ...the warnings after 10 seconds
  },
};
```

The settings of a topic accept `ttl` (`0`: never removed), `max` (the maximum number of notifications kept for the
topic: when a new one arrives, the oldest is removed; `0`: no limit) and `persist` (`false` removes the notifications
of the topic when the route changes; `true` by default).

## Position

`position` is the corner of the page: `bottom-right` (default), `bottom-left`, `top-right` or `top-left`.

```tsx live height=450
import { useState } from 'react';
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;

export default function Example() {
  const notificationService = useNotificationService();
  const [position, setPosition] = useState<(typeof positions)[number]>('top-right');
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', paddingTop: 140 }}>
        {positions.map((p) => (
          <Button key={p} pattern={p === position ? 'solid' : 'outline'} onClick={() => setPosition(p)}>
            {p}
          </Button>
        ))}
        <Button kind="info" onClick={() => notificationService.info(`Displayed in the ${position} corner`)}>
          Send
        </Button>
      </div>
      <Notifications position={position} />
    </>
  );
}
```

## Topics

Each notification has a topic: the level for `success()`, `error()`, ... and `default` for `send()` without topic.
`topics` limits a `Notifications` component to some topics: render several components to display the topics in
different places.

```tsx live height=450
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button kind="danger" onClick={() => notificationService.error('Errors are displayed at the top')}>
          Send an error
        </Button>
        <Button kind="success" onClick={() => notificationService.success('The others at the bottom')}>
          Send a success
        </Button>
      </div>
      <Notifications topics={['error']} position="top-right" />
      <Notifications topics={['success', 'info', 'warning', 'debug']} position="bottom-right" />
    </>
  );
}
```

A topic of your own (`send({ topic: 'chat', payload: ... })`) has no icon and no color: style it with the class
`o-notification-<topic>`, or display it with your own component (see [Customization](#customization)).

## Maximum number

`max` limits the number of notifications displayed at the same time. The oldest ones are displayed first: the others
wait and appear when a displayed notification is removed.

```tsx live height=450
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

let count = 0;

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <>
      <Button onClick={() => notificationService.info(`Notification ${++count}`)}>Send</Button>
      <Notifications max={2} />
    </>
  );
}
```

## Removing notifications

The notification service removes notifications from your code:

- `remove(id)`: one notification. Give it an `id` when you send it: `send({ id: 'upload', topic: 'info', ... })`. A
  notification is ignored while a notification with the same `id` and the same topic is displayed.
- `clearTopic(topic)`: all the notifications of a topic.
- `clearAll()`: all the notifications.

```tsx live height=450
import { useNotificationService } from 'onekijs';
import { Button, Notifications } from 'onekijs-ui';

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button
          onClick={() => notificationService.send({ id: 'upload', topic: 'info', payload: 'Uploading the file…' })}
        >
          Start the upload
        </Button>
        <Button kind="success" onClick={() => notificationService.remove('upload')}>
          Finish the upload
        </Button>
      </div>
      <Notifications />
    </>
  );
}
```

## Customization

`NotificationComponent` replaces the component that displays one notification. It receives the `notification` (with
its `id`, `topic`, `payload`, `ttl`, ... and a `remove()` function), its `index` and `showTimer`. `animate` is the
duration of the animations, in milliseconds (500 by default).

```tsx live height=450
import { useNotificationService } from 'onekijs';
import { Button, NotificationProps, Notifications } from 'onekijs-ui';

const ChatNotification = ({ notification }: NotificationProps) => (
  <div
    style={{ background: '#333', color: 'white', padding: 12, borderRadius: 8, marginBottom: 8, minWidth: 240 }}
    onClick={() => notification.remove()}
  >
    <b>{notification.payload.from}</b>: {notification.payload.text}
  </div>
);

export default function Example() {
  const notificationService = useNotificationService();
  return (
    <>
      <Button
        onClick={() =>
          notificationService.send({ topic: 'chat', payload: { from: 'Emma', text: 'Lunch at noon? (click to close)' } })
        }
      >
        Receive a message
      </Button>
      <Notifications topics={['chat']} NotificationComponent={ChatNotification} animate={300} />
    </>
  );
}
```

The default notifications have the classes `o-notification` and `o-notification-<topic>`, in a container
`o-notifications` rendered at the end of `document.body`.

## Props

### Notifications

<!-- props:start NotificationsProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `animate` | `number` | `500` | The duration of the animations (appearance and removal of a notification), in milliseconds |
| `className` | `string` |  | A class added to the container of the notifications |
| `max` | `number` |  | The maximum number of notifications displayed at the same time. The oldest are displayed first, the others wait |
| `NotificationComponent` | `FC<NotificationProps>` | `NotificationComponent` | Replaces the component that displays one notification |
| `position` | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'bottom-right'` | The corner of the page where the notifications are displayed |
| `showTimer` | `boolean` |  | Displays a countdown on the notifications that have a time to live (`ttl`). When not set, the default `NotificationComponent` displays it |
| `topics` | `string[]` |  | Displays only the notifications of these topics (`error`, `success`, your own topics, ...). All the topics by default |
<!-- props:end -->

### NotificationComponent

<!-- props:start NotificationProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  | A class added to the notification |
| `index` | `number` |  | **Required.** The position of the notification in the list displayed |
| `notification` | `Notification` |  | **Required.** The notification to display: `id`, `topic`, `payload`, `ttl`, `timestamp`, and `remove()` to remove it |
| `showTimer` | `boolean` | `true` | Displays a countdown when the notification has a time to live (`ttl`) |
<!-- props:end -->

### The notification service

`useNotificationService()` (from `onekijs`) returns the global notification service.

| Method | Description |
| ------ | ----------- |
| `success(payload)`, `info(payload)`, `warning(payload)`, `error(payload)`, `debug(payload)` | Sends a notification with this topic. The payload is the message. |
| `send(content)` | Sends a notification. `content` is a message (string or React element), or an object `{ topic, payload, ttl, id, persist }`. |
| `remove(id)` | Removes a notification. |
| `clearTopic(topic)` | Removes all the notifications of a topic. |
| `clearAll()` | Removes all the notifications. |

The object given to `send`:

| Property | Type | Default | Description |
| -------- | ---- | ------- | ----------- |
| `payload` | `any` | | The message: a string, a React node, or an object (`payload.message` is displayed when it exists). |
| `topic` | `string` | `'default'` | The topic: a level (`success`, `info`, `warning`, `error`, `debug`) or your own topic. |
| `ttl` | `number` | the setting `notification.<topic>.ttl` | The time to live in milliseconds. `0`: the notification stays until it is removed. |
| `id` | `string \| number` | generated | The identifier, to remove the notification. A notification with the `id` of a displayed one (same topic) is ignored. |
| `persist` | `boolean` | the setting `notification.<topic>.persist`, else `true` | `false` removes the notification when the route changes. |
| `timestamp` | `number` | now | The time of the notification, in milliseconds. The notifications are sorted by timestamp. |

## Related

- [`Alert`](./alert.md): a message that stays in the page.
- The notifications guide of the framework: [the notification service](/docs/guides/notifications/send) and
  [its settings](/docs/guides/notifications/send#configure-the-topics).
- [Tutorial, step 8: Notifications](/docs/tutorial/notifications): notifications in a shop.
