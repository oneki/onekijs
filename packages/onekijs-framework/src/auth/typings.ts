import { ComponentPropsWithoutRef, ElementType } from 'react';
import { AppErrorCallback, AppSuccessCallback } from '../app/typings';
import BasicError from '../core/BasicError';
import { AppContext } from '../types/app';
import { Auth } from '../types/auth';
import { AnonymousObject } from '../types/object';
import { State } from '../types/state';

export interface AuthErrorProps {
  error: { code: number };
}

export enum IdpClientAuth {
  Basic = 'basic',
  Body = 'body',
}

export enum IdpCodeChallengeMethod {
  S256 = 'S256',
}

export enum IdpPubKeyAlgorithm {
  RS256 = 'RS256',
}

export enum IdpStorage {
  LocalStorage = 'localStorage',
  SessionStorage = 'sessionStorage',
  Cookie = 'cookie',
  Memory = 'memory',
}

export enum IdpType {
  OidcBrowser = 'oidc_browser',
  OidcServer = 'oidc_server',
  Oauth2Browser = 'oauth2_browser',
  Oauth2Server = 'oauth2_server',
  Form = 'form',
  External = 'external',
}

export enum IdpResponseType {
  Code = 'code',
}

export enum IdpContentType {
  Json = 'application/json',
  Xml = 'application/xml',
  UrlEncoded = 'application/x-www-form-urlencoded',
}

export enum IdpMethod {
  Get = 'GET',
  Post = 'POST',
}

/**
 * The multi-factor authentication step requested by the server after the username / password.
 * By default, it is read from the properties `mfa_required`, `mfa_token`, `token_type`, `totp_secret`,
 * `mfa_user` and `mfa_delay` of the login response.
 */
export interface Mfa {
  /** `true` if the user must enter a one-time code (TOTP) before being logged in */
  required: boolean;
  /** A temporary token sent (as `Authorization: <token_type> <token>`) with the one-time code to the `totpEndpoint` */
  token?: string;
  /** The type of the temporary token (for example `Bearer`) */
  token_type?: string;
  /** Set when the user has not configured MFA yet: the secret to register in an authenticator application */
  totpSecret?: string;
  /** The username that is being logged in */
  user?: string;
  /** A delay sent by the server (`mfa_delay`), for example before a new code can be requested */
  delay?: number;
}

/**
 * The configuration of an identity provider (IDP), declared in the settings under `idp.<name>`.
 * `useLogin(name)` uses the IDP `idp.<name>` (`idp.default` when no name is given).
 *
 * The defaults depend on the `type` of the IDP: see `defaultIdpSettings`.
 * The endpoints that accept a function are called with the IDP and the application context
 * (`router`, `settings`, `store`, `i18n`); a function can be async.
 */
