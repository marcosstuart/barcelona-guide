/**
 * Percorre todas as páginas publicadas (dist) num Chrome sem janela, em cinco tamanhos (375×812, 390×844, 430×932, 1280×800 e 1440×900), e acusa o que quebra o uso:
 * rolagem lateral, página com seções sem a barra, "Nesta página" fora da primeira tela, item do menu apagado, títulos fora de ordem,
 * toque pequeno, botão sem nome, erro no console, item da barra que leva a um título escondido,
 * título cortado com reticências, elemento que sai da tela, imagem quebrada ou deformada e link interno (página ou trecho) que não existe.
 *
 * Antes: npm run build && npx vite preview --port 5232 --strictPort
 * Uso:   node scripts/check-pages.mjs [endereço, padrão http://localhost:5232/barcelona-guide/] [só estas rotas, separadas por vírgula; vazio para todas] [só estes tamanhos, ex.: 390x844,1440x900]
 *
 * Uma viagem ou favoritos salvos: ESTADO=arquivo.json (o localStorage, chave e texto) e a rota com ?id=…
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = process.argv[2] ?? 'http://localhost:5232/barcelona-guide/'
const only = process.argv[3] ? process.argv[3].split(',') : undefined
const sizes = (process.argv[4] ?? '375x812,390x844,430x932,1280x800,1440x900').split(',').map(s => s.split('x').map(Number))
const dist = join(import.meta.dirname, '..', 'dist')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
/** O Início e as ferramentas, que não são páginas de leitura: sem barra das seções. */
const tools = /^(|mapa|catalunha\/mapa|buscar|minha-viagem\/viagem|andamento|onde-comer)$/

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
  // Não innerWidth: no celular emulado ele cresce com o que transborda, e o defeito some.
  const out = [], W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, phone = W < 1024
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
  // Desenho do mock: as listas e Minha viagem não têm barra de seções; nas páginas com abas de seção, o celular também não.
  const plain = !!document.querySelector('.lp, .opts, .hm-hero, .ag-list, .ag-ficha'), hidden = !!rail && box(document.querySelector('.paged-side')).height === 0
  if (sections >= 2 && !rail && !plain) out.push(`sem barra das seções (${sections} seções)`)
  if (rail && !hidden) {
    if (links.length < 2) out.push('barra das seções com um item só')
    const side = box(document.querySelector('.paged-side')), title = box(h1[0])
    if (phone) {
      if (side.top < title.bottom && side.bottom > title.top) out.push('"Nesta página" sobre o título')
    } else if (box(rail).left > W / 3) out.push('a barra não está à esquerda')
    for (const a of links) {
      const id = decodeURIComponent(a.hash.slice(1))
      let target = document.getElementById(id)
      if (!target) { out.push(`a barra aponta para "${id}", que não existe`); continue }
      a.click()
      await pause(phone ? 60 : 40)
      // Tocar na barra pode trocar a seção por outra (Nova viagem abre o formulário).
      if (!target.isConnected) target = document.getElementById(id)
      // No celular, um prato ou uma região abre com a foto: vale o começo do cartão.
      const first = target.querySelector('h2, h3, summary'), head = !first || target.matches('.dish') ? target : first, top = box(head).height > 1 ? box(head).top : box(target).top
      const roof = phone ? box(document.querySelector('.paged-side')).bottom : box(document.querySelector('.top')).bottom
      const end = scrollY + H >= document.documentElement.scrollHeight - 2
      if (top < roof - 1 || (!end && top > H * .5)) out.push(`"${a.innerText}" leva o título a ${Math.round(top)} px (topo ocupado até ${Math.round(roof)})`)
      if (phone && Math.abs(box(document.querySelector('.paged-side')).top - box(document.querySelector('.top')).bottom) > 12) out.push(`a faixa não fica presa ao alto em "${a.innerText}"`)
    }
    scrollTo(0, 0)
  }

  const lit = [...document.querySelectorAll('.top nav a.active, .top .find[aria-current]')]
  // O Início e as páginas práticas não pertencem a nenhuma das seis seções: a marca, no alto, leva ao Início.
  const free = /^\/[^/]+\/(chegar|dicas|creditos|ver)?\/?$/.test(location.pathname) || !!document.querySelector('main h1')?.innerText.startsWith('Esta rua')
  if (lit.length > 1 || (lit.length === 0 && !free)) out.push(`${lit.length} itens acesos no menu`)
  if (document.querySelectorAll('.top nav a').length !== 6) out.push('o menu não tem seis itens')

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
    const edge = [...main.querySelectorAll('p, h1, h2, h3, li, dt, dd, button, summary')].find(e => seen(e) && e.innerText?.trim() && !e.closest('.sr, .leaflet-container, .chips, .ag-days, .ag-next, .ag-rail, .mv-tabs, .sheet, .map-tools, .rail-list, .seg, .run-nav, .lp-cats-in, .lp-quick') && (box(e).left < 12 || box(e).right > W + 1))
    if (edge) out.push(`colado na borda ou cortado: ${edge.tagName} "${label(edge)}"`)
  }

  // Título cortado com reticências (uma linha ou várias).
  const cut = [...document.querySelectorAll('main :is(h1, h2, h3, h4, h5, .goes strong, .door-text strong, summary strong), .top a, .foot a')].filter(e => {
    if (!seen(e)) return false
    const s = getComputedStyle(e)
    return (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) || (s.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1)
  })
  if (cut.length) out.push(`título cortado: ${cut.slice(0, 3).map(label).join('; ')}${cut.length > 3 ? ` e mais ${cut.length - 3}` : ''}`)

  // Sai da tela, fora do que rola de lado por desenho e do mapa.
  const rolls = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false }
  const off = [...document.querySelectorAll('body *')].find(e => (box(e).right > W + 1 || box(e).left < -1) && seen(e) && !e.closest('.leaflet-container, .sr, .skip, svg') && !rolls(e))
  if (off) out.push(`sai da tela: ${off.tagName}.${off.className} "${label(off)}"`)

  // Imagens: carrega todas (também as de baixo) e compara a proporção natural com a caixa.
  const imgs = [...main.querySelectorAll('img')].filter(i => !i.closest('.leaflet-container'))
  imgs.forEach(i => { i.loading = 'eager' })
  await Promise.race([Promise.all(imgs.map(i => i.decode().catch(() => {}))), pause(8000)])
  const broken = imgs.filter(i => i.complete && !i.naturalWidth)
  if (broken.length) out.push(`imagem quebrada: ${broken.slice(0, 3).map(i => i.currentSrc.split('/').pop()).join('; ')}`)
  const bent = imgs.filter(i => i.naturalWidth && seen(i) && getComputedStyle(i).objectFit === 'fill' && Math.abs(box(i).width / box(i).height / (i.naturalWidth / i.naturalHeight) - 1) > .06)
  if (bent.length) out.push(`imagem deformada: ${bent.slice(0, 3).map(i => i.currentSrc.split('/').pop()).join('; ')}`)
  return out
}

