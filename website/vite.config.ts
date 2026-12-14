import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env files are not loaded into process.env while this config is evaluated
  const env = loadEnv(mode, process.cwd())

  if (mode === 'development' && !env.VITE_API_URL) {
    throw new Error('VITE_API_URL is not set in website/.env')
  }

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },

    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: env.VITE_API_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },

    plugins: [react()],
  }
})