export interface IdpSettings extends AnonymousObject {
  /**
   * OAuth2 / OIDC: the authorization endpoint of the identity provider, where the user is redirected to log in.
   * A relative URL is prefixed by `settings.server.baseUrl`. A function receives the query parameters
   * (`client_id`, `response_type`, `redirect_uri`, `scope`, `state`, `nonce`, `code_challenge`...) and returns
   * the full URL.
   */
  authorizeEndpoint?: string | ((params: AnonymousObject, idp: Idp, context: AppContext) => string | Promise<string>);
  /**
   * How the response of the login is read. `token`: the response is the token. `securityContext`: the response
   * is the profile of the user (the security context). A function receives the response and returns
   * `[token, securityContext]`. When neither a token nor a security context is found, the security context is
   * fetched from the `userinfoEndpoint`.
   * For an OAuth2 / OIDC IDP with the code flow, the response is the token returned by the `tokenEndpoint`.
   *
   * @defaultValue null
   */
  callback?: 'token' | 'securityContext' | ((response: any, idp: Idp, context: AppContext) => [any?, AnonymousObject?]);
  /**
   * OAuth2 / OIDC: how the `clientSecret` is sent to the `tokenEndpoint`. `body`: in the `client_secret` field of
   * the request. `basic`: in an `Authorization: Basic` header with the `clientId` as user and the `clientSecret` as
   * password, both form-urlencoded (`client_secret_basic`, RFC 6749 §2.3.1).
   */
  clientAuth?: IdpClientAuth;
  /** OAuth2 / OIDC: the client ID of the application, given by the identity provider. Required for these types. */
  clientId?: string;
  /**
   * OAuth2 / OIDC: the client secret of the application. Anything in the settings is visible in the browser:
   * a confidential client must exchange the code on a server (`oauth2_server` or `oidc_server`).
   */
  clientSecret?: string;
  /**
   * The number of seconds before the expiration of an access token when it is considered as expired (and
   * refreshed if a refresh token is available).
   *
   * @defaultValue 60
   */
  clockSkew?: number;
  /** OAuth2 / OIDC with PKCE: the method used to compute the code challenge. Only `S256` is supported. */
  codeChallengeMethod?: IdpCodeChallengeMethod;
  /**
   * `persist: 'cookie'`: encrypt the cookie that holds the token. The key is generated in the browser, so the
   * server cannot read the cookie.
   */
  cookieCrypt?: boolean;
  /** `persist: 'cookie'`: the path of the cookie */
  cookiePath?: string;
  /**
   * `persist: 'cookie'`: add the `Secure` attribute to the cookie, so that the browser only sends it over HTTPS. Set it
   * to `false` only for a development server in plain HTTP on another host than `localhost`.
   *
   * @defaultValue true
   */
  cookieSecure?: boolean;
  /** `persist: 'cookie'`: the lifetime of the cookie in seconds. Empty: the cookie is removed when the browser is closed. */
  cookieTTL?: number;
  /**
   * The `credentials` option of `fetch` for the requests sent to the `loginEndpoint`, the `totpEndpoint`, the
   * `userinfoEndpoint` and the `logoutEndpoint`. Set it to `include` when these endpoints are on another origin and
   * the server keeps the session in a cookie.
   *
   * @defaultValue fetch default ('same-origin')
   */
  credentials?: RequestCredentials;
  /** Set by the `type`: `true` if the user logs in on an external page. Don't set it. */
  external?: boolean;
  /**
   * `external` type: the URL of the external login page. The user is redirected to it, with the callback URL in
   * the query parameter named by `postLoginRedirectKey`. A relative URL is prefixed by `settings.server.baseUrl`.
   */
  externalLoginEndpoint?: string | ((idp: Idp, context: AppContext) => string);
  /**
   * `external`, OAuth2 and OIDC types: the URL of the external logout page. The user is redirected to it, with
   * the logout callback URL in the query parameter named by `postLogoutRedirectKey` (and the `client_id` for
   * OAuth2 / OIDC). Without it, the logout only clears the local data.
   */
  externalLogoutEndpoint?: string | ((idp: Idp, context: AppContext) => string);
  /**
   * The key under which the authentication is stored (`auth.<identity>` in the global state). Use several
   * identities to be logged in with several IDPs at the same time. It can also be given with the name of the
   * IDP: `useLogin('google:admin')` uses `idp.google` with the identity `admin`.
   *
   * @defaultValue 'default'
   */
  identity?: string;
  /**
   * Validates the signature of the tokens: either the URL of a JSON Web Key Set (the key is found by the `kid`
   * of the token) or a function that returns the public key (a JWK). Required when `validate` is `true`.
   */
  jwksEndpoint?: string | ((token: any, idp: Idp, context: AppContext) => string);
  /**
   * The route of the login callback page: the `redirect_uri` sent to the identity provider.
   *
   * @defaultValue settings.routes.loginCallback, or else the path of the login page followed by /callback
   */
  loginCallbackRoute?: string;
  /**
   * `form` type: the content type of the login request (`application/json` or `application/x-www-form-urlencoded`).
   *
   * @defaultValue 'application/json'
   */
  loginContentType?: IdpContentType;
  /**
   * `form` type: the endpoint that receives the credentials. A relative URL is prefixed by
   * `settings.server.baseUrl`. A function receives the values of the login form and replaces the request: it
   * returns the response.
   */
  loginEndpoint?: string | ((data: AnonymousObject, idp: Idp, context: AppContext) => unknown);
  /**
   * `form` type: the HTTP method of the login request. With `GET`, the credentials are sent in the query string.
   *
   * @defaultValue 'POST'
   */
  loginMethod?: IdpMethod;
  /**
   * `form` type: the HTTP method of the logout request.
   *
   * @defaultValue 'GET'
   */
  logoutMethod?: IdpMethod;
  /**
   * The route of the logout callback page, where the external logout page redirects the user.
   *
   * @defaultValue settings.routes.logoutCallback ('/logout/callback')
   */
  logoutCallbackRoute?: string;
  /**
   * `form` type: the endpoint called (with the token, if any) to log out. A function replaces the request.
   * Without it, the logout only clears the local data.
   */
  logoutEndpoint?: string | ((idp: Idp, context: AppContext) => string);
  /**
   * The route displayed when the user logs out, or logs in again, in another tab of the browser.
   *
   * @defaultValue settings.routes.logout ('/logout')
   */
  logoutRoute?: string;
  /**
   * The MFA step, instead of reading it from the login response. A function receives the response.
   */
  mfa?: Mfa | ((response: any, Idp: Idp, context: AppContext) => Mfa | Promise<Mfa>);
  /** Set by Oneki.js: the name of the IDP (its key in `settings.idp`). Don't set it. */
  name?: string;
  /**
   * OAuth2 / OIDC: send a `nonce` to the authorization endpoint and check it in the ID token. Always sent when the
   * `responseType` contains `id_token`.
   */
  nonce?: boolean;
  /** Set by the `type`: `true` for an OAuth2 or OIDC IDP. Don't set it. */
  oauth2?: boolean;
  /** Set by the `type`: `true` for an OIDC IDP. Don't set it. */
  oidc?: boolean;
  /**
   * `form` type: the name of the password field in the login request.
   *
   * @defaultValue 'password'
   */
  passwordKey?: string;
  /**
   * `form` type: the name of the "remember me" field in the login request.
   *
   * @defaultValue 'rememberMe'
   */
  rememberMeKey?: string;
  /**
   * `form` type: the name of the username field in the login request.
   *
   * @defaultValue 'username'
   */
  usernameKey?: string;
  /**
   * Where the token is kept in the browser. `memory`: in the global state only (lost when the page is
   * reloaded). `localStorage` or `sessionStorage`: also in this storage. `cookie`: the refresh token (or else
   * the access token) in a cookie, the rest in the session storage. Not set: the token is not kept at all
   * (the server is expected to manage the session, with a cookie for example).
   */
  persist?: 'localStorage' | 'sessionStorage' | 'cookie' | 'memory';
  /** OAuth2 / OIDC with the code flow: use PKCE (a code verifier and a code challenge) */
  pkce?: boolean;
  /**
   * The name of the query parameter that contains the callback URL, sent to the external login page or to the
   * authorization endpoint.
   *
   * @defaultValue 'redirect_uri'
   */
  postLoginRedirectKey?: string;
  /**
   * The name of the query parameter that contains the logout callback URL, sent to the external logout page.
   */
  postLogoutRedirectKey?: string;
  /** The algorithm used to validate the tokens when their header has no `alg` */
  pubKeyAlgorithm?: IdpPubKeyAlgorithm;
  /** OAuth2 / OIDC: the `response_type` sent to the authorization endpoint. Use the code flow (`code`). */
  responseType?: IdpResponseType;
  /** OAuth2 / OIDC: the scopes requested, separated by a space. Example: `openid email profile` */
  scope?: string;
  /** OAuth2 / OIDC: send a `state` to the authorization endpoint and check it in the callback (protection against CSRF) */
  state?: boolean;
  /**
   * OAuth2 / OIDC: the token endpoint. With the code flow, the callback page sends the authorization code to it;
   * with a refresh token, the token is refreshed with it. For the `_server` types, it is an endpoint of your
   * server that calls the identity provider. A function receives the grant type and returns the token.
   */
  tokenEndpoint?: string | ((grant_type: string, idp: Idp, context: AppContext) => string);
  /**
   * `form` type with MFA: the endpoint that verifies the one-time code. A function receives the values of the
   * form and returns the response.
   */
  totpEndpoint?: string | ((data: AnonymousObject, idp: Idp, context: AppContext) => unknown);
  /**
   * **Required.** The kind of authentication: `form` (a login form of the application), `external` (an external
   * login page), `oauth2_browser` / `oidc_browser` (OAuth2 / OpenID Connect, the code is exchanged by the
   * browser), `oauth2_server` / `oidc_server` (the code is exchanged by your server).
   */
  type?: 'oidc_browser' | 'oidc_server' | 'form' | 'external' | 'oauth2_browser' | 'oauth2_server';
  /**
   * Where the security context (the profile of the user) comes from. A URL: it is called (with the token, if
   * any) and its response is the security context; a relative URL is prefixed by `settings.server.baseUrl`.
   * `token://<property>`: the security context is the payload of a JWT of the token (for example
   * `token://id_token`). A function returns the security context.
   */
  userinfoEndpoint?: string | ((idp: Idp, context: AppContext) => string);
  /** Validate the signature of the ID token (or else of the access token) with the `jwksEndpoint` */
  validate?: boolean;
}

