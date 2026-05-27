import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    minify: false,
    cssCodeSplit: false,
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      treeshake: false,
      output: {
        manualChunks: () => 'app_v7',
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost/victor/ligaprueba',
        changeOrigin: true,
      }
    }
  }
})
