import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    // The prerender bundle (vite build --ssr → dist-ssr/) is a build tool,
    // never deployed: it needs no copy of public/.
    copyPublicDir: !isSsrBuild,
  },
}));
