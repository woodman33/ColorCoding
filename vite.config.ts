import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    strictPort: true,
    host: '0.0.0.0',
    open: false,
    watch: {
      ignored: [
        '**/excalidraw/**',
        '**/dist/**',
        '**/node_modules/**',
        '**/.frolic-*',
      ],
    },
    fs: {
      deny: ['excalidraw/**'],
    },
  },
  define: {
    'process.env.IS_PREACT': JSON.stringify('false'),
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  optimizeDeps: {
    entries: ['index.html', 'src/**/*.{ts,tsx}'],
    include: ['@excalidraw/excalidraw', 'matter-js', 'react', 'react-dom', 'lucide-react'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
});
