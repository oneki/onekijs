// esbuild configuration of the runtime of the live examples, shared by the Docusaurus plugin
// (plugins/playground.ts) and the example checker (scripts/check-examples.mjs).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = path.resolve(docsDir, '../packages');

/** Fails with an explicit message when the Oneki packages of the repository are not built */
export const checkPackagesBuilt = () => {
  const missing = ['onekijs-framework', 'onekijs-ui', 'onekijs-theme-clarity'].filter(
    (name) => !fs.existsSync(path.join(packagesDir, name, 'dist')),
  );
  if (missing.length > 0) {
    throw new Error(`The packages ${missing.join(', ')} are not built: run \`npm run build\` at the root of the repository`);
  }
};

// One copy of these packages in the bundle: the Oneki packages are resolved from the monorepo and would
// otherwise import the copy of the monorepo root.
const dedupe = {
  name: 'dedupe',
  setup(build) {
    build.onResolve({ filter: /^(react|react-dom|styled-components)(\/.*)?$/ }, (args) => {
      if (args.pluginData === 'dedupe') return undefined;
      return build.resolve(args.path, { kind: args.kind, resolveDir: docsDir, pluginData: 'dedupe' });
    });
  },
};

/** @returns {import('esbuild').BuildOptions} */
export const esbuildOptions = ({ outdir, dev }) => ({
  entryPoints: [path.join(docsDir, 'playground/runtime.tsx')],
  outdir,
  entryNames: 'runtime',
  assetNames: 'fonts/[name]-[hash]',
  // The Clarity theme imports its font
  loader: { '.woff': 'file', '.woff2': 'file', '.ttf': 'file', '.eot': 'file', '.svg': 'file' },
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: !dev,
  sourcemap: dev,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production') },
  plugins: [dedupe],
  logLevel: 'warning',
});

export const frameHtml = (baseUrl) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Oneki.js playground</title>
    <link rel="stylesheet" href="${baseUrl}playground/runtime.css" />
    <style>html, body { margin: 0; } body { padding: 24px; background: #fff; } #root:empty { min-height: 1px; }</style>
  </head>
  <body>
    <div id="root"></div>
    <script src="${baseUrl}playground/runtime.js"></script>
  </body>
</html>
`;
