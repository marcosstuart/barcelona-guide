import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// No GitHub Pages o site fica em /<repositório>/; o workflow passa esse caminho em BASE_PATH.
const path = (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '')

export default defineConfig({
  plugins: [react()],
  base: path ? `/${path}/` : '/',
})
