import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import mockApiPlugin from './mock/viteMockPlugin.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useMock = env.VITE_USE_MOCK === 'true';

  return {
    plugins: [react(), useMock ? mockApiPlugin() : null].filter(Boolean),
    server: {
      port: 5173,
      proxy: useMock
        ? undefined
        : {
            // Only used when VITE_USE_MOCK=false: point /api at the real backend.
            '/api': { target: 'http://localhost:8000', changeOrigin: true },
          },
    },
    preview: { port: 4174 },
    build: { outDir: 'dist', sourcemap: true },
  };
});
