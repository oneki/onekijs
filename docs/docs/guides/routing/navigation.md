---
title: Navigation
description: Navigate between pages with Link and useRouter, and read the URL with useLocation, useQuery and useParams.
sidebar_position: 2
---

# Navigation

Oneki.js has its own navigation API, the same with `onekijs` (React Router) and `onekijs-next` (Next.js): the `Link`
component, the router returned by `useRouter()`, and hooks that read the current URL. It also adds the locale to the
URLs when the application is internationalized.

## Links

`Link` renders a link to a page of the application. `href` is a URL relative to the application, or a complete URL:

```tsx title="src/modules/core/components/Navbar.tsx"
import { Link } from 'onekijs';

export default function Navbar() {
  return (
    <nav>
      <Link href="/">Home</Link>
      {/* className applied when the current URL matches the link */}
      <Link href="/products" activeClassName="active">
        Products
      </Link>
      <Link href="/products?category=phones">Phones</Link>
      {/* another origin: a plain <a> is rendered */}
      <Link href="https://github.com/oneki/onekijs">GitHub</Link>
    </nav>
  );
}
```

With `onekijs`, `Link` renders a React Router `Link` (or a `NavLink` when `activeClassName`, `activeStyle` or
`isActive` is set). With `onekijs-next`, it renders the `Link` of Next.js and forwards `replace`, `scroll` and
`prefetch`. With both, the prefix of the locale is added to `href` when the locales are in the path. The other props
are passed to the `<a>` element.

A link is active when the current path is the path of the link or one of its sub-paths (`/products` is active on
`/products/1`, `/` only on `/`). Set `exact` to exclude the sub-paths, or give an `isActive` function to decide yourself:

```tsx
<Link href="/products" className="nav-link" activeClassName="active" exact>
  Products
</Link>
<Link href="/admin" activeClassName="active" isActive={(location) => location.pathname.startsWith('/admin')}>
  Admin
</Link>
```

## Navigate from the code

`useRouter()` returns the router of Oneki.js. `router.push(url)` navigates to a URL, `router.replace(url)` replaces
the current entry of the history, `router.back()` and `router.forward()` move in the history.

```tsx live
import { useHistory, useLocation, useQuery, useRouter } from 'onekijs';

export default function NavigationExample() {
  const router = useRouter();
  // these hooks re-render the component when the URL changes
  const location = useLocation();
  const query = useQuery();
  const history = useHistory();

  return (
    <div>
      <button onClick={() => router.push('/products?category=phones&sort=price')}>Phones</button>{' '}
      <button onClick={() => router.push('/users/42?tab=profile#address')}>User 42</button>{' '}
      <button onClick={() => router.replace('/')}>Home (replace)</button>
      <ul>
        <li>pathname: {location.pathname}</li>
        <li>query: {JSON.stringify(query)}</li>
        <li>hash: {JSON.stringify(location.hash)}</li>
        <li>
          history:{' '}
          {history
            .filter((entry) => entry.relativeurl)
            .map((entry) => entry.relativeurl)
            .join(' ← ')}
        </li>
      </ul>
    </div>
  );
}
```

This preview has an in-memory router: the URL of the page does not change, but the hooks behave as in an application.

`push` and `replace` accept options:

| Option | Description |
| ------ | ----------- |
| `state` | An object attached to the new location, read with `useLocation().state`. It is serialized in the URL (a `__STATE__` query parameter, removed from `query`), so it survives a reload: keep it small and never put a secret in it. |
| `locale` | The locale of the target page, when the locales are in the path or the domain (see the [Internationalization guide](../i18n/locales.md)). |

```tsx title="src/pages/products/index.tsx"
import { useRouter } from 'onekijs';

export default function ProductsPage() {
  const router = useRouter();
  return (
    <button onClick={() => router.push('/cart', { state: { from: 'products' } })}>
      Go to the cart
    </button>
  );
}
```

A URL of another origin is opened with `window.location` (a full page load).

:::tip
`useRouter()` never re-renders the component: the router object stays the same. To display something that depends on
the URL, use `useLocation()`, `useQuery()` or `useParams()`, which re-render when the URL changes.
:::

React Router's `useNavigate()` and `<Navigate>` are also available from `onekijs`. Prefer `router.push()` in your
code: it handles the locale and works the same way with Next.js.

## Read the URL

| Hook | Returns |
| ---- | ------- |
| `useLocation()` | The current location (see below). |
| `useQuery()` | The parameters of the query string: `?category=phones&tag=a&tag=b` gives `{ category: 'phones', tag: ['a', 'b'] }`. A parameter without value is `null`. |
| `useParams()` | The dynamic segments of the route: `/products/:productId` with `onekijs` (it is React Router's `useParams`), `app/products/[productId]` with `onekijs-next` (as `useParams` of `next/navigation`). Both give `{ productId: '1' }` for `/products/1`. |
| `useHistory()` | The last locations visited in the application, the most recent first (20 at most). |

The location returned by `useLocation()`:

| Property | Example for `https://example.com/en/products?sort=price#top` |
| -------- | ------------------------------------------------------------ |
| `pathname` | `'/en/products'` |
| `query` | `{ sort: 'price' }` |
| `hash` | `{ top: null }` |
| `state` | The `state` passed to `push()`, or `undefined` |
| `relativeurl` | `'/en/products?sort=price#top'` |
| `href` | `'https://example.com/en/products?sort=price#top'` |
| `baseurl` | `'https://example.com'` |
| `protocol`, `hostname`, `port`, `host` | `'https'`, `'example.com'`, `''`, `'example.com'` |
| `pathlocale` | `'/en'` when the locales are in the path |
| `pathroute` | `'/products'`: the path without the context path and the locale |

## API

### Link props

| Prop | Type | Description |
| ---- | ---- | ----------- |
| `href` | `string \| Location` | The target: a URL or a location object. Required. |
| `activeClassName` | `string` | A class name added to `className` when the link is active. |
| `activeStyle` | `CSSProperties` | A style merged into `style` when the link is active. |
| `exact` | `boolean` | The link is active only on its own path, not on its sub-paths. |
| `isActive` | `(location: Location) => boolean` | Replaces the default matching: receives the current location and returns whether the link is active. |
| `locale` | `string` | The locale of the target page. |
| `state` | `object` | A state attached to the target location (serialized in the URL). |
| `replace` | `boolean` | Replaces the current entry of the history instead of adding one. |
| `scroll`, `prefetch` | `boolean` | `onekijs-next` only. Forwarded to the `Link` of Next.js. |
| ... | | The other attributes of an `<a>` element (`className`, `target`, `onClick`, ...). |

### Router

The object returned by `useRouter()`:

| Member | Description |
| ------ | ----------- |
| `push(url, options?)` | Navigates to `url` (a string or a location). Options: `state`, `locale`. |
| `replace(url, options?)` | Same as `push`, but replaces the current entry of the history. |
| `back(delta = 1)`, `forward(delta = 1)` | Moves in the history of the browser. |
| `location`, `pathname`, `query`, `hash`, `state`, `href` | The current location and its parts. |
| `history` | The last locations visited, the most recent first: `history[1]` is the previous location. |
| `listen(callback)` | Calls `callback(location)` on every change of location. Returns a function that removes the listener. |

## Related

- [Routes](./routes.md)
- [Layouts](./layouts.md)
- [Tutorial, step 2: Navigation](../../tutorial/02-navigation.md): links between the pages of a shop.
