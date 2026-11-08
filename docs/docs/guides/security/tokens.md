---
title: Tokens
description: Where Oneki.js keeps the token of the user, how it is refreshed and validated, the AuthService, and how to use several identities.
sidebar_position: 9
---

# Tokens

When the IDP returns a token, Oneki.js keeps it, sends it with the [secure API calls](./secure-api-calls.md), refreshes
it before it expires and clears it at the logout. This page explains where it is stored and how to act on it yourself.

## The token

A token is either a string (a JWT returned by your login endpoint, for example) or an OAuth2 token: an object with
`access_token`, `token_type`, `expires_in` and, optionally, `refresh_token` and `id_token`. Oneki.js adds `expires_at`,
the expiration time in milliseconds. Read it with [`useAuth()`](./security-context.md#useauth).

## Where it is stored

The `persist` option of the IDP chooses where the token is kept:

| `persist` | The token is kept | After a page reload |
| --------- | ----------------- | ------------------- |
| `memory` | In the global state only. | Lost: the user must log in again, unless a session cookie is still valid. |
| `sessionStorage` | In the global state and the `sessionStorage` of the tab. | Restored. Lost when the tab is closed. |
| `localStorage` | In the global state and the `localStorage`. | Restored, in every tab, until the logout. |
| `cookie` | The refresh token (or else the access token, or the string token) in a cookie created by the browser, encrypted by default (`cookieCrypt`); the other values in the `sessionStorage`. | Restored. |
| not set | Nowhere: the token is used for the login only. | Your server must manage the session (with an `HttpOnly` cookie). |

The values are also available as the `IdpStorage` enum: `persist: IdpStorage.SessionStorage`.

| Type | Default `persist` |
| ---- | ----------------- |
| `form`, `external` | `memory` |
| `oidc_browser`, `oauth2_browser` | `localStorage` |
| `oidc_server`, `oauth2_server` | not set |

The values are stored under the keys `onekijs.<identity>.<name>`: `onekijs.default.access_token`,
`onekijs.default.refresh_token`, `onekijs.default.id_token`, `onekijs.default.expires_at`, ... or
`onekijs.default.token` for a string token. The name of the IDP is always saved in `onekijs.default.idpName` (in the
`sessionStorage` if `persist` is `sessionStorage`, in the `localStorage` otherwise).

:::caution
Any script of the page can read the `localStorage` and the `sessionStorage`. If your application can be the target of
cross-site scripting, prefer a `_server` type with an `HttpOnly` session cookie set by your server.
:::

When the application starts, Oneki.js reads the stored token. An access token that is still valid (its `expires_at`
minus `clockSkew` is in the future) is used as is; an expired one is refreshed if there is a refresh token.

## Refresh

When a token has a `refresh_token`, Oneki.js refreshes it automatically `clockSkew` seconds (60 by default) before it
expires, or at the half of its lifetime if it lives less than twice the `clockSkew` (a token with `expires_in: 30` is
refreshed every 15 seconds): it sends a `POST` to the `tokenEndpoint` (`application/x-www-form-urlencoded`) with:

| Field | Value |
| ----- | ----- |
| `grant_type` | `refresh_token` |
| `client_id` | The `clientId` of the IDP. |
| `refresh_token` | The refresh token. |
| `client_secret` | Only with a `clientSecret` and `clientAuth: 'body'`. |

With a `clientSecret` and `clientAuth: 'basic'` (the default), the secret is sent in an
`Authorization: Basic <base64(clientId:clientSecret)>` header instead, the client ID and the secret being form-urlencoded
first (`client_secret_basic`, [RFC 6749 §2.3.1](https://www.rfc-editor.org/rfc/rfc6749#section-2.3.1)). The login
callback authenticates the same way when it exchanges the authorization code for a token.

The response replaces the current token, and its `expires_in` gives the new `expires_at`. If the response contains a
new refresh token (refresh token rotation, [RFC 6749 §6](https://www.rfc-editor.org/rfc/rfc6749#section-6)), it
replaces the current one; otherwise the current refresh token is kept. If the token endpoint answers with a `4xx`
status (the refresh token expired or was revoked), the token and the security context are cleared: the user must log
in again.

With a `_server` type that keeps the token (`persist` is set), the `tokenEndpoint` is your server: it must also accept
`grant_type=refresh_token` and forward it to the provider with the client secret. A `tokenEndpoint` function is called with the grant type `'refreshToken'` to
refresh a token (and `'authorization_code'` in the login callback).

## Validation

With `validate: true` (the default of the `_browser` types), the signature of the ID token (or else of the access
token) is checked when the token is saved, with the public key of the `jwksEndpoint` that has the same `kid`. The
algorithm is the `alg` of the token (or `pubKeyAlgorithm`, `RS256` by default). Only the signature is checked: your
API must still check the expiration, the issuer and the audience of the tokens it receives.

## Logout in the other tabs

When the name of the IDP is kept in the `localStorage`, every tab listens to it. If the user logs out, or logs in
again, in another tab, the other tabs navigate to the `logoutRoute` of the IDP (`settings.routes.logout` by default),
so that a tab doesn't keep using the session of another user.

## The AuthService

`useAuthService()` returns the global service that manages the authentication. Use it when the hooks are not enough,
for example to clear the authentication when your API says the session has expired:

```tsx title="src/components/SessionExpired.tsx"
import { useAuthService, useRouter } from 'onekijs';

export default function SessionExpired() {
  const authService = useAuthService();
  const router = useRouter();
  const logInAgain = () => {
    // clears the token and the security context in the browser (no request is sent)
    authService.clear();
    router.push('/login');
  };
  return <button onClick={logInAgain}>Your session has expired. Log in again</button>;
}
```

| Method | Description |
| ------ | ----------- |
| `fetchSecurityContext(onError?, onSuccess?, identity?)` | Loads the security context from the `userinfoEndpoint` and saves it. |
| `setSecurityContext(securityContext, identity?)` | Replaces the security context. |
| `loadToken(onError?, onSuccess?, identity?)` | Loads the token from the storage (and refreshes it if needed). |
| `saveToken(token, idp, onError?)` | Validates, saves and schedules the refresh of a token. `idp` is the IDP returned by `getIdp(settings, idpName)`. |
| `refreshToken(token, idp, force?, onError?)` | Refreshes a token (immediately with `force: true`, otherwise just before it expires). |
| `clear(onError?, onSuccess?, identity?)` | Removes the token, the security context and the name of the IDP, in the global state and in the storage. |

## Several identities

A user can be logged in with several IDPs at the same time, for example a user account and an administrator account.
Each login is kept under an **identity**: `auth.<identity>` in the global state, `onekijs.<identity>.*` in the storage.
The identity is `default` unless the IDP declares another one:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: '/api/auth/login',
      userinfoEndpoint: '/api/auth/userinfo',
    },
    admin: {
      type: 'oidc_server',
      identity: 'admin', // kept in auth.admin, next to auth.default
      clientId: '<your client id>',
      authorizeEndpoint: 'https://auth.example.com/oauth2/authorize',
      tokenEndpoint: '/api/oauth2/admin/token',
      userinfoEndpoint: '/api/oauth2/admin/userinfo',
      loginCallbackRoute: '/login/admin/callback',
      persist: 'sessionStorage',
    },
  },
};

export default settings;
```

`useLogin('admin')` and `useLoginCallback('admin')` log the user in with this IDP. The other hooks take the identity:

```tsx title="src/pages/admin.tsx"
import { secure, useSecureGet } from 'onekijs';

function AdminPage() {
  // sends the token of the identity admin
  const [stats] = useSecureGet('/api/admin/stats', { identity: 'admin' });
  return <pre>{JSON.stringify(stats, null, 2)}</pre>;
}

export default secure(AdminPage, undefined, { identity: 'admin' });
```

The default error component of `secure()` redirects to `settings.routes.login`: give it an `ErrorComponent` that
redirects to the login page of this IDP if it is another page (see [Secure pages](./secure-pages.md)).

| Hook | How to pass the identity |
| ---- | ------------------------ |
| `useSecurityContext` | `useSecurityContext(selector, defaultValue, 'admin')` |
| `useAuth` | `useAuth('admin')` |
| `secure` | `secure(Component, validator, { identity: 'admin' })` |
| `useSecureGet`, `useSecurePost`, ... | `{ identity: 'admin' }` in the options |
| `useLogout`, `useLogoutCallback` | `useLogout({ identity: 'admin' })` |

The identity can also be given with the name of the IDP: `useLogin('admin:support')` uses the IDP `admin` with the
identity `support`.

## Related

- [OAuth2 and OpenID Connect](./oauth2-oidc.md)
- [Secure API calls](./secure-api-calls.md)
- [IDP settings reference](./idp-settings.md)
