import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Returns a function that sends a PUT request with a body (serialized in JSON by default).
 *
 * @returns `[put, loading]`, see `usePost`
 */
const usePut = <T = any>(
  url: string,
  options: AppFetchOptions<T> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<T>) => Promise<void>, boolean] => {
  return usePostPutPatch(url, 'PUT', options);
};

export default usePut;
