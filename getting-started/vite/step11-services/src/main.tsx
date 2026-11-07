import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorPage from './components/ErrorPage';
import { worker } from './mocks/browser';
import AppRoutes from './routes';
import settings from './settings';

// Starts the fake backend before the application sends its first request
await worker.start({ onUnhandledRequest: 'bypass' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App settings={settings} ErrorBoundaryComponent={ErrorPage}>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
