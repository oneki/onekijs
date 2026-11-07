export interface NotificationContent {
  /**
   * The content of the notification: a string, a React element or any object (for example
   * `{ message: 'Saved' }`). The `Notifications` component of Oneki UI displays `payload.message`, or the
   * payload itself.
   */
  payload?: any;
  /**
   * The identifier of the notification. A notification is not sent if a notification with the same `id` is
   * already present in the topic. By default, an identifier is generated.
   */
  id?: string | number;
  /**
   * The topic (the channel) of the notification. The levels `error`, `warning`, `info`, `success` and `debug`
   * are topics.
   *
   * @defaultValue 'default'
   */
  topic?: string;
  /**
   * The creation time of the notification, in milliseconds since the epoch.
   *
   * @defaultValue Date.now()
   */
  timestamp?: number;
  /**
   * The number of milliseconds before the notification is removed automatically. `0` means never.
   * By default, the setting `notification.<topic>.ttl`, else `notification.default.ttl`.
   */
  ttl?: number;
  /**
   * `false` removes the notification when the route changes. By default, the setting
   * `notification.<topic>.persist`, else `notification.default.persist`, else `true`.
   */
  persist?: boolean;
}

export interface Notification {
  /** The content of the notification */
  payload: any;
  /** The identifier of the notification */
  id: string | number;
  /** The topic of the notification */
  topic: string;
  /** The creation time, in milliseconds since the epoch */
  timestamp: number;
  /** When the notification will be removed, in milliseconds since the epoch. `null` if it is not removed automatically (or if the removal is suspended) */
  expires: number | null;
  /** `false` if the notification is removed when the route changes */
  persist: boolean;
  /** The time to live of the notification, in milliseconds */
  ttl?: number;
  /** Removes the notification */
  remove: () => void;
}

export enum NotificationLevel {
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
  Debug = 'debug',
  Success = 'success',
}
