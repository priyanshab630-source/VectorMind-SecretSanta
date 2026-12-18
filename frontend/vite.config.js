import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev proxy keeps the browser same-origin, so cookies/headers behave the
// same locally as they do behind API Gateway in production.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
