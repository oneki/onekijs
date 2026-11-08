---
title: Translate the components
description: Translate texts with useTranslation, the T component and the t function, with variables, markup, plurals, aliases and modifiers.
sidebar_position: 2
---

# Translate the components

`useTranslation` gives a component what it needs to display its texts in the current locale: a `<T>` component for
the JSX, a `t` function for the strings, the locale and a loading flag.

```tsx title="src/components/Welcome.tsx"
import { useTranslation } from 'onekijs';

export default function Welcome() {
  const [T, t, locale, loading] = useTranslation();
  if (loading) return null;
  return (
    <section lang={locale}>
      <h1>
        <T>Welcome</T>
      </h1>
      <input placeholder={t('Search')} />
    </section>
  );
}
```

```json title="public/locales/fr/common.json"
{
  "Welcome": "Bienvenue",
  "Search": "Rechercher"
}
```

While the translation files are loading, `<T>` and `t()` return `null` and `loading` is `true`. When a key has no
translation, they return the text itself (see [Set up internationalization](./setup.md#write-the-translation-files)).

## Variables

Write a variable as `{{ name }}` in the JSX. In the key and in the translations, it is written `{{name}}`:

```tsx title="src/components/Hello.tsx"
import { useTranslation } from 'onekijs';

export default function Hello({ name }: { name: string }) {
  const [T] = useTranslation();
  // key: "Hello {{name}}, welcome back!"
  return (
    <p>
      <T>Hello {{ name }}, welcome back!</T>
    </p>
  );
}
```

```json title="public/locales/fr/common.json"
{
  "Hello {{name}}, welcome back!": "Bonjour {{name}}, content de vous revoir !"
}
```

`{{ name }}` is an object (`{ name: name }`): this is how `<T>` knows the name of the variable. TypeScript accepts it
directly in `<T>`; inside another element (`<b>`), wrap it in a fragment, `<b><>{{ name }}</></b>`, because an object is
not a valid React child. A fragment doesn't change the key: `<>{{ name }}</>` also works directly in `<T>`, and the JSX
given to `t()` is a fragment, `t(<>Hello {{ name }}</>)`.

A string expression (`<T>{product.name}</T>`) is not a variable: its value becomes part of the key. Use it for texts
that come from your data and are in the translation files. Use a variable for a number.

## Markup

Elements inside `<T>` are numbered in the key: `<1>...</1>`, `<2>...</2>`... in the order they appear. The translation
can move them, and they keep their props:

```tsx title="src/components/Terms.tsx"
import { Link, useTranslation } from 'onekijs';

export default function Terms() {
  const [T] = useTranslation();
  // key: "I accept the <1>terms of use</1> and the <2>privacy policy</2>"
  return (
    <p>
      <T>
        I accept the <Link href="/terms">terms of use</Link> and the <Link href="/privacy">privacy policy</Link>
      </T>
    </p>
  );
}
```

```json title="public/locales/fr/common.json"
{
  "I accept the <1>terms of use</1> and the <2>privacy policy</2>": "J'accepte la <2>politique de confidentialité</2> et les <1>conditions d'utilisation</1>"
}
```

The key is the content of `<T>` as JSX sees it: the line breaks and the indentation between two pieces of text become a
single space, or disappear around an element on its own line. Add `{' '}` to keep a space at the end of a line. When the
key gets long, use an [alias](#aliases).

## Plurals

Give `count` to `<T>` (or as the third parameter of `t`). When `count` is greater than 1, the key `plural::<key>` is
used; when it is 1, the key `singular::<key>` if it exists, else `<key>`:

```tsx title="src/components/Cart.tsx"
import { useTranslation } from 'onekijs';

export default function CartSummary({ count }: { count: number }) {
  const [T] = useTranslation();
  return (
    <p>
      <T count={count}>
        There is {{ count }} item in your cart
      </T>
    </p>
  );
}
```

```json title="public/locales/fr/common.json"
{
  "There is {{count}} item in your cart": "Il y a {{count}} article dans votre panier",
  "plural::There is {{count}} item in your cart": "Il y a {{count}} articles dans votre panier"
}
```

A `count` of 0 uses `<key>` (neither `plural::` nor `singular::`). For a different text when the cart is empty, test
`count` in the component.

## Aliases

An alias is a key that is not the text itself. Give it with the `alias` prop of `<T>` (or the second parameter of `t`).
The content of `<T>` is then only used for its variables and its elements:

```tsx title="src/components/Footer.tsx"
import { useTranslation } from 'onekijs';

export default function Footer({ year }: { year: number }) {
  const [T, t] = useTranslation('legal');
  return (
    <footer>
      <T alias="copyright">
        © {{ year }} My Company. All rights reserved.
      </T>
      <a href="/legal" title={t('', 'legal:notice-title')}>
        <T alias="legal:notice">Legal notice</T>
      </a>
    </footer>
  );
}
```

```json title="public/locales/fr/common.json"
{
  "copyright": "© {{year}} Ma Société. Tous droits réservés."
}
```

```json title="public/locales/fr/legal.json"
{
  "notice": "Mentions légales",
  "notice-title": "Consultez nos mentions légales"
}
```

An alias can be prefixed by a namespace (`legal:notice`): the key is then only searched in this namespace, which must be
one of the namespaces of `useTranslation`. An alias can't contain more than one `:`.

## The t function

```ts
t(content, alias?, count?)
```

`t` translates a string or a JSX element:

- `t('Search')` returns a string (or `null` while loading): use it for the attributes (`placeholder`, `title`, `aria-label`...), the
  notifications, the titles of the pages... A string has no variables: a `{{name}}` in the translation stays as is.
- `t(<>Hello {{ name }}</>)` returns a React element, like `<T>`: use it to pass a translated content to a prop that
  accepts JSX.

```tsx title="src/components/ShareButton.tsx"
import { useNotificationService, useTranslation } from 'onekijs';

export default function ShareButton() {
  const [, t] = useTranslation();
  const notificationService = useNotificationService();
  return (
    <button
      onClick={() => notificationService.success({ message: t('The product has been shared!') })}
      aria-label={t('Share')}
    >
      {t('Share')}
    </button>
  );
}
```

## Modifiers

A modifier formats a variable in a translation: `{{price | currency}}`. The modifier `locale` is built in: it calls
`value.toLocaleString(locale)`, which formats numbers and dates for the current locale.

```json title="public/locales/fr/common.json"
{
  "Total: {{total}}": "Total : {{total | currency('EUR')}}",
  "Last login: {{date}}": "Dernière connexion : {{date | locale}}"
}
```

Declare your modifiers in the settings. A modifier receives the value, the locale, then the arguments written between
the parentheses (strings in quotes, numbers, booleans):

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    modifiers: {
      currency: (value: number, locale: string, currency: string) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value),
      uppercase: (value: string) => value?.toUpperCase(),
    },
  },
};

