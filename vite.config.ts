import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fichas } from './scripts/vite-fichas.ts'

// No GitHub Pages o site fica em /<repositório>/; o workflow passa esse caminho em BASE_PATH.
const path = (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '')

export default defineConfig({
  plugins: [react(), fichas()],
  base: path ? `/${path}/` : '/',
  // scripts/prerender.ts lê o manifesto para pôr em cada página os arquivos de que ela precisa, e depois o apaga.
  build: { manifest: true },
})
