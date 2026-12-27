/**
 * Abre cada página gerada (dist) num Chrome sem janela e lista os pedidos a outros domínios feitos SEM nenhum toque
 * (só se rola a página até o fim, para o que carrega ao aparecer). Só as duas páginas de mapa podem pedir imagens.
 *
 * Antes: npm run build && npx vite preview --port 5242 --strictPort
 * Uso:   node scripts/check-external.mjs [endereço, padrão http://localhost:5242/barcelona-guide/]
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = process.argv[2] ?? 'http://localhost:5242/barcelona-guide/'
const dist = join(import.meta.dirname, '..', 'dist')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const mapPages = /^(mapa|catalunha\/mapa)$/

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === 'index.html' ? [join(dir, e.name)] : []))
// Os endereços antigos só redirecionam.
const routes = walk(dist).filter(f => !/http-equiv="refresh"/.test(readFileSync(f, 'utf8'))).map(f => relative(dist, f).replace(/\/?index\.html$/, '')).sort()

const profile = mkdtempSync(join(tmpdir(), 'guia-ext-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=375,812', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const port = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]) }); setTimeout(() => no(new Error('O Chrome não abriu.')), 15_000) })
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise(ok => { ws.onopen = ok })
let n = 0, asked = []
const wait = new Map(), own = new URL(root).host
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.id) { wait.get(m.id)?.(m.result); wait.delete(m.id) }
  else if (m.method === 'Network.requestWillBeSent') { const u = new URL(m.params.request.url); if (/^(https?|wss?):$/.test(u.protocol) && u.host !== own) asked.push(u.host) }
}
const send = (method, params = {}) => new Promise(ok => { const id = ++n; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })) })
const sleep = ms => new Promise(ok => setTimeout(ok, ms))
await send('Network.enable')
await send('Network.setCacheDisabled', { cacheDisabled: true })
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true })

let total = 0, bad = 0
for (const route of routes) {
  asked = []
  await send('Page.navigate', { url: root + route })
  await sleep(500)
  await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)) } })()` })
  await sleep(500)
  if (!asked.length) continue
  const hosts = Object.entries(asked.reduce((a, h) => ({ ...a, [h]: (a[h] ?? 0) + 1 }), {})).map(([h, c]) => `${h} (${c})`).join(', ')
  const allowed = mapPages.test(route)
  total += asked.length
  if (!allowed) bad++
  console.log(`/${route}: ${hosts}${allowed ? ' — página de mapa, permitido' : ' — NÃO PERMITIDO'}`)
}
console.log(`${routes.length} páginas; ${total} pedidos a outros domínios sem toque; ${bad} páginas fora das duas de mapa com pedidos.`)
chrome.kill()
await sleep(500)
rmSync(profile, { recursive: true, force: true })
process.exit(bad ? 1 : 0)
