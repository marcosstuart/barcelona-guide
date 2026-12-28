/**
 * Auditoria de leitura e acessibilidade, página a página, num Chrome sem janela: contraste, letra pequena, linha larga demais,
 * imagem sem texto alternativo, foco de teclado invisível, altura da página em telas e a ordem das seções (onde aparece a história).
 * Complementa o check-pages.mjs, que cuida do que quebra o uso.
 *
 * Antes: npm run build && BASE_PATH=/barcelona-guide/ npx vite preview --port 5232 --strictPort
 * Uso:   node scripts/check-ux.mjs [endereço] [rotas, separadas por vírgula; vazio para todas] [tamanhos, padrão 390x844,1440x900] [--secoes]
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = process.argv[2] || 'http://localhost:5232/barcelona-guide/'
const only = process.argv[3] ? process.argv[3].split(',') : undefined
const sizes = (process.argv[4] || '390x844,1440x900').split(',').map(s => s.split('x').map(Number))
const showSections = process.argv.includes('--secoes')
const dist = join(import.meta.dirname, '..', 'dist')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === 'index.html' ? [join(dir, e.name)] : []))
const routes = only ?? walk(dist).filter(f => !/http-equiv="refresh"/.test(readFileSync(f, 'utf8'))).map(f => relative(dist, f).replace(/\/?index\.html$/, '')).sort()

const profile = mkdtempSync(join(tmpdir(), 'guia-ux-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const clean = () => { chrome.kill(); rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
process.on('SIGINT', () => { clean(); process.exit(1) })
const port = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]) }); setTimeout(() => no(new Error('O Chrome não abriu.')), 15_000) })
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise(ok => { ws.onopen = ok })
let n = 0
const wait = new Map()
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { wait.get(m.id)?.(m.result ?? m.error); wait.delete(m.id) } }
const send = (method, params = {}) => new Promise(ok => { const id = ++n; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })) })
const run = async fn => { const r = await send('Runtime.evaluate', { expression: `(${fn})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }

/** Corre dentro da página. */
const inspect = () => {
  const out = [], W = document.documentElement.clientWidth, H = document.documentElement.clientHeight
  const box = e => e.getBoundingClientRect()
  const seen = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box(e).width > 0 && box(e).height > 0
  const name = e => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''}`
  const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 } }
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b) }
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 })
  /** Fundo efetivo; null quando há imagem ou degradê por trás (não dá para medir). */
  const ground = e => {
    const stack = []
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (s.backgroundImage !== 'none' || p.tagName === 'IMG') return null
      const c = rgb(s.backgroundColor)
      if (c.a > 0) { stack.push(c); if (c.a === 1) break }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 }
    for (const c of stack.reverse()) bg = over(c, bg)
    return bg
  }
  const low = new Map(), tiny = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const e = t.parentElement
    if (!t.nodeValue.trim() || !seen(e) || e.closest('.leaflet-container, .sr, .skip, svg, [aria-hidden=true]')) continue
    const s = getComputedStyle(e), size = parseFloat(s.fontSize)
    if (size < 12) tiny.set(name(e), size)
    // Sobre foto: o texto tem sombra ou véu próprio; fica para a inspeção visual.
    if (e.closest('.hero, .cover, .lead-photo, figure')) continue
    const bg = ground(e)
    if (!bg) continue
    const fg = over(rgb(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
    const big = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700)
    if (ratio < (big ? 3 : 4.5)) low.set(name(e), `${ratio.toFixed(2)} (${Math.round(size)} px)`)
  }
  if (low.size) out.push(`contraste baixo: ${[...low].slice(0, 6).map(([k, v]) => `${k} ${v}`).join('; ')}${low.size > 6 ? ` e mais ${low.size - 6}` : ''}`)
  if (tiny.size) out.push(`letra menor que 12 px: ${[...tiny].slice(0, 5).map(([k, v]) => `${k} ${v}`).join('; ')}`)

  const main = document.querySelector('main')
  const noAlt = [...main.querySelectorAll('img:not([alt])')].filter(i => !i.closest('.leaflet-container'))
  if (noAlt.length) out.push(`${noAlt.length} imagens sem atributo alt`)
  if (W >= 1024) {
    const wide = [...main.querySelectorAll('p, li')].filter(p => seen(p) && !p.querySelector(':scope > :is(p, ul, ol, div, h3, fieldset, details)') && p.innerText.length > 200 && box(p).width / parseFloat(getComputedStyle(p).fontSize) > 44)
    if (wide.length) out.push(`linha larga demais (mais de ~90 letras): ${name(wide[0])} ${Math.round(box(wide[0]).width)} px, ${wide.length} parágrafos`)
    const thin = [...main.querySelectorAll('p')].filter(p => seen(p) && p.innerText.length > 200 && box(p).width < 280)
    if (thin.length) out.push(`coluna espremida: ${name(thin[0])} ${Math.round(box(thin[0]).width)} px, ${thin.length} parágrafos`)
  }
  const screens = document.documentElement.scrollHeight / H
  const heads = [...main.querySelectorAll('h2')].filter(seen).map(h => h.innerText.trim().replace(/\s+/g, ' ').slice(0, 28))
  return { out, screens: Math.round(screens * 10) / 10, heads, rail: !!document.querySelector('.rail'), filters: !!main.querySelector('.chips, .filters, [role=search], input[type=search]') }
}
/** O elemento focado pelo teclado mostra algum contorno? */
const focusMark = () => {
  const e = document.activeElement
  if (!e || e === document.body) return null
  // O campo de data leva o foco para as partes de dentro (dia, mês, ano), que o navegador destaca; sem janela, o contorno do campo não é medido direito.
  if (e.type === 'date') return null
  const s = getComputedStyle(e)
  const ok = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== 'none'
  return ok ? null : `${e.tagName.toLowerCase()}${e.type ? `[${e.type}]` : ''}.${typeof e.className === 'string' ? e.className : ''} em .${e.parentElement.className} "${(e.getAttribute('aria-label') || e.labels?.[0]?.innerText || e.innerText || '').trim().slice(0, 30)}"`
}

let bad = 0
const long = []
await send('Page.enable'); await send('Runtime.enable')
for (const [width, height] of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1024 })
  for (const route of routes) {
    await send('Page.navigate', { url: root + (route && route.replace(/\/?(\?|$)/, '/$1')) })
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 100)); if (i > 2 && await run(() => document.readyState === 'complete' && !!document.querySelector('main h1') && !document.querySelector('main .loading'))) break }
    const r = await run(inspect)
    // Foco: trinta toques na tecla Tab a partir do alto.
    const dark = new Set()
    for (let i = 0; i < 30; i++) {
      for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
      const f = await run(focusMark)
      if (f) dark.add(f)
    }
    if (dark.size) r.out.push(`foco de teclado invisível: ${[...dark].slice(0, 4).join('; ')}`)
    if (r.screens > 12) long.push(`${width}  /${route}: ${r.screens} telas; barra das seções: ${r.rail ? 'sim' : 'NÃO'}; filtros: ${r.filters ? 'sim' : 'não'}`)
    if (r.out.length) { bad += r.out.length; console.log(`${width}  /${route}`); r.out.forEach(o => console.log(`      ${o}`)) }
    if (showSections) console.log(`${width}  /${route}  [${r.screens} telas${r.rail ? ', barra' : ''}]  ${r.heads.join(' › ')}`)
  }
}
if (long.length) { console.log('\nPáginas com mais de doze telas de altura:'); long.forEach(l => console.log('  ' + l)) }
console.log(`\n${routes.length} páginas em ${sizes.map(s => s.join('×')).join(', ')}: ${bad} ${bad === 1 ? 'ocorrência' : 'ocorrências'}.`)
ws.close()
await new Promise(ok => { chrome.once('exit', ok); chrome.kill() })
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
process.exit(bad ? 1 : 0)
