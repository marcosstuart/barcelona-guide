/**
 * Percorre todas as páginas publicadas (dist) num Chrome sem janela, em 375×812 e 1280×800, e acusa o que quebra o uso:
 * rolagem lateral, página com seções sem a barra, "Nesta página" fora da primeira tela, item do menu apagado, títulos fora de ordem,
 * toque pequeno, botão sem nome, erro no console e item da barra que leva a um título escondido.
 *
 * Antes: npm run build && npx vite preview --port 5232 --strictPort
 * Uso:   node scripts/check-pages.mjs [endereço, padrão http://localhost:5232/barcelona-guide/] [só estas rotas, separadas por vírgula]
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = process.argv[2] ?? 'http://localhost:5232/barcelona-guide/'
const only = process.argv[3]?.split(',')
const dist = join(import.meta.dirname, '..', 'dist')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
/** Ferramentas, não páginas de leitura: sem barra das seções. */
const tools = /^(mapa|catalunha\/mapa|buscar|minha-viagem\/viagem)$/

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === 'index.html' ? [join(dir, e.name)] : []))
// Os endereços antigos só redirecionam.
const routes = only ?? walk(dist).filter(f => !/http-equiv="refresh"/.test(readFileSync(f, 'utf8'))).map(f => relative(dist, f).replace(/\/?index\.html$/, '')).sort()

