import useGlobalProp from '../app/useGlobalProp';
import useSetting from '../app/useSetting';
import { UseGetOptions } from './typings';
import useGet from './useGet';

/**
 * Same as `useGet`, with the token of the logged-in user in the `Authorization` header
 * (`Bearer <access_token>`). The token is read in the global state (`auth.<identity>`, or the key given by
 * `settings.auth.key`).
 */
const useSecureGet = <T = any>(url: string, options: UseGetOptions<T> = {}): [T, boolean, () => void] => {
  const identity = options.identity ?? 'default';
  const authKey = useSetting<string>('auth.key') || `auth.${identity}`;
  const auth = useGlobalProp(authKey);
  options.auth = auth;
  return useGet<T>(url, options);
};

export default useSecureGet;
