import { defineConfig } from 'vite';
export default defineConfig({ build: { target: 'es2022', assetsInlineLimit: 0, assetsDir: 'recursos', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', '404.html'] } } });
