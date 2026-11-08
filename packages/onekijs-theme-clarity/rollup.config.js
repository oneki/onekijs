import commonjs from '@rollup/plugin-commonjs';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import css from 'rollup-plugin-import-css';

import { dtsBundles, styledComponentsInterop, typescriptOptions } from '../../rollup.helpers.mjs';

import packageJson from './package.json' with { type: 'json' };

const config = [
  {
    input: 'src/index.tsx',
    external: [
      '@popperjs/core',
      'immer',
      'query-string',
      'react',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom',
      'react-redux',
      'react-transition-group',
      'redux',
      'redux-saga',
      'reflect-metadata',
      'rfc4648',
      'text-encoding-shim',
      '@popperjs/core',
      'onekijs-framework',
      'onekijs-ui',
      'react-icons',
      'react-virtual',
      'react-virtualized-auto-sizer',
      'react-window',
      'react-window-infinite-loader',
      // 'styled-components' is made external by styledComponentsInterop
      '@clr/city',
    ],
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'clarity',
      },
      {
        file: packageJson.module,
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [styledComponentsInterop(), resolve(), commonjs(), typescript(typescriptOptions()), css() /*, terser()*/],
  },
  {
    input: 'src/next.tsx',
    external: [
      '@popperjs/core',
      'immer',
      'query-string',
      'react',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom',
      'react-redux',
      'react-transition-group',
      'redux',
      'redux-saga',
      'reflect-metadata',
      'rfc4648',
      'text-encoding-shim',
      '@popperjs/core',
      'onekijs-framework',
      'onekijs-ui',
      'react-icons',
      'react-virtual',
      'react-virtualized-auto-sizer',
      'react-window',
      'react-window-infinite-loader',
      // 'styled-components' is made external by styledComponentsInterop
      '@clr/city',
    ],
    output: [
      {
        file: 'dist/next.cjs',
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'clarity-next',
      },
      {
        file: 'dist/next.module.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [styledComponentsInterop(), resolve(), commonjs(), typescript(typescriptOptions()), css() /*, terser()*/],
  },
  ...dtsBundles(['index', 'next']),
];

export default config;
