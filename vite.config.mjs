import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  plugins: [react()],
  envPrefix: 'REACT_APP_VERSION',
  resolve: {
    alias: [
      {
        find: /^leaflet-draw$/,
        replacement: fileURLToPath(new URL('./src/leaflet-draw-compat.js', import.meta.url)),
      },
    ],
  },
  server: {
    port: 3000,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
});
