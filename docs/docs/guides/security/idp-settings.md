---
title: IDP settings reference
description: Every option of an identity provider declared in settings.idp, and its default value for each type.
sidebar_position: 10
---

# IDP settings reference

An identity provider is declared in the settings under `idp.<name>`. `useLogin(name)` uses it (`idp.default` when no
name is given). This page lists all its options, then their defaults for each `type`.

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: '/api/auth/login',
      logoutEndpoint: '/api/auth/logout',
      userinfoEndpoint: '/api/auth/userinfo',
    },
  },
};

export default settings;
```

## Options

The type of the options is `IdpSettings`. An endpoint given as a function receives the IDP (merged with its defaults)
and the application context (`router`, `settings`, `store`, `i18n`); it can be async.

<!-- props:start IdpSettings -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `authorizeEndpoint` | `string \| ((params: AnonymousObject, idp: Idp, context: AppContext) => string \| Promise<string>)` |  | OAuth2 / OIDC: the authorization endpoint of the identity provider, where the user is redirected to log in. A relative URL is prefixed by `settings.server.baseUrl`. A function receives the query parameters (`client_id`, `response_type`, `redirect_uri`, `scope`, `state`, `nonce`, `code_challenge`...) and returns the full URL. |
| `callback` | `'token' \| 'securityContext' \| ((response: any, idp: Idp, context: AppContext) => [any?, AnonymousObject?])` | `null` | How the response of the login is read. `token`: the response is the token. `securityContext`: the response is the profile of the user (the security context). A function receives the response and returns `[token, securityContext]`. When neither a token nor a security context is found, the security context is fetched from the `userinfoEndpoint`. For an OAuth2 / OIDC IDP with the code flow, the response is the token returned by the `tokenEndpoint`. |
| `clientAuth` | `IdpClientAuth` |  | OAuth2 / OIDC: how the `clientSecret` is sent to the `tokenEndpoint`. `body`: in the `client_secret` field of the request. `basic`: in an `Authorization: Basic` header with the `clientId` as user and the `clientSecret` as password, both form-urlencoded (`client_secret_basic`, RFC 6749 §2.3.1). |
| `clientId` | `string` |  | OAuth2 / OIDC: the client ID of the application, given by the identity provider. Required for these types. |
| `clientSecret` | `string` |  | OAuth2 / OIDC: the client secret of the application. Anything in the settings is visible in the browser: a confidential client must exchange the code on a server (`oauth2_server` or `oidc_server`). |
| `clockSkew` | `number` | `60` | The number of seconds before the expiration of an access token when it is considered as expired (and refreshed if a refresh token is available). |
| `codeChallengeMethod` | `IdpCodeChallengeMethod` |  | OAuth2 / OIDC with PKCE: the method used to compute the code challenge. Only `S256` is supported. |
| `cookieCrypt` | `boolean` |  | `persist: 'cookie'`: encrypt the cookie that holds the token. The key is generated in the browser, so the server cannot read the cookie. |
| `cookiePath` | `string` |  | `persist: 'cookie'`: the path of the cookie |
| `cookieSecure` | `boolean` | `true` | `persist: 'cookie'`: add the `Secure` attribute to the cookie, so that the browser only sends it over HTTPS. Set it to `false` only for a development server in plain HTTP on another host than `localhost`. |
| `cookieTTL` | `number` |  | `persist: 'cookie'`: the lifetime of the cookie in seconds. Empty: the cookie is removed when the browser is closed. |
| `credentials` | `RequestCredentials` | `fetch default ('same-origin')` | The `credentials` option of `fetch` for the requests sent to the `loginEndpoint`, the `totpEndpoint`, the `userinfoEndpoint` and the `logoutEndpoint`. Set it to `include` when these endpoints are on another origin and the server keeps the session in a cookie. |
| `external` | `boolean` |  | Set by the `type`: `true` if the user logs in on an external page. Don't set it. |
| `externalLoginEndpoint` | `string \| ((idp: Idp, context: AppContext) => string)` |  | `external` type: the URL of the external login page. The user is redirected to it, with the callback URL in the query parameter named by `postLoginRedirectKey`. A relative URL is prefixed by `settings.server.baseUrl`. |
| `externalLogoutEndpoint` | `string \| ((idp: Idp, context: AppContext) => string)` |  | `external`, OAuth2 and OIDC types: the URL of the external logout page. The user is redirected to it, with the logout callback URL in the query parameter named by `postLogoutRedirectKey` (and the `client_id` for OAuth2 / OIDC). Without it, the logout only clears the local data. |
| `identity` | `string` | `'default'` | The key under which the authentication is stored (`auth.<identity>` in the global state). Use several identities to be logged in with several IDPs at the same time. It can also be given with the name of the IDP: `useLogin('google:admin')` uses `idp.google` with the identity `admin`. |
| `jwksEndpoint` | `string \| ((token: any, idp: Idp, context: AppContext) => string)` |  | Validates the signature of the tokens: either the URL of a JSON Web Key Set (the key is found by the `kid` of the token) or a function that returns the public key (a JWK). Required when `validate` is `true`. |
| `loginCallbackRoute` | `string` | `settings.routes.loginCallback, or else the path of the login page followed by /callback` | The route of the login callback page: the `redirect_uri` sent to the identity provider. |
| `loginContentType` | `IdpContentType` | `'application/json'` | `form` type: the content type of the login request (`application/json` or `application/x-www-form-urlencoded`). |
| `loginEndpoint` | `string \| ((data: AnonymousObject, idp: Idp, context: AppContext) => unknown)` |  | `form` type: the endpoint that receives the credentials. A relative URL is prefixed by `settings.server.baseUrl`. A function receives the values of the login form and replaces the request: it returns the response. |
| `loginMethod` | `IdpMethod` | `'POST'` | `form` type: the HTTP method of the login request. With `GET`, the credentials are sent in the query string. |
| `logoutCallbackRoute` | `string` | `settings.routes.logoutCallback ('/logout/callback')` | The route of the logout callback page, where the external logout page redirects the user. |
| `logoutEndpoint` | `string \| ((idp: Idp, context: AppContext) => string)` |  | `form` type: the endpoint called (with the token, if any) to log out. A function replaces the request. Without it, the logout only clears the local data. |
| `logoutMethod` | `IdpMethod` | `'GET'` | `form` type: the HTTP method of the logout request. |
| `logoutRoute` | `string` | `settings.routes.logout ('/logout')` | The route displayed when the user logs out, or logs in again, in another tab of the browser. |
| `mfa` | `Mfa \| ((response: any, Idp: Idp, context: AppContext) => Mfa \| Promise<Mfa>)` |  | The MFA step, instead of reading it from the login response. A function receives the response. |
| `name` | `string` |  | Set by Oneki.js: the name of the IDP (its key in `settings.idp`). Don't set it. |
| `nonce` | `boolean` |  | OAuth2 / OIDC: send a `nonce` to the authorization endpoint and check it in the ID token. Always sent when the `responseType` contains `id_token`. |
| `oauth2` | `boolean` |  | Set by the `type`: `true` for an OAuth2 or OIDC IDP. Don't set it. |
| `oidc` | `boolean` |  | Set by the `type`: `true` for an OIDC IDP. Don't set it. |
| `passwordKey` | `string` | `'password'` | `form` type: the name of the password field in the login request. |
| `persist` | `'localStorage' \| 'sessionStorage' \| 'cookie' \| 'memory'` |  | Where the token is kept in the browser. `memory`: in the global state only (lost when the page is reloaded). `localStorage` or `sessionStorage`: also in this storage. `cookie`: the refresh token (or else the access token) in a cookie, the rest in the session storage. Not set: the token is not kept at all (the server is expected to manage the session, with a cookie for example). |
| `pkce` | `boolean` |  | OAuth2 / OIDC with the code flow: use PKCE (a code verifier and a code challenge) |
| `postLoginRedirectKey` | `string` | `'redirect_uri'` | The name of the query parameter that contains the callback URL, sent to the external login page or to the authorization endpoint. |
| `postLogoutRedirectKey` | `string` |  | The name of the query parameter that contains the logout callback URL, sent to the external logout page. |
| `pubKeyAlgorithm` | `IdpPubKeyAlgorithm` |  | The algorithm used to validate the tokens when their header has no `alg` |
| `rememberMeKey` | `string` | `'rememberMe'` | `form` type: the name of the "remember me" field in the login request. |
| `responseType` | `IdpResponseType` |  | OAuth2 / OIDC: the `response_type` sent to the authorization endpoint. Use the code flow (`code`). |
| `scope` | `string` |  | OAuth2 / OIDC: the scopes requested, separated by a space. Example: `openid email profile` |
| `state` | `boolean` |  | OAuth2 / OIDC: send a `state` to the authorization endpoint and check it in the callback (protection against CSRF) |
| `tokenEndpoint` | `string \| ((grant_type: string, idp: Idp, context: AppContext) => string)` |  | OAuth2 / OIDC: the token endpoint. With the code flow, the callback page sends the authorization code to it; with a refresh token, the token is refreshed with it. For the `_server` types, it is an endpoint of your server that calls the identity provider. A function receives the grant type and returns the token. |
| `totpEndpoint` | `string \| ((data: AnonymousObject, idp: Idp, context: AppContext) => unknown)` |  | `form` type with MFA: the endpoint that verifies the one-time code. A function receives the values of the form and returns the response. |
| `type` | `'oidc_browser' \| 'oidc_server' \| 'form' \| 'external' \| 'oauth2_browser' \| 'oauth2_server'` |  | **Required.** The kind of authentication: `form` (a login form of the application), `external` (an external login page), `oauth2_browser` / `oidc_browser` (OAuth2 / OpenID Connect, the code is exchanged by the browser), `oauth2_server` / `oidc_server` (the code is exchanged by your server). |
| `userinfoEndpoint` | `string \| ((idp: Idp, context: AppContext) => string)` |  | Where the security context (the profile of the user) comes from. A URL: it is called (with the token, if any) and its response is the security context; a relative URL is prefixed by `settings.server.baseUrl`. `token://<property>`: the security context is the payload of a JWT of the token (for example `token://id_token`). A function returns the security context. |
| `usernameKey` | `string` | `'username'` | `form` type: the name of the username field in the login request. |
| `validate` | `boolean` |  | Validate the signature of the ID token (or else of the access token) with the `jwksEndpoint` |
<!-- props:end -->

