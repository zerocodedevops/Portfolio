// @ts-nocheck
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: 5174,
    strictPort: true,
  },
  base: '/zerodelay/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            // Keep React/Framer together. Split only truly big independent libs.
            if (id.includes('firebase') || id.includes('supabase')) {
              return 'vendor-firebase';
            }
          }
        },
      },
    },
  },
});
