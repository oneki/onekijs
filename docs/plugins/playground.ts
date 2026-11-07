import fs from 'fs';
import path from 'path';
import * as esbuild from 'esbuild';
import type { LoadContext, Plugin } from '@docusaurus/types';

const docsDir = path.resolve(__dirname, '..');
const outDir = path.join(docsDir, 'static/playground');
const packagesDir = path.resolve(docsDir, '../packages');

// One copy of these packages in the bundle: the Oneki packages are resolved from the monorepo and would
// otherwise import the copy of the monorepo root.
const singletons = /^(react|react-dom|styled-components)(\/.*)?$/;

const dedupe: esbuild.Plugin = {
  name: 'dedupe',
  setup(build) {
    build.onResolve({ filter: singletons }, (args) => {
      if (args.pluginData === 'dedupe') return undefined;
      return build.resolve(args.path, { kind: args.kind, resolveDir: docsDir, pluginData: 'dedupe' });
    });
  },
};

const frameHtml = (baseUrl: string) => `<!doctype html>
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

let watcher: esbuild.BuildContext | undefined;

/**
 * Bundles the runtime of the live examples (playground/runtime.tsx) into static/playground, next to the
 * page that hosts it in an iframe. Rebuilt on change by `docusaurus start`.
 *
 * The runtime imports the Oneki packages of this repository (packages/<name>/dist): the examples always run
 * the code of the current branch.
 */
export default function playground(context: LoadContext): Plugin {
  const missing = ['onekijs-framework', 'onekijs-ui', 'onekijs-theme-clarity'].filter(
    (name) => !fs.existsSync(path.join(packagesDir, name, 'dist')),
  );
  if (missing.length > 0) {
    throw new Error(`The packages ${missing.join(', ')} are not built: run \`npm run build\` at the root of the repository`);
  }
  return {
    name: 'oneki-playground',
    async loadContent() {
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'frame.html'), frameHtml(context.baseUrl));
      const dev = process.env.NODE_ENV !== 'production';
      const options: esbuild.BuildOptions = {
        entryPoints: [path.join(docsDir, 'playground/runtime.tsx')],
        outdir: outDir,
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
        logOverride: { 'package.json': 'silent' },
      };
      if (!dev) {
        await esbuild.build(options);
      } else if (!watcher) {
        watcher = await esbuild.context(options);
        await watcher.rebuild();
        await watcher.watch();
      }
    },
  };
}
