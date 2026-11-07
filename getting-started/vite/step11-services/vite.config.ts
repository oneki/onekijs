import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // tsDecorators: SWC compiles the decorators of the services (@service, @reducer, @saga)
  plugins: [react({ tsDecorators: true })],
});
