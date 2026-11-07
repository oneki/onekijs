import { useCallback, useEffect, useRef } from 'react';
import { Task } from 'redux-saga';
import FetchService from '../core/FetchService';
import useService from '../core/useService';
import { FetchOptions, FetchState } from '../types/fetch';
import { UseGetOptions } from './typings';
import { useFetchOptions } from './useFetchOptions';

/**
 * Sends a GET request when the component mounts and every time `url` changes, and returns the response.
 * No request is sent while `url` is `undefined`, `null` or empty.
 *
 * @param url - the URL to fetch (relative to the page, `settings.server.baseUrl` is not applied)
 * @param options - read once, at the first render (except `auth`, see `UseGetOptions`)
 * @returns `[data, loading, refresh]`: the parsed response (or `defaultValue`), `true` while the request is in
 * progress, and a function that sends the request again
 */
const useGet = <T = any>(url?: string | null, options: UseGetOptions<T> = {}): [T, boolean, () => void] => {
  const pollingTaskRef = useRef<Task | null>(null);
  const optionsRef = useRef(options);
  const fetchOptions = useFetchOptions(options);

  const [state, service] = useService<FetchState, FetchService>(FetchService, {
    loading: false,
    result: optionsRef.current.defaultValue,
  } as FetchState);

  const refresh = useCallback(
    (refreshOptions?: UseGetOptions<T>) => {
      if (url) {
        if (pollingTaskRef !== null) {
          pollingTaskRef.current?.cancel();
          pollingTaskRef.current = null;
        }
        const pollingMs = refreshOptions?.pollingMs || optionsRef.current.pollingMs;
        if (pollingMs) {
          service.poll(url, pollingMs, fetchOptions).then((task: Task) => {
            pollingTaskRef.current = task;
          });
        } else {
          service.get(url, fetchOptions as FetchOptions);
        }
      }
    },
    [url, service, fetchOptions],
  );

  useEffect(() => {
    refresh();
    return () => {
      if (pollingTaskRef !== null) {
        pollingTaskRef.current?.cancel();
        pollingTaskRef.current = null;
      }
    };
  }, [refresh]);
  return [state.result, state.loading || false, refresh];
};

export default useGet;
