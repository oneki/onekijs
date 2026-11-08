import { useCallback } from 'react';
import FetchService from '../core/FetchService';
import useService from '../core/useService';
import { FetchMethod, FetchState } from '../types/fetch';
import { AppExtraFetchOptions, AppFetchOptions } from './typings';
import { useFetchOptions } from './useFetchOptions';

/**
 * The implementation of `usePost`, `usePut` and `usePatch`, with the method as a parameter.
 */
const usePostPutPatch = <T = any, R = T>(
  url: string,
  method: FetchMethod,
  options: AppFetchOptions<R> = {},
): [(body: Partial<T>, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean] => {
  const fetchOptions = useFetchOptions(options);

  const [state, service] = useService(FetchService, {
    loading: false,
  } as FetchState);
  const executor = useCallback(
    async (body: Partial<T>, extraOptions: AppExtraFetchOptions<R> = {}) => {
      extraOptions = Object.assign({}, fetchOptions, extraOptions);
      await service.fetch(extraOptions.url || url, method, body, extraOptions);
    },
    [service, url, method, fetchOptions],
  );

  return [executor, state.loading || false];
};

export default usePostPutPatch;
