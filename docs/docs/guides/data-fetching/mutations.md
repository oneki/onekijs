---
title: Sending data
description: Create, update and delete resources with usePost, usePut, usePatch and useDelete, and react to the result with onSuccess and onError.
sidebar_position: 3
---

# Sending data

`usePost`, `usePut`, `usePatch` and `useDelete` don't send anything when the component renders. They return a
function that sends the request when you call it: when the user submits a form, clicks a button, ...

```ts
const [post, loading] = usePost<T, R>(url, options);
const [put, loading] = usePut<T, R>(url, options);
const [patch, loading] = usePatch<T, R>(url, options);
const [del, loading] = useDelete(url, options);

post(body, extraOptions?); // returns a Promise<void>
del(extraOptions?);        // returns nothing
```

The body is serialized in JSON (see [Requests](./requests.md#body-and-content-type) for a form-encoded body).
`loading` is `true` while a request is in progress. `T` is the type of the body and `R` the type of the response, given
to `onSuccess` (`T` by default).

## Create a resource

The response of the server is passed to `onSuccess`:

```tsx live height=250
import { useState } from 'react';
import { usePost } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string };

export default function Example() {
  const [created, setCreated] = useState<User>();
  // the body has no id, the response is the created user
  const [post, loading] = usePost<Omit<User, 'id'>, User>('/api/users', {
    onSuccess: (user) => setCreated(user),
  });

  return (
    <div>
      <Button kind="primary" loading={loading} onClick={() => post({ firstname: 'Ada', lastname: 'Lovelace' })}>
        Create Ada
      </Button>
      {created && (
        <p>
          The server created {created.firstname} {created.lastname} with the id {created.id}
        </p>
      )}
    </div>
  );
}
```

## Submit a form

The function returned by `usePost` (or `usePut`, `usePatch`) has the signature of the `onSubmit` of a form: pass it
directly. The form stays in the `submitting` state until the request is done.

```tsx live height=380
import { useState } from 'react';
import { Form, useFormController, usePost } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const [message, setMessage] = useState('');
  const form = useFormController();
  const [post] = usePost('/api/users', {
    onSuccess: (user) => setMessage(`User ${user.id} created`),
    onError: (error) => setMessage(`Error: ${error.message}`),
  });

  return (
    <Form controller={form} onSubmit={post} layout="vertical">
      <FormInput name="firstname" label="Firstname" required />
      <FormInput name="email" label="Email" required email />
      <SubmitButton>Create</SubmitButton>
      <p>{message}</p>
    </Form>
  );
}
```

## Update and delete

`usePut` replaces a resource, `usePatch` updates some of its properties and `useDelete` removes it. The URL often
contains the id of the resource. You can declare one hook for all the resources and give the id when you call the
function, with the `params` option (it replaces `:id` in the URL) or with the `url` option:

```tsx live height=320
import { useGet, useDelete, usePatch } from 'onekijs';
import { Button } from 'onekijs-ui';

type User = { id: number; firstname: string; active: boolean };
type Page = { data: User[]; total: number };

export default function Example() {
  const [result, loading, refresh] = useGet<Page>('/api/users?limit=4');
  // one hook for every user: the id is given when the request is sent
  const [patch] = usePatch<Partial<User>>('/api/users/:id', { onSuccess: () => refresh() });
  const [del] = useDelete('/api/users/:id', { onSuccess: () => refresh() });

  return (
    <div>
      <p>{result?.total} users {loading && '(loading...)'}</p>
      {result?.data.map((user) => (
        <p key={user.id}>
          #{user.id} {user.firstname} ({user.active ? 'active' : 'inactive'}){' '}
          <Button size="small" onClick={() => patch({ active: !user.active }, { params: { id: String(user.id) } })}>
            Toggle
          </Button>{' '}
          <Button size="small" kind="danger" onClick={() => del({ url: `/api/users/${user.id}` })}>
            Delete
          </Button>
        </p>
      ))}
    </div>
  );
}
```

The second argument of the function (`extraOptions`) accepts all the [request options](./requests.md) plus `url`.
They are merged with the options of the hook, for this request only.

## Callbacks

| Option | Called with | When |
| ------ | ----------- | ---- |
| `onSuccess` | the parsed response | the server answers with a 2xx status |
| `onError` | the error (`message`, `code`, `payload`): for an error status, an `HTTPError` with the status in `code` and the JSON body in `payload` | the request fails or the server answers with another status |

Instead of a function, a callback can be a route: the application navigates to it.

```tsx title="src/pages/users/new.tsx"
import { Form, useFormController, usePost } from 'onekijs';
import { FormInput, SubmitButton } from 'onekijs-ui';

export default function NewUserPage() {
  const form = useFormController();
  // go back to the list when the user is created
  const [post] = usePost('/api/users', { onSuccess: '/users' });
  return (
    <Form controller={form} onSubmit={post}>
      <FormInput name="firstname" label="Firstname" required />
      <SubmitButton />
    </Form>
  );
}
```

A function callback also receives the application context as second argument (`settings`, `router`, `store`, ...):

```ts
const [post] = usePost('/api/users', {
  onSuccess: (user, context) => context.router.push(`/users/${user.id}`),
});
```

:::caution Options are read once
Like all the data fetching hooks, these hooks read their options at the first render (except `auth`, always the
current one: the secure hooks send the current token). A callback that uses a state variable sees the value of the
first render. Use a state setter (`setX((previous) => ...)`), a ref, or pass the value in the body.
:::

## Wait for the result

`post`, `put` and `patch` return a promise, resolved when the request is done and the callback has been called. The
promise is resolved with `undefined`: the response is given to `onSuccess`. Without `onError`, the promise is rejected
when the request fails.

```ts
await post(values);
console.log('saved');
```

`del` returns nothing: use `onSuccess` and `onError`, or [`asyncDelete`](./async-helpers.md) if you need a promise.

## API

```ts
function usePost<T = any, R = T>(url: string, options?: AppFetchOptions<R>): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean];
function usePut<T = any, R = T>(url: string, options?: AppFetchOptions<R>): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean];
function usePatch<T = any, R = T>(url: string, options?: AppFetchOptions<R>): [(body: T, extraOptions?: AppExtraFetchOptions<R>) => Promise<void>, boolean];
function useDelete(url: string, options?: AppFetchOptions): [(extraOptions?: AppExtraFetchOptions) => void, boolean];
```

`useSecurePost`, `useSecurePut`, `useSecurePatch` and `useSecureDelete` have the same signature and add the token of
the logged-in user (see [Requests](./requests.md#authentication)).

### AppFetchOptions

<!-- props:start AppFetchOptions -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `auth` | `AnonymousObject<any>` |  | The credentials added to the `Authorization` header: `{ token: { access_token } }` or `{ token: '...' }` for `Bearer <token>`, `{ basic: { user, password } }` for `Basic <base64>`. The `useSecure*` hooks set it with the current token of the logged-in user (a token loaded or refreshed after the first render is sent by the next request). |
| `delayLoading` | `number` | `0` | Number of milliseconds to wait before setting the `loading` flag to `true`. A fast response never shows a loading indicator. |
| `fetcher` | `Fetcher<R>` |  | Replaces the function that sends the request (`asyncHttp` by default). It receives the URL, the method, the body and these options and returns the parsed response. |
| `identity` | `string` | `'default'` | The identity whose token is sent by the `useSecure*` hooks, for an application with several identity providers. |
| `onError` | `AppErrorCallback` |  | Called with the error when the request fails, or a route: the application navigates to it. Without this option, the error is not caught (`<App>` displays it as an error notification). |
| `onSuccess` | `AppSuccessCallback<T>` |  | Called with the parsed response when the request succeeds, or a route: the application navigates to it. |
| `params` | `AnonymousObject<string>` |  | Values of the path parameters of the URL: `{ id: 5 }` replaces `:id` in `/api/users/:id`. |
| `query` | `AnonymousObject<string>` |  | Query parameters appended to the URL (encoded with `encodeURIComponent`): `{ q: 'a b' }` adds `?q=a%20b`. |

Also accepts the attributes of the native element (`RequestInit`).
<!-- props:end -->

### AppExtraFetchOptions

The options of `AppFetchOptions`, plus:

<!-- props:start AppExtraFetchOptions only=url,method -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `url` | `string` |  | Sends the request to this URL instead of the URL of the hook. |
| `method` | `FetchMethod` |  | Overrides the HTTP method passed to `fetch` for this request. The body is still encoded according to the method of the hook. Rarely needed. |
<!-- props:end -->

## Related

- [Fetching data](./use-get.md)
- [Errors](./errors.md)
- The [Forms guide](../forms/overview.md): fields, [validation](../forms/validation.md) and
  [submit](../forms/values.md#submit).
- [Tutorial, step 6: Forms](../../tutorial/06-forms.md): send an order with `usePost`.
