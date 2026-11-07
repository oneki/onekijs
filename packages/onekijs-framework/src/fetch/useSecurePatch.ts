import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import useSecurePostPutPatch from './useSecurePostPutPatch';

/**
 * Same as `usePatch`, with the token of the logged-in user in the `Authorization` header
 * (`Bearer <access_token>`). The token is read in the global state (`auth.<identity>`).
 */
const useSecurePatch = <T = any>(
  url: string,
  options: AppFetchOptions<T> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<T>) => Promise<void>, boolean] => {
  return useSecurePostPutPatch(url, 'PATCH', options);
};

export default useSecurePatch;
