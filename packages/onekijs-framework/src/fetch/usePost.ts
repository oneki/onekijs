import { AppFetchOptions, AppExtraFetchOptions } from './typings';
import usePostPutPatch from './usePostPutPatch';

/**
 * Returns a function that sends a POST request with a body (serialized in JSON by default).
 *
 * @typeParam T - the type of the body
 * @typeParam R - the type of the response, given to `onSuccess` (`T` by default)
 * @param url - the URL of the request
 * @param options - read once, at the first render (except `auth`, see `AppFetchOptions`)
 * @returns `[post, loading]`: `post(body, extraOptions?)` returns a promise resolved when the request is done
 * (and the `onSuccess` or `onError` callback called), and `loading` is `true` while a request is in progress
 */
export const usePost = <T = any, R = T>(
  url: string,
  options: AppFetchOptions<R> = {},
): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  return usePostPutPatch<T, R>(url, 'POST', options);
};
