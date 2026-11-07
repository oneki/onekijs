import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

// A fake backend that runs in the browser: a service worker intercepts the requests sent to /api
export const worker = setupWorker(...handlers);
