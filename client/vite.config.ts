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
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['@mui/material', '@mui/icons-material', 'framer-motion', 'lucide-react'],
          'vendor-charts': ['recharts'],
          'vendor-mermaid': ['mermaid'],
          'vendor-cytoscape': ['cytoscape'],
          'vendor-pdf': ['jspdf', 'html2canvas'],
        }
      }
    }
  }
})
