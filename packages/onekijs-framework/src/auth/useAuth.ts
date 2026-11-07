import useGlobalProp from '../app/useGlobalProp';
import { Auth } from '../types/auth';

/**
 * Returns the authentication of an identity (`auth.<identity>` in the global state): the `token`, the
 * `securityContext` and the `idpName`. `undefined` if the user is not logged in.
 *
 * @param identity the identity (see `IdpSettings.identity`). Defaults to `default`.
 */
const useAuth = (identity = 'default'): Auth | undefined => {
  return useGlobalProp<Auth>(`auth.${identity}`);
};

export default useAuth;
