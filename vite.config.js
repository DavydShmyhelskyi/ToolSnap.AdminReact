import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Другий аргумент — тека з .env-файлами, третій знімає обмеження префіксом VITE_.
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      globals: true,
    },
    server: {
      // Панель і API для браузера — одне походження, тож cookie працює так само,
      // як на одному домені на хостингу.
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'https://localhost:7062',
          changeOrigin: true,
          secure: false, // самопідписаний сертифікат розробки
          rewrite: (path) => path.replace(/^\/api/, ''),
          cookiePathRewrite: { '/auth': '/api/auth' },
        },
      },
    },
  }
})
