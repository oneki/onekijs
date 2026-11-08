import { Primitive } from '../types/core';
import { ErrorCallback } from '../types/error';
import { Fetcher, FetchOptions, FetchState, HttpMethod } from '../types/fetch';
import { AnonymousObject } from '../types/object';
import { Router } from '../types/router';

export type ChangeHandler<T> = (value: T) => void;

export type Collection<
  T,
  I extends Item<T> = Item<T>,
  S extends CollectionState<T, I> = CollectionState<T, I>,
> = CollectionBase<T> & {
  adapt(data: T | null | undefined): I;
  addActive<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  addDisabled<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  addHighlighted<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  addSelected<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  destroy: () => void;
  readonly data?: T[];
  readonly dataSource?: T[] | string;
  readonly items: (I | undefined)[];
  getItem(uid: string): I | undefined;
  getFields(): string[] | undefined;
  getFilter(): QueryFilter | undefined;
  getFilterById(id: QueryFilterId): QueryFilterOrCriteria | undefined;
  getLimit(): number | undefined;
  getOffset(): number | undefined;
  getParam(key: string): any;
  getParams(): AnonymousObject | undefined;
  getSearch(): Primitive | undefined;
  getSort(): QuerySortDir | undefined;
  getSortBy(): QuerySortBy[];
  getSortByField(field: string): QuerySortByField | undefined;
  getSortById(id: string): QuerySortBy | undefined;
  readonly hasMore: boolean;
  isFiltered(): boolean;
  initialLoad(): void;
  load(limit?: number, offset?: number, replace?: boolean): void;
  onSubscribe(initialData: T[] | undefined, initialUrl: string | undefined, initialQuery: Query): void;
  query(query: Query): void;
  reload(): void;
  refresh(query?: Query): void;
  removeActive<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  removeDisabled<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  removeHighlighted<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  removeSelected<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  reset(): void;
  scrollToIndex?: (index: number, options?: { align: 'start' | 'center' | 'end' | 'auto' }) => void;
  scrollToOffset?: (offsetInPixels: number, options?: { align: 'start' | 'center' | 'end' | 'auto' }) => void;
  setMeta<B extends keyof CollectionBy<T, I>, K extends keyof I>(
    by: B,
    target: CollectionBy<T, I>[B],
    key: K,
    value: I[K],
  ): I[];
  setActive<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  setDisabled<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  setHighlighted<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  setSelected<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  setStatus: (status: LoadingStatus) => void;
  startAutoRefresh(interval: number): void;
  startFollow(interval: number): void;
  stopAutoRefresh(): void;
  stopFollow(): void;
  readonly state: S;
  readonly status: CollectionStatus;
  readonly total?: number;
};

export type CollectionBase<T> = {
  addFilter(filterOrCriteria: QueryFilterOrCriteria, parentFilterId?: QueryFilterId): void;
  addFilterCriteria(
    field: string,
    operator: QueryFilterCriteriaOperator,
    value: QueryFilterCriteriaValue | QueryFilterCriteriaValue[],
    not?: boolean,
    id?: QueryFilterId,
    parentFilterId?: QueryFilterId,
  ): void;
  addSortBy(sortBy: QuerySortBy, prepend?: boolean): void;

  clearFields(): void;
  clearFilter(): void;
  clearParams(): void;
  clearParam(key: string): void;
  clearSearch(): void;
  clearSort(): void;
  clearSortBy(): void;
  filter(filter: QueryFilter | QueryFilterCriteria | QueryFilterOrCriteria[] | null): void;
  removeFilter(filterId: QueryFilterId): void;
  removeSortBy(id: string): void;
  search(search: Primitive): void;
  setData(data: T[], query?: Query): void;
  setFields(fields: string[]): void;
  setParam(key: string, value: any): void;
  setParams(params: AnonymousObject): void;
  setUrl(url: string, query?: Query): void;
  sort(dir: QuerySortDir): void;
  sortBy(sortBy: string | QuerySortBy | QuerySortBy[]): void;
};

export type CollectionBroker<
  T,
  I extends Item<T> = Item<T>,
  S extends CollectionState<T, I> = CollectionState<T, I>,
  C extends Collection<T, I, S> = Collection<T, I, S>,
