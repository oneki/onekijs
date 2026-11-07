---
title: Build and deploy
description: Build the application for production, serve it as a single-page application, and give it settings per environment.
sidebar_position: 12
---

# Build and deploy

Your application is ready. This page explains how to build it for production, how to configure the web server that
serves it, and how to give it different settings in each environment (test, production, ...).

## Build the application

```bash
npm run build
```

The script `build` (`tsc -b && vite build`) checks the types, then bundles the application in the folder `dist`:

```text
dist/
├─ index.html
├─ assets/          the JavaScript and CSS files, with a hash in their name (index-B6ae8mGb.js)
├─ locales/         the files of the folder public, copied as is
└─ ...
```

`dist` contains only static files: any web server can serve them. Check the build on your computer with:

```bash
npm run preview
```

The application is available at [http://localhost:4173](http://localhost:4173).

## Remove the fake backend

In the tutorial, the fake backend (Mock Service Worker) runs in the production build too, so the application works
without a server. With a real backend, start it only in development. The dynamic `import()` keeps MSW out of the
production bundle:

```tsx title="src/main.tsx"
// Starts the fake backend in development only (npm run dev)
if (import.meta.env.DEV) {
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}
```

During development, the application can also call your real backend: the option
[`server.proxy`](https://vite.dev/config/server-options.html#server-proxy) of Vite forwards the requests to `/api` to
it.

## Serve a single-page application

The routes of the application are handled in the browser. When the user reloads `/products/2`, the browser asks the
server for `/products/2`: there is no such file. The server must answer with `index.html` for every URL that is not a
file. This is the **fallback** of a single-page application.

With [nginx](https://nginx.org), `try_files` serves the file if it exists, and `index.html` otherwise. The same
server can forward `/api` to the backend: the application and the API share the same origin, no CORS needed.

```nginx title="nginx.conf"
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri /index.html;
  }

  location /api/ {
    proxy_pass http://backend:8080;
  }
}
```

The static hosting services have an option for it:

- **Netlify**: a file `public/_redirects` with the line `/*  /index.html  200`.
- **Vercel**: a file `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`.
- Other services: look for "single-page application", "SPA fallback" or "rewrite to index.html" in their
  documentation.

:::tip Cache
The files of `assets` have a hash in their name: a new version has a new name. Let the browsers cache them for a
long time, and never cache `index.html`, which refers to them.
:::

## Serve the application under a path

When the application is not served at the root of the domain (`https://example.com/shop/`), give the path to Vite
(for the URLs of the assets) and to [`<App>`](../guides/application/app.md#base-path) (for the routes and the links):

```ts title="vite.config.ts"
export default defineConfig({
  base: '/shop/',
  plugins: [react({ tsDecorators: true })],
});
```

```tsx title="src/main.tsx"
<App settings={settings} basename="/shop">
```

The routes, `Link` and `router.push()` are then relative to `/shop`. The URLs that you write yourself are not: the
URL of the translations, for example, becomes `url: '/shop/locales'` in `settings.i18n`.

## Settings per environment

The [settings](../guides/application/settings.md) often change between the environments: the URL of the identity provider, a key of an external service,
an email address, ... There are two ways to set them.

### At build time

[Vite reads `.env` files](https://vite.dev/guide/env-and-mode.html): `.env` for every mode, `.env.development` for
`npm run dev`, `.env.production` for `npm run build`. The variables that start with `VITE_` are available in the code
in `import.meta.env`:

```bash title=".env.production"
VITE_SUPPORT_EMAIL=support@example.com
```

Put them in the settings:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  // ...
  support: {
    email: import.meta.env.VITE_SUPPORT_EMAIL,
  },
};

export default settings;
```

and read a setting in any component with `useSetting`:

```tsx
import { useSetting } from 'onekijs';

export default function SupportLink() {
  const email = useSetting<string>('support.email');
  return <a href={`mailto:${email}`}>Contact us</a>;
}
```

The values are written in the bundle when it is built: you build the application once per environment. They are
visible to everyone: never put a secret in them.

### At run time

To build the application once and deploy the same files everywhere, load the settings when the application starts.
`<App>` accepts a promise: it waits until the promise is resolved before displaying the application.

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';
import defaultSettings from './settings';

// settings.json is deployed with the application, with different values in each environment
const settings = fetch('/settings.json')
  .then((response) => response.json())
  .then((environment) => ({ ...defaultSettings, ...environment }));

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <ClarityTheme>
      <AppRoutes />
    </ClarityTheme>
  </App>,
);
```

```json title="settings.json"
{
  "support": {
    "email": "support@example.com"
  }
}
```

## What you learned

- `npm run build` builds the application in `dist`, `npm run preview` serves it locally.
- The web server must answer `index.html` for the URLs of the application (the SPA fallback).
- Under a path, set `base` in Vite and `basename` in `<App>`.
- The settings per environment come from `.env` files at build time, or from a promise given to `<App>` at run time.

The **Application** guide describes [`<App>`](../guides/application/app.md), the
[settings per environment](../guides/application/settings.md#values-per-environment) and
[all the settings](../guides/application/settings-reference.md).

Congratulations, you have completed the tutorial! Continue with the **[guides](../guides/overview.md)** to explore each feature of
Oneki.js, and with the documentation of **[Oneki UI](/ui/components)** to discover its components.
