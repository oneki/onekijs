---
slug: /components/timer
title: Timer
description: A circular countdown that shows the remaining time of a duration.
sidebar_position: 6
---

# Timer

`Timer` is a circular countdown: the circle empties as the time passes, and the remaining time is displayed in its
center. Use it for the time to live of a session, a code or a lock, or before the next automatic refresh.

```tsx
import { Timer } from 'onekijs-ui';
```

## Basic usage

`timeMs` is the duration of the countdown in milliseconds. The timer starts when it is mounted and displays the
remaining seconds.

```tsx live
import { Timer } from 'onekijs-ui';

export default function Example() {
  return <Timer timeMs={30000} />;
}
```

## Remaining time

`ttlMs` (time to live) is the remaining time at the start, when the countdown has already started: the circle starts
partially empty. By default, `ttlMs` is `timeMs`.

```tsx live
import { Timer } from 'onekijs-ui';

export default function Example() {
  // A session of 15 minutes, with 5 minutes left
  return <Timer timeMs={15 * 60 * 1000} ttlMs={5 * 60 * 1000} width="64px" height="64px" format={(ttl) => `${Math.ceil(ttl / 60000)} min`} />;
}
```

## Label

`format` returns the label displayed in the circle. It receives the remaining time and the total duration, in
milliseconds.

```tsx live
import { Timer } from 'onekijs-ui';

const mmss = (ttlMs: number) => {
  const seconds = Math.ceil(ttlMs / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <Timer timeMs={90000} width="72px" height="72px" format={mmss} />
      <Timer timeMs={90000} width="72px" height="72px" format={(ttl, time) => `${Math.round((ttl / time) * 100)}%`} />
    </div>
  );
}
```

## Size, thickness and color

`width` and `height` set the size of the timer (28px by default): a size of the theme or a CSS length. `thickness`
is the width of the circle (the SVG is drawn in a box of 120 x 120, the default thickness is `14px`). The remaining
part of the circle takes the current text color: set `color` on a parent or with `styled(Timer)`.

```tsx live
import styled from 'styled-components';
import { Timer } from 'onekijs-ui';

const DangerTimer = styled(Timer)`
  color: #c92100;
`;

export default function Example() {
  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <Timer timeMs={20000} />
      <Timer timeMs={20000} width="48px" height="48px" thickness="8px" />
      <DangerTimer timeMs={20000} width="64px" height="64px" thickness="20px" />
    </div>
  );
}
```

## Restart

The countdown stops at 0. To restart it, mount a new timer: change its `key`.

```tsx live
import { useState } from 'react';
import { Button, Timer } from 'onekijs-ui';

export default function Example() {
  const [run, setRun] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Timer key={run} timeMs={10000} width="48px" height="48px" />
      <Button size="small" onClick={() => setRun(run + 1)}>
        Restart
      </Button>
    </div>
  );
}
```

`autoStart={false}` displays the timer without starting the countdown.

## Customization

The timer has the class `o-timer`; its SVG `o-timer-svg`, with the elapsed circle `o-timer-svg-elapsed` (the `light`
color of the theme) and the remaining arc `o-timer-svg-remaining`; the label `o-timer-label`.

## Props

<!-- props:start TimerProps exclude=controller -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `autoStart` | `boolean` | `true` | Starts the countdown when the timer is mounted |
| `className` | `string` |  |  |
| `format` | `(ttlMs: number, timeMs: number) => string \| number` | `(ttlMs) => Math.ceil(ttlMs / 1000)` | Formats the label displayed in the circle. Receives the remaining time and the total duration in milliseconds. By default, the remaining seconds, rounded up |
| `height` | `SizePropertyTheme \| Property.Height<TLength>` | `'28px'` | The height of the timer: a size of the theme or a CSS length |
| `thickness` | `Property.StrokeWidth<TLength>` | `'14px'` | The thickness of the circle (SVG stroke width, the circle is drawn in a 120 x 120 box) |
| `timeMs` | `number` |  | The total duration of the countdown, in milliseconds (a full circle). Required without a `controller` |
| `ttlMs` | `number` | `timeMs` | The remaining time at the start, in milliseconds |
| `width` | `SizePropertyTheme \| Property.Width<TLength>` | `'28px'` | The width of the timer: a size of the theme or a CSS length |
<!-- props:end -->

## Related

- [`Tag`](tag.md): a small label.
- [Notifications](../feedback/notifications.md#time-to-live): the notifications of Oneki.js display a timer when they
  expire automatically.