> = {
  addSubscriber(id: string, subscriber: C): void;
  getInitialDataSource(subscriberId?: string): T[] | string | undefined;
  getInitialQuery(subscriberId?: string): Query;
  removeSubscriber(id: string): void;

  addFilter(filterOrCriteria: QueryFilterOrCriteria, parentFilterId?: QueryFilterId, subscriberId?: string): void;
  addFilterCriteria(
    field: string,
    operator: QueryFilterCriteriaOperator,
    value: QueryFilterCriteriaValue | QueryFilterCriteriaValue[],
    not?: boolean,
    id?: QueryFilterId,
    parentFilterId?: QueryFilterId,
    subscriberId?: string,
  ): void;
  addSortBy(sortBy: QuerySortBy, prepend?: boolean): void;

  clearFields(subscriberId?: string): void;
  clearFilter(subscriberId?: string): void;
  clearParams(subscriberId?: string): void;
  clearParam(key: string, subscriberId?: string): void;
  clearSearch(subscriberId?: string): void;
  clearSort(subscriberId?: string): void;
  clearSortBy(subscriberId?: string): void;
  filter(filter: QueryFilter | QueryFilterCriteria | QueryFilterOrCriteria[] | null, subscriberId?: string): void;
  removeFilter(filterId: QueryFilterId, subscriberId?: string): void;
  removeSortBy(id: string, subscriberId?: string): void;
  refresh(query?: Query, subscriberId?: string): void;
  search(search: Primitive, subscriberId?: string): void;
  setData(data: T[], query?: Query, subscriberId?: string): void;
  setFields(fields: string[], subscriberId?: string): void;
  setParam(key: string, value: any, subscriberId?: string): void;
  setParams(params: AnonymousObject, subscriberId?: string): void;
  setStatus(status: LoadingStatus): void;
  setUrl(url: string, query?: Query, subscriberId?: string): void;
  sort(dir: QuerySortDir, subscriberId?: string): void;
  sortBy(sortBy: string | QuerySortBy | QuerySortBy[], subscriberId?: string): void;
};

export type CollectionBy<T, I extends Item<T> = Item<T>> = {
  id: string | number;
  item: I;
  uid: string;
  value: T;
};

export type CollectionFetcher<T> = Fetcher<CollectionFetcherResult<T>>;

export type CollectionFetcherResult<T> = T[] | AnonymousObject;

export type CollectionFetchOptions<R = any> = Omit<FetchOptions<R>, 'auth'> & {
  auth?: AnonymousObject<any> | boolean;
};

export type CollectionItemAdapter<T, I extends Item<T>> = (data: T | undefined, currentItems: AnonymousObject<I>) => I;

/**
 * Options of a collection (`useCollection` and the controllers of the UI components). The options of a request
 * (`FetchOptions`: `delayLoading`, `onFetchError`, `headers`, ...) are also accepted. They are read once, when the
 * collection is created.
 */
