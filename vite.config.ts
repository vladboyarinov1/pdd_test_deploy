import path from 'node:path';
import { fileURLToPath } from 'url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      crypto: 'crypto-browserify',
      immer: path.resolve(__dirname, 'node_modules/immer/dist/immer.mjs')
    }
  },
  optimizeDeps: {
    include: ['immer']
  },
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        exportType: 'default',
        ref: true,
        svgo: false,
        titleProp: true
      },
      include: '**/*.svg'
    })
  ],
  server: {
    host: true,
    allowedHosts: ['1213d2f53e90.ngrok-free.app']
  }
});
