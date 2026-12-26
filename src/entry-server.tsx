import { StrictMode } from 'react'
import { StaticRouter } from 'react-router-dom'
import { prerender } from 'react-dom/static'
import App from './App'

/** O mesmo que main.tsx monta no navegador, em HTML. Só é usado por scripts/prerender.ts. */
export async function render(path: string): Promise<string> {
  const errors: unknown[] = []
  const base = import.meta.env.BASE_URL
  const { prelude } = await prerender(<StrictMode><StaticRouter basename={base} location={base + path}><App /></StaticRouter></StrictMode>, {
    // Tudo no lugar, sem scripts embutidos: a política de conteúdo do site não os deixaria correr.
    progressiveChunkSize: Infinity,
    onError: e => { errors.push(e) },
  })
  const html = await new Response(prelude).text()
  if (errors.length) throw errors[0]
  return html
}
