import { Notification } from 'onekijs-framework';
import { FC } from 'react';

export type NotificationsProps = {
  /**
   * The duration of the animations (appearance and removal of a notification), in milliseconds
   *
   * @defaultValue 500
   */
  animate?: number;
  /**
   * A class added to the container of the notifications
   */
  className?: string;
  /**
   * Replaces the component that displays one notification
   *
   * @defaultValue NotificationComponent
   */
  NotificationComponent?: FC<NotificationProps>;
  /**
   * The maximum number of notifications displayed at the same time. The oldest are displayed first, the others wait
   */
  max?: number;
  /**
   * The corner of the page where the notifications are displayed
   *
   * @defaultValue 'bottom-right'
   */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /**
   * Displays a countdown on the notifications that have a time to live (`ttl`). When not set, the default
   * `NotificationComponent` displays it
   */
  showTimer?: boolean;
  /**
   * Displays only the notifications of these topics (`error`, `success`, your own topics, ...). All the topics by
   * default
   */
  topics?: string[];
};

export type NotificationProps = {
  /**
   * A class added to the notification
   */
  className?: string;
  /**
   * The notification to display: `id`, `topic`, `payload`, `ttl`, `timestamp`, and `remove()` to remove it
   */
  notification: Notification;
  /**
   * The position of the notification in the list displayed
   */
  index: number;
  /**
   * Displays a countdown when the notification has a time to live (`ttl`)
   *
   * @defaultValue true
   */
  showTimer?: boolean;
};