export interface CollectionOptions<T, I extends Item<T>> {
  /**
   * Entries to mark as active at creation (the entries are matched by id). Later changes: `setActive('value', entries)`.
   */
  active?: T[];
  /**
   * Converts a data entry into the metadata of its item: `id` (unique key), `text` (searched by `search` and displayed by the UI components), `selected`, `disabled`, ... By default, the `id` and `text` are the `id` and `text` properties of the data, or the data itself for a string or a number.
   */
  adapter?: ItemAdapter<T>;
  /**
   * Loads a remote collection when the component mounts. With `false`, the collection waits for a call to `initialLoad()`.
   *
   * @defaultValue true
   */
  autoload?: boolean;
  /**
   * The collection is not ready until a broker (`DefaultCollectionBroker`) subscribes it and sends it its data source and query.
   */
  brokerable?: boolean;
  /**
   * Compares two data entries for `sort('asc' | 'desc')` (local collections only). The default comparator is
   * case-insensitive for strings.
   *
   * @defaultValue defaultComparator
   */
  comparator?: QuerySortComparator<T>;
  /**
   * Named comparators, referenced by the `comparator` property of a `sortBy` (local collections only).
   */
  comparators?: AnonymousObject<QuerySortComparator<T>>;
  /**
   * The property of the server response that contains the array of entries (when the response is an object).
   *
   * @defaultValue 'data'
   */
  dataKey?: string;
  /**
   * Entries to mark as disabled at creation (the entries are matched by id). Later changes: `setDisabled('value', entries)`.
   */
  disabled?: T[];
  /**
   * Replaces the function that sends the request (`asyncHttp`). It receives the URL, the method, the body and the fetch options (with the serialized query in `query`).
   */
  fetcher?: CollectionFetcher<T>;
  /**
   * Fetches the whole remote collection once (without the paging parameters) and then filters, sorts and searches it locally.
   */
  fetchOnce?: boolean;
  /**
   * The property of the server response that indicates if more entries are available (`true` / `false`).
   *
   * @defaultValue 'has_more'
   */
  hasMoreKey?: string;
  /**
   * Entries to mark as highlighted at creation (the entries are matched by id). Later changes: `setHighlighted('value', entries)`.
   */
  highlighted?: T[];
  /**
   * The initial fields: the server is asked to return only these properties (`fields=a,b`). A local collection keeps only these properties.
   */
  initialFields?: string[];
  /**
   * The initial filter: a criteria (`{ field, operator, value }`), an array of criterias / filters (combined with `and`) or a filter (`{ operator: 'and' | 'or', criterias }`).
   */
  initialFilter?: QueryFilter | QueryFilterCriteria | QueryFilterOrCriteria[];
  /**
   * The initial number of entries requested to the server (paging). Ignored by a local collection.
   */
  initialLimit?: number;
  /**
   * The initial index of the first entry requested to the server (paging). Ignored by a local collection.
   */
  initialOffset?: number;
  /**
   * Additional query parameters sent to the server (`{ status: 'active' }` adds `status=active`).
   */
  initialParams?: AnonymousObject;
  /**
   * The initial search text. A local collection keeps the items whose `text` contains it (case-insensitive by default, see `searcher`). A remote collection sends it as `search=...`.
   */
  initialSearch?: Primitive;
  /**
   * The initial direction of a sort on the whole entry (`asc` or `desc`), for a collection of strings or numbers. Use `initialSortBy` for objects.
   */
  initialSort?: QuerySortDir;
  /**
   * The initial sort: a field name (ascending), a `{ field, dir }` object or an array of them (the first one has priority).
   */
  initialSortBy?: string | QuerySortBy | QuerySortBy[];
  /**
   * The HTTP method of the request. With a method other than GET, the query is sent as a JSON body instead of query parameters.
   *
   * @defaultValue HttpMethod.Get
   */
  method?: HttpMethod;
  /**
   * Synchronizes the query (filter, sort, search, offset, limit) with the URL of the page: the query is written in the URL and read from it at mount (a page reload or a shared link keeps the filters).
   *
   * @defaultValue false
   */
  mutateUrl?: boolean;
  /**
   * Called when the local query engine throws an error (local collections only).
   */
  onQueryError?: ErrorCallback;
  /**
   * Called with the items returned by a query (local or remote). The returned items replace them.
   */
  onQuerySuccess?: (result: I[]) => I[];
  /**
   * Replaces the engine that filters, searches and sorts a local collection (`defaultQueryEngine`).
   */
  queryEngine?: QueryEngine<T, I>;
  /**
   * How `search` matches an item of a local collection: an operator applied to the `text` of the item (`i_like`, `sw`, ...) or a function `(data, search) => boolean`.
   *
   * @defaultValue 'i_like'
   */
  searcher?: QuerySearcher<T>;
  /**
   * Entries to mark as selected at creation (the entries are matched by id). Later changes: `setSelected('value', entries)`.
   */
  selected?: T[];
  /**
   * Converts the query into the query parameters sent to the server.
   *
   * @defaultValue defaultSerializer
   */
  serializer?: QuerySerializer;
  /**
   * Minimal number of milliseconds between two requests to the server (the requests in between are dropped, the last one is sent).
   */
  throttle?: number;
  /**
   * The property of the server response that contains the total number of entries (all pages).
   *
   * @defaultValue 'total'
   */
  totalKey?: string;
}

/**
 * A function that returns the entries of a local collection (or a promise of them). It is called once, at mount.
 */
export type CollectionDataLoader<T> = () => T[] | Promise<T[]>;

export type CollectionProxy<
  T,
  I extends Item<T> = Item<T>,
  S extends CollectionState<T, I> = CollectionState<T, I>,
  C extends Collection<T, I, S> = Collection<T, I, S>,
