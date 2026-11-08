// Rollup helpers shared by the rollup.config.js of the published packages (packages/*)
import dts from 'rollup-plugin-dts';

const watch = !!process.env.ROLLUP_WATCH;

/** Folder where `tsc --emitDeclarationOnly --declarationDir dist/dts` writes the unbundled declarations */
export const DTS_DIR = 'dist/dts';

/**
 * Options of @rollup/plugin-typescript.
 *
 * A build emits the declarations with tsc (see the "build" script of the package) and bundles them with
 * `dtsBundles`, so the plugin doesn't emit them. In watch mode, the plugin keeps emitting the unbundled
 * declarations in dist/ (enough for the bundlers of the monorepo).
 */
export const typescriptOptions = (options = {}) => ({
  tsconfig: './tsconfig.json',
  ...options,
  compilerOptions: watch ? {} : { declaration: false },
});

/**
 * Bundles the declarations of each entry into a single dist/<entry>.d.ts (ESM) and dist/<entry>.d.cts (CommonJS).
 *
 * A single file per entry has no relative import, so it works with every `moduleResolution` of TypeScript,
 * including node16/nodenext that require file extensions in the relative imports of a "type": "module" package.
 * The imports of other packages (react, react-router, onekijs-framework...) stay external.
 *
 * @param entries names of the entries (`index`, `next`...)
 * @param paths rewrites of external specifiers, as `output.paths` of rollup
 */
export const dtsBundles = (entries, paths) =>
  watch
    ? []
    : entries.map((entry) => ({
        input: `${DTS_DIR}/${entry}.d.ts`,
        output: [
          { file: `dist/${entry}.d.ts`, format: 'es', paths },
          { file: `dist/${entry}.d.cts`, format: 'es', paths },
        ],
        plugins: [dts()],
      }));

const STYLED_COMPONENTS_INTEROP = '\0styled-components-interop';

/**
 * styled-components is a CommonJS module flagged with __esModule. When Node imports it from an ES module
 * (SSR, tests...), its default export is `module.exports` and not the `styled` function, so
 * `import styled from 'styled-components'` breaks. Bundlers (Vite, webpack, turbopack) use the ESM build of
 * styled-components or honour __esModule and give `styled` directly.
 *
 * This plugin redirects the imports of 'styled-components' to a module that returns the right default export in
 * both cases. 'styled-components' must not be listed in the `external` option (the plugin marks it as external).
 */
export const styledComponentsInterop = () => ({
  name: 'styled-components-interop',
  resolveId(source, importer) {
    if (source !== 'styled-components') return null;
    if (importer === STYLED_COMPONENTS_INTEROP) return { id: source, external: true };
    return STYLED_COMPONENTS_INTEROP;
  },
  load(id) {
    if (id !== STYLED_COMPONENTS_INTEROP) return null;
    return [
      "import * as sc from 'styled-components';",
      "export * from 'styled-components';",
      'const styled = sc.default && sc.default.__esModule ? sc.default.default : sc.default;',
      'export default styled;',
    ].join('\n');
  },
});
