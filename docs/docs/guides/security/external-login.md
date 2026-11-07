---
title: External login
description: Delegate the login to an external page that redirects the user back to your application.
sidebar_position: 3
---

# External login

With an IDP of type `external`, the user logs in on a page that is not part of your application: a corporate single
sign-on page, a login page served by your backend... The page redirects the user back to a callback page of your
application, which loads the security context. Use it when the login is handled by another system that is not an
OAuth2 / OpenID Connect provider (for those, see [OAuth2 and OpenID Connect](./oauth2-oidc.md)).

## Configure the IDP

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  routes: {
    login: '/login/sso', // a protected page redirects here
  },
  idp: {
    sso: {
      type: 'external',
      externalLoginEndpoint: 'https://sso.example.com/login', // the external login page
      loginCallbackRoute: '/login/sso/callback', // where the external page sends the user back
      userinfoEndpoint: '/api/auth/userinfo', // returns the profile of the logged-in user
      externalLogoutEndpoint: 'https://sso.example.com/logout', // optional
    },
  },
};

export default settings;
```

## The flow

1. The login page calls `useLogin('sso')`. It redirects the user to
   `https://sso.example.com/login?redirect_uri=https://my-app.example.com/login/sso/callback`. The name of the query
   parameter is the `postLoginRedirectKey` option (`redirect_uri` by default).
2. The user logs in on the external page. The external system creates a session (usually a cookie for your API) and
   redirects the user to the `redirect_uri`.
3. The callback page calls `useLoginCallback('sso')`. Oneki.js loads the security context from the `userinfoEndpoint`,
   then redirects the user to the page that required the login.

When `loginCallbackRoute` is not set, the callback route is the path of the login page followed by `/callback` (for
example `/login/sso/callback` if the login page is `/login/sso`).

## The pages

```tsx title="src/pages/login/sso.tsx"
import { useLogin } from 'onekijs';

export default function SsoLoginPage() {
  // redirects to the external login page, unless the user is already logged in
  const [error] = useLogin('sso');
  if (error) return <p>Error: {error.message}</p>;
  return <p>Redirecting to the login page...</p>;
}
```

```tsx title="src/pages/login/sso-callback.tsx"
import { useLoginCallback } from 'onekijs';

export default function SsoCallbackPage() {
  // loads the security context, then redirects the user to the page they came from
  const [error] = useLoginCallback('sso');
  if (error) return <p>Error: {error.message}</p>;
  return <p>Logging in...</p>;
}
```

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import SsoCallbackPage from './pages/login/sso-callback';
import SsoLoginPage from './pages/login/sso';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/login/sso" element={<SsoLoginPage />} />
      <Route path="/login/sso/callback" element={<SsoCallbackPage />} />
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

## What the external system provides

| Endpoint | Request | Expected behaviour |
| -------- | ------- | ------------------ |
| `externalLoginEndpoint` | The browser opens it, with the callback URL in the query parameter `redirect_uri`. | After the login, redirects the browser to the callback URL. |
| `userinfoEndpoint` | `GET` from the callback page (and when the page is reloaded). | `200` with the security context as JSON, or `401` if the user is not logged in. |
| `externalLogoutEndpoint` | The browser opens it, with the logout callback URL in the query parameter `redirect_uri`. | Ends the session, then redirects the browser to the logout callback URL. |

As with a [login form](./form-login.md#what-your-server-provides), the `userinfoEndpoint` is called with `fetch` and its
default credentials: a session cookie is only sent to the same origin as the application.

`externalLoginEndpoint` and `externalLogoutEndpoint` can also be functions `(idp, context) => url` that build the URL
themselves (for example to add the current locale).

### Read a token from the callback URL

By default, the callback ignores the URL and only loads the security context. If the external page sends a token (or
the profile) in the callback URL, read it with a `callback` function. For an external IDP, it receives the location of
the callback page (with its parsed `query` and `hash`) and returns `[token, securityContext]`:

```ts title="src/settings.ts"
import type { AppSettings, Location } from 'onekijs';

const settings: AppSettings = {
  idp: {
    sso: {
      type: 'external',
      externalLoginEndpoint: 'https://sso.example.com/login',
      userinfoEndpoint: '/api/auth/userinfo', // called with Authorization: Bearer <token>
      // https://my-app.example.com/login/sso/callback?token=eyJhbGciOi...
      callback: (location: Location) => [location.query?.token, undefined],
      persist: 'sessionStorage', // keep the token when the page is reloaded
    },
  },
};

export default settings;
```

## Logout

`useLogout()` redirects the user to the `externalLogoutEndpoint`, with the logout callback URL in the query parameter
named by `postLogoutRedirectKey` (`redirect_uri` by default). The callback URL is the `logoutCallbackRoute` of the IDP,
or `settings.routes.logoutCallback` (`/logout/callback`). The logout callback page calls `useLogoutCallback()`, which
clears the token and the security context.

Without `externalLogoutEndpoint`, `useLogout()` only clears the token and the security context in the browser: the
`logoutEndpoint` option is not used by an external IDP.

See [Login and logout pages](./login-logout-pages.md) for the logout pages.

## Related

- [Login and logout pages](./login-logout-pages.md)
- [OAuth2 and OpenID Connect](./oauth2-oidc.md)
- [IDP settings reference](./idp-settings.md)
