import { Task } from 'redux-saga';
import { call, cancel, delay, fork } from 'redux-saga/effects';
import { reducer, saga, service } from '../core/annotations';
import { formatAsyncResponse, xhr } from '../core/xhr';
import { BasicError } from '../types/error';
import { SagaEffect } from '../types/saga';
import { get, set } from '../utils/object';
import { urlBuilder } from '../utils/router';
import DefaultGlobalService from './GlobalService';
import { CacheEntry, CacheOptions } from './typings';
import { AnyState } from '../types/state';

const now = (): number => Math.floor(Date.now() / 1000);
export const cacheKey = (key: string): string => `oneki.cache.${key.replaceAll('.', '_')}`;
export const NO_EXPIRATION = Number.MAX_VALUE;
/** The URL of a cache entry: the url with the params and the query of the options, which identifies the entry */
export const cacheUrl = (url: string, options: CacheOptions<any> = {}): string =>
  urlBuilder(url, options.params, options.query);
const expirationTime = (response: Response, options: CacheOptions<any>): number => {
  let ttl: number | undefined = undefined;
  if (options.ttl) {
    return now() + options.ttl;
  }
  const cacheControl = response.headers.get('cache-control');
  if (cacheControl) {
    const directives = cacheControl.split(',');
    for (const directive of directives) {
      const d = directive.trim().toLowerCase();
      if (d === 'no-store' || d === 'no-cache') {
        return 0;
      }
      if (d.startsWith('max-age')) {
        const tokens = d.split('=');
        if (tokens.length === 2) {
          ttl = parseInt(tokens[1]);
        }
      }
    }
  }
  if (ttl === undefined) {
    // todo, check in settings if default cache ttl
  }

  if (ttl === undefined) {
    return 0;
  }
  return now() + ttl;
};

@service
export default class CacheEntryService<T> extends DefaultGlobalService<AnyState> {
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  *delayLoading(key: string, delay_ms?: number) {
    yield this.setLoading(key, delay_ms ? false : true, true);
    if (delay_ms) {
      yield delay(delay_ms);
      yield this.setLoading(key, true, true);
    }
  }

  /**
   * Save the object to cache in the redux store
   * Several metadata are atttached to the object (expireAt, loading, fetching)
   *
   * @param {object} cacheEntry : the object with metadata
   */
  @reducer
  setCache(key: string, cacheEntry?: CacheEntry<T>): void {
    set(this.state, cacheKey(key), cacheEntry);
  }

  @reducer
  setError(key: string, error?: BasicError): void {
    set(this.state, `${cacheKey(key)}.error`, error);
    this.setLoading(key, false, false);
  }

  @reducer
  setLoading(key: string, loading: boolean, fetching: boolean): void {
    set(this.state, `${cacheKey(key)}.loading`, loading);
    set(this.state, `${cacheKey(key)}.fetching`, fetching);
  }

  /**
   * Get the object from the server and save it in the cache (= redux store)
   *
   * @param {object} action :
   *    - onError: callback for any error
   *    - onSuccess: callback for any success
   * @param {object} context :
   *    - store: the redux store
   *    - router: the OnekiJS router of the application
   *    - settings: the full settings object passed to the application
   */
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  @saga(SagaEffect.Every)
  *fetch(url: string, options: CacheOptions<T> = {}, force = false) {
    const { store } = this.context;
    let loadingTask: Task | null = null;
    // the request (with its params and query) identifies the entry. The fetcher receives the url and the options
    const key = cacheUrl(url, options);
    try {
      const cacheEntry = get(store.getState(), cacheKey(key)) as CacheEntry<T>;
      if (cacheEntry && !force) {
        if (cacheEntry.expireAt && cacheEntry.expireAt > now()) return;
        if (cacheEntry.fetching) return;
      }

      loadingTask = yield fork([this, this.delayLoading], key, options.delayLoading);
      const fetcher = options.fetcher || xhr;
      const response: Response = yield fetcher(url, 'GET', undefined, options);
      const result: T = yield formatAsyncResponse(response);
      yield cancel(loadingTask as Task);
      yield this.setCache(key, {
        payload: result,
        expireAt: expirationTime(response, options),
        loading: false,
        fetching: false,
        error: undefined,
      });
      const onSuccess = options.onFetchSuccess;
      if (onSuccess) {
        yield call(onSuccess as any, result);
      }
    } catch (e) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Fetch error', e);
      }
      if (loadingTask) {
        yield cancel(loadingTask);
      }
      yield this.setError(key, e as BasicError);
      const onError = options.onFetchError;
      if (onError) {
        yield call(onError, e as BasicError);
      } else {
        throw e;
      }
    }
  }
}
