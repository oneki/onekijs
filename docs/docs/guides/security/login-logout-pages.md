---
title: Login and logout pages
description: The login, login callback, logout and logout callback pages of an application, and how to handle their errors.
sidebar_position: 5
---

# Login and logout pages

An application that logs users in has up to four pages. Each one calls a single hook that does all the work when the
page is mounted: you only display a message, or the error.

| Page | Hook | Needed for |
| ---- | ---- | ---------- |
| Login (`settings.routes.login`) | `useLogin(idpName)` | Every type. Displays the form (`form`) or redirects to the external login page. |
| Login callback | `useLoginCallback(idpName)` | `external`, OAuth2 and OIDC: the page where the external login redirects the user. |
| Logout (`settings.routes.logout`) | `useLogout()` | Every type. Link to it to log the user out. |
| Logout callback (`settings.routes.logoutCallback`) | `useLogoutCallback()` | An IDP with an `externalLogoutEndpoint`: the page where the external logout redirects the user. |

## A complete example

An application with an OpenID Connect login (see [OAuth2 and OpenID Connect](./oauth2-oidc.md) for the settings of the
IDP `default`):

```tsx title="src/pages/login.tsx"
import { useLogin } from 'onekijs';

export default function LoginPage() {
  const [error] = useLogin();
  if (error) return <p>The login failed: {error.message}</p>;
  return <p>Redirecting to the login page...</p>;
}
```

```tsx title="src/pages/login-callback.tsx"
import { useLoginCallback } from 'onekijs';

export default function LoginCallbackPage() {
  const [error] = useLoginCallback();
  if (error) return <p>The login failed: {error.message}</p>;
  return <p>Logging in...</p>;
}
```

```tsx title="src/pages/logout.tsx"
import { useLogout } from 'onekijs';

export default function LogoutPage() {
  const [error, loading] = useLogout();
  if (error) return <p>The logout failed: {error.message}</p>;
  if (loading) return <p>Logging out...</p>;
  return null;
}
```

```tsx title="src/pages/logout-callback.tsx"
import { useLogoutCallback } from 'onekijs';

export default function LogoutCallbackPage() {
  const [error] = useLogoutCallback();
  if (error) return <p>The logout failed: {error.message}</p>;
  return null;
}
```

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import LoginCallbackPage from './pages/login-callback';
import LoginPage from './pages/login';
import LogoutCallbackPage from './pages/logout-callback';
import LogoutPage from './pages/logout';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/callback" element={<LoginCallbackPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route path="/logout/callback" element={<LogoutCallbackPage />} />
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

A "Log out" link is a link to the logout page:

```tsx title="src/components/LogoutLink.tsx"
import { Link } from 'onekijs';

export default function LogoutLink() {
  return <Link href="/logout">Log out</Link>;
}
```

## Several ways to log in

To let the user choose an IDP, make the login route a page of links to one login page per IDP. Call
`router.saveOrigin()` in this page: the user is then sent back, after the login, to the page that required it (and not
to this intermediate page).

```tsx title="src/pages/login/index.tsx"
import { Link, useRouter } from 'onekijs';

export default function ChooseLoginPage() {
  const router = useRouter();
  // remembers the previous page: the user goes back to it after the login
  router.saveOrigin(true);
  return (
    <ul>
      <li>
        <Link href="/login/form">With a username and a password</Link>
      </li>
      <li>
        <Link href="/login/google">With Google</Link>
      </li>
    </ul>
  );
}
```

`/login/form` calls `useLogin()` (the IDP `default`) and `/login/google` calls `useLogin('google')`. With the default
callback route (the login route followed by `/callback`, when neither the IDP has a `loginCallbackRoute` nor the
settings a `routes.loginCallback`), the callback page of Google is `/login/google/callback`.

## Where the user goes next

| After | The user is redirected to | Change it with |
| ----- | ------------------------- | -------------- |
| A login | The page that sent them to the login page, or `settings.routes.home` | The `onSuccess` option of `useLogin` / `useLoginCallback`. |
| A logout | `settings.routes.home` (`/`) | The `onSuccess` option of `useLogout` / `useLogoutCallback`. |

