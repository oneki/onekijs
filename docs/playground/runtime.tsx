/**
 * Runtime of the live examples. It is bundled by esbuild (see plugins/playground.ts) and loaded in an
 * iframe (static/playground/frame.html) so the examples run in their own window: the global styles of a
 * theme and the components that portal into `document.body` (Modal, Dropdown, Tooltip, ...) stay
 * isolated from the documentation page.
 *
 * Protocol (window.postMessage):
 * - frame -> page: { type: 'ready' } | { type: 'error', message } | { type: 'rendered' } | { type: 'resize', height }
 * - page -> frame: { type: 'render', code, theme }
 */
import 'reflect-metadata';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client';
import * as styledComponents from 'styled-components';
import { transform } from 'sucrase';
import * as framework from 'onekijs-framework';
import * as ui from 'onekijs-ui';
import * as clarity from 'onekijs-theme-clarity';
import { installMockApi } from './mockApi';

// Modules that an example can import. `onekijs` (the Vite flavour) is served by the framework: the
// router part of `onekijs` is not available in the playground, which uses an in-memory router.
const modules: Record<string, unknown> = {
  react: React,
  'react-dom': ReactDOM,
  'styled-components': styledComponents,
  'onekijs-framework': framework,
  onekijs: framework,
  'onekijs-ui': ui,
  'onekijs-theme-clarity': clarity,
};

// BaseTheme is not offered: it has no palette and is meant to build other themes
const themes: Record<string, React.ComponentType<{ children?: React.ReactNode }>> = {
  clarity: clarity.ClarityTheme,
  tailwind: ui.TailwindTheme,
};

const post = (message: Record<string, unknown>) => window.parent.postMessage({ source: 'oneki-playground', ...message }, '*');

const requireModule = (name: string): unknown => {
  // Flagged as ES modules so `import x from '...'` gets the default export (sucrase interop)
  if (name in modules) return { __esModule: true, ...(modules[name] as object) };
  throw new Error(`Cannot import "${name}": only ${Object.keys(modules).join(', ')} are available in the playground`);
};

/** Compiles the code of an example (a TSX module with a default export, or a single JSX expression). */
const compile = (code: string): React.ComponentType => {
  const source = /^\s*export\s+default\s/m.test(code)
    ? code
    : `export default function Example() {\n  return (\n${code.trim().replace(/;$/, '')}\n  );\n}`;
  const js = transform(source, {
    transforms: ['typescript', 'jsx', 'imports'],
    jsxRuntime: 'classic',
    production: true,
  }).code;
  const exports: { default?: React.ComponentType } = {};
  new Function('React', 'require', 'exports', 'module', js)(React, requireModule, exports, { exports });
  if (typeof exports.default !== 'function') {
    throw new Error('The example must export a React component: `export default function Example() { ... }`');
  }
  return exports.default;
};

class ErrorBoundary extends React.Component<{ children?: React.ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    post({ type: 'error', message: error.message });
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

const Rendered: React.FC = () => {
  React.useEffect(() => post({ type: 'rendered' }), []);
  return null;
};

const Preview: React.FC<{ Example: React.ComponentType; theme: string; version: number }> = ({
  Example,
  theme,
  version,
}) => {
  const router = React.useMemo(() => new framework.LocalRouter(), []);
  const Theme = themes[theme] ?? themes.clarity;
  return (
    <framework.AppState router={router} settings={{ server: { baseUrl: '/api' } }}>
      <Theme>
        <ErrorBoundary key={version}>
          <Example />
          <Rendered />
        </ErrorBoundary>
      </Theme>
    </framework.AppState>
  );
};

installMockApi();

const root = createRoot(document.getElementById('root') as HTMLElement);
let version = 0;
let currentTheme: string | undefined;
let themeVersion = 0;

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.source !== 'oneki-playground-host' || data.type !== 'render') return;
  let Example: React.ComponentType;
  try {
    Example = compile(data.code);
  } catch (e) {
    post({ type: 'error', message: (e as Error).message });
    return;
  }
  version++;
  // A theme change remounts the whole tree (the global styles of a theme are not removed otherwise)
  if (data.theme !== currentTheme) {
    currentTheme = data.theme;
    themeVersion++;
  }
  root.render(<Preview key={themeVersion} Example={Example} theme={data.theme} version={version} />);
});

new ResizeObserver(() => {
  post({ type: 'resize', height: Math.ceil(document.documentElement.getBoundingClientRect().height) });
}).observe(document.documentElement);

post({ type: 'ready' });
