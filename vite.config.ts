import { defineConfig } from 'vite';

/** The gallery only. Apps build the source themselves. */
export default defineConfig({
  root: 'gallery',
  base: './',
  server: { host: '127.0.0.1', port: 4750, strictPort: true },
  preview: { host: '127.0.0.1', port: 4751, strictPort: true },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
});