`onSuccess` and `onError` accept a route (a string) or a function. The `onSuccess` of a login receives
`[token, securityContext, from]`, where `from` is the page the user came from:

```tsx title="src/pages/login.tsx"
import { useLogin, useRouter } from 'onekijs';

export default function LoginPage() {
  const router = useRouter();
  const [error] = useLogin('default', {
    onSuccess: ([, securityContext, from]) => {
      router.push(securityContext?.roles?.includes('admin') ? '/admin' : from);
    },
  });
  if (error) return <p>The login failed: {error.message}</p>;
  return <p>Redirecting to the login page...</p>;
}
```

## Errors

Each hook returns the error of its last attempt as the first value (`error.code`, `error.message`, `error.payload`).
By default, the error is also sent as a notification: on the topic `login-error` for `useLogin` and
`useLoginCallback`, `logout-error` for `useLogout` and `useLogoutCallback`. A successful login (or logout) clears the
topic. Display the last error anywhere, for example in a layout, with `useLoginError()` and `useLogoutError()`:

```tsx title="src/components/LoginError.tsx"
import { useLoginError } from 'onekijs';

export default function LoginError() {
  const notification = useLoginError();
  if (!notification) return null;
  // the error is in the payload of the notification
  return (
    <p className="error">
      {notification.payload.message} <button onClick={notification.remove}>Close</button>
    </p>
  );
}
```

Passing an `onError` option replaces the notification. The notifications guide explains the [topics](../notifications/send.md#send-on-a-topic) and
[`useNotifications`](../notifications/display.md#usenotifications).

## API

### useLogin

```ts
const [error, loading, submit, mfa] = useLogin(idpName?, options?);
```

Starts a login with the IDP `settings.idp[idpName]` (`default` when no name is given) when the component is mounted. If
the user is already logged in, it only redirects them. `submit` and `mfa` are used by a [login form](./form-login.md).

### useLoginCallback

```ts
const [error, loading] = useLoginCallback(idpName?, options?);
```

Handles the callback of an external login (external page, OAuth2, OIDC) when the component is mounted. Use the same
`idpName` as the login page.

<!-- props:start LoginOptions exclude=callback -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `onError` | `AppErrorCallback` | `sends the error as a notification on the topic login-error` | Called if the login failed. A string is a route where the user is redirected. |
| `onSuccess` | `AppSuccessCallback` | `redirects the user to from (or to settings.routes.home)` | Called after a successful login, with `[token, securityContext, from]` (`from`: the page that sent the user to the login page). A string is a route where the user is redirected. |
<!-- props:end -->

### useLogout and useLogoutCallback

```ts
const [error, loading] = useLogout(options?);
const [error, loading] = useLogoutCallback(options?);
```

`useLogout` logs the user out of the IDP they logged in with: it calls the `logoutEndpoint` (`form` type) or redirects to
the `externalLogoutEndpoint` (other types), then clears the token and the security context. `useLogoutCallback` only
clears them. `loading` is `true` until the logout is done.

<!-- props:start LogoutOptions exclude=callback -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `identity` | `string` | `'default'` | The identity to log out |
| `onError` | `AppErrorCallback` | `sends the error as a notification on the topic logout-error` | Called if the logout failed. A string is a route where the user is redirected. |
| `onSuccess` | `AppSuccessCallback` | `redirects the user to settings.routes.home` | Called after a successful logout. A string is a route where the user is redirected. |
<!-- props:end -->

### useLoginError and useLogoutError

```ts
const notification = useLoginError(); // or useLogoutError()
```

Return the last notification of the topic `login-error` (`logout-error`), or `undefined`. The error is
`notification.payload`; `notification.remove()` removes it.

## Related

- [Login with a form](./form-login.md)
- [External login](./external-login.md)
- [OAuth2 and OpenID Connect](./oauth2-oidc.md)
- [Tutorial, step 7: Authentication](../../tutorial/07-authentication.md): a login page and a logout page.