## Defaults per type

The options of an IDP are merged with the defaults of its type (`defaultIdpSettings`, exported by `onekijs` and
`onekijs-next`). An empty cell means "no default".

| Option | `form` | `external` | `oauth2_browser` | `oauth2_server` | `oidc_browser` | `oidc_server` |
| ------ | ------ | ---------- | ---------------- | --------------- | -------------- | ------------- |
| `callback` | `null` | `null` | `null` | `null` | `null` | `null` |
| `clientAuth` | | | `basic` | | `basic` | |
| `clockSkew` | | | `60` | | `60` | |
| `codeChallengeMethod` | | | `S256` | `S256` | `S256` | `S256` |
| `cookieCrypt` | | | `true` | | `true` | |
| `cookiePath` | | | `/` | | `/` | |
| `cookieTTL` | | | `null` | | `null` | |
| `external` | `false` | `true` | `true` | `true` | `true` | `true` |
| `loginContentType` | `application/json` | | | | | |
| `loginMethod` | `POST` | | | | | |
| `logoutMethod` | `GET` | | | | | |
| `nonce` | | | `false` | `false` | `true` | `false` |
| `oauth2` | `false` | `false` | `true` | `true` | `true` | `true` |
| `oidc` | `false` | `false` | `false` | `false` | `true` | `true` |
| `passwordKey` | `password` | | | | | |
| `persist` | `memory` | `memory` | `localStorage` | not set | `localStorage` | not set |
| `pkce` | | | `true` | `true` | `true` | `true` |
| `postLoginRedirectKey` | | `redirect_uri` | `redirect_uri` | `redirect_uri` | `redirect_uri` | `redirect_uri` |
| `postLogoutRedirectKey` | | `redirect_uri` | `post_logout_redirect_uri` | `post_logout_redirect_uri` | `post_logout_redirect_uri` | `post_logout_redirect_uri` |
| `pubKeyAlgorithm` | | | `RS256` | | `RS256` | |
| `rememberMeKey` | `rememberMe` | | | | | |
| `responseType` | | | `code` | `code` | `code` | `code` |
| `scope` | | | `null` | `null` | `openid` | `openid` |
| `state` | | | `true` | `true` | `true` | `true` |
| `usernameKey` | `username` | | | | | |
| `validate` | | | `true` | `false` | `true` | `false` |

