import { Notification } from '../notification/typings';
import useNotifications from '../notification/useNotifications';

/**
 * Returns the last login error sent on the notification topic `login-error` (by the default `onError` of
 * `useLogin`), or `undefined`. The error is in the `payload` of the notification.
 */
const useLoginError = (): Notification | undefined => {
  const errors = useNotifications('login-error');
  return errors[0];
};

export default useLoginError;
