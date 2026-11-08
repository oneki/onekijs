import commonjs from '@rollup/plugin-commonjs';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

import { dtsBundles, typescriptOptions } from '../../rollup.helpers.mjs';

import packageJson from './package.json' with { type: 'json' };

const config = [
  {
    input: 'src/index.ts',
    external: ['onekijs-framework', 'fs', 'path', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'onekijs-ssr',
      },
      {
        file: packageJson.module,
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [resolve(), commonjs(), typescript(typescriptOptions()) /*, terser()*/],
  },
  ...dtsBundles(['index']),
];

export default config;