> = C & {
  asService(): C;
};

export interface CollectionState<T, I extends Item<T>> extends FetchState {
  active?: string[];
  adapter?: ItemAdapter<T>;
  autoload?: boolean;
  brokerable?: boolean;
  brokered?: boolean;
  comparator?: QuerySortComparator<T>;
  comparators?: AnonymousObject<QuerySortComparator<T>>;
  dataKey: string;
  dataSource?: T[] | string;
  disabled?: string[];
  fetchOnce?: boolean;
  fetchOptions?: FetchOptions<CollectionFetcherResult<T>>;
  fields?: string[];
  filter?: QueryFilter | QueryFilterCriteria | QueryFilterOrCriteria[];
  hasMore?: boolean;
  hasMoreKey: string;
  highlighted?: string[];
  /**
   * The `active`, `disabled`, `highlighted` and `selected` options, applied when the collection is created
   */
  initialMeta?: Pick<CollectionOptions<T, I>, 'active' | 'disabled' | 'highlighted' | 'selected'>;
  items?: (I | undefined)[];
  method?: HttpMethod;
  mutateUrl?: boolean;
  local: boolean;
  limit?: number;
  onQueryError?: ErrorCallback;
  onQuerySuccess?: (result: I[]) => I[];
  offset?: number;
  params?: AnonymousObject;
  queryEngine?: QueryEngine<T, I>;
  router: Router;
  search?: Primitive;
  searcher?: QuerySearcher<T>;
  selected?: string[];
  serializer?: QuerySerializer;
  sort?: QuerySortDir;
  sortBy?: string | QuerySortBy | QuerySortBy[];
  status?: CollectionStatus;
  throttle?: number;
  total?: number;
  totalKey: string;
  url?: string;
}

export type CollectionStatus =
  | 'not_ready'
  | 'not_initialized'
  | 'loading'
  | 'fetching'
  | 'loaded'
  | 'partial_loading'
  | 'partial_fetching'
  | 'partial_loaded'
  | 'error';

export type DataObject<T = any> = {
  data?: T;
};

export type Item<T = any> = DataObject<T> & {
  data?: T; // data can be undefined if the item is fetching or loading
  id?: string | number; // id can be undefined if the item is fetching or loading
  text?: string; // text can be undefined if the item is fetching or loading
  loadingStatus: LoadingItemStatus;
  uid: string; // this is a internal ID never visible from the outside
  selected?: boolean;
  selectable?: boolean;
  highlighted?: boolean;
  highlightable?: boolean;
  active?: boolean;
  activable?: boolean;
  disabled?: boolean;
  visible?: boolean;
};

export type ItemAdaptee = {
  id?: string | number;
  text?: string;
  selected?: boolean;
  selectable?: boolean;
  highlighted?: boolean;
  highlightable?: boolean;
  active?: boolean;
  activable?: boolean;
  disabled?: boolean;
  visible?: boolean;
};

export type ItemAdapter<T = any> = (data: T) => ItemAdaptee;

export type LoadingItemStatus = 'not_initialized' | 'loading' | 'fetching' | 'loaded' | 'error';

/**
 * The status of a collection (`collection.status`) or of an item (`item.loadingStatus`).
 * - `not_ready`: the collection has no data source yet (or waits for a broker, or `autoload` is `false`)
 * - `not_initialized`: the first request has not been sent yet
 * - `loading`: a request is in progress and all the items are replaced by the response
 * - `fetching`: same as `loading`, during the `delayLoading` period
 * - `loaded`: all the entries are loaded
 * - `partial_loading`, `partial_fetching`: a page is being loaded, the other items are kept
 * - `partial_loaded`: some entries are loaded, more are available on the server (paging)
 * - `error`: the last request failed
 */
export enum LoadingStatus {
  NotReady = 'not_ready',
  NotInitialized = 'not_initialized',
  Loading = 'loading',
  Fetching = 'fetching',
  Loaded = 'loaded',
  PartialLoading = 'partial_loading',
  PartialFetching = 'partial_fetching',
  PartialLoaded = 'partial_loaded',
  Error = 'error',
}

export type LocalQuery = Omit<Query, 'offset' | 'limit'>;

