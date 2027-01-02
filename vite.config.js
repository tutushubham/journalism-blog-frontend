import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    // In local development, `npm run dev:api` serves the API on port 5000.
    proxy: { '/api': 'http://localhost:5000' },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
