---
title: Secure pages
description: Show a page only to logged-in users, or only to users with a role, with the secure() higher-order component.
sidebar_position: 7
---

# Secure pages

`secure()` wraps a component so it is displayed only to a logged-in user. A user who is not logged in is redirected to
the login page; a logged-in user who doesn't pass the validator sees an error. Use it on the pages (or the parts of a
page) that require a login.

## Require a login

```tsx title="src/pages/profile.tsx"
import { secure, type SecurePageProps } from 'onekijs';

type User = { username: string; email: string };

function ProfilePage({ securityContext }: SecurePageProps<User>) {
  return (
    <p>
      {securityContext.username} ({securityContext.email})
    </p>
  );
}

export default secure(ProfilePage);
```

Use the wrapped component as any other page:

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import LoginPage from './pages/login';
import ProfilePage from './pages/profile';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route index element={<HomePage />} />
    </Routes>
  </App>,
);
```

When the page is displayed:

1. While the security context is loading (from the `userinfoEndpoint`, after a reload for example), `secure()` displays
   `Loading...` (or your `LoadingComponent`).
2. If the user is not logged in, it redirects to `settings.routes.login` (`/login`). After the login, the user comes
   back to this page.
3. If the validator rejects the user, it displays `ERROR 403` (or your `ErrorComponent`).
4. Otherwise it displays the page, with two more props: `securityContext` and `auth` (the token and the IDP, see
   [`useAuth`](./security-context.md#useauth)).

`secure()` works the same way with `onekijs-next`, in a client component:

```tsx title="src/app/profile/page.tsx"
'use client';

import { secure, type SecurePageProps } from 'onekijs-next';

function ProfilePage({ securityContext }: SecurePageProps<{ username: string }>) {
  return <p>{securityContext.username}</p>;
}

export default secure(ProfilePage);
```

## Require a role

The second parameter is a validator: it receives the security context and returns `false` to reject the user.

```tsx title="src/pages/admin.tsx"
import { secure } from 'onekijs';

function AdminPage() {
  return <h1>Administration</h1>;
}

export default secure(AdminPage, (securityContext) => securityContext.roles?.includes('admin'));
```

The validator only decides what is displayed. Your API must check the permissions of every request too.

## Customize the loading and the errors

The third parameter accepts a `LoadingComponent`, an `ErrorComponent` and an `identity`. The `ErrorComponent` receives
`error.code`: `401` (not logged in) or `403` (rejected by the validator).

```tsx title="src/pages/admin.tsx"
import { type AuthErrorProps, Link, secure, useRouter, useSetting } from 'onekijs';
import { useEffect } from 'react';

function AdminPage() {
  return <h1>Administration</h1>;
}

function Loading() {
  return <p>Checking your permissions...</p>;
}

function AuthError({ error }: AuthErrorProps) {
  const router = useRouter();
  const loginRoute = useSetting<string>('routes.login', '/login');
  // the default ErrorComponent also redirects a user who is not logged in
  useEffect(() => {
    if (error.code === 401) router.push(loginRoute);
  }, [error.code, router, loginRoute]);
  if (error.code === 401) return null;
  return (
    <p>
      You are not allowed to see this page. <Link href="/">Back to the home page</Link>
    </p>
  );
}

export default secure(AdminPage, (securityContext) => securityContext.roles?.includes('admin'), {
  LoadingComponent: Loading,
  ErrorComponent: AuthError,
});
```

If your `ErrorComponent` doesn't redirect on `401`, the user stays on the page and sees your message instead of the login
page.

## Secure a part of a page

`secure()` wraps any component, not only a page:

```tsx title="src/components/AdminPanel.tsx"
import { secure } from 'onekijs';

function AdminPanel() {
  return <section>Only the administrators see this section.</section>;
}

export default secure(AdminPanel, (securityContext) => securityContext.roles?.includes('admin'), {
  // a user without the role sees nothing instead of an error
  ErrorComponent: () => null,
});
```

Note that a user who is not logged in is then not redirected either. To only hide an element, reading the security
context is often simpler: see [Security context](./security-context.md#read-one-property).

## Routes

There is no secured route component: wrap the component of the page with `secure()`. The `SecureRoute` component found in
the sources of `onekijs` is not exported.

## API

```ts
const SecuredComponent = secure(Component, validator?, options?);
```

| Parameter | Description |
| --------- | ----------- |
| `Component` | The component to protect. It receives its props, plus `securityContext` and `auth`. |
| `validator` | `(securityContext) => boolean`. Returns `false` to display the error 403. Not set: any logged-in user is accepted. |
| `options.LoadingComponent` | Displayed while the security context is loading. Defaults to a `<div>Loading...</div>`. |
| `options.ErrorComponent` | Receives `error: { code: 401 \| 403 }`. Defaults to a component that redirects to `settings.routes.login` on `401` and displays `ERROR 403` on `403`. |
| `options.identity` | The identity to check (see [several identities](./tokens.md#several-identities)). Defaults to `default`. |

`SecurePageProps<T>` types the props added to the component: `securityContext: T` and `auth`.

## Related

- [Security context](./security-context.md)
- [Login and logout pages](./login-logout-pages.md)
- [Secure API calls](./secure-api-calls.md)
- [Tutorial, step 7: Authentication](../../tutorial/07-authentication.md#secure-the-pages): secure the cart.