Some options have a fallback in the code when they are not set: `clockSkew` is 60 seconds, the login request uses
`POST`, `application/json` and the fields `username` / `password` / `rememberMe`, and the logout request uses `GET`.

## Endpoints per type

| Option | `form` | `external` | OAuth2 / OIDC |
| ------ | ------ | ---------- | ------------- |
| `loginEndpoint` | Required | | |
| `logoutEndpoint` | Optional | | |
| `totpEndpoint` | With MFA | | |
| `externalLoginEndpoint` | | Required | |
| `authorizeEndpoint` | | | Required |
| `tokenEndpoint` | | | Required (code flow and refresh) |
| `jwksEndpoint` | | | Required with `validate: true` |
| `externalLogoutEndpoint` | | Optional | Optional |
| `userinfoEndpoint` | Required | Required | Required |

The `userinfoEndpoint` loads the security context when the application starts. Without it, a security context returned
by the login (`callback`) is lost when the page is reloaded.

## The routes

These settings are not part of an IDP, but the authentication uses them:

| Setting | Default | Used for |
| ------- | ------- | -------- |
| `routes.login` | `/login` | The page where `secure()` sends a user who is not logged in. |
| `routes.logout` | `/logout` | The default `logoutRoute` of the IDPs. |
| `routes.logoutCallback` | `/logout/callback` | The default `logoutCallbackRoute` of the IDPs. |
| `routes.home` | `/` | Where the user goes after a logout, or after a login when they came from no page. |
| `server.baseUrl` | | The prefix of the relative endpoints (except `tokenEndpoint` and `jwksEndpoint`). |

## Related

- [Authentication and authorization](./concepts.md)
- [Tokens](./tokens.md)
