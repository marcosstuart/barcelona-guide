import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/source-serif-4'
import './styles.css'
import App from './App'

// Depois de uma nova publicação, os arquivos da versão antiga deixam de existir: recarrega uma vez para pegar a nova.
window.addEventListener('vite:preloadError', e => {
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem('recarregado')) < 30_000) return
    sessionStorage.setItem('recarregado', String(Date.now()))
  } catch { return }
  e.preventDefault()
  location.reload()
})

const root = document.getElementById('root')!
const app = <StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter></StrictMode>
// As páginas publicadas já trazem o texto (scripts/prerender.ts). Com filtros no endereço, a lista gerada não serve: monta de novo.
if (root.firstElementChild && !location.search) hydrateRoot(root, app)
else createRoot(root).render(app)
