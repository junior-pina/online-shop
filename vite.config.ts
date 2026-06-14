import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

const spaFallbackPlugin = (): Plugin => ({
  name: 'online-shop-spa-fallback',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (!req.url) {
        next();
        return;
      }

      const pathname = new URL(req.url, 'http://localhost').pathname;
      const isInternalViteRequest = pathname.startsWith('/@') || pathname.startsWith('/__vite');
      const isSourceRequest = pathname.startsWith('/src/');
      const hasFileExtension = /\.[a-zA-Z0-9]+$/.test(pathname);

      if (!isInternalViteRequest && !isSourceRequest && !hasFileExtension) {
        req.url = '/index.html';
      }

      next();
    });
  },
});

export default defineConfig({
  plugins: [spaFallbackPlugin(), react()],
  server: {
    port: 3000,
    open: false,
  },
  preview: {
    port: 4173,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  },
});
