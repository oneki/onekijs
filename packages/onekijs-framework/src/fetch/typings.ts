import { AppErrorCallback, AppSuccessCallback } from '../app/typings';
import { FetchMethod, FetchOptions } from '../types/fetch';

/**
 * Options of the data fetching hooks (`useGet`, `usePost`, `usePut`, `usePatch`, `useDelete` and their
 * `useSecure*` versions). They are read once, at the first render of the component, except `auth`: each request
 * sends its current value (the current token for the `useSecure*` hooks).
 */
export interface AppFetchOptions<T = any> extends Omit<FetchOptions<T>, 'onFetchError' | 'onFetchSuccess'> {
  /**
   * Called with the error when the request fails, or a route: the application navigates to it.
   * Without this option, the error is not caught (`<App>` displays it as an error notification).
   */
  onError?: AppErrorCallback;
  /**
   * Called with the parsed response when the request succeeds, or a route: the application navigates to it.
   */
  onSuccess?: AppSuccessCallback<T>;
  /**
   * The identity whose token is sent by the `useSecure*` hooks, for an application with several identity
   * providers.
   *
   * @defaultValue 'default'
   */
  identity?: string;
}

/**
 * Options passed to the function returned by `usePost`, `usePut`, `usePatch` and `useDelete`. They are merged
 * with the options of the hook for this request only.
 */
export interface AppExtraFetchOptions<T = any> extends AppFetchOptions<T> {
  /**
   * Sends the request to this URL instead of the URL of the hook.
   */
  url?: string;
  /**
   * Overrides the HTTP method passed to `fetch` for this request. The body is still encoded according to the
   * method of the hook. Rarely needed.
   */
  method?: FetchMethod;
}

/**
 * Options of `useGet` and `useSecureGet`. They are read once, at the first render of the component, except `auth`:
 * each request sends its current value (the current token for `useSecureGet`).
 */
export interface UseGetOptions<T = any> extends Omit<AppFetchOptions<T>, 'onSuccess'> {
  /**
   * The value returned by the hook until the first response is received.
   */
  defaultValue?: T;
  /**
   * Fetches the URL again every `pollingMs` milliseconds (after the previous response).
   */
  pollingMs?: number;
  /**
   * The identity whose token is sent by `useSecureGet`.
   *
   * @defaultValue 'default'
   */
  identity?: string;
}