export interface Query {
  /** The filter */
  filter?: QueryFilter;
  /** The sort, by field */
  sortBy?: QuerySortBy[];
  /** The number of entries to return (paging) */
  limit?: number;
  /** The index of the first entry to return (paging) */
  offset?: number;
  /** Additional parameters sent to the server */
  params?: AnonymousObject;
  /** The properties to return */
  fields?: string[];
  /** The search text */
  search?: Primitive;
  /** The sort direction of the whole entry (collection of strings or numbers) */
  sort?: QuerySortDir;
}

export type QueryEngine<T, I extends Item<T>> = (
  items: I[],
  query: LocalQuery,
  comparator: QuerySortComparator<T>,
  comparators: AnonymousObject<QuerySortComparator<T>>,
  searcher?: QuerySearcher<T>,
) => I[];

/**
 * A group of criterias (or of other filters) combined with `and` or `or`.
 */
export interface QueryFilter {
  /** Identifies the filter, to replace or remove it later (`removeFilter(id)`) or to add a criteria in it */
  id?: QueryFilterId;
  /**
   * How the criterias are combined
   *
   * @defaultValue 'and'
   */
  operator?: 'and' | 'or';
  /** The criterias and sub-filters */
  criterias: QueryFilterOrCriteria[];
}

/**
 * A condition on a field of the entries.
 */
export interface QueryFilterCriteria {
  /** Identifies the criteria, to replace or remove it later (`removeFilter(id)`) */
  id?: QueryFilterId;
  /**
   * The comparison: `eq`, `like` (contains), `sw` (starts with), `ew` (ends with), `regex`, their
   * case-insensitive versions (`i_eq`, `i_like`, `i_sw`, `i_ew`, `i_regex`), `gt`, `gte`, `lt`, `lte`, `in` (the
   * field is one of the values), `is` (strict equality, `null` matches `null` and `undefined`) and `contains`
   * (the field is an array that contains the value)
   *
   * @defaultValue 'eq'
   */
  operator?: QueryFilterCriteriaOperator;
  /** The path of the field (`address.city`). Without field, the operator is applied to the entry itself */
  field?: string;
  /** The value to compare with. With an array, the criteria matches if one of the values matches */
  value: QueryFilterCriteriaValue | QueryFilterCriteriaValue[];
  /**
   * Inverts the result of the criteria
   *
   * @defaultValue false
   */
  not?: boolean;
}

export type QueryFilterCriteriaOperator =
  | 'eq'
  | 'like'
  | 'sw'
  | 'ew'
  | 'regex'
  | 'i_eq'
  | 'i_like'
  | 'i_sw'
  | 'i_ew'
  | 'i_regex'
  | 'gt'
  | 'lt'
  | 'gte'
  | 'lte'
  | 'in'
  | 'is'
  | 'contains';

export type QueryFilterCriteriaValue = Primitive | null;

export type QueryFilterId = string | number | symbol;

export type QueryFilterOrCriteria = QueryFilter | QueryFilterCriteria;

export type QuerySearcher<T> = QueryFilterCriteriaOperator | ((item: T, search?: QueryFilterCriteriaValue) => boolean);

export type QuerySerializer = (query: Query) => QuerySerializerResult;

export type QuerySerializerResult = AnonymousObject<string>;

export type QuerySortBy = QuerySortByField | QuerySortByMultiFields;

/**
 * A sort on one field.
 */
export type QuerySortByField = {
  /** Identifies the sort, to remove it later (`removeSortBy(id)`) */
  id?: string;
  /**
   * The direction
   *
   * @defaultValue 'asc'
   */
  dir?: QuerySortDir;
  /** The name of a comparator declared in the `comparators` option (local collections only) */
  comparator?: string;
  /** The path of the field */
  field: string;
};

export type QuerySortByMultiFields = {
  id?: string;
  dir?: QuerySortDir;
  fields: (
    | string
    | {
        name: string;
        comparator?: string;
      }
  )[];
};

export type QuerySortComparator<T> = (a: T | null | undefined, b: T | null | undefined) => number;

export type QuerySortDir = 'asc' | 'desc';

export interface UseCollectionOptions<T, I extends Item<T> = Item<T>>
  extends CollectionOptions<T, I>,
    CollectionFetchOptions<CollectionFetcherResult<T>> {}
