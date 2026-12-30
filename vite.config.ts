import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-push-sw-dev',
      configureServer(server) {
        server.middlewares.use('/push-sw.js', (_req, res) => {
          const swPath = path.resolve(__dirname, 'public/sw.js')
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
          res.end(fs.readFileSync(swPath, 'utf-8'))
        })
      },
    },
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 800,
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => !dep.includes('vendor-pdf') && !dep.includes('vendor-xlsx'));
      },
    },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vite-preload',
              test: /preload-helper/,
              priority: 100,
              minSize: 0,
            },
            {
              name: 'vendor-mui',
              test: /[\\/]node_modules[\\/](@mui|@emotion)[\\/]/,
              priority: 50,
            },
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|@reduxjs|react-redux|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'vendor-pdf',
              test: /[\\/]node_modules[\\/](jspdf|html2canvas|jspdf-autotable)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-xlsx',
              test: /[\\/]node_modules[\\/]xlsx[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-icons',
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-common',
              test: /[\\/]node_modules[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
