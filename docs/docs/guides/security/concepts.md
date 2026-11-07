---
title: Authentication and authorization
description: How Oneki.js logs users in with identity providers, keeps their security context and protects pages and API calls.
sidebar_position: 1
---

# Authentication and authorization

Oneki.js logs your users in, keeps their profile (the **security context**) and their token, protects your pages and
sends the token with your API calls. The same hooks work for every kind of login: a form, an external login page,
OAuth2 or OpenID Connect. What is specific to a kind of login is configured in the settings, not in your code.

## Authentication and authorization

- **Authentication** answers "who is the user?". The user logs in with an **identity provider** (IDP): your own
  server with a login form, an external login page, or an OAuth2 / OpenID Connect provider (Google, Keycloak,
  Auth0, Entra ID, ...). The result is a **token** (optional) and a **security context**: the profile of the user.
- **Authorization** answers "what can the user do?". Oneki.js gives you the security context everywhere and lets you
  protect a page with a validator, for example "the user has the role `admin`".

:::caution
Everything that runs in the browser can be bypassed. Protecting a page hides it from users who are not allowed to see
it, but your server must always check the token or the session of every API call.
:::

## Identity providers

The identity providers are declared in the settings, under `idp`. Each IDP has a name (its key) and a `type`:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    // used by useLogin() when no name is given
    default: {
      type: 'form',
      loginEndpoint: '/api/auth/login',
      logoutEndpoint: '/api/auth/logout',
      userinfoEndpoint: '/api/auth/userinfo',
    },
    // used by useLogin('google')
    google: {
      type: 'oidc_server',
      clientId: '<your client id>',
      authorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: '/api/oauth2/google/token',
      userinfoEndpoint: '/api/oauth2/google/userinfo',
      scope: 'openid email profile',
    },
  },
};

export default settings;
```

| `type` | The user logs in... | Use it when |
| ------ | ------------------- | ----------- |
| `form` | with a form of your application. The credentials are sent to your server. | Your server checks the username and the password. See [Login with a form](./form-login.md). |
| `external` | on an external page, which redirects the user back to your application. | An existing login page (a corporate SSO, a page of your backend) handles the login. See [External login](./external-login.md). |
| `oidc_server`, `oauth2_server` | on the page of an OAuth2 / OpenID Connect provider. The authorization code is exchanged for a token **by your server**. | You have a server and a client secret (a confidential client). Recommended. See [OAuth2 and OpenID Connect](./oauth2-oidc.md). |
| `oidc_browser`, `oauth2_browser` | on the page of an OAuth2 / OpenID Connect provider. The code is exchanged **by the browser**. | You have no server: a public client with PKCE. See [OAuth2 and OpenID Connect](./oauth2-oidc.md). |

Every option of an IDP and its default value per type are listed in the [IDP settings reference](./idp-settings.md).

## How a login works

1. The user opens a page protected by [`secure()`](./secure-pages.md). There is no security context yet: Oneki.js
   tries to load it from the `userinfoEndpoint` of the IDP the user logged in with last time.
2. The user is not logged in: Oneki.js redirects to the login route (`settings.routes.login`, `/login` by default).
3. The login page calls `useLogin()`. It remembers the page the user came from, then, depending on the type of the
   IDP, it waits for the form to be submitted or redirects the user to the external login page.
4. With an external login, the identity provider redirects the user to the callback page of your application, which
   calls `useLoginCallback()`.
5. Oneki.js saves the token (if any) and the security context, then redirects the user to the page of step 1.

The [login and logout pages](./login-logout-pages.md) page shows the pages of a complete application.

## The security context

The security context is whatever your server or your identity provider says about the user: a username, an email, a
list of roles, the claims of an ID token... Oneki.js doesn't expect any format. You read it with
[`useSecurityContext`](./security-context.md):

```tsx title="src/components/UserName.tsx"
import { useSecurityContext } from 'onekijs';

export default function UserName() {
  // null if the user is not logged in, undefined while it is loading
  const [email] = useSecurityContext<string>('email');
  return <span>{email ?? 'Guest'}</span>;
}
```

## Where the data is kept

The authentication of a user is kept in the global state under `auth.<identity>` (`auth.default` unless you use
[several identities](./tokens.md#several-identities)):

| Key | Content |
| --- | ------- |
| `auth.default.idpName` | The name of the IDP the user logged in with. Also saved in the `localStorage` (the `sessionStorage` if the IDP persists its token there) so a reloaded page knows which IDP to ask for the security context. |
| `auth.default.token` | The token, if the IDP returns one: a string or an OAuth2 token (`access_token`, `refresh_token`, `id_token`, `expires_in`...). Where it is persisted is [configurable](./tokens.md). |
| `auth.default.securityContext` | The security context. |

## The routes

Oneki.js redirects the user to these routes. Change them in the settings if your pages are elsewhere:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  routes: {
    login: '/login', // a protected page redirects here when the user is not logged in
    logout: '/logout', // displayed when the user logs in with another IDP in another tab
    logoutCallback: '/logout/callback', // where an external logout page redirects the user
    home: '/', // after a logout, or after a login when the user came from no page
  },
};

export default settings;
```

The values above are the defaults. `routes.loginCallback` (`/login/callback`) also exists in the default settings, but
the login doesn't read it: the callback route of a login is the `loginCallbackRoute` of the IDP, or the path of the login
page followed by `/callback`.

## The pages of this guide

| Page | What you will learn |
| ---- | ------------------- |
| [Login with a form](./form-login.md) | `useLogin` with a form, the endpoints your server provides, MFA. |
| [External login](./external-login.md) | Delegate the login to an external page. |
| [OAuth2 and OpenID Connect](./oauth2-oidc.md) | The code flow with PKCE, state and nonce, in the browser or with your server. |
| [Login and logout pages](./login-logout-pages.md) | The login, callback and logout pages, and their errors. |
| [Security context](./security-context.md) | `useSecurityContext`, `useAuth` and the user info endpoint. |
| [Secure pages](./secure-pages.md) | The `secure()` HOC and its validator. |
| [Secure API calls](./secure-api-calls.md) | `useSecureGet`, `useSecurePost`... and how the token is sent. |
| [Tokens](./tokens.md) | Where the token is stored, how it is refreshed, `useAuthService`, several identities. |
| [IDP settings reference](./idp-settings.md) | Every option of an IDP and its defaults. |

## Related

- [Settings](../application/settings.md): where the identity providers are declared
- [Tutorial, step 7: Authentication](../../tutorial/07-authentication.md): a login form, a logout link and secured
  pages.
