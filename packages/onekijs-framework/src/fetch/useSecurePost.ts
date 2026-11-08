import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import useSecurePostPutPatch from './useSecurePostPutPatch';

/**
 * Same as `usePost`, with the token of the logged-in user in the `Authorization` header
 * (`Bearer <access_token>`). The token is read in the global state (`auth.<identity>`).
 */
const useSecurePost = <T = any, R = T>(
  url: string,
  options: AppFetchOptions<R> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  return useSecurePostPutPatch<T, R>(url, 'POST', options);
};

export default useSecurePost;
