import fs from 'fs';
import path from 'path';
import * as esbuild from 'esbuild';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { checkPackagesBuilt, docsDir, esbuildOptions, frameHtml } from './playground-esbuild.mjs';

const outDir = path.join(docsDir, 'static/playground');

let watcher: esbuild.BuildContext | undefined;

/**
 * The files of the Vite project opened by the "Open in StackBlitz" button of an example (playground/stackblitz),
 * with the fake API of the playground. The page adds src/Example.tsx and sets the theme.
 */
const stackblitzTemplate = (): Record<string, string> => {
  const templateDir = path.join(docsDir, 'playground/stackblitz');
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else files[path.relative(templateDir, file)] = fs.readFileSync(file, 'utf8');
    }
  };
  walk(templateDir);
  // In an application, everything of the framework is imported from onekijs
  files['src/mockApi.ts'] = fs
    .readFileSync(path.join(docsDir, 'playground/mockApi.ts'), 'utf8')
    .replace("from 'onekijs-framework'", "from 'onekijs'");
  return files;
};

/**
 * Bundles the runtime of the live examples (playground/runtime.tsx) into static/playground, next to the
 * page that hosts it in an iframe. Rebuilt on change by `docusaurus start`.
 *
 * The runtime imports the Oneki packages of this repository (packages/<name>/dist): the examples always run
 * the code of the current branch.
 */
export default function playground(context: LoadContext): Plugin {
  checkPackagesBuilt();
  return {
    name: 'oneki-playground',
    async loadContent() {
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'frame.html'), frameHtml(context.baseUrl));
      fs.writeFileSync(path.join(outDir, 'stackblitz.json'), JSON.stringify(stackblitzTemplate()));
      // NODE_ENV is not yet set when the content is loaded by `docusaurus build`
      const dev = process.env.NODE_ENV !== 'production' && !process.argv.includes('build');
      const options = esbuildOptions({ outdir: outDir, dev });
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
