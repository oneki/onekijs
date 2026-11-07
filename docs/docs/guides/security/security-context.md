---
title: Security context
description: Read the profile of the logged-in user with useSecurityContext and useAuth, and choose where it comes from.
sidebar_position: 6
---

# Security context

The security context is the profile of the logged-in user: a name, an email, roles, permissions... Oneki.js loads it
after the login, keeps it in the global state and gives it to any component with `useSecurityContext`. Use it to
display the user, or to show only the actions the user is allowed to do.

## Read the security context

```tsx title="src/components/UserMenu.tsx"
import { Link, useSecurityContext } from 'onekijs';

type User = { username: string; email: string; roles: string[] };

export default function UserMenu() {
  const [user, loading] = useSecurityContext<User>();

  if (loading) return null;
  if (!user) return <Link href="/login">Log in</Link>;
  return (
    <span>
      {user.username} <Link href="/logout">Log out</Link>
    </span>
  );
}
```

`useSecurityContext` returns `[securityContext, loading]`:

| Value of `securityContext` | Meaning |
| -------------------------- | ------- |
| `undefined` | Not loaded yet. `loading` is `true` while it is fetched. |
| `null` | The user is not logged in. |
| an object | The security context of the logged-in user. |

If the security context is not loaded yet (after a page reload, for example), `useSecurityContext` loads it from the
`userinfoEndpoint` of the IDP the user logged in with last time. It doesn't send any request if the user never logged
in.

### Read one property

Pass a selector (a path with dots) and an optional default value:

```tsx title="src/components/AdminLink.tsx"
import { Link, useSecurityContext } from 'onekijs';

export default function AdminLink() {
  const [roles] = useSecurityContext<string[]>('roles', []);
  // hides the link only: the admin page and the API must check the role too
  if (!roles.includes('admin')) return null;
  return <Link href="/admin">Administration</Link>;
}
```

To show a page only to some users, use [`secure()`](./secure-pages.md).

## Where the security context comes from

The security context is set after the login, from the first source that applies:

1. The response of the login, with `callback: 'securityContext'` (`form` type), or the second value returned by a
   `callback` function.
2. The `userinfoEndpoint` of the IDP:

| `userinfoEndpoint` | The security context is |
| ------------------ | ----------------------- |
| A URL (`/api/auth/userinfo`) | The JSON response of a `GET` on this URL, sent with `Authorization: Bearer <access token>` if there is a token. A relative URL is prefixed by `settings.server.baseUrl`. An error (`401`) means "not logged in". |
| `token://<property>` | The payload of the JWT found in this property of the token. `token://id_token` for the ID token of OpenID Connect, `token://access_token` for an access token that is a JWT. |
| `token://` | The payload of the token itself, when the token is a JWT string. |
| A function `(idp, context) => securityContext` | What the function returns (or resolves to). |

```ts title="src/settings.ts"
import { type AppContext, type AppSettings, asyncGet, type Idp, parseJwt } from 'onekijs';

const settings: AppSettings = {
  idp: {
    default: {
      type: 'oidc_browser',
      // ... see OAuth2 and OpenID Connect
      // the claims of the ID token, plus the permissions returned by your API
      userinfoEndpoint: async (_idp: Idp, context: AppContext) => {
        const token = context.store.getState().auth.default.token;
        const permissions = await asyncGet('/api/me/permissions', { auth: { token } });
        return { ...parseJwt(token.id_token), permissions };
      },
    },
  },
};

export default settings;
```

The security context is fetched again each time the application starts (the token can be kept, the security context is
not).

## useAuth

`useAuth()` returns the whole authentication of the user, `auth.default` of the global state:

```tsx title="src/components/TokenExpiration.tsx"
import { useAuth } from 'onekijs';

export default function TokenExpiration() {
  const auth = useAuth();
  const token = auth?.token;
  if (!token || typeof token === 'string' || !token.expires_at) return null;
  return <span>Your session expires at {new Date(Number(token.expires_at)).toLocaleTimeString()}</span>;
}
```

| Property | Content |
| -------- | ------- |
| `idpName` | The name of the IDP the user logged in with. |
| `token` | The token: a string, or an object with `access_token`, `refresh_token`, `id_token`, `token_type`, `expires_in` and `expires_at` (a timestamp in milliseconds, usually added by Oneki.js from `expires_in`). `undefined` if the IDP returns no token or doesn't keep it. |
| `securityContext` | The security context (as with `useSecurityContext`, without loading it). |

## API

### useSecurityContext

```ts
const [securityContext, loading] = useSecurityContext<T>(selector?, defaultValue?, identity?);
```

| Parameter | Description |
| --------- | ----------- |
| `selector` | A path in the security context (`email`, `address.city`). The whole security context when not set. |
| `defaultValue` | Returned when the security context or the property is not set. |
| `identity` | The identity to read (see [several identities](./tokens.md#several-identities)). Defaults to `default`. |

### useAuth

```ts
const auth = useAuth(identity?);
```

Returns `auth.<identity>` of the global state (`{ idpName, token, securityContext }`), or `undefined` if the user never
logged in. It doesn't load anything.

## Related

- [Secure pages](./secure-pages.md)
- [Secure API calls](./secure-api-calls.md)
- [Tokens](./tokens.md)
- [Tutorial, step 7: Authentication](../../tutorial/07-authentication.md#display-the-user): display the logged-in
  user.
