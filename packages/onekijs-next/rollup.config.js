import commonjs from '@rollup/plugin-commonjs';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

import { dtsBundles, typescriptOptions } from '../../rollup.helpers.mjs';

import packageJson from './package.json' with { type: 'json' };

const config = [
  {
    input: 'src/index.ts',
    external: [
      'react',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom',
      'onekijs-framework',
      'regenerator-runtime',
      'next',
      'next/navigation',
      'next/link',
      'react-transition-group',
    ],
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'onekijs-next',
      },
      {
        file: packageJson.module,
        format: 'esm',
        // next has no "exports" map: Node only resolves its subpaths with the file extension in an ES module
        paths: { 'next/link': 'next/link.js', 'next/navigation': 'next/navigation.js' },
        sourcemap: true,
      },
    ],
    plugins: [resolve(), commonjs(), typescript(typescriptOptions()) /*, terser()*/],
  },
  ...dtsBundles(['index']),
];

export default config;
