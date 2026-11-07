import { AnonymousObject, useAppContext } from 'onekijs-framework';
import { useCallback, useEffect, useState } from 'react';

/**
 * Returns the dynamic segments of the current route (`{ productId: '1' }` for `/products/[productId]`), as `useParams`
 * of `next/navigation`. A catch-all segment (`[...slug]`) gives an array. Use `useQuery` for the query string.
 */
// change the state every time it changes
const useParams = <T extends AnonymousObject<string | string[]> = AnonymousObject<string>>(): T => {
  const router = useAppContext()?.router;
  const [render, rerender] = useState(false);
  const listener = useCallback(() => {
    rerender(!render);
  }, [render]);

  useEffect(() => {
    if (router) {
      const unregister = router.listen(listener);
      return () => {
        unregister();
      };
    }
    return;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, listener]);
  return router?.params as T;
};

export default useParams;
