import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two pages: the landing page and the app demo
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        demo: resolve(import.meta.dirname, 'demo.html')
      }
    }
  }
});
