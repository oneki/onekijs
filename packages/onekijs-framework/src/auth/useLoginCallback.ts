import BasicError from '../core/BasicError';
import { AnyFunction } from '../types/core';
import { LoginOptions, Mfa } from './typings';
import useLogin from './useLogin';

/**
 * Handles the page where an external login (external page, OAuth2, OIDC) redirects the user: it reads the
 * response (and exchanges the authorization code for a token with OAuth2 / OIDC), loads the security context
 * and redirects the user to the page that required the login.
 *
 * ```ts
 * const [error, loading] = useLoginCallback(idpName, options);
 * ```
 */
// manage the result of a external login
const useLoginCallback = (
  idpName = 'default',
  options: LoginOptions = {},
): [BasicError | undefined, boolean, AnyFunction, Mfa | undefined] => {
  options.callback = true;
  const [error, loading, submit, mfa] = useLogin(idpName, options);
  return [error, loading, submit, mfa];
};

export const useLoginCallbackService = useLoginCallback;
export default useLoginCallback;