/** Endereços internos citados na página e os trechos (id) que ela tem. */
const gather = () => ({ ids: [...document.querySelectorAll('[id]')].map(e => e.id), links: [...document.querySelectorAll('a[href]')].filter(a => a.origin === location.origin).map(a => decodeURIComponent(a.pathname) + decodeURIComponent(a.hash)) })
const ids = new Map(), cited = new Map()

let bad = 0
await send('Page.enable'); await send('Runtime.enable')
if (process.env.ESTADO) await send('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.origin === ${JSON.stringify(new URL(root).origin)}) for (const [k, v] of Object.entries(${readFileSync(process.env.ESTADO, 'utf8')})) localStorage.setItem(k, v)` })
for (const [width, height] of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1024 })
  for (const route of routes) {
    errors = []
    await send('Page.navigate', { url: root + (route && route.replace(/\/?(\?|$)/, '/$1')) })
    // Espera a página montar: o título e, nas que só existem no navegador, o conteúdo.
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 100)); if (i > 2 && await run(() => document.readyState === 'complete' && !!document.querySelector('main h1') && !document.querySelector('main .loading') && Object.keys(document.querySelector('#root').firstElementChild ?? {}).some(k => k.startsWith('__react')))) break }
    const out = [...await run(tools.test(route.split('?')[0]) ? inspect.toString().replace('if (sections >= 2 && !rail && !plain)', 'if (false)') : inspect), ...errors.map(e => `erro: ${e}`)]
    if (!ids.has(route)) { const g = await run(gather); ids.set(route, new Set(g.ids)); for (const l of g.links) if (!cited.has(l)) cited.set(l, route) }
    if (out.length) { bad += out.length; console.log(`${width}  /${route}`); out.forEach(o => console.log(`      ${o}`)) }
  }
}
// Links internos: a página existe em dist e, se foi visitada, tem o trecho pedido.
const base = new URL(root).pathname
let links = 0
for (const [link, from] of cited) {
  const [path, hash] = link.split('#')
  const to = path.slice(base.length).replace(/\/$/, ''), file = join(dist, to)
  links++
  const why = !path.startsWith(base) ? 'fora do site' : !(existsSync(join(file, 'index.html')) || (to && existsSync(file) && statSync(file).isFile())) ? 'página que não existe' : hash && !hash.includes('=') && ids.has(to) && !ids.get(to).has(hash) ? 'trecho que não existe' : ''
  if (why) { bad++; console.log(`link  /${from} → ${link}: ${why}`) }
}
console.log(`${routes.length} páginas em ${sizes.map(s => s.join('×')).join(', ')}; ${links} links internos: ${bad} ${bad === 1 ? 'ocorrência' : 'ocorrências'}.`)
ws.close()
await new Promise(ok => { chrome.once('exit', ok); chrome.kill() })
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
process.exit(bad ? 1 : 0)
