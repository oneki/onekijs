import { ReactNode } from 'react';
import { AnonymousObject } from '../types/object';

/**
 * The content of the `<T>` component: texts, elements, and variables written as objects (`{{ count }}`)
 */
export type TranslationNode = ReactNode | AnonymousObject | TranslationNode[];

/** The props of the `<T>` component returned by `useTranslation` */
export interface TranslationProps {
  /**
   * The key of the translation, instead of the content of `<T>`. It can be prefixed by a namespace
   * (`products:title`); the namespace must be one of those passed to `useTranslation`.
   */
  alias?: string;
  /**
   * A number used to choose between the singular and the plural form: the key `plural::<key>` is used when
   * `count` is greater than 1, `singular::<key>` (or else `<key>`) when it is 1.
   *
   * @defaultValue 1
   */
  count?: number;
  /**
   * The text to translate. A variable is written as an object: `<T>{{ count }} items</T>` (key: `{{count}} items`).
   */
  children?: TranslationNode;
}

/**
 * The i18n settings (`settings.i18n`).
 */
export interface I18nSettings {
  /**
   * The locales supported by the application. Their format chooses the strategy: codes (`['en', 'fr']`, the
   * locale is not in the URL), locales with a `path` (the URL starts with the path of the locale) or locales with a
   * `domain` (the domain of the URL gives the locale).
   */
  locales: string[] | I18nLocalePath[] | I18nLocaleDomain[];
  /** The locale used when no locale is detected */
  defaultLocale?: string;
  /**
   * The URL of the translation files: `<url>/<locale>/<namespace>.json`. A function receives the locale and the
   * namespace and returns the URL of the file.
   *
   * @defaultValue '/locales'
   */
  url?: string | ((locale: string, ns: string) => string);
  /**
   * The modifiers that format a variable in a translation (`{{ price | currency }}`), by name. A modifier receives
   * the value, the locale and the arguments written in the translation, and returns the formatted value.
   */
  modifiers?: AnonymousObject<(value: any, locale: string, ...args: any[]) => any>;
  /**
   * @deprecated Not read by Oneki.js: the URL of the translation files is `url`
   */
  translationEndpoint?: string;
}

/** A locale of the application */
export interface I18nLocale {
  /** The code of the locale, as used in the URL of the translation files (for example `en`) */
  locale: string;
}

/** A locale identified by the first segment of the path of the URL */
export interface I18nLocalePath extends I18nLocale {
  /** The prefix of the path, for example `/fr`. A locale without a path is the locale of the URLs without prefix. */
  path?: string;
}

/** A locale identified by the domain of the URL */
export interface I18nLocaleDomain extends I18nLocale {
  /** The domain, for example `example.fr` */
  domain: string;
}
