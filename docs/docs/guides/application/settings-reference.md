---
title: Settings reference
description: Every key of the settings read by Oneki.js and Oneki UI, with its default value.
sidebar_position: 3
---

# Settings reference

This page lists the keys of the settings that Oneki.js and Oneki UI read. Your settings are merged with
`defaultSettings` when the application starts: a key you define wins, a key you don't define gets the default value
below. Any other key is yours: read it with `useSetting(key)`.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  contextPath: '/',
  logLevel: 'info',
  server: { baseUrl: 'https://api.example.com' },
  routes: { login: '/login', home: '/' },
  i18n: { locales: ['en', 'fr'], defaultLocale: 'en', url: '/locales' },
  notification: { default: { ttl: 5000, max: 5 }, error: { ttl: 0, max: 0 } },
  idp: {
    default: { type: 'form', loginEndpoint: '/auth/login', userinfoEndpoint: '/auth/userinfo' },
  },
  form: { layout: 'horizontal', labelWidth: 3 },
};

export default settings;
```

## Top-level keys

| Key | Default | Description |
| --- | ------- | ----------- |
| `contextPath` | `'/'` | The path prefix of the application in the URL. It is removed from the path before the locale is extracted from it (`location.pathcontext`, `location.pathroute`). With `onekijs`, prefer the `basename` prop of `<App>` to serve the application under a sub-path, and keep `'/'`. |
| `logLevel` | `'info'` (not in `defaultSettings`) | The level of `useLogger()`: `'error'`, `'warning'`, `'info'`, `'debug'` or `'trace'`. The key `logLevel` of the global state, if set, has priority. See [logging](./logging.md). |
| `server.baseUrl` | `undefined` (the origin of the page) | The prefix of the relative endpoints of the identity providers (`loginEndpoint`, `logoutEndpoint`, `userinfoEndpoint`, `authorizeEndpoint`, ...; not `tokenEndpoint` and `jwksEndpoint`). It is **not** used by `useGet`, `usePost`, `asyncGet`, ...: give them a complete URL or a path relative to the page. |
| `router.type` | `'browser'` | Not read by the current version (`<App>` of `onekijs` always creates a `BrowserRouter`). |

## routes

The routes of the application that Oneki.js navigates to.

| Key | Default | Description |
| --- | ------- | ----------- |
| `routes.login` | `'/login'` | Where the default error component of `secure()` sends a user who is not logged in. |
| `routes.loginCallback` | `'/login/callback'` | Not read by the current version: the callback route of a login is the `loginCallbackRoute` of the identity provider, or the current path followed by `/callback`. |
| `routes.logout` | `'/logout'` | Where the user is sent when another tab logs in with another identity provider (`persist: 'localStorage'` only), unless the identity provider has a `logoutRoute`. |
| `routes.logoutCallback` | `'/logout/callback'` | The route the identity provider redirects to after an external logout, unless it has a `logoutCallbackRoute`. |
| `routes.home` | `'/'` | Where the user is sent after a logout, and after a login when there is no previous page to go back to. |

## i18n

The internationalization. The [Internationalization guide](../i18n/setup.md#settings) explains them in detail.

| Key | Default | Description |
| --- | ------- | ----------- |
| `i18n.locales` | `[]` | The supported locales. Strings (`['en', 'fr']`): the locale is not in the URL. Objects with a `path` (`[{ locale: 'en', path: '/en' }]`): the locale is the first segment of the path. Objects with a `domain` (`[{ locale: 'fr', domain: 'example.fr' }]`): the locale depends on the domain. |
| `i18n.defaultLocale` | `undefined` | The locale used when none is detected. |
| `i18n.url` | `'/locales'` | Where the translations are fetched: `${url}/${locale}/${namespace}.json`. A function `(locale, namespace) => url` is also accepted. |
| `i18n.modifiers` | `undefined` | Functions usable as modifiers in the translations, merged with the built-in `locale` modifier. |

`defaultSettings.i18n` also contains `slug`, `localeFromLocation`, `addLocaleToLocation` and `changeLocale`: the current
version does not read them.

## notification

The behaviour of the notifications, per topic. A topic without its own entry uses `notification.default`. See the
[notifications guide](../notifications/send.md).

| Key | Default | Description |
| --- | ------- | ----------- |
| `notification.<topic>.ttl` | see below | The number of milliseconds before a notification of the topic is removed. `0`: never. |
| `notification.<topic>.max` | see below | The maximum number of notifications kept in the topic: when a new one arrives, the oldest is removed. `0`: no limit. |
| `notification.<topic>.persist` | `true` | `false` removes the notifications of the topic when the route changes. |

| Topic | `ttl` | `max` |
| ----- | ----- | ----- |
| `default` (every topic without its own entry: `info`, `success`, `debug`, your topics) | `5000` | `5` |
| `error` | `0` | `0` |
| `warning` | `0` | `5` |
| `login-error` | `0` | `1` |
| `logout-error` | `0` | `1` |

## idp

The identity providers used by the login and the logout, by name. `useLogin()` without a name uses `idp.default`.
The [Security guide](../security/concepts.md#identity-providers) explains each type of login, and the
[IDP settings reference](../security/idp-settings.md) lists their options.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: '/auth/login',
      logoutEndpoint: '/auth/logout',
      userinfoEndpoint: '/auth/userinfo',
    },
    google: {
      type: 'oidc_server',
      clientId: '<client id>',
      authorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: '/oauth2/google/token',
      userinfoEndpoint: '/oauth2/google/userinfo',
      scope: 'openid email profile',
    },
  },
};

export default settings;
```

`type` is required: `form`, `external`, `oauth2_browser`, `oauth2_server`, `oidc_browser` or `oidc_server`. The other
keys (`loginEndpoint`, `userinfoEndpoint`, `authorizeEndpoint`, `tokenEndpoint`, `clientId`, `scope`, `persist`,
`pkce`, ...) get a default value that depends on the type (`defaultIdpSettings`, exported by `onekijs` and
`onekijs-next`). The [IDP settings reference](../security/idp-settings.md) lists every key with its default per type.

## form (Oneki UI)

The default layout of the fields of Oneki UI (`FormInput`, `FormSelect`, ...), described in the
[Forms foundations page](/ui/foundations/forms#layouts). A prop of the field, then the
configuration of the form, have priority over these settings.

| Key | Default | Description |
| --- | ------- | ----------- |
| `form.layout` | `'vertical'` | `'vertical'` (label above the field) or `'horizontal'` (label on the left). |
| `form.labelWidth` | `3` | In a horizontal layout, the width of the label, in columns of a 12 columns grid. |
| `form.xsLabelWidth`, `form.smLabelWidth`, `form.mdLabelWidth`, `form.lgLabelWidth`, `form.xlLabelWidth` | `undefined` | The width of the label per screen size. |
| `form.fieldSize` | `undefined` | The size of the fields: `'xsmall'`, `'small'`, `'medium'`, `'large'` or `'xlarge'`. |

## Related

- [Settings](./settings.md): define, read and override the settings per environment
- [The App component](./app.md)
