---
title: Settings
description: Configure the application with settings, read them anywhere and give them a value per environment.
sidebar_position: 2
---

# Settings

The settings are the configuration of your application: the URL of the API, the identity providers, the locales, the
behaviour of the notifications, your own feature flags... They are defined in one place, passed to `<App>`, and
readable from any component or service.

## Define the settings

By convention, the settings are the default export of `src/settings.ts`. Extend `AppSettings` to type your own keys:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

export interface Settings extends AppSettings {
  features: {
    darkMode: boolean;
  };
}

const settings: Settings = {
  // read by Oneki.js
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
  },
  notification: {
    default: { ttl: 3000 },
  },
  // your own keys
  features: {
    darkMode: true,
  },
};

export default settings;
```

and pass them to `<App>`:

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <HomePage />
  </App>,
);
```

When the application starts, your settings are merged with the default settings of Oneki.js (`defaultSettings`): a
key you define wins, a key you don't define gets its default value. The [settings reference](./settings-reference.md)
lists every key read by Oneki.js with its default.

## Read the settings in a component

`useSettings()` returns the whole settings object. `useSetting(key, defaultValue)` returns one value: the key is a
path, with dots to reach nested properties.

```tsx live
import { useSetting, useSettings } from 'onekijs';

export default function SettingsExample() {
  const settings = useSettings();
  const baseUrl = useSetting<string>('server.baseUrl');
  // a default setting of Oneki.js
  const ttl = useSetting<number>('notification.default.ttl');
  // a key that is not defined: the default value is returned
  const darkMode = useSetting<boolean>('features.darkMode', false);

  return (
    <ul>
      <li>server.baseUrl: {baseUrl}</li>
      <li>notification.default.ttl: {ttl} ms</li>
      <li>features.darkMode: {String(darkMode)}</li>
      <li>top-level keys: {Object.keys(settings).join(', ')}</li>
    </ul>
  );
}
```

The settings of this preview are `{ server: { baseUrl: '/api' } }`: the other keys come from the default settings.

:::tip
Treat the settings as read-only: they are the same object for the whole application, and a change is not
propagated to the components.
:::

## Read the settings in a service

In a local or global service, the settings are in `this.context.settings`:

```ts title="src/modules/products/ProductService.ts"
import { asyncGet, DefaultGlobalService, reducer, saga, SagaEffect, service } from 'onekijs';

@service
export class ProductService extends DefaultGlobalService {
  @reducer
  setProducts(products: unknown[]): void {
    this.state.products = products;
  }

  @saga(SagaEffect.Latest)
  *load() {
    const { baseUrl } = this.context.settings.server;
    const products: unknown[] = yield asyncGet(`${baseUrl}/products`);
    yield this.setProducts(products);
  }
}
```

The delay of a debounced or throttled saga can also come from the settings: `@saga(SagaEffect.Debounce,
'settings.search.debounceMs')`. See the [sagas page](../services/sagas.md).

## Values per environment

Some values change between your environments (development, staging, production): the URL of the API, the client id of
an identity provider... Keep the structure in `src/settings.ts` and read these values from environment variables.

### With Vite

Vite exposes to the browser the environment variables that start with `VITE_`, in `import.meta.env`. Define them in
`.env` files at the root of the project:

```bash title=".env.development"
VITE_API_URL=http://localhost:8080/api
```

```bash title=".env.production"
VITE_API_URL=https://api.example.com
```

and read them in the settings:

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  server: {
    baseUrl: import.meta.env.VITE_API_URL,
  },
};

export default settings;
```

Vite loads `.env`, `.env.local`, `.env.[mode]` and `.env.[mode].local` (the most specific file wins, the `.local` files
are not committed to Git). The mode is `development`
for `vite` (`npm run dev`) and `production` for `vite build`. For other environments, create `.env.staging` and build
with `vite build --mode staging`.

To type your variables, declare them in `src/vite-env.d.ts`:

```ts title="src/vite-env.d.ts"
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}
```

:::caution
The variables are inlined in the JavaScript sent to the browser: never put a secret (password, client secret) in them.
:::

### With Next.js

`src/settings.ts` is imported by a client component (`<App>`): only the variables that start with `NEXT_PUBLIC_` are
available there. Next.js loads `.env`, `.env.development` (`next dev`), `.env.production` (`next build`) and their
`.local` variants.

```bash title=".env.production"
NEXT_PUBLIC_API_URL=https://api.example.com
```

```ts title="src/settings.ts"
import type { AppSettings } from 'onekijs-next';

const settings: AppSettings = {
  server: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  },
};

export default settings;
```

### Load the settings at runtime

Environment variables are read at build time: you need one build per environment. To deploy the same build
everywhere, serve a JSON file that is different on each environment and pass a `Promise` to `<App>`. The application
is rendered when the promise resolves.

```tsx title="src/main.tsx"
import { App, type AppSettings } from 'onekijs';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';
import defaults from './settings';

// public/settings.json is replaced on each environment by the deployment
const settings: Promise<AppSettings> = fetch('/settings.json')
  .then((response) => response.json())
  .then((environment) => ({ ...defaults, ...environment }));

createRoot(document.getElementById('root')!).render(
  <App settings={settings}>
    <HomePage />
  </App>,
);
```

Create the promise outside of the components: `<App>` reads its `settings` prop only once.

## API

### useSettings

```ts
const settings: AppSettings = useSettings();
```

Returns the settings of the application, merged with the default settings.

### useSetting

```ts
const value = useSetting<T>(key: string, defaultValue?: T);
```

| Parameter | Description |
| --------- | ----------- |
| `key` | The path of the setting, with dots for nested keys (`'server.baseUrl'`, `'i18n.locales.0'`). |
| `defaultValue` | Returned when the key is not defined. |

### defaultSettings

The default settings, exported by `onekijs` and `onekijs-next`. See the [settings reference](./settings-reference.md).

## Related

- [Settings reference](./settings-reference.md)
- [The App component](./app.md)
- Tutorial: the settings of a login in [step 7](../../tutorial/07-authentication.md#the-settings), the settings per
  environment in [Build and deploy](../../tutorial/12-build-and-deploy.md#settings-per-environment).
