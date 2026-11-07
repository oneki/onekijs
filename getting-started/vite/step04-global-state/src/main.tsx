import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
