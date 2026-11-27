import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (mode === 'production' && !env.VITE_API_URL?.trim()) {
    throw new Error('VITE_API_URL must be set for production builds');
  }

  return {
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
  };
});
