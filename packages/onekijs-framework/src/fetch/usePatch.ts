import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Returns a function that sends a PATCH request with a body (serialized in JSON by default).
 *
 * @returns `[patch, loading]`, see `usePost`
 */
const usePatch = <T = any, R = T>(
  url: string,
  options: AppFetchOptions<R> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  return usePostPutPatch<T, R>(url, 'PATCH', options);
};

export default usePatch;
