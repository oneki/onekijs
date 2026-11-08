---
title: OAuth2 and OpenID Connect
description: Log the user in with an OAuth2 or OpenID Connect provider, with the authorization code flow, PKCE, state and nonce, in the browser or with your server.
sidebar_position: 4
---

# OAuth2 and OpenID Connect

Oneki.js implements the **authorization code flow** of OAuth2 and OpenID Connect (OIDC), with PKCE, `state` and
`nonce`. The user logs in on the page of the provider (Google, Keycloak, Auth0, Entra ID, Cognito...), which redirects
them to a callback page of your application. The code it receives is exchanged for a token, either by the browser or by
your server.

OpenID Connect is OAuth2 plus an identity layer: the provider also returns an **ID token**, a JWT that describes the
user. Use an `oidc_*` type with an OpenID Connect provider, an `oauth2_*` type with a plain OAuth2 provider.

## Browser or server?

| | `oidc_server`, `oauth2_server` | `oidc_browser`, `oauth2_browser` |
| - | ------------------------------ | -------------------------------- |
| Who exchanges the code for a token | Your server: the `tokenEndpoint` is an endpoint of your server, which calls the provider with the client secret. | The browser: the `tokenEndpoint` is the token endpoint of the provider. |
| Client secret | Kept on your server. | None: a public client, protected by PKCE. |
| The token is kept in the browser | No, unless you set `persist`. Your server usually sets its own cookie. | Yes, in the `localStorage` (`persist`). |
| The signature of the tokens is checked by Oneki.js | No (`validate: false`): your server trusts the provider. | Yes (`validate: true`): set the `jwksEndpoint`. |
| `nonce` | Not sent by default. | Sent and checked by default (OIDC). |
| Use it when | You have a server. It is the recommended setup: the client secret and the token exchange never reach the browser. | You have no server (a static application), and the provider supports public clients with PKCE. |

Both use PKCE and `state` by default.

## How the flow works

1. **The login page** calls `useLogin('google')`. Unless the user is already logged in, Oneki.js generates a random
   `state`, a `nonce` (if enabled) and a PKCE code verifier, keeps them in the `localStorage` (the `sessionStorage` if
   the IDP persists its token there), and redirects the browser to the `authorizeEndpoint` with:
   `client_id`, `response_type=code`, `redirect_uri` (the callback URL), `scope`, `state`, `nonce`, `code_challenge`
   and `code_challenge_method=S256`.
2. **The provider** logs the user in and redirects the browser to the callback URL with `?code=...&state=...`.
3. **The callback page** calls `useLoginCallback('google')`. Oneki.js checks the `state` (protection against CSRF),
   then sends a `POST` to the `tokenEndpoint` (`application/x-www-form-urlencoded`) with `grant_type=authorization_code`,
   `client_id`, `redirect_uri`, `code`, `scope` and the PKCE `code_verifier`.
4. **The token** is received. Oneki.js checks the `nonce` of the ID token (if enabled) and its signature (if `validate`),
   saves the token, loads the security context from the `userinfoEndpoint`, schedules the refresh of the token if it has a
   `refresh_token`, and redirects the user to the page that required the login.

The callback URL is the `loginCallbackRoute` of the IDP, or `settings.routes.loginCallback`, or else the path of the login
page followed by `/callback`. It must be registered as an allowed redirect URI at the provider: set `loginCallbackRoute`
explicitly.

## With your server: oidc_server

This example logs the user in with Google. Your server holds the client secret.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  routes: {
    login: '/login/google',
  },
  idp: {
    google: {
      type: 'oidc_server',
      clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      authorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: '/api/oauth2/google/token', // your server
      userinfoEndpoint: '/api/oauth2/google/userinfo', // your server
      loginCallbackRoute: '/login/google/callback', // registered at Google
      scope: 'openid email profile',
      persist: 'localStorage', // keep the token in the browser and send it to your API as a Bearer token
    },
  },
};

export default settings;
```

Your server provides the token endpoint. It receives the request of step 3, adds the client secret and forwards it to the
provider (here with the route handlers of Next.js, any server works the same way):

```ts title="app/api/oauth2/google/token/route.ts"
export async function POST(request: Request) {
  const form = await request.formData();
  const credentials = btoa(`${process.env.GOOGLE_CLIENT_ID}:${process.env.GOOGLE_CLIENT_SECRET}`);
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: String(form.get('grant_type')),
      code: String(form.get('code')),
      redirect_uri: String(form.get('redirect_uri')),
      code_verifier: String(form.get('code_verifier')),
    }),
  });
  // { access_token, expires_in, id_token, refresh_token?, scope, token_type }
  return Response.json(await response.json(), { status: response.status });
}
```

and the user info endpoint, which returns the security context. Oneki.js calls it with the access token:

```ts title="app/api/oauth2/google/userinfo/route.ts"
export async function GET(request: Request) {
  const authorization = request.headers.get('Authorization'); // Bearer <access_token>
  if (!authorization) return new Response(null, { status: 401 });
  const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: authorization },
  });
  return Response.json(await response.json(), { status: response.status });
}
```

Without `persist`, the token is not kept in the browser at all: your token endpoint must then create a session (an
`HttpOnly` cookie, for example) that your user info endpoint and your API read.

## In the browser: oidc_browser

This example uses a provider that supports public clients (no client secret) with PKCE. The browser calls the token
endpoint of the provider directly: the provider must allow your origin (CORS).

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'oidc_browser',
      clientId: 'my-app',
      authorizeEndpoint: 'https://auth.example.com/oauth2/authorize',
      tokenEndpoint: 'https://auth.example.com/oauth2/token',
      jwksEndpoint: 'https://auth.example.com/.well-known/jwks.json', // to validate the signature of the tokens
      userinfoEndpoint: 'token://id_token', // the security context is the payload of the ID token
      externalLogoutEndpoint: 'https://auth.example.com/logout',
      loginCallbackRoute: '/login/callback',
      scope: 'openid email profile',
    },
  },
};

export default settings;
```

