import useGlobalProp from '../app/useGlobalProp';
import useSetting from '../app/useSetting';
import { FetchMethod } from '../types/fetch';
import { AppExtraFetchOptions, AppFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Same as `usePostPutPatch`, with the token of the logged-in user in the `Authorization` header
 * (`Bearer <access_token>`). The token is read in the global state (`auth.<identity>`, or the key given by
 * `settings.auth.key`).
 */
const useSecurePostPutPatch = <T = any, R = T>(
  url: string,
  method: FetchMethod,
  options: AppFetchOptions<R> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  const identity = options.identity ?? 'default';
  const authKey = useSetting<string>('auth.key') || `auth.${identity}`;
  const auth = useGlobalProp(authKey);
  options.auth = auth;
  return usePostPutPatch<T, R>(url, method, options);
};

export default useSecurePostPutPatch;
