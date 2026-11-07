import BasicError from '../core/BasicError';
import { LogoutOptions } from './typings';
import useLogout from './useLogout';

/**
 * Handles the page where an external logout page redirects the user: it clears the token and the security
 * context, then redirects to `settings.routes.home`.
 *
 * ```ts
 * const [error, loading] = useLogoutCallback(options);
 * ```
 */
const useLogoutCallback = (options: LogoutOptions = {}): [BasicError | undefined, boolean] => {
  options.callback = true;
  return useLogout(options);
};

export const useLogoutCallbackService = useLogoutCallback;
export default useLogoutCallback;
