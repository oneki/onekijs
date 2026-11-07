---
title: Quickstart
description: Create a Vite application with Oneki.js and Oneki UI in five minutes.
---

# Quickstart

This page creates a new React application with [Vite](https://vite.dev), adds Oneki.js and Oneki UI, and displays a
first page. It takes about five minutes.

## 1. Create a Vite application

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
```

## 2. Install Oneki.js

```bash
npm install onekijs onekijs-ui onekijs-theme-clarity styled-components
```

`onekijs-ui`, `onekijs-theme-clarity` and `styled-components` are only needed if you use the UI components.

## 3. Enable the decorators

The [services](./guides/services/introduction.md) of Oneki.js are declared with TypeScript decorators (`@service`, `@reducer`, `@saga`). Replace the React
plugin of Vite by its [SWC](https://swc.rs) version, which compiles them:

```bash
npm uninstall @vitejs/plugin-react
npm install -D @vitejs/plugin-react-swc
```

```ts title="vite.config.ts"
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react({ tsDecorators: true })],
});
```

and enable them in the TypeScript configuration of the application:

```json title="tsconfig.app.json"
{
  "compilerOptions": {
    // ...
    "experimentalDecorators": true
  }
}
```

## 4. Declare the theme type

Oneki UI styles its components with styled-components. Tell TypeScript that the styled-components theme is the Oneki UI
theme, so the `theme` you receive in your own styles is typed:

```ts title="src/styled.d.ts"
import 'styled-components';
import { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

## 5. Bootstrap the application

Replace the content of `src/main.tsx`. The [`<App>`](./guides/application/app.md) component starts Oneki.js (router, global state, services, ...)
and `<ClarityTheme>` provides the [theme](/ui/foundations/theming) of the components.

```tsx title="src/main.tsx"
import { App, Route, Routes } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { createRoot } from 'react-dom/client';
import HomePage from './pages/home';

createRoot(document.getElementById('root')!).render(
  <App>
    <ClarityTheme>
      <Routes>
        <Route index element={<HomePage />} />
      </Routes>
    </ClarityTheme>
  </App>,
);
```

## 6. Create a page

```tsx title="src/pages/home.tsx"
import { useLocalState } from 'onekijs';
import { Button, Card } from 'onekijs-ui';

export default function HomePage() {
  // A local state is an object: setState(key, value) updates one of its properties
  const [state, setState] = useLocalState({ count: 0 });
  return (
    <Card title="Welcome to Oneki.js">
      <p>You clicked {state.count} times.</p>
      <Button kind="primary" onClick={() => setState('count', state.count + 1)}>
        Click me
      </Button>
    </Card>
  );
}
```

## 7. Start the application

```bash
npm run dev
```

The application is available at [http://localhost:5173](http://localhost:5173). Every change to the source code is
reflected immediately in the browser.

## Next steps

- Build a complete application step by step in the **[tutorial](./tutorial/index.md)**.
- Discover the features of the framework in the **[guides](./guides/overview.md)**.
- Browse the **[components](/ui/components)** of Oneki UI.
