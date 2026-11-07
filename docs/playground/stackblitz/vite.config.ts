import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  // tsDecorators: the services of Oneki.js are declared with decorators
  plugins: [react({ tsDecorators: true })],
});
