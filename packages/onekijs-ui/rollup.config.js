import commonjs from '@rollup/plugin-commonjs';
import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

import { dtsBundles, styledComponentsInterop, typescriptOptions } from '../../rollup.helpers.mjs';

import packageJson from './package.json' with { type: 'json' };

const config = [
  {
    input: 'src/index.ts',
    external: [
      '@popperjs/core',
      '@floating-ui/react',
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
      'react-icons',
      // 'styled-components' is made external by styledComponentsInterop
    ],
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        // honour the __esModule flag of the CommonJS dependencies (styled-components, redux-saga, next/link...)
        interop: 'auto',
        sourcemap: true,
        name: 'onekijs-framework',
      },
      {
        file: packageJson.module,
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [styledComponentsInterop(), resolve(), commonjs(), typescript(typescriptOptions()) /*, terser()*/],
  },
  // styled-components has no "exports" map: node16/nodenext only resolve its subpaths with the file extension
  ...dtsBundles(['index'], { 'styled-components/dist/types': 'styled-components/dist/types.js' }),
];

export default config;
