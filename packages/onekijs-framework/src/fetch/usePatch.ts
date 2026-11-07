import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Returns a function that sends a PATCH request with a body (serialized in JSON by default).
 *
 * @returns `[patch, loading]`, see `usePost`
 */
const usePatch = <T = any>(
  url: string,
  options: AppFetchOptions<T> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<T>) => Promise<void>, boolean] => {
  return usePostPutPatch(url, 'PATCH', options);
};

export default usePatch;
