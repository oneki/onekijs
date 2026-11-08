import { AppSettings } from '../types/app';
import { AnonymousObject } from '../types/object';
import { Location } from '../types/router';
import { localeNoPathSymbol } from '../types/symbol';
import { isBrowser } from './browser';
import { get } from './object';
import { indexedLocales, isLocaleDomain, isLocalePath } from './settings';

export function detectLocale(
  location: Location,
  reduxLocale: string,
  settings?: AppSettings,
  initialLocale?: string,
): string | undefined {
  let locale: string | undefined;
  // 1. Detect locale via the URL (path and domain strategies): the URL changes with the locale
  if (location && settings) {
    const locales = indexedLocales(settings);
    const defaultLocale = initialLocale || settings.i18n.defaultLocale;
    if (isLocalePath(settings)) {
      if (location.pathlocale && locales[location.pathlocale]) {
        return locales[location.pathlocale];
      }
      // no prefix of a locale in the URL: the locale without path, if any
      return (!location.pathlocale && locales[localeNoPathSymbol]) || defaultLocale;
    } else if (location.hostname && isLocaleDomain(settings)) {
      return locales[location.hostname] || defaultLocale;
    }
  }

  // 2. Detect locale via the redux store (the locale chosen with changeLocale)
  if (!locale) {
    locale = reduxLocale;
  }

  // 3. return the initialLocale if present
  if (!locale && initialLocale) return initialLocale;

  // 4. Detect locale via the browser preferences
  if (!locale && isBrowser()) {
    locale = localStorage.getItem('onekijs.locale') || undefined;
    if (!locale) {
      const languages = navigator.languages;
      if (languages && languages.length > 0 && settings) {
        locale = languages.find((language) => indexedLocales(settings)[language.slice(0, 2)]);
        if (locale) return locale.slice(0, 2);
      } else if (navigator.language) locale = navigator.language.slice(0, 2);
      else if ((navigator as any).userLanguage) locale = (navigator as any).userLanguage.slice(0, 2);
    }
  }
  if (locale && settings && indexedLocales(settings)[locale]) {
    return locale;
  }

  // 5. If no locale found, return the default locale
  return get(settings, 'i18n.defaultLocale');
}

export const flattenTranslations = (
  translations: AnonymousObject<AnonymousObject<string>>,
): AnonymousObject<string> => {
  /* Example:
  Input:
  {
    "product": {
      "key": "value"
    },
    "common": {
      "key1": "value1"
    }
  }

  Output:
  {
    "product:key": "value",
    "common:key1": "value1"
  }
  */
  const result: AnonymousObject = {};
  Object.keys(translations).forEach((ns) => {
    Object.keys(translations[ns]).reduce((accumulator, key) => {
      accumulator[`${ns}:${key}`] = translations[ns][key];
      return accumulator;
    }, result);
  });
  return result;
};
