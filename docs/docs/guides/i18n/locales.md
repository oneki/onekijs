---
title: Locales
description: Read and change the current locale, and choose how the locale is detected - from the browser, the path of the URL or its domain.
sidebar_position: 3
---

# Locales

The locale is detected when the application starts and each time the URL changes. This page explains how to read it,
how to change it, and the three strategies to choose where it comes from: the browser, the path of the URL or its domain.

## Read the locale

```tsx title="src/components/Price.tsx"
import { useLocale } from 'onekijs';

export default function Price({ value }: { value: number }) {
  const locale = useLocale(); // 'en' when no locale is detected
  return <span>{new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value)}</span>;
}
```

`useTranslation` also returns the locale as its third value.

## Change the locale

`useI18nService().changeLocale(locale)` changes the locale. The components are rendered again in the new locale and the
missing translation files are loaded.

```tsx title="src/components/LocaleSwitcher.tsx"
import { useI18nService, useLocale } from 'onekijs';

const locales = ['en', 'fr'];

export default function LocaleSwitcher() {
  const i18nService = useI18nService();
  const current = useLocale();
  return (
    <select value={current} onChange={(e) => i18nService.changeLocale(e.target.value)}>
      {locales.map((locale) => (
        <option key={locale} value={locale}>
          {locale}
        </option>
      ))}
    </select>
  );
}
```

What `changeLocale` does depends on the strategy:

| Strategy | `changeLocale('fr')` |
| -------- | -------------------- |
| Browser (locales given as strings) | Changes the locale in the global state. The URL doesn't change. |
| Path | Navigates to the same page with the prefix of the new locale (`/products` → `/fr/products`). |
| Domain | Doesn't change the domain in the current version: use links with a `locale` prop (see [Domain](#domain)). |

## Locale strategies

The format of `settings.i18n.locales` chooses the strategy.

### Browser

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
  },
};

export default settings;
```

The URLs don't contain the locale. The locale is, in this order:

1. the `initialLocale` prop of `<App>`, if any (it then can't be changed);
2. the locale chosen with `changeLocale`;
3. the value of the `onekijs.locale` key of the `localStorage`, if it is one of the locales;
4. the first language of the browser (`navigator.languages`) whose first two letters are one of the locales;
5. `defaultLocale`.

The choice of `changeLocale` is kept in memory only: after a reload, the locale is detected again. Oneki.js reads the
`onekijs.locale` key but never writes it: write it yourself to remember the choice of the user.

```tsx title="src/components/LocaleSwitcher.tsx"
import { useI18nService } from 'onekijs';

export default function LocaleSwitcher() {
  const i18nService = useI18nService();
  const changeLocale = (locale: string) => {
    localStorage.setItem('onekijs.locale', locale); // used at the next start
    i18nService.changeLocale(locale);
  };
  return (
    <>
      <button onClick={() => changeLocale('en')}>English</button>
      <button onClick={() => changeLocale('fr')}>Français</button>
    </>
  );
}
```

Since the browser languages are compared on their first two letters, use two-letter locales (`en`, `fr`) with this
strategy.

### Path

The locale is the first segment of the path: `/fr/products`. A locale without `path` is the locale of the URLs without
prefix.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: [
      { locale: 'en' }, // /products
      { locale: 'fr', path: '/fr' }, // /fr/products
    ],
    defaultLocale: 'en',
  },
};

export default settings;
```

The `path` of a locale must be `/` followed by the locale (`{ locale: 'fr', path: '/fr' }`). The locale is the one of
the prefix of the URL, else the locale without `path`. Declare one locale without `path`: otherwise the URLs without
prefix have no locale (and `useLocale()` returns `'en'`).

Oneki.js adds the prefix of the current locale to the URLs it builds: `<Link href="/products">` and
`router.push('/products')` go to `/fr/products` when the locale is `fr`. Give the `locale` prop to a link to target
another locale: `<Link href="/products" locale="en">`.

The routes of React Router see the full URL: declare your routes once and mount them under each prefix.

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import ProductsPage from './pages/products';
import settings from './settings';

function AppRoutes() {
  return (
    <Routes>
      <Route path="products" element={<ProductsPage />} />
      <Route index element={<HomePage />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/fr/*" element={<AppRoutes />} />
      <Route path="/*" element={<AppRoutes />} />
    </Routes>
  </App>,
);
```

With Next.js, the locale is a `[locale]` segment of the App Router: see [Internationalization with Next.js](./nextjs.md).

### Domain

The locale is given by the domain of the URL:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: [
      { locale: 'en', domain: 'example.com' },
      { locale: 'fr', domain: 'example.fr' },
    ],
    defaultLocale: 'en',
  },
};

export default settings;
```

A domain that is not in the list uses `defaultLocale`. To switch to another locale, link to the other domain with the
`locale` prop of `Link`: `<Link href="/products" locale="fr">` goes to `https://example.fr/products`, which loads the
application again.

:::caution
In the current version, `changeLocale` doesn't change the domain with this strategy: it stays on the current page. Use
links with a `locale` prop.
:::

## API

### useLocale

```ts
const locale = useLocale();
```

Returns the current locale, or `'en'` if none is detected.

### useI18nService

```ts
const i18nService = useI18nService();
i18nService.changeLocale(locale);
```

Returns the global `I18nService`. `changeLocale(locale)` changes the locale as described above.

## Related

- [Set up internationalization](./setup.md)
- [Translate the components](./translate.md)
- [Internationalization with Next.js](./nextjs.md)
- [Tutorial, step 10: Internationalization](../../tutorial/10-i18n.md): a language switcher.
