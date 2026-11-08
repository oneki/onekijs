import { ComponentType, ElementType, ErrorInfo } from 'react';
import DefaultBasicError from '../core/BasicError';
import DefaultService from '../core/Service';
import { AppContext, AppSettings, AppStore } from '../types/app';
import { BasicError } from '../types/error';
import { FetchOptions } from '../types/fetch';
import { AnonymousObject, Class } from '../types/object';
import { Router } from '../types/router';
import { AnyState } from '../types/state';

export const CONTEXT_ID = Symbol();
export type AppErrorCallback<T extends BasicError = DefaultBasicError> = AppResultCallback<T>;
export interface AppProps {
  /**
   * The configuration of the application, usually defined in `src/settings.ts`. It is merged with the default
   * settings of Oneki.js and is available everywhere with `useSettings()` / `useSetting(key)`, and in the
   * services with `this.context.settings`. A Promise is accepted: the application is rendered once it resolves.
   *
   * @defaultValue {}
   */
  settings?: AppSettings | Promise<AppSettings>;
  /**
   * A Redux store created with `createReduxStore`, to add your own Redux middlewares.
   * The store must be created with this helper: Oneki.js injects the reducers and runs the sagas of the
   * global services in it.
   *
   * By default (recommended), `<App>` creates the store.
   */
  store?: AppStore;
  /**
   * The initial global state, used to create the Redux store (ignored if `store` is set).
   * A Promise is accepted: the application is rendered once it resolves.
   *
   * @defaultValue {}
   */
  initialState?: AnyState | Promise<AnyState>;
  /**
   * Classes of services registered in the dependency injection container. A class registered here replaces,
   * everywhere, the service class it extends (a subclass decorated with `@service` keeps the identifier of its
   * parent).
   */
  services?: Class<DefaultService>[];
  /**
   * The component displayed while a lazy component is loading (the fallback of the `<Suspense>` of `<App>`).
   * With `onekijs-next`, it is also displayed while the `settings` or `initialState` promises are pending.
   * The default component displays "LOADING ...".
   *
   * @defaultValue DefaultLoadingComponent
   */
  LoadingComponent?: ElementType;
  /**
   * The locale used when the application starts. The locale of the URL (path and domain strategies) and the locale
   * chosen with `changeLocale` have priority over it; it has priority over the preferences of the browser. By
   * default, the locale is detected.
   */
  initialLocale?: string;
  /**
   * The translations already loaded for the initial locale, by namespace: `{ common: { key: 'text' } }`.
   * Mainly used for server-side rendering.
   */
  translations?: AnonymousObject<AnonymousObject<string>>;
  /**
   * The namespaces of the translations passed in `translations`.
   */
  i18nNs?: string[];
  /**
   * The component displayed in place of the application when an error is thrown during the rendering.
   * It receives the error, the React error info and the application context. The default component displays the
   * error as JSON.
   *
   * @defaultValue DefaultErrorBoundaryComponent
   */
  ErrorBoundaryComponent?: ComponentType<ErrorBoundaryComponentProps>;
}
export interface AppProviderProps extends Omit<AppProps, 'initialState' | 'LoadingComponent'> {
  settings: AppSettings;
  store: AppStore;
  router: Router;
}
export type AppResultCallback<T = any> = string | ((result: T, context: AppContext) => void);
export interface AppStateProps extends AppProps {
  router: Router;
}
// export interface AppStore<S = any, A extends Action = AnyAction> extends Store<S, A> {
//   [reducersSymbol]: AnonymousObject;
//   [sagasSymbol]: AnonymousObject;
//   runSaga: (namespace: string, saga: Saga<any[]>, name: string) => void;
//   cancelSaga: (namespace: string, name: string) => void;
//   injectReducers: (bind: DefaultService, namespace: string, reducers: AnonymousObject) => void;
//   removeReducers: (namespace: string, reducers: AnonymousObject) => void;
// }
export type AppSuccessCallback<T = any> = AppResultCallback<T>;
export type CacheEntry<T> = {
  loading?: boolean;
  fetching?: boolean;
  payload?: T;
  expireAt?: number;
  eTag?: string;
  error?: BasicError;
};
export interface CacheOptions<T> extends FetchOptions<T> {
  /**
   * The time to live of the cached entry, in seconds. Until it expires, the entry is not fetched again.
   * Without `ttl`, the `max-age` of the `Cache-Control` header of the response is used. Without both, the entry is
   * fetched again each time a component using it is mounted.
   */
  ttl?: number;
  /**
   * The value returned while the entry is not in the cache yet.
   */
  defaultValue?: T;
  /**
   * Not used.
   */
  alias?: string;
}
export type ErrorBoundaryComponentProps = {
  /**
   * The error thrown during the rendering. It is `undefined` during the first render of the component (it is
   * set right after).
   */
  error?: Error;
  /**
   * The React error info: `errorInfo.componentStack` is the stack of the components.
   */
  errorInfo?: ErrorInfo;
  /**
   * The application context: `router`, `settings`, `store` and `i18n`.
   */
  context: AppContext;
  children?: React.ReactNode;
};
export type GlobalModifierFunction = (key: string, value: unknown) => void;
export type GlobalSelectorFunction = (state: unknown) => unknown;
/** The log levels, from the less to the most verbose. */
export type LogLevel = 'error' | 'warning' | 'info' | 'debug' | 'trace';
export type Logger = {
  error: (...args: any[]) => void;
  warn: (...args: any[]) => void;
  info: (...args: any[]) => void;
  debug: (...args: any[]) => void;
  trace: (...args: any[]) => void;
  log: (...args: any[]) => void;
};
export type SetGlobalStateFunction<T> = (value?: T | null | undefined) => void;
export type UseLogger = () => Logger;
