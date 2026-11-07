import { Notification } from '../notification/typings';
import useNotifications from '../notification/useNotifications';

/**
 * Returns the last logout error sent on the notification topic `logout-error` (by the default `onError` of
 * `useLogout`), or `undefined`. The error is in the `payload` of the notification.
 */
const useLogoutError = (): Notification | undefined => {
  const errors = useNotifications('logout-error');
  return errors[0];
};

export default useLogoutError;
