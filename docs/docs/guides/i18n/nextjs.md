---
title: Internationalization with Next.js
description: Translate a Next.js App Router application with a [locale] segment, and load the translations on the server.
sidebar_position: 4
---

# Internationalization with Next.js

With `onekijs-next`, the locale is a dynamic segment of the App Router: `app/[locale]/...`. The layout of this segment
gives the locale to `<App>`, and the components translate their texts with `useTranslation`, as in a Vite application.

## The structure

```text
public/
└── locales/
    ├── en/common.json
    └── fr/common.json
src/
├── settings.ts
└── app/
    ├── layout.tsx            the root layout (<html>, <body>)
    ├── page.tsx              redirects / to /en
    ├── providers.tsx         'use client': <App>
    └── [locale]/
        ├── layout.tsx        renders <Providers initialLocale={locale}>
        ├── page.tsx
        └── cart/page.tsx
```

## Settings

Declare the locales with the path strategy: the path of each locale is the value of the `[locale]` segment.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs-next';

const settings: AppSettings = {
  i18n: {
    locales: [
      { locale: 'en', path: '/en' },
      { locale: 'fr', path: '/fr' },
    ],
    defaultLocale: 'en',
    url: '/locales', // public/locales/<locale>/<namespace>.json
  },
};

export default settings;
```

The routing of Next.js handles the `[locale]` segment. Oneki.js reads the prefix of the locale from the URL and keeps it
when it navigates: `router.push('/cart')` goes to `/fr/cart` when the current locale is `fr`, and so do the
redirections of `secure()` and of the login.

Locales given as strings (`locales: ['en', 'fr']`) work too, but Oneki.js then doesn't know that the locale is in the
URL: it doesn't add the prefix, and `changeLocale` doesn't change the URL. Build all the URLs with the current locale
yourself.

## The provider

`<App>` receives the locale with `initialLocale`:

```tsx title="src/app/providers.tsx"
'use client';

import { App, type AnonymousObject } from 'onekijs-next';
import settings from '../settings';

export default function Providers({
  children,
  initialLocale,
  translations,
}: Readonly<{
  children: React.ReactNode;
  initialLocale: string;
  translations?: AnonymousObject<AnonymousObject<string>>;
}>) {
  return (
    <App
      settings={settings}
      initialLocale={initialLocale}
      translations={translations}
      i18nNs={translations ? Object.keys(translations) : undefined}
    >
      {children}
    </App>
  );
}
```

## The layout of the locale

The layout of `[locale]` is a Server Component: it validates the locale and renders the provider.

```tsx title="src/app/[locale]/layout.tsx"
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Providers from '../providers';

const locales = ['en', 'fr'];

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();

  return (
    // <App> reads the search params of the URL: Next.js requires a Suspense boundary around it
    <Suspense fallback={null}>
      <Providers initialLocale={locale}>{children}</Providers>
    </Suspense>
  );
}
```

```tsx title="src/app/page.tsx"
import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/en');
}
```

Because `<App>` is rendered by the layout of the `[locale]` segment, going to another locale renders a new layout: the
global state of Oneki.js (the cart in memory, a token kept in `memory`...) starts again. Keep what must survive a change of
locale in a storage (`persist: 'localStorage'` for a token, for example).

## Translate the components

The components that translate are Client Components:

```tsx title="src/app/[locale]/page.tsx"
'use client';

import { useTranslation } from 'onekijs-next';

export default function ProductsPage() {
  const [T] = useTranslation();
  return (
    <h2>
      <T>Products</T>
    </h2>
  );
}
```

[Translate the components](./translate.md) explains `<T>`, `t`, the variables and the plurals.

## Links and locale switcher

`Link` of `onekijs-next` adds the prefix of the current locale to its `href`, as `router.push`: `<Link href="/cart">`
points to `/fr/cart` on a French page, and its `locale` prop points to another locale (`next/link` uses its `href` as
is: build it with the current locale). To change the locale, call `changeLocale` of the `I18nService`: it navigates to
the same page with the prefix of the new locale (`/en/cart` → `/fr/cart`).

```tsx title="src/components/Navbar.tsx"
'use client';

import { Link, useI18nService, useTranslation } from 'onekijs-next';

const locales = ['en', 'fr'];

export default function Navbar() {
  const [T, , locale] = useTranslation();
  const i18nService = useI18nService();

  return (
    <nav>
      {/* the prefix of the current locale is added: /en or /fr */}
      <Link href="/">
        <T>Home</T>
      </Link>
      <Link href="/cart">
        <T>Cart</T>
      </Link>
      {locales.map((l) => (
        <button key={l} onClick={() => i18nService.changeLocale(l)} aria-current={l === locale ? 'true' : undefined}>
          {l}
        </button>
      ))}
    </nav>
  );
}
```

`router.push(url, { locale: 'fr' })` also navigates to `url` in another locale.

The routes of the settings (`routes.login`, `routes.home`...) are used by `secure()` and by the login and logout pages.
Declare them without the locale (`login: '/login'`): Oneki.js adds the prefix of the current locale (`/fr/login`), so
the login and logout pages go under `[locale]`.

## Load the translations on the server

By default, the translation files are loaded by the browser, after the first render. The layout can read them on the
server and give them to `<App>`: the components are translated at their first render, without a request.

```tsx title="src/app/[locale]/layout.tsx"
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Providers from '../providers';

const locales = ['en', 'fr'];

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// reads public/locales/<locale>/<ns>.json
async function loadTranslations(locale: string, namespaces: string[]) {
  const entries = await Promise.all(
    namespaces.map(async (ns) => {
      const file = path.join(process.cwd(), 'public', 'locales', locale, `${ns}.json`);
      return [ns, JSON.parse(await readFile(file, 'utf8'))] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const translations = await loadTranslations(locale, ['common']);

  return (
    <Suspense fallback={null}>
      <Providers initialLocale={locale} translations={translations}>
        {children}
      </Providers>
    </Suspense>
  );
}
```

The provider of [The provider](#the-provider) passes them to `<App>` with `i18nNs`, so these namespaces are not fetched
again. The other namespaces are still loaded by the browser when a component needs them.

The `onekijs-ssr` package (helpers for the Pages Router) is deprecated: don't use it with the App Router.

## Related

- [Set up internationalization](./setup.md)
- [Translate the components](./translate.md)
- [Set up a Next.js application](../nextjs/setup.md)
