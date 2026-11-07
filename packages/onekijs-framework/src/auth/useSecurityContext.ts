import { useEffect, useState } from 'react';
import useGlobalProp from '../app/useGlobalProp';
import { get } from '../utils/object';
import useAuthService from './useAuthService';

/**
 * Returns the security context (the profile of the logged-in user) and a loading flag. If it is not loaded yet,
 * it is fetched from the `userinfoEndpoint` of the IDP. It is `null` when the user is not logged in.
 *
 * ```ts
 * const [securityContext, loading] = useSecurityContext();
 * const [email] = useSecurityContext('email'); // a property (dot notation) of the security context
 * const [roles] = useSecurityContext('roles', []); // with a default value
 * ```
 */
function useSecurityContext<T = any>(): [T | undefined, boolean];
function useSecurityContext<T = any>(selector: string): [T | undefined, boolean];
function useSecurityContext<T = any>(
  selector: string | undefined,
  defaultValue: undefined,
  identity?: string,
): [T | undefined, boolean];
function useSecurityContext<T = any>(
  selector: string | undefined,
  defaultValue: null,
  identity?: string,
): [T | null, boolean];
function useSecurityContext<T = any>(selector: string | undefined, defaultValue: T, identity?: string): [T, boolean];
// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
function useSecurityContext(selector?: string, defaultValue?: any, identity = 'default'): [any, boolean] {
  const [loading, setLoading] = useState(false);
  const securityContext = useGlobalProp(`auth.${identity}.securityContext`);
  const authService = useAuthService();

  useEffect(() => {
    if (securityContext !== undefined) {
      setLoading(false);
    } else {
      setLoading(true);
      authService.fetchSecurityContext(
        () => {
          setTimeout(() => {
            authService.setSecurityContext(null, identity);
          }, 0);
        },
        undefined,
        identity,
      );
    }
  }, [authService, securityContext, identity]);

  return [get(securityContext, selector, defaultValue), loading];
}

export default useSecurityContext;
