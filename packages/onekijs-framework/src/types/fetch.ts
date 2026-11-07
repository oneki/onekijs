import { Task } from '@redux-saga/types';
import { BasicError, ErrorCallback } from './error';
import { AnonymousObject } from './object';
import { State } from './state';

export interface FetchState extends State {
  loading?: boolean;
  fetching?: boolean;
  result?: any;
  error?: BasicError;
  task?: Task;
}

export enum HttpMethod {
  Get = 'GET',
  Post = 'POST',
  Put = 'PUT',
  Patch = 'PATCH',
  Delete = 'DELETE',
}

export type FetchMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type Fetcher<R = any> = (
  url: string,
  method: FetchMethod,
  body?: unknown,
  options?: FetchOptions<R>,
) => Promise<R>;

/**
 * Options of a request sent by the framework (`asyncHttp`, `asyncGet`, ..., `FetchService` and the collections).
 * The options of the standard `fetch` function (`RequestInit`: `credentials`, `mode`, `signal`, ...) are also
 * accepted and passed to `fetch`.
 */
export interface FetchOptions<R = any> extends Omit<RequestInit, 'method' | 'url'> {
  /**
   * Called with the error when the request fails. Without this callback, the error is thrown.
   */
  onFetchError?: ErrorCallback;
  /**
   * Called with the parsed response when the request succeeds.
   * For a collection, the callback can return a new value that replaces the response (to adapt the format of
   * the server).
   */
  onFetchSuccess?: (result: R) => void | R | Promise<undefined | R>;
  /**
   * Number of milliseconds to wait before setting the `loading` flag to `true`. A fast response never shows a
   * loading indicator.
   *
   * @defaultValue 0
   */
  delayLoading?: number;
  /**
   * The credentials added to the `Authorization` header: `{ token: { access_token } }` or `{ token: '...' }`
   * for `Bearer <token>`, `{ basic: { user, password } }` for `Basic <base64>`.
   * The `useSecure*` hooks set it with the current token of the logged-in user (a token loaded or refreshed after the
   * first render is sent by the next request).
   */
  auth?: AnonymousObject<any>;
  //headers?: AnonymousObject<string>;
  /**
   * Values of the path parameters of the URL: `{ id: 5 }` replaces `:id` in `/api/users/:id`.
   */
  params?: AnonymousObject<string>;
  /**
   * Query parameters appended to the URL (encoded with `encodeURIComponent`): `{ q: 'a b' }` adds `?q=a%20b`.
   */
  query?: AnonymousObject<string>;
  /**
   * Replaces the function that sends the request (`asyncHttp` by default). It receives the URL, the method,
   * the body and these options and returns the parsed response.
   */
  fetcher?: Fetcher<R>;
}
