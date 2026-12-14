
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/eke-foundation/',
  plugins: [
    react(),
    tailwindcss(),
  ],
})
