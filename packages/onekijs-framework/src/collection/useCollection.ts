import CollectionService from './CollectionService';
import { CollectionProxy, UseCollectionOptions } from './typings';
import useCollectionInitialState from './useCollectionInitialState';
import useCollectionProxy from './useCollectionProxy';

/**
 * Creates a collection: a list of entries that can be filtered, sorted, searched and paged.
 * - With an array, the collection is local: the queries are executed in the browser. The array is read once:
 *   call `collection.setData(newArray)` to replace it.
 * - With a URL, the collection is remote: every query is sent to the server.
 * - With an existing collection, it is returned as is.
 *
 * The component is re-rendered every time the state of the collection changes.
 */
const useCollection = <T = any>(
  dataSource: T[] | string | CollectionProxy<T> | undefined,
  options: UseCollectionOptions<T> = {},
): CollectionProxy<T> => {
  const initialState = useCollectionInitialState(dataSource, options);
  return useCollectionProxy(dataSource, CollectionService, initialState);
};

export default useCollection;
