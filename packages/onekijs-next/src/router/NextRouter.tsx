import {
  AnonymousObject,
  BaseRouter,
  LinkProps,
  Location,
  LocationChangeCallback,
  RouterPushOptions,
  toI18nLocation,
  toLocation,
  toRouteUrl,
  toUrl,
  UnregisterCallback,
} from 'onekijs-framework';
import React from 'react';
import Link from '../Link';

export interface AppRouterNavigation {
  push(href: string): void;
  replace(href: string): void;
  back(): void;
  forward(): void;
}

export default class NextRouter extends BaseRouter {
  listeners: LocationChangeCallback[];
  private nativeRouter: AppRouterNavigation | null = null;

  constructor(listeners: LocationChangeCallback[]) {
    super();
    this.listeners = listeners;
  }

  get native(): AppRouterNavigation | null {
    return this.nativeRouter;
  }

  back(delta = 1): void {
    if (delta === 1 && this.nativeRouter) {
      this.nativeRouter.back();
    } else if (typeof window !== 'undefined') {
      window.history.go(-delta);
    }
  }

  forward(delta = 1): void {
    if (delta === 1 && this.nativeRouter) {
      this.nativeRouter.forward();
    } else if (typeof window !== 'undefined') {
      window.history.go(delta);
    }
  }

  get location(): Location {
    return this.history[0];
  }

  getLinkComponent(props: LinkProps): React.JSX.Element {
    return <Link {...props} />;
  }

  /**
   * url can be a string or an object.
   * If object, the format is the following
   * {
   *   url: string, // example: /users/1?test=1&test2#h=3&h2
   *   route: string, // example: /users/[id]
   *   pathname: string, // example: /users/1
   *   query: obj, // example: {test:1,test2:null}
   *   hash: obj // example: {h:3, h2:null}
   *   state: obj // example: {key1: 'value1'}
   * }
   */
  push(urlOrLocation: string | Location, options: RouterPushOptions = {}): void {
    this.goto('push', urlOrLocation, options);
  }

  replace(urlOrLocation: string | Location, options: RouterPushOptions = {}): void {
    this.goto('replace', urlOrLocation, options);
  }

  /**
   * callback(url) where url is:
   * {
   *   url: string, // example: /users/1?test=1&test2#h=3&h2
   *   route: string, // example: /users/[id]
   *   pathname: string, // example: /users/1
   *   query: obj, // example: {test:1,test2:null}
   *   hash: obj // example: {h:3, h2:null}
   *   state: obj // example: {key1: 'value1'}
   * }
   */
  listen(callback: LocationChangeCallback): UnregisterCallback {
    this.listeners.push(callback);
    return () => {
      this.listeners.splice(this.listeners.indexOf(callback), 1);
    };
  }

  onLocationChange(): void {
    this.listeners.forEach((listener) => {
      listener(this.location, {
        settings: this.settings,
        i18n: this.i18n,
      });
    });
  }

  // saveOrigin(force = true) {
  //   const currentValue = sesssionStorage.getItem('onekijs.from');
  //   if (!force && currentValue) return;

  //   let from = get(this.settings, 'routes.home', '/');
  //   let fromRoute = get(this.settings, 'routes.home_route', from);
  //   const previous = this.previousLocation;
  //   if (previous) {
  //     from = previous.relativeurl;
  //     fromRoute = previous.route || from;
  //   }
  //   sesssionStorage.setItem('onekijs.from', from);
  //   sesssionStorage.setItem('onekijs.from_route', fromRoute);
  // }

  /**
   * @param params the dynamic segments of the route, as returned by `useParams` of `next/navigation`
   */
  sync(pathname: string, search: string, nativeRouter: AppRouterNavigation, params: AnonymousObject = {}): void {
    const asPath = search ? `${pathname}?${search}` : pathname;
    const location = toLocation(asPath, this.settings);
    this.nativeRouter = nativeRouter;
    this.route = pathname;
    this.params = params;
    // sync is called on every render of the App: add a location to the history only when the URL changes
    if (!this.location || this.location.relativeurl !== location.relativeurl) {
      this._pushLocation(location);
    }
  }

  private goto(type: 'push' | 'replace', urlOrLocation: string | Location, options: RouterPushOptions): void {
    // the locations of the history are frozen: work on a copy
    const nextLocation = toI18nLocation(
      typeof urlOrLocation === 'string' ? urlOrLocation : { ...urlOrLocation, query: { ...urlOrLocation.query } },
      this.settings,
      this.i18n,
      options.locale,
    );
    if (options.state) {
      nextLocation.state = options.state;
    }
    // check if hostname is different.
    // If it's the case, use window.location and not next router
    if (nextLocation && this.location && nextLocation.baseurl !== this.location.baseurl) {
      const nextUrl = toUrl(nextLocation);
      type === 'push' ? window.location.assign(nextUrl) : window.location.replace(nextUrl);
    } else if (this.nativeRouter) {
      // Next.js adds its basePath itself: keep the prefix of the locale but not the context path
      const nextUrl = `${nextLocation.pathlocale || ''}${toRouteUrl(nextLocation)}`;
      type === 'push' ? this.nativeRouter.push(nextUrl) : this.nativeRouter.replace(nextUrl);
    }
  }
}
