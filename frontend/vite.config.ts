import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// En développement, /api, /media et /admin sont redirigés vers Django (python manage.py runserver).
export default defineConfig(({ mode }) => {
  const backend = loadEnv(mode, '.', '').VITE_BACKEND_URL || 'http://localhost:8000'
  return {
    plugins: [react()],
    server: { proxy: { '/api': backend, '/media': backend, '/admin': backend } },
  }
})
