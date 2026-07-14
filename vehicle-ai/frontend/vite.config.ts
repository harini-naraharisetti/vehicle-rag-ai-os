import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/chat': 'http://127.0.0.1:8000',
      '/register': 'http://127.0.0.1:8000',
      '/login': 'http://127.0.0.1:8000',
      '/upload-pdf': 'http://127.0.0.1:8000',
      '/ocr': 'http://127.0.0.1:8000',
      '/voice': 'http://127.0.0.1:8000',
      '/generate-report': 'http://127.0.0.1:8000',
      '/vehicles': 'http://127.0.0.1:8000',
      '/manuals': 'http://127.0.0.1:8000',
      '/reports': 'http://127.0.0.1:8000',
      '/manual': 'http://127.0.0.1:8000'
    }
  }
})
