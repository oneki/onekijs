import { App } from 'onekijs';
import { __THEME__ } from '__THEME_PACKAGE__';
import { createRoot } from 'react-dom/client';
import Example from './Example';
import { installMockApi } from './mockApi';

// A fake REST API under /api (users, products, countries), as in the documentation
installMockApi();

createRoot(document.getElementById('root')!).render(
  <App settings={{ server: { baseUrl: '/api' } }}>
    <__THEME__>
      <div style={{ padding: 24 }}>
        <Example />
      </div>
    </__THEME__>
  </App>,
);
