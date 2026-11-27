import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replace(/\\/g, '/');
          if (/\/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(path)) return 'motion';
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(path)) return 'react-vendor';
          if (path.includes('/node_modules/react-icons/')) return 'icons';
          if (path.includes('/node_modules/sweetalert2/')) return 'alerts';
        }
      }
    }
  }
});
