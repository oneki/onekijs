import { all, call } from 'redux-saga/effects';
import DefaultGlobalService from '../app/GlobalService';
import { reducer, saga, service } from '../core/annotations';
import { asyncGet } from '../core/xhr';
import NotificationService from '../notification/NotificationService';
import { AppSettings } from '../types/app';
import { AnonymousObject } from '../types/object';
import { SagaEffect } from '../types/saga';
import { isBrowser } from '../utils/browser';
import { flattenTranslations } from '../utils/i18n';
import { append, get, set } from '../utils/object';
import { isLocaleSimple } from '../utils/settings';
import { isFunction } from '../utils/type';

@service
export default class I18nService extends DefaultGlobalService {
  notificationService: NotificationService;
  modifiers: AnonymousObject;
  fetching: AnonymousObject;

  constructor(notificationService: NotificationService) {
    super();
    this.modifiers = {};
    this.fetching = {};
    this.notificationService = notificationService;
  }

  init(): void {
    const { settings } = this.context;
    this.modifiers = {
      locale: (value: string | number | Date, locale: string) => {
        return value ? value.toLocaleString(locale) : value;
      },
    };
    if (settings.i18n && settings.i18n.modifiers) {
      Object.assign(this.modifiers, settings.i18n.modifiers);
    }
  }

  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  @saga(SagaEffect.Latest)
  *changeLocale(locale: string) {
    const { router } = this.context;
    const location = router.location;
    if (isBrowser()) {
      // remember the choice of the user: detectLocale reads it when the application starts again
      localStorage.setItem('onekijs.locale', locale);
    }
    if (isLocaleSimple(this.context.settings)) {
      yield this.setLocale(locale);
    } else {
      // the router sets the domain or the path of the new locale in the location: give it a copy of the current one
      yield router.push({ ...location, query: { ...location.query } }, { locale });
    }
  }

  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  @saga(SagaEffect.Every)
  *fetchTranslations(locale: string, namespaces: string[], options: { onError?: any } = {}) {
    // TODO description options
    const { settings } = this.context;
    const nsToFetch = namespaces.filter((ns) => !get(this.state, `i18n.fetching.${locale}.${ns}`, false));
    let error: unknown;
    try {
      yield this.setFetchingTranslations(true, locale, nsToFetch);
      const results: AnonymousObject[] = yield all(
        nsToFetch.map((ns) => {
          return call(async () => {
            try {
              return await asyncGet(this.getLocaleUrl(locale, ns, settings), options);
            } catch (e) {
              // a namespace that cannot be loaded is considered as loaded without translations (the texts fall
              // back to their source): otherwise, it would be requested again and again
              error = error ?? e;
              return {};
            }
          });
        }),
      );
      const translations: AnonymousObject = {};
      nsToFetch.forEach((ns, i) => (translations[ns] = results[i]));
      yield this.setTranslations(translations, locale); // to update the store and trigger a re-render.
      yield this.setFetchingTranslations(false, locale, nsToFetch);
    } catch (e) {
      error = e;
      yield this.setFetchingTranslations(false, locale, nsToFetch);
    }
    if (error) {
      const onError = options.onError;
      if (onError) {
        yield onError(error);
      } else {
        yield this.notificationService.error(error);
      }
    }
  }

  getLocaleUrl(locale: string, ns: string, settings: AppSettings): string {
    if (isFunction(settings.i18n.url)) {
      return settings.i18n.url(locale, ns);
    }
    return `${settings.i18n.url}/${locale}/${ns}.json`;
  }

  @reducer
  setFetchingTranslations(fetching: boolean, locale: string, namespaces: string[]): void {
    namespaces.forEach((ns) => set(this.state, `i18n.fetching.${locale}.${ns}`, fetching));
  }

  @reducer
  setLocale(locale: string): void {
    set(this.state, 'i18n.locale', locale);
  }

  @reducer
  setTranslations(translations: AnonymousObject, locale: string): void {
    set(
      this.state,
      `i18n.translations.${locale}`,
      Object.assign(get(this.state, `i18n.translations.${locale}`, {}), flattenTranslations(translations)),
    );
    Object.keys(translations).forEach((ns) => append(this.state, `i18n.ns.${locale}`, ns));
  }
}
