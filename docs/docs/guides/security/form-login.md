---
title: Login with a form
description: Log the user in with a login form of your application and the endpoints your server provides.
sidebar_position: 2
---

# Login with a form

With an IDP of type `form`, the user enters a username and a password in a form of your application. `useLogin` sends
them to your server, then loads the security context. Use it when your own server checks the credentials.

## Configure the IDP

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: '/api/auth/login', // receives the credentials
      logoutEndpoint: '/api/auth/logout', // ends the session
      userinfoEndpoint: '/api/auth/userinfo', // returns the profile of the logged-in user
    },
  },
};

export default settings;
```

Relative endpoints are prefixed by `settings.server.baseUrl` when it is set.

## The login page

`useLogin()` returns `[error, loading, submit, mfa]`. Pass `submit` to the `onSubmit` of a form: it receives the values
of the form (`username`, `password` and an optional `rememberMe`).

```tsx title="src/pages/login.tsx"
import { Form, Input, SubmitButton, useFormController, useLogin } from 'onekijs';

export default function LoginPage() {
  // uses settings.idp.default; useLogin('admin') would use settings.idp.admin
  const [error, , submit] = useLogin();
  const controller = useFormController();

  return (
    <Form controller={controller} onSubmit={submit}>
      {error && <p className="error">{error.message}</p>}
      <label>
        Username <Input name="username" type="text" />
      </label>
      <label>
        Password <Input name="password" type="password" />
      </label>
      <SubmitButton type="submit">Log in</SubmitButton>
    </Form>
  );
}
```

The same page works with the [form components of Oneki UI](/ui/foundations/forms) (`FormInput`, ...): they are fields of the same form
controller.

When the page is mounted, `useLogin` first checks if the user is already logged in (it calls the `userinfoEndpoint`): if
so, the user is redirected immediately, without seeing the form. After a successful login, the user is redirected to the
page that sent them to the login page, or to `settings.routes.home`.

Declare the page on the route of `settings.routes.login` (`/login` by default):

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import LoginPage from './pages/login';
import LogoutPage from './pages/logout';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

The logout page is described in [Login and logout pages](./login-logout-pages.md).

## What your server provides

| Endpoint | Request sent by Oneki.js | Expected response |
| -------- | ------------------------ | ----------------- |
| `loginEndpoint` | `POST` with a JSON body `{ "username": "...", "password": "...", "rememberMe": ... }` | `2xx` if the credentials are valid. Its body depends on the `callback` option (see below). Any other status is an error. |
| `userinfoEndpoint` | `GET`, with `Authorization: Bearer <token>` if a token was received | `200` with the security context as JSON, or `401` if the user is not logged in. |
| `logoutEndpoint` | `GET`, with the `Authorization` header if a token was received | `2xx`. The session (or the token) is no longer valid. |

The requests are sent with `fetch` and its default `credentials` (`same-origin`): a session cookie is sent and stored
only if the API has the same origin as the application. During development, serve the API on the same origin with a
proxy (the `server.proxy` option of Vite, for example). For an API on another origin, set `credentials: 'include'` on
the IDP: the login, MFA, user info and logout requests then send and store the cookies of the API, which must allow it
(CORS with `Access-Control-Allow-Credentials: true`, and a cookie with `SameSite=None; Secure`).

### Choose what the login returns

The `callback` option of the IDP says how the response of the `loginEndpoint` is read:

| `callback` | The response of the login is... | Then Oneki.js... |
| ---------- | ------------------------------- | ---------------- |
| not set (default) | ignored (the server usually sets a session cookie) | loads the security context from the `userinfoEndpoint`. |
| `'securityContext'` | the profile of the user | uses it as the security context. The `userinfoEndpoint` is still used when the page is reloaded. |
| `'token'` | a token: a string (a JWT for example) or an object `{ access_token, refresh_token, expires_in, token_type, id_token }` | saves the token and loads the security context from the `userinfoEndpoint` (with the token). |
| a function | anything | calls `callback(response, idp, context)`, which returns `[token, securityContext]`. |

With a session cookie, the server side of the three endpoints looks like this (here with the route handlers of Next.js,
any server works the same way):

```ts title="app/api/auth/login/route.ts"
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { username, password } = await request.json();
  const user = await checkCredentials(username, password); // your code
  if (!user) {
    // the message becomes error.message in the login page
    return Response.json({ message: 'Invalid username or password' }, { status: 401 });
  }
  (await cookies()).set('session', await createSession(user), { httpOnly: true, path: '/' }); // your code
  return Response.json({});
}
```

```ts title="app/api/auth/userinfo/route.ts"
import { cookies } from 'next/headers';

export async function GET() {
  const user = await readSession((await cookies()).get('session')?.value); // your code
  if (!user) return new Response(null, { status: 401 });
  // the security context: any JSON object
  return Response.json({ username: user.username, roles: user.roles });
}
```

```ts title="app/api/auth/logout/route.ts"
import { cookies } from 'next/headers';

// Oneki.js calls the logout endpoint with GET (see the logoutMethod option)
export async function GET() {
  (await cookies()).delete('session');
  return new Response(null, { status: 200 });
}
```

With a token, return it from the login and set `callback: 'token'`. Also choose where it is kept
(`persist`), otherwise it is kept in memory and lost when the page is reloaded:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: '/api/auth/login', // returns { "access_token": "...", "expires_in": 3600, "token_type": "Bearer" }
      userinfoEndpoint: '/api/auth/userinfo', // called with Authorization: Bearer <access_token>
      callback: 'token',
      persist: 'sessionStorage',
    },
  },
};

export default settings;
```