The endpoints are given by the discovery document of the provider
(`https://<provider>/.well-known/openid-configuration`): `authorization_endpoint`, `token_endpoint`, `jwks_uri`,
`userinfo_endpoint` and `end_session_endpoint`.

`validate: true` (the default of the browser types) requires a `jwksEndpoint`: without it, the login fails with "A
jwksEndpoint is required to validate tokens". The validation checks the signature of the ID token (or else of the access
token) with the key of the JWKS that has the same `kid`. Set `validate: false` to skip it.

Instead of `token://id_token`, `userinfoEndpoint` can be the `userinfo_endpoint` of the provider: it is called with the
access token.

## OAuth2 without OpenID Connect

With `oauth2_server` or `oauth2_browser`, there is no ID token and no default scope. The security context comes from an
API of the provider (`userinfoEndpoint: 'https://api.provider.com/me'`, called with the access token), or from the
access token itself if it is a JWT (`userinfoEndpoint: 'token://access_token'`).

## The pages

```tsx title="src/pages/login/google.tsx"
import { useLogin } from 'onekijs';

export default function GoogleLoginPage() {
  // redirects to Google, unless the user is already logged in
  const [error] = useLogin('google');
  if (error) return <p>Error: {error.message}</p>;
  return <p>Redirecting to Google...</p>;
}
```

```tsx title="src/pages/login/google-callback.tsx"
import { useLoginCallback } from 'onekijs';

export default function GoogleCallbackPage() {
  // exchanges the code for a token, loads the security context, then redirects the user
  const [error] = useLoginCallback('google');
  if (error) return <p>Error: {error.message}</p>;
  return <p>Logging in...</p>;
}
```

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import GoogleCallbackPage from './pages/login/google-callback';
import GoogleLoginPage from './pages/login/google';
import HomePage from './pages/home';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/login/google" element={<GoogleLoginPage />} />
      <Route path="/login/google/callback" element={<GoogleCallbackPage />} />
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

### Errors of the callback

| `error.code` | Cause |
| ------------ | ----- |
| The `error` parameter of the callback URL (`access_denied`...) | The provider refused the login (the user cancelled it, for example). `error.message` is its `error_description`. |
| `missing_authorization_code` | The callback URL has no `code`. |
| `invalid_state` | The `state` of the callback URL is not the one sent in step 1: the callback was not started by this browser. |
| An HTTP status | The `tokenEndpoint` or the `userinfoEndpoint` answered with an error. |

A wrong `nonce` fails with the message "Invalid oauth2 nonce".

## Logout

`useLogout()` redirects the user to the `externalLogoutEndpoint` (the `end_session_endpoint` of an OIDC provider) with
`post_logout_redirect_uri` (the `logoutCallbackRoute` of the IDP, or `settings.routes.logoutCallback`) and `client_id`.
The provider redirects the user to the logout callback page, which calls `useLogoutCallback()` to clear the token and the
security context. Without `externalLogoutEndpoint`, the logout only clears them in the browser: the session at the
provider stays open.

See [Login and logout pages](./login-logout-pages.md) for the logout pages, and [Tokens](./tokens.md) for the storage and
the refresh of the token.

## Options of OAuth2 and OIDC

| Option | Description |
| ------ | ----------- |
| `clientId` | The client ID given by the provider. Required. |
| `clientSecret`, `clientAuth` | A client secret, sent to the `tokenEndpoint` in a basic authentication header (`clientAuth: 'basic'`) or in the body (`clientAuth: 'body'`). Never put a secret in the settings of a browser application: they are public. Use a `_server` type instead. |
| `scope` | The scopes, separated by a space. `openid` for the OIDC types. |
| `pkce`, `state`, `nonce` | Enable or disable each protection. |
| `postLoginRedirectKey`, `postLogoutRedirectKey` | The names of the query parameters of the callback URLs (`redirect_uri`, `post_logout_redirect_uri`). |
| `authorizeEndpoint`, `tokenEndpoint` | Also accept a function, to build the URL (`authorizeEndpoint(params, idp, context)`) or to get the token yourself (`tokenEndpoint(grantType, idp, context)`). |

The [IDP settings reference](./idp-settings.md) lists all the options and their default per type.

## Related

- [Login and logout pages](./login-logout-pages.md)
- [Tokens](./tokens.md)
- [Secure API calls](./secure-api-calls.md)
