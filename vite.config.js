// vite.config.js
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_BACKEND_URL || 'http://localhost:8080'

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      port: 5173,
      proxy: {
        '/api/urls/live': {
          target,
          changeOrigin: true,
          secure: false,
          timeout: 0,
          proxyTimeout: 0,
        },
        '/api': {
          target,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})