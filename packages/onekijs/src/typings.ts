import { AppProps as CoreAppProps } from 'onekijs-framework';

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface AppProps extends CoreAppProps, AppRouterProps {}

export interface AppRouterProps {
  /**
   * The base path of the application when it is not served at the root of the domain (for example `/admin`).
   * It is passed to the `BrowserRouter` created by `<App>`: routes, links and `router.push()` are relative to it.
   * Ignored when a `DataRouterProvider` is used: pass `basename` to `createBrowserRouter` instead.
   *
   * @defaultValue '/'
   */
  basename?: string;
}