If the token is a JWT that contains the profile of the user, you don't need a user info endpoint: see
`token://` in [Security context](./security-context.md#where-the-security-context-comes-from).

## Login errors

A failed login (a status other than `2xx`, a network error...) sets the `error` returned by `useLogin`, a `BasicError`:

| Property | Content |
| -------- | ------- |
| `code` | The HTTP status (`401`, `500`...) or a code of Oneki.js. |
| `message` | The `message` property of the JSON body of the response, the body itself if it is not JSON, or else the HTTP status text (`Unauthorized`). |
| `payload` | The JSON body of the response. |

By default, the error is also sent as a notification on the topic `login-error`, that you can display anywhere with
`useLoginError()`. See [Login and logout pages](./login-logout-pages.md#errors).

## Customize the request

| Option | Default | Description |
| ------ | ------- | ----------- |
| `usernameKey`, `passwordKey`, `rememberMeKey` | `username`, `password`, `rememberMe` | The names of the fields sent to the server. |
| `loginContentType` | `application/json` | `application/x-www-form-urlencoded` sends the fields like an HTML form. |
| `loginMethod` | `POST` | With `GET`, the fields are sent in the query string, URL-encoded (avoid it: the password ends up in the logs of the servers). |
| `logoutMethod` | `GET` | The method of the logout request. |

`loginEndpoint` can also be a function. It receives the values of the form and replaces the request: what it returns
(or resolves to) is the response.

```ts title="src/settings.ts"
import { type AnonymousObject, type AppSettings, asyncPost } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'form',
      loginEndpoint: (data: AnonymousObject) => asyncPost('/api/v2/sessions', { login: data.username, secret: data.password }),
      userinfoEndpoint: '/api/v2/me',
    },
  },
};

export default settings;
```

## Multi-factor authentication

If the response of the login contains `"mfa_required": true`, the login is not finished: the fourth value returned by
`useLogin` (`mfa`) is set, and `submit` now sends a one-time code (TOTP) instead of the credentials.

| Property of the login response | Description |
| ------------------------------ | ----------- |
| `mfa_required` | `true` to ask for a one-time code. |
| `mfa_token`, `token_type` | A temporary token, sent to the `totpEndpoint` as `Authorization: <token_type> <mfa_token>`. |
| `totp_secret` | Optional: the secret to register in an authenticator application, when the user has not configured MFA yet. |

If your server returns the MFA step in another format, set the `mfa` option of the IDP to a function: it receives the
response of the login and returns (or resolves to) the step, an object `{ required, token, token_type, totpSecret }`.

```tsx title="src/pages/login.tsx"
import { Form, Input, SubmitButton, useFormController, useLogin } from 'onekijs';

export default function LoginPage() {
  const [error, , submit, mfa] = useLogin();
  const controller = useFormController();

  return (
    <Form controller={controller} onSubmit={submit}>
      {error && <p className="error">{error.message}</p>}
      {mfa?.required ? (
        <label>
          One-time code <Input name="totp" type="text" />
        </label>
      ) : (
        <>
          <label>
            Username <Input name="username" type="text" />
          </label>
          <label>
            Password <Input name="password" type="password" />
          </label>
        </>
      )}
      <SubmitButton type="submit">{mfa?.required ? 'Verify' : 'Log in'}</SubmitButton>
    </Form>
  );
}
```

The code is sent with `POST` to the `totpEndpoint` of the IDP, in a JSON body `{ "totp": "123456" }` (plus
`"trusted_device"` if the form has such a field). Its response is read like the response of the login (the `callback`
option).

## API

### useLogin

```ts
const [error, loading, submit, mfa] = useLogin(idpName?, options?);
```

| Parameter | Description |
| --------- | ----------- |
| `idpName` | The name of the IDP in `settings.idp`. Defaults to `default`. |
| `options` | See `LoginOptions` below. |

| Returned value | Description |
| -------------- | ----------- |
| `error` | The error of the last attempt (`BasicError`), or `undefined`. |
| `loading` | `true` while the credentials (or the one-time code) are being checked. |
| `submit` | Sends the credentials (or the one-time code when `mfa.required`). Pass it to `<Form onSubmit>`. |
| `mfa` | The MFA step requested by the server, or `undefined`. |

### LoginOptions

<!-- props:start LoginOptions exclude=callback -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `onError` | `AppErrorCallback` | `sends the error as a notification on the topic login-error` | Called if the login failed. A string is a route where the user is redirected. |
| `onSuccess` | `AppSuccessCallback` | `redirects the user to from (or to settings.routes.home)` | Called after a successful login, with `[token, securityContext, from]` (`from`: the page that sent the user to the login page). A string is a route where the user is redirected. |
<!-- props:end -->

## Related

- [Login and logout pages](./login-logout-pages.md)
- [Security context](./security-context.md)
- [IDP settings reference](./idp-settings.md)
- The [forms guide](../forms/overview.md) explains `useFormController`, `<Form>` and the [fields](../forms/fields.md).
- [Tutorial, step 7: Authentication](../../tutorial/07-authentication.md): a login form, a logout link and secured
  pages.
