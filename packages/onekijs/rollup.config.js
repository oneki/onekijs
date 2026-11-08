import commonjs from '@rollup/plugin-commonjs';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

import { dtsBundles, typescriptOptions } from '../../rollup.helpers.mjs';

import packageJson from './package.json' with { type: 'json' };

// const packageJson = require('./package.json');

const config = [
  {
    input: 'src/index.ts',
    external: [
      'react',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom',
      'onekijs-framework',
      'react-router',
      'history',
      'react-transition-group',
    ],
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'onekijs',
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
