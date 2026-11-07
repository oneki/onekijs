import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { usePrismTheme } from '@docusaurus/theme-common';
import CodeBlock from '@theme-original/CodeBlock';
import CodeEditor from './CodeEditor';
import styles from './styles.module.css';

export type PlaygroundTheme = 'clarity' | 'tailwind';

const THEMES: { value: PlaygroundTheme; label: string }[] = [
  { value: 'clarity', label: 'Clarity' },
  { value: 'tailwind', label: 'Tailwind' },
];
const THEME_STORAGE_KEY = 'oneki-playground-theme';
const THEME_EVENT = 'oneki-playground-theme';

type PlaygroundOptions = {
  /** Minimal height of the preview, in pixels */
  height?: number;
  /** Theme forced for this example (the theme selector is hidden) */
  theme?: PlaygroundTheme;
  /** The editor is collapsed by default */
  collapsed?: boolean;
};

/** Parses the options of the code fence: ```tsx live height=400 theme=tailwind collapsed */
const parseMetastring = (metastring = ''): PlaygroundOptions => {
  const options: PlaygroundOptions = {};
  metastring.split(/\s+/).forEach((token) => {
    const [key, value] = token.split('=');
    if (key === 'height' && value) options.height = parseInt(value, 10);
    if (key === 'theme' && value) options.theme = value as PlaygroundTheme;
    if (key === 'collapsed') options.collapsed = true;
  });
  return options;
};

const readStoredTheme = (): PlaygroundTheme => {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (THEMES.some((t) => t.value === value)) return value as PlaygroundTheme;
  } catch {
    // storage not available: default theme
  }
  return 'clarity';
};

/** The theme chosen by the reader applies to every example of the site */
const useSharedTheme = (): [PlaygroundTheme, (theme: PlaygroundTheme) => void] => {
  const [theme, setTheme] = useState<PlaygroundTheme>(readStoredTheme);
  useEffect(() => {
    const listener = (e: Event) => setTheme((e as CustomEvent<PlaygroundTheme>).detail);
    window.addEventListener(THEME_EVENT, listener);
    return () => window.removeEventListener(THEME_EVENT, listener);
  }, []);
  const changeTheme = useCallback((value: PlaygroundTheme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // storage not available: the choice is not remembered
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: value }));
  }, []);
  return [theme, changeTheme];
};

/** The example as a module: a single JSX expression is wrapped in a component (as the runtime does) */
const toModule = (code: string): string =>
  /^\s*export\s+default\s/m.test(code)
    ? `${code.trim()}\n`
    : `export default function Example() {\n  return (\n${code.trim().replace(/;$/, '')}\n  );\n}\n`;

/** Opens the example in a new StackBlitz project (Vite + Oneki.js + the fake API of the playground) */
const openInStackBlitz = async (templateUrl: string, code: string, theme: PlaygroundTheme) => {
  const template: Record<string, string> = await (await fetch(templateUrl)).json();
  const [themeComponent, themePackage] =
    theme === 'tailwind' ? ['TailwindTheme', 'onekijs-ui'] : ['ClarityTheme', 'onekijs-theme-clarity'];
  const files = {
    ...template,
    'src/main.tsx': template['src/main.tsx']
      .replaceAll('__THEME__', themeComponent)
      .replace('__THEME_PACKAGE__', themePackage),
    'src/Example.tsx': toModule(code),
  };
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://stackblitz.com/run?file=src/Example.tsx';
  form.target = '_blank';
  const fields: Record<string, string> = {
    'project[title]': 'Oneki.js example',
    'project[description]': `Example of the Oneki.js documentation (${window.location.href})`,
    'project[template]': 'node',
  };
  Object.entries(files).forEach(([file, content]) => (fields[`project[files][${file}]`] = content));
  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });
  document.body.appendChild(form);
  form.submit();
  form.remove();
};

const LivePlayground = ({ initialCode, options }: { initialCode: string; options: PlaygroundOptions }) => {
  const frameUrl = useBaseUrl('/playground/frame.html');
  const stackblitzUrl = useBaseUrl('/playground/stackblitz.json');
  const prismTheme = usePrismTheme();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [code, setCode] = useState(initialCode);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const [height, setHeight] = useState<number>();
  const [showCode, setShowCode] = useState(!options.collapsed);
  const [copied, setCopied] = useState(false);
  const [sharedTheme, setSharedTheme] = useSharedTheme();
  const theme = options.theme ?? sharedTheme;

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow || event.data?.source !== 'oneki-playground') return;
      const data = event.data;
      if (data.type === 'ready') setReady(true);
      if (data.type === 'error') setError(data.message);
      if (data.type === 'rendered') setError(undefined);
      if (data.type === 'resize') setHeight(data.height);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);

  // The preview is refreshed shortly after the reader stops typing
  useEffect(() => {
    if (!ready) return;
    const timeout = setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage({ source: 'oneki-playground-host', type: 'render', code, theme }, '*');
    }, 250);
    return () => clearTimeout(timeout);
  }, [code, theme, ready]);

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className={styles.playground}>
      <div className={styles.preview}>
        <iframe
          ref={iframeRef}
          src={frameUrl}
          title="Live example"
          className={styles.frame}
          style={{ height: Math.max(height ?? 0, options.height ?? 0) || undefined }}
        />
        {!ready && <div className={styles.loading}>Loading the example…</div>}
      </div>
      {error && (
        <pre className={styles.error} role="alert">
          {error}
        </pre>
      )}
      <div className={styles.toolbar}>
        <span className={styles.badge}>Live example</span>
        <div className={styles.actions}>
          {!options.theme && (
            <label className={styles.themeSelect}>
              Theme
              <select value={theme} onChange={(e) => setSharedTheme(e.target.value as PlaygroundTheme)}>
                {THEMES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="button" className={styles.action} onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            className={styles.action}
            onClick={() => setCode(initialCode)}
            disabled={code === initialCode}
          >
            Reset
          </button>
          <button
            type="button"
            className={styles.action}
            title="Open this example in a new StackBlitz project"
            onClick={() => openInStackBlitz(stackblitzUrl, code, theme)}
          >
            StackBlitz
          </button>
          <button type="button" className={styles.action} onClick={() => setShowCode(!showCode)}>
            {showCode ? 'Hide code' : 'Show code'}
          </button>
        </div>
      </div>
      {showCode && (
        <div className={styles.editor}>
          <CodeEditor code={code} language="tsx" theme={prismTheme} onChange={setCode} />
        </div>
      )}
    </div>
  );
};

type PlaygroundProps = {
  children: ReactNode;
  metastring?: string;
  className?: string;
};

/**
 * An editable example rendered live with the Oneki packages. Written in Markdown as a code fence:
 *
 * ```tsx live
 * import { Button } from 'onekijs-ui';
 *
 * export default function Example() {
 *   return <Button kind="primary">Click me</Button>;
 * }
 * ```
 *
 * The page rendered on the server (and read by search engines and LLMs) shows the code as a regular
 * code block.
 */
export default function Playground({ children, metastring, className }: PlaygroundProps): ReactNode {
  const code = String(children).replace(/\n$/, '');
  const options = parseMetastring(metastring);
  return (
    <BrowserOnly
      fallback={
        <CodeBlock className={className ?? 'language-tsx'} metastring={metastring}>
          {code}
        </CodeBlock>
      }
    >
      {() => <LivePlayground initialCode={code} options={options} />}
    </BrowserOnly>
  );
}
