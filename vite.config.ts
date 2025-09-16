import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      include: ['buffer', 'crypto', 'stream', 'util']
    })
  ],
  optimizeDeps: {
    exclude: ['lucide-react']
  },
  assetsInclude: ['**/*.gltf', '**/*.bin', '**/*.jpg', '**/*.png', '**/*.mp3'],
  publicDir: 'public',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    fs: {
      strict: false,
      allow: ['..']
    },
    host: "0.0.0.0",
    port: 5173,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  },
  css: {
    postcss: './postcss.config.js',
  }
});