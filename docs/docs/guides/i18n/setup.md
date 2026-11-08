---
title: Set up internationalization
description: Declare the locales of the application, write the translation files and split them into namespaces.
sidebar_position: 1
---

# Set up internationalization

Oneki.js translates your components into the locale of the user. The translations are JSON files, loaded when a
component needs them. This page declares the locales and creates the translation files; the next pages [translate the
components](./translate.md) and [change the locale](./locales.md).

## Declare the locales

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: ['en', 'fr'], // the supported locales
    defaultLocale: 'en', // used when no locale is detected
    url: '/locales', // where the translation files are served
  },
};

export default settings;
```

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <AppRoutes />
  </App>,
);
```

With `locales` given as strings, the locale is not part of the URL: it is detected from the browser and changed with
`changeLocale` (see [Locales](./locales.md)). It can also come from the path of the URL (`/fr/products`) or from its
domain (`example.fr`): see [the locale strategies](./locales.md#locale-strategies).

## Write the translation files

A translation file is a JSON object: each key is a text of the application, each value its translation. The files are
loaded from `<url>/<locale>/<namespace>.json`. With Vite, put them in `public/`:

```text
public/
└── locales/
    ├── en/
    │   └── common.json
    └── fr/
        └── common.json
```

```json title="public/locales/fr/common.json"
{
  "Welcome": "Bienvenue",
  "Log out": "Déconnexion",
  "Hello {{name}}": "Bonjour {{name}}",
  "plural::You have {{count}} message": "Vous avez {{count}} messages",
  "You have {{count}} message": "Vous avez {{count}} message"
}
```

By default, the key is the text in the language of your source code, so a component stays readable:
`<T>Welcome</T>`. A key can also be a short identifier (an alias), see
[Translate the components](./translate.md#aliases).

A text without translation is displayed as it is written in the code, with its variables: `<T>Welcome</T>` displays
`Welcome` when no file contains the key. The file of the language of your source code can therefore be empty (`{}`): it
only needs the keys whose text differs from the key, such as the plurals:

```json title="public/locales/en/common.json"
{
  "plural::You have {{count}} message": "You have {{count}} messages"
}
```

With an alias, the fallback is the content of `<T>` (or the first parameter of `t`), not the alias.

The files are flat: a value is a string, not a nested object.

## Namespaces

A namespace is a translation file. Split the translations of a large application into several namespaces so a page only
loads what it needs:

```text
public/locales/fr/
├── common.json      the navigation bar, the buttons... (always loaded)
├── products.json    the pages of the catalog
└── admin.json       the administration pages
```

A component declares the namespaces it uses. `common` is always added:

```tsx title="src/pages/products.tsx"
import { useTranslation } from 'onekijs';

export default function ProductsPage() {
  // loads products.json and common.json for the current locale, if not loaded yet
  const [T] = useTranslation('products');
  return (
    <h1>
      <T>Our products</T>
    </h1>
  );
}
```

A key is searched in the namespaces in the order they are given, then in `common`. A file is loaded once per locale,
the first time a component needs it. Since `common` is always loaded, create a `common.json` for every locale, even an
empty one (`{}`): a file that cannot be loaded is reported as an error notification, and its texts are displayed
untranslated (it is not requested again before the page is reloaded).

## Serve the files from elsewhere

`url` can be a function that returns the URL of a file, for example to load the translations from an API:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    url: (locale: string, ns: string) => `https://cdn.example.com/i18n/${ns}.${locale}.json`,
  },
};

export default settings;
```

The URL is used as is: a relative URL is not prefixed by `settings.server.baseUrl`.

## Embed the translations

To avoid the requests, give the translations to `<App>` with the props `translations` (an object
`{ <namespace>: { <key>: <value> } }`), `i18nNs` (the namespaces it contains, so they are not fetched) and
`initialLocale` (the locale of these translations):

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import common from '../public/locales/fr/common.json';
import AppRoutes from './routes';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings} initialLocale="fr" translations={{ common }} i18nNs={['common']}>
    <AppRoutes />
  </App>,
);
```

`initialLocale` is the locale when the application starts: use it when the locale is known before, as in a Next.js
`[locale]` segment (see [Internationalization with Next.js](./nextjs.md)). The locale of the URL (path and domain
strategies) and the locale chosen with `changeLocale` have priority over it; it has priority over the preferences of the
browser. The namespaces that are not embedded are still loaded from `url`.

## Settings

| Setting | Default | Description |
| ------- | ------- | ----------- |
| `i18n.locales` | `[]` | The supported locales: strings (`['en', 'fr']`), or objects with a `path` or a `domain` (see [the locale strategies](./locales.md#locale-strategies)). |
| `i18n.defaultLocale` | | The locale used when no locale is detected. |
| `i18n.url` | `/locales` | The base URL of the translation files (`<url>/<locale>/<namespace>.json`), or a function `(locale, ns) => url`. |
| `i18n.modifiers` | | Functions that format the variables of a translation (see [modifiers](./translate.md#modifiers)). |

The `I18nSettings` type describes these keys: `const i18n: I18nSettings = { ... }` checks them before you put them in
your `AppSettings`.

## Props of App

| Prop | Description |
| ---- | ----------- |
| `initialLocale` | The locale when the application starts. |
| `translations` | Translations embedded in the application: `{ <namespace>: { <key>: <value> } }`, in the `initialLocale`. |
| `i18nNs` | The namespaces of `translations`: they are not loaded from `url`. |

## Related

- [Translate the components](./translate.md)
- [Locales](./locales.md)
- [Internationalization with Next.js](./nextjs.md)
- [Tutorial, step 10: Internationalization](../../tutorial/10-i18n.md): a shop in English and French.