/** An IDP of the settings, merged with the defaults of its type */
export interface Idp extends IdpSettings {
  external: boolean;
  name: string;
  oauth2: boolean;
  oidc: boolean;
  type: IdpType;
  tokenEndpoint?: string | ((grant_type: string, idp: Idp, context: AppContext) => string);
  userinfoEndpoint?: string | ((idp: Idp, context: AppContext) => string);
  validate?: boolean;
}

export interface LoginOptions {
  /**
   * Called if the login failed. A string is a route where the user is redirected.
   *
   * @defaultValue sends the error as a notification on the topic login-error
   */
  onError?: AppErrorCallback;
  /**
   * Called after a successful login, with `[token, securityContext, from]` (`from`: the page that sent the user
   * to the login page). A string is a route where the user is redirected.
   *
   * @defaultValue redirects the user to from (or to settings.routes.home)
   */
  onSuccess?: AppSuccessCallback;
  /** Set by `useLoginCallback`: handle the callback of an external login instead of starting a login */
  callback?: boolean;
}

export interface LogoutOptions {
  /**
   * Called if the logout failed. A string is a route where the user is redirected.
   *
   * @defaultValue sends the error as a notification on the topic logout-error
   */
  onError?: AppErrorCallback;
  /**
   * Called after a successful logout. A string is a route where the user is redirected.
   *
   * @defaultValue redirects the user to settings.routes.home
   */
  onSuccess?: AppSuccessCallback;
  /** Set by `useLogoutCallback`: handle the callback of an external logout instead of starting a logout */
  callback?: boolean;
  /**
   * The identity to log out
   *
   * @defaultValue 'default'
   */
  identity?: string;
}

export interface LoginState extends State {
  loading?: boolean;
  error?: BasicError;
  mfa?: Mfa;
}

export interface LogoutState {
  loading?: boolean;
  error?: BasicError;
}

export type SecureRouteProps = ComponentPropsWithoutRef<any> & {
  component: ElementType;
};

export interface SecurePageProps<T = any> {
  securityContext: T;
  auth: Auth;
}
