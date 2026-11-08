import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Returns a function that sends a PUT request with a body (serialized in JSON by default).
 *
 * @returns `[put, loading]`, see `usePost`
 */
const usePut = <T = any, R = T>(
  url: string,
  options: AppFetchOptions<R> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  return usePostPutPatch<T, R>(url, 'PUT', options);
};

export default usePut;
