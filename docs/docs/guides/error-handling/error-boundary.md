---
title: Error boundary
description: Display a fallback page when a component fails to render, with the ErrorBoundaryComponent of App.
sidebar_position: 1
---

# Error boundary

When a component throws an error while it renders, React unmounts the whole tree. `<App>` catches these errors with an
error boundary and displays the `ErrorBoundaryComponent` in place of the application, instead of a blank page.

## Display your own error page

Write a component that receives `ErrorBoundaryComponentProps`, and pass it to `<App>`:

```tsx title="src/modules/core/components/ErrorBoundary.tsx"
import type { ErrorBoundaryComponentProps } from 'onekijs';

export default function ErrorBoundary({ error, errorInfo }: ErrorBoundaryComponentProps) {
  return (
    <div className="error-boundary-container">
      <h1>An error occurred</h1>
      <p>{error?.message}</p>
      {import.meta.env.DEV && <pre>{errorInfo?.componentStack}</pre>}
      <button onClick={() => window.location.assign('/')}>Back to the home page</button>
    </div>
  );
}
```

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './modules/core/components/ErrorBoundary';
import RootRouter from './pages/_router';
import settings from './settings';

createRoot(document.getElementById('root')!).render(
  <App settings={settings} ErrorBoundaryComponent={ErrorBoundary}>
    <RootRouter />
  </App>,
);
```

With `onekijs-next`, pass it to the `<App>` of your providers component (it must be a client component).

<!-- props:start ErrorBoundaryComponentProps exclude=children -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `context` | `AppContext` |  | **Required.** The application context: `router`, `settings`, `store` and `i18n`. |
| `error` | `Error` |  | The error thrown during the rendering. It is `undefined` during the first render of the component (it is set right after). |
| `errorInfo` | `ErrorInfo` |  | The React error info: `errorInfo.componentStack` is the stack of the components. |
<!-- props:end -->

Without `ErrorBoundaryComponent`, `<App>` uses `DefaultErrorBoundaryComponent`, which displays the error serialized as
JSON (an `Error` object is serialized as `{}`): always provide your own component.

## What is caught

The error boundary catches the errors thrown while React renders: in the body of a component, in a hook during the
render, in a lifecycle method. It does **not** catch the errors thrown:

- in an event handler (`onClick`, `onChange`, ...);
- in asynchronous code: a promise, a `setTimeout`, a saga, a request of `useGet` or `usePost`.

`<App>` handles the second category differently: every rejected promise that nobody catches is logged in the console
and sent as an `error` notification. See [error callbacks](./error-callbacks.md).

## Recover from an error

The error boundary of `<App>` stays in the error state: navigating with the router of Oneki.js does not bring the
application back. Reload the page (`window.location.assign('/')`, `window.location.reload()`) from your error page.

To keep the rest of the page working when a part of it fails (a widget of a dashboard, for example), wrap this part
with your own error boundary. It is a class component, as every React error boundary:

```tsx title="src/modules/core/components/WidgetBoundary.tsx"
import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children?: ReactNode };
type State = { error?: Error };

export default class WidgetBoundary extends Component<Props, State> {
  state: State = {};

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="widget-error">
          This widget is not available. <button onClick={() => this.setState({ error: undefined })}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

```tsx title="src/pages/dashboard.tsx"
import SalesWidget from '../modules/dashboard/SalesWidget';
import StockWidget from '../modules/dashboard/StockWidget';
import WidgetBoundary from '../modules/core/components/WidgetBoundary';

export default function DashboardPage() {
  return (
    <div className="dashboard">
      <WidgetBoundary>
        <SalesWidget />
      </WidgetBoundary>
      <WidgetBoundary>
        <StockWidget />
      </WidgetBoundary>
    </div>
  );
}
```

`AppErrorBoundary`, also exported, is the boundary that `<App>` renders. Don't render it a second time: it also
registers the listener that turns the unhandled rejections into notifications, so each error would be notified twice.

## Related

- [Error callbacks](./error-callbacks.md)
- [Errors](./errors.md)
- [The App component](../application/app.md)
- [Tutorial, step 9: Error handling](../../tutorial/09-error-handling.md#handle-the-errors-of-the-rendering): an
  error page.
