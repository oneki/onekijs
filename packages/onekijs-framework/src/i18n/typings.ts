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
 *
 * Note: this type does not describe all the keys read by Oneki.js (`url`, `modifiers`, the locales given as
 * strings...). See the internationalization guide.
 */
export interface I18nSettings {
  /** The locales supported by the application */
  locales: (I18nLocalePath | I18nLocaleDomain)[];
  /** The locale used when no locale is detected */
  defaultLocale?: string;
  /** Not read by Oneki.js: the URL of the translation files is `settings.i18n.url` */
  translationEndpoint: string;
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