export default settings;
```

The modifier is written in the translations, not in the key. Put it in the file of the default locale too:
`"Total: {{total}}": "Total: {{total | currency('EUR')}}"`. A variable has one modifier: `{{a | b | c}}` only applies
`b`.

## API

### useTranslation

```ts
const [T, t, locale, loading] = useTranslation(namespaces?);
```

| Parameter | Description |
| --------- | ----------- |
| `namespaces` | A namespace or an array of namespaces (translation files) used by the component. `common` is always added. |

| Returned value | Description |
| -------------- | ----------- |
| `T` | A component that translates its content. Props: `alias`, `count` (see below). |
| `t` | `(content: string \| JSX.Element, alias?: string, count?: number)`: returns the translation (a string for a string, a React element for JSX), the content itself if there is no translation, or `null` while loading. |
| `locale` | The current locale. |
| `loading` | `true` while the translation files of the namespaces are loading. |

### Props of T

<!-- props:start TranslationProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `alias` | `string` |  | The key of the translation, instead of the content of `<T>`. It can be prefixed by a namespace (`products:title`); the namespace must be one of those passed to `useTranslation`. |
| `children` | `TranslationNode` |  | The text to translate. A variable is written as an object: `<T>{{ count }} items</T>` (key: `{{count}} items`). |
| `count` | `number` | `1` | A number used to choose between the singular and the plural form: the key `plural::<key>` is used when `count` is greater than 1, `singular::<key>` (or else `<key>`) when it is 1. |
<!-- props:end -->

## Related

- [Set up internationalization](./setup.md)
- [Locales](./locales.md)
- [Tutorial, step 10: Internationalization](../../tutorial/10-i18n.md): a shop in English and French.
