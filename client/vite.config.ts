import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'lucide-react', 'recharts']
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2500,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        // Keep only the framework in a long-lived vendor chunk. Heavy optional
        // libraries (mermaid, recharts, cytoscape, jspdf/html2canvas) are left
        // to Rollup so they stay in lazy chunks and are never preloaded on
        // every page. Grouping them manually also dragged their shared
        // transitive dependencies into eagerly imported chunks.
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('/node_modules/')) return undefined;
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run\/router)\//.test(normalized)) {
            return 'vendor-react';
          }
          return undefined;
        }
      }
    }
  }
})
