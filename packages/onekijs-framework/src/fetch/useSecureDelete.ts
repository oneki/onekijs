import useGlobalProp from '../app/useGlobalProp';
import useSetting from '../app/useSetting';
import { AppExtraFetchOptions, AppFetchOptions } from './typings';
import useDelete from './useDelete';

/**
 * Same as `useDelete`, with the token of the logged-in user in the `Authorization` header
 * (`Bearer <access_token>`). The token is read in the global state (`auth.<identity>`, or the key given by
 * `settings.auth.key`).
 */
const useSecureDelete = (
  url: string,
  options: AppFetchOptions = {},
): [(extraOptions?: AppExtraFetchOptions) => void, boolean] => {
  const identity = options.identity ?? 'default';
  const authKey = useSetting<string>('auth.key') || `auth.${identity}`;
  const auth = useGlobalProp(authKey);
  options.auth = auth;
  return useDelete(url, options);
};

export default useSecureDelete;