const profile = mkdtempSync(join(tmpdir(), 'guia-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const port = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]) }); setTimeout(() => no(new Error('O Chrome não abriu.')), 15_000) })
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise(ok => { ws.onopen = ok })
let n = 0, errors = []
const wait = new Map()
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.id) { wait.get(m.id)?.(m.result ?? m.error); wait.delete(m.id) }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text)
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200))
}
const send = (method, params = {}) => new Promise(ok => { const id = ++n; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })) })
const run = async fn => { const r = await send('Runtime.evaluate', { expression: `(${fn})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }

/** Corre dentro da página. */
const inspect = async () => {
  const out = [], W = innerWidth, H = innerHeight, phone = W < 1024
  const pause = ms => new Promise(r => setTimeout(r, ms))
  const box = e => e.getBoundingClientRect()
  const seen = e => e.checkVisibility({ visibilityProperty: true }) && (() => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 })()
  const label = e => (e.getAttribute('aria-label') || e.innerText || e.className || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
  const main = document.querySelector('main')

  if (document.documentElement.scrollWidth > W) {
    const wide = [...document.querySelectorAll('body *')].find(e => box(e).right > W + 1 && !e.closest('.leaflet-container, .chips'))
    out.push(`rolagem lateral: ${document.documentElement.scrollWidth} px (${wide ? wide.className || wide.tagName : '?'})`)
  }
  const h1 = [...document.querySelectorAll('h1')].filter(e => box(e).width > 0)
  if (h1.length !== 1) out.push(`${h1.length} títulos h1`)
  let last = 0
  for (const h of main.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const l = +h.tagName[1]; if (l > last + 1) { out.push(`título fora de ordem: h${last} → h${l} "${label(h)}"`); break } last = l }

  const sections = [...main.querySelectorAll('h2')].filter(h => box(h).width > 0).length
  const rail = document.querySelector('.rail'), links = [...document.querySelectorAll('.rail-list a')]
  if (sections >= 2 && !rail) out.push(`sem barra das seções (${sections} seções)`)
  if (rail) {
    if (links.length < 2) out.push('barra das seções com um item só')
    const side = box(document.querySelector('.paged-side')), title = box(h1[0])
    if (phone) {
      if (side.bottom > H - 62) out.push(`"Nesta página" fora da primeira tela (${Math.round(side.top)} px)`)
      if (side.top < title.bottom && side.bottom > title.top) out.push('"Nesta página" sobre o título')
    } else if (box(rail).left > W / 3) out.push('a barra não está à esquerda')
    for (const a of links) {
      const id = decodeURIComponent(a.hash.slice(1)), target = document.getElementById(id)
      if (!target) { out.push(`a barra aponta para "${id}", que não existe`); continue }
      a.click()
      await pause(phone ? 60 : 40)
      // No celular, um prato ou uma região abre com a foto: vale o começo do cartão.
      const first = target.querySelector('h2, h3, summary'), head = !first || target.matches('.dish') ? target : first, top = box(head).height > 1 ? box(head).top : box(target).top
      const roof = phone ? box(document.querySelector('.paged-side')).bottom : box(document.querySelector('.top')).bottom
      const end = scrollY + H >= document.documentElement.scrollHeight - 2
      if (top < roof - 1 || (!end && top > H * .5)) out.push(`"${a.innerText}" leva o título a ${Math.round(top)} px (topo ocupado até ${Math.round(roof)})`)
      if (phone && Math.abs(box(document.querySelector('.paged-side')).top - box(document.querySelector('.top')).bottom) > 2) out.push(`a faixa não fica presa ao alto em "${a.innerText}"`)
    }
    scrollTo(0, 0)
  }

  const lit = [...document.querySelectorAll('.top nav a.active, .top .find[aria-current]')]
  if (lit.length !== 1) out.push(`${lit.length} itens acesos no menu`)
  if (document.querySelectorAll('.top nav a').length !== 5) out.push('o menu não tem cinco itens')

  for (const b of document.querySelectorAll('button, a[href], input, select')) if (seen(b) && !b.labels?.length && !(b.getAttribute('aria-label') || b.textContent.trim() || b.title || b.querySelector('img[alt]:not([alt=""])'))) out.push(`sem nome: ${b.outerHTML.slice(0, 80)}`)
  if (phone) {
    const small = new Set()
    for (const b of main.querySelectorAll('button, a[href], summary, select, input:not([type=checkbox]):not([type=radio])')) {
      if (!seen(b) || b.closest('.leaflet-container')) continue
      // Um link dentro de uma frase segue a linha do texto; o cartão inteiro é tocável pelo título.
      if (b.tagName === 'A' && (getComputedStyle(b).display === 'inline' || b.closest('.card h3'))) continue
      const r = box(b)
      if (r.height < 43.5) small.add(`${label(b)} (${Math.round(r.width)}×${Math.round(r.height)})`)
    }
    if (small.size) out.push(`toque com menos de 44 px: ${[...small].slice(0, 5).join('; ')}${small.size > 5 ? ` e mais ${small.size - 5}` : ''}`)
    const edge = [...main.querySelectorAll('p, h1, h2, h3, li, dt, dd, button, summary')].find(e => seen(e) && e.innerText?.trim() && !e.closest('.sr, .leaflet-container, .chips, .sheet, .map-tools') && (box(e).left < 12 || box(e).right > W + 1))
    if (edge) out.push(`colado na borda ou cortado: ${edge.tagName} "${label(edge)}"`)
  }
  return out
}

let bad = 0
await send('Page.enable'); await send('Runtime.enable')
for (const [width, height] of [[375, 812], [1280, 800]]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1024 })
  for (const route of routes) {
    errors = []
    await send('Page.navigate', { url: root + (route && `${route}/`) })
    // Espera a página montar: o título e, nas que só existem no navegador, o conteúdo.
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 100)); if (i > 2 && await run(() => document.readyState === 'complete' && !!document.querySelector('main h1') && !document.querySelector('main .loading') && Object.keys(document.querySelector('#root').firstElementChild ?? {}).some(k => k.startsWith('__react')))) break }
    const out = [...await run(tools.test(route) ? inspect.toString().replace('if (sections >= 2 && !rail)', 'if (false)') : inspect), ...errors.map(e => `erro: ${e}`)]
    if (out.length) { bad += out.length; console.log(`${width}  /${route}`); out.forEach(o => console.log(`      ${o}`)) }
  }
}
console.log(`${routes.length} páginas em 375×812 e 1280×800: ${bad} ${bad === 1 ? 'ocorrência' : 'ocorrências'}.`)
ws.close()
await new Promise(ok => { chrome.once('exit', ok); chrome.kill() })
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
process.exit(bad ? 1 : 0)
