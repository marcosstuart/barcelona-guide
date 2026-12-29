/**
 * Auditoria do «Começar o roteiro»: abre cada página do inventário (scripts/inventario-comecar.ts) num Chrome sem janela,
 * toca no botão, percorre TODAS as telas até a última e confere com a sequência esperada; depois testa visão geral, mapa,
 * pausa, retomada, recarga, «Continuar» a partir da página de origem e recomeço. Inclui roteiros de Minha viagem (1, 2 e 7 dias,
 * poucas e muitas paradas, viagem antiga salva, links antigos e viagem alterada depois de começada).
 *
 * Antes: npm run build && npx vite preview --port 5232 --strictPort
 * Uso:   node scripts/check-comecar.mjs <inventario.json> <saida.json> [tamanhos, ex.: 360x740,390x844,1280x800] [só estas rotas, por vírgula]
 * Sai com código 1 se alguma página falhar ou não carregar.
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [invFile, outFile, sizeArg = '360x740,390x844,1280x800', onlyArg] = process.argv.slice(2)
const root = process.env.RAIZ ?? 'http://localhost:5232/barcelona-guide/'
const inv = JSON.parse(readFileSync(invFile, 'utf8'))
const only = onlyArg ? onlyArg.split(',') : undefined
const sizes = sizeArg.split('x').length ? sizeArg.split(',').map(s => s.split('x').map(Number)) : []
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const fix = JSON.parse(readFileSync(join(import.meta.dirname, '../src/planner/fixtures-antigos.json'), 'utf8'))

const profile = mkdtempSync(join(tmpdir(), 'guia-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const done = () => { try { chrome.kill() } catch { /* já fechou */ } try { rmSync(profile, { recursive: true, force: true }) } catch { /* idem */ } }
process.on('exit', done); process.on('SIGINT', () => process.exit(2)); process.on('SIGTERM', () => process.exit(2))
const port = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]) }); setTimeout(() => no(new Error('O Chrome não abriu.')), 15_000) })
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
const ws = new WebSocket(tab.webSocketDebuggerUrl)
await new Promise(ok => { ws.onopen = ok })
let n = 0, errors = []
const wait = new Map()
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.id) { wait.get(m.id)?.(m.result ?? m.error); wait.delete(m.id) }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text)
}
const send = (method, params = {}) => new Promise(ok => { const id = ++n; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })) })
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value
const sleep = ms => new Promise(r => setTimeout(r, ms))
/** Espera uma condição na página; devolve o valor ou null. */
const until = (expr, ms = 10_000) => ev(`new Promise(ok => { const t0 = Date.now(); const f = () => { let v; try { v = (${expr}) } catch {} if (v) ok(v); else if (Date.now() - t0 > ${ms}) ok(null); else setTimeout(f, 30) }; f() })`)
const origin = new URL(root).origin
// Depois de carregar, a página ainda liga os botões (hidratação): espera o texto de <main> ficar parado por 400 ms.
const open = async path => {
  await send('Page.navigate', { url: root + path })
  const ok = await until(`document.readyState === 'complete' && document.querySelector('main h1, main .run-foot, main [role=status]') && !/^Carregando/.test(document.querySelector('main')?.innerText ?? '') && 1`)
  if (ok) await ev(`new Promise(ok => { let last = '', n = 0; const f = () => { const t = document.querySelector('main')?.innerText ?? ''; n = t === last ? n + 1 : 0; last = t; n >= 4 ? ok(1) : setTimeout(f, 100) }; f() })`)
  return ok
}
/** Toca no botão e espera o roteiro abrir; tenta de novo se a página ainda não tinha ligado o botão. */
const start = async () => { for (let i = 0; i < 4; i++) { await click(BTN); const s = await until(STATE, 2500); if (s) return s } return null }
const fresh = async state => { await send('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage' }); if (state) { await open(''); await ev(`(() => { for (const [k, v] of Object.entries(${JSON.stringify(state)})) localStorage.setItem(k, v) })()`) } }

const BTN = `[...document.querySelectorAll('main button.btn')].find(b => /^(Começar|Continuar|Retomar) o roteiro$/.test(b.textContent.trim()))`
const STATE = `(() => { const f = document.querySelector('.run-foot'); if (!f) return null; const b = document.querySelector('.run-body'), t = b?.innerText ?? ''; if (/Carregando/.test(t)) return null
  return { t: f.querySelector('strong')?.textContent ?? '', c: f.querySelector('span')?.textContent ?? '', kind: b?.dataset.kind ?? '', h1: b?.querySelector('h1')?.textContent ?? '', len: t.length, imgs: b?.querySelectorAll('img').length ?? 0,
    last: f.querySelectorAll('button')[1].disabled, now: document.querySelector('.run-prog')?.getAttribute('aria-valuenow'), where: document.querySelector('.run-top span')?.textContent ?? '', over: document.documentElement.scrollWidth > innerWidth + 1 } })()`
const click = sel => ev(`(() => { const e = ${sel}; if (!e) return false; e.click(); return true })()`)
const byText = (q, re) => `[...document.querySelectorAll(${JSON.stringify(q)})].find(e => ${re}.test(e.textContent.trim()))`
const kindOf = s => s.kind || (/^(Sair de |Voltar para casa$|Dormir em )/.test(s.t) ? 'casa' : 'parada')

/** Percorre uma página do começo ao fim e faz os testes de estado. `want`: telas esperadas. */
async function audit(path, want, state) {
  const t0 = Date.now(), r = { fails: [], notes: [] }, fail = m => { r.fails.push(m); if (process.env.TEMPO) process.stderr.write(`   ${((Date.now() - t0) / 1000).toFixed(1)}s ${m}\n`) }
  errors = []
  await fresh(state)
  if (!(await open(path))) { r.status = 'não carregou'; fail('a página não carregou'); return r }
  if (await ev(`/não está no guia|Página não encontrada/.test((document.querySelector('main h1')?.textContent ?? '') + document.title)`)) { r.status = 'não carregou'; fail('o endereço não existe (página não encontrada)'); return r }
  const b = await ev(`(() => { const b = ${BTN}; if (!b) return null; const q = b.getBoundingClientRect(); return { text: b.textContent.trim(), acts: !!b.closest('.acts, .actions'), y: Math.round(q.top + scrollY), first: q.top < innerHeight * 2, w: Math.round(q.width), h: Math.round(q.height) } })()`)
  r.botao = b
  if (!b) { r.status = 'falha'; fail('sem o botão'); return r }
  if (b.text !== 'Começar o roteiro') fail(`botão diz «${b.text}» sem nada começado`)
  if (!b.acts) fail('botão fora da linha de ações do cabeçalho')
  if (b.h < 44) fail(`botão com ${b.h} px de altura`)
  let s = await start()
  if (!s) { r.status = 'falha'; fail('o botão não abriu o roteiro em andamento'); return r }
  const seen = []
  for (let i = 0; i < 900; i++) {
    seen.push(s)
    if (String(s.now) !== String(i)) fail(`tela ${i + 1}: a barra de progresso diz ${s.now}`)
    if (s.c !== `${i + 1} de ${want.length}`) r.contador = `${s.c} (esperado ${i + 1} de ${want.length})`
    if (s.len < 25) fail(`tela ${i + 1} («${s.t}») vazia`)
    if (s.over) fail(`tela ${i + 1} («${s.t}») com rolagem lateral`)
    if (s.last) break
    const prev = s.c
    await click(`document.querySelectorAll('.run-foot button')[1]`)
    s = await until(`(() => { const s = ${STATE}; return s && s.c !== ${JSON.stringify(prev)} ? s : null })()`)
    if (!s) { fail(`travou depois da tela ${i + 1}`); break }
  }
  r.telas = seen.length; r.esperadas = want.length
  r.primeira = seen[0]?.t; r.ultima = seen.at(-1)?.t
  if (seen.length !== want.length) fail(`percorreu ${seen.length} telas; o inventário prevê ${want.length}`)
  if (seen[0] && seen[0].t !== want[0].t) fail(`primeira tela «${seen[0].t}», esperada «${want[0].t}»`)
  if (seen.at(-1) && seen.at(-1).t !== want.at(-1).t) fail(`última tela «${seen.at(-1).t}», esperada «${want.at(-1).t}»`)
  const got = seen.map(kindOf).join(','), exp = want.map(w => w.k).join(',')
  if (seen.length === want.length && got !== exp) fail('a ordem dos tipos de tela (casa, parada, ponto) difere do inventário')
  const stops = seen.filter(x => kindOf(x) === 'parada').map(x => x.t), wantStops = want.filter(w => w.k === 'parada').map(w => w.t)
  if (stops.join('|') !== wantStops.join('|')) fail(`paradas ${JSON.stringify(stops).slice(0, 160)}; esperadas ${JSON.stringify(wantStops).slice(0, 160)}`)
  const pts = seen.filter(x => kindOf(x) === 'ponto')
  r.pontos = pts.length; r.pontosComFoto = pts.filter(x => x.imgs > 0).length; r.pontosSemTexto = pts.filter(x => x.len < 60 || !x.h1).length
  if (r.pontosSemTexto) fail(`${r.pontosSemTexto} pontos sem título ou sem texto`)
  if (!(await ev(`!!${byText('.run-body button.btn', '/^Encerrar o roteiro$/')}`))) fail('a última tela não tem «Encerrar o roteiro»')

  // Voltar à página de origem com o roteiro no fim: «Continuar» não pode abrir só o final.
  await open(path)
  const again = await ev(`(${BTN})?.textContent.trim() ?? ''`)
  s = await start()
  r.retomaNoFim = s?.c
  if (!s) fail('depois de chegar ao fim, o botão não abre mais o roteiro')
  else if (seen.length > 1 && s.c.startsWith(`${seen.length} de`)) fail(`depois de chegar ao fim, «${again}» abre direto a última tela`)

  // Meio do roteiro
  const mid = Math.min(Math.floor(seen.length / 2), 12)
  for (let i = Number((s?.c ?? '1').split(' ')[0]) - 1; i < mid; i++) { const now = await ev(STATE); if (!now || now.last) break; const prev = now.c; await click(`document.querySelectorAll('.run-foot button')[1]`); await until(`(() => { const s = ${STATE}; return s && s.c !== ${JSON.stringify(prev)} ? s : null })()`) }
  const at = (await ev(STATE))?.c
  // Voltar uma tela e avançar de novo
  await click(`document.querySelectorAll('.run-foot button')[0]`); await sleep(150)
  const back = (await until(STATE))?.c
  if (mid > 0 && back === at) fail('o botão de voltar não volta')
  await click(`document.querySelectorAll('.run-foot button')[1]`); await until(`(() => { const s = ${STATE}; return s && s.c === ${JSON.stringify(at)} ? s : null })()`)
  // Menu de cima
  const tabs = await ev(`[...document.querySelectorAll('.run-nav [role=tab], .run-nav a')].map(e => e.textContent.trim())`)
  r.menu = (tabs ?? []).join(' · ')
  if (!tabs || !['Paradas', 'Visão geral', 'Mapa'].every(t => tabs.includes(t))) fail(`menu de cima incompleto: ${r.menu}`)
  await click(byText('.run-nav [role=tab]', '/^Visão geral$/'))
  const rows = await until(`document.querySelectorAll('.run-over li').length`, 3000)
  if (!rows) fail('visão geral vazia')
  const cur = await ev(`document.querySelectorAll('.run-over [aria-current]').length`)
  if (rows && cur !== 1) fail(`visão geral marca ${cur} linhas como a atual`)
  await click(byText('.run-nav [role=tab]', '/^Mapa$/'))
  if (!(await until(`!!document.querySelector('.run-over .run-map, .run-over p')`, 3000))) fail('mapa vazio')
  await click(byText('.run-nav [role=tab]', '/^Paradas$/'))
  if ((await until(STATE))?.c !== at) fail('depois de ver a visão geral e o mapa, a tela não é a mesma')
  // Pausa e retomada
  await click(`document.querySelector('.run-pause')`)
  if (!(await until(`/Em pausa/.test(document.querySelector('main').innerText)`, 3000))) fail('pausar não mostra a tela de pausa')
  await click(byText('main button.btn', '/^Retomar o roteiro$/'))
  if ((await until(STATE))?.c !== at) fail(`retomar abriu «${(await ev(STATE))?.c}», não «${at}»`)
  // Recarregar a página guarda o lugar
  // O GitHub Pages redireciona o endereço sem barra para o com barra; o servidor de teste não. Recarrega como o site real.
  await send('Page.navigate', { url: (await ev('location.origin + location.pathname.replace(/\\/?$/, "/")')) }); await sleep(200)
  if ((await until(STATE))?.c !== at) fail('recarregar a página perdeu o lugar')
  // «Continuar» na página de origem
  await open(path)
  const cont = await ev(`(${BTN})?.textContent.trim() ?? ''`)
  if (mid > 0 && cont !== 'Continuar o roteiro') fail(`com o roteiro andando, o botão da página diz «${cont}»`)
  if ((await start())?.c !== at) fail(`«${cont}» abriu «${(await ev(STATE))?.c}», não «${at}»`)
  // Pausado: a página de origem diz «Retomar» e volta ao mesmo lugar
  await click(`document.querySelector('.run-pause')`); await until(`/Em pausa/.test(document.querySelector('main').innerText)`, 3000)
  await open(path)
  const ret = await ev(`(${BTN})?.textContent.trim() ?? ''`)
  if (ret !== 'Retomar o roteiro') fail(`em pausa, o botão da página diz «${ret}»`)
  if ((await start())?.c !== at) fail(`«${ret}» abriu «${(await ev(STATE))?.c}», não «${at}»`)
  // Recomeçar
  await click(`document.querySelector('.run-pause')`); await until(`/Em pausa/.test(document.querySelector('main').innerText)`, 3000)
  await click(byText('main button.btn', '/^Recomeçar do início$/'))
  const re = (await until(STATE))?.c
  if (!re?.startsWith('1 de')) fail(`recomeçar abriu «${re}»`)
  if (errors.length) fail(`erro no console: ${errors[0]}`)
  r.status = r.fails.length ? 'falha' : 'ok'
  return r
}

/* Minha viagem: roteiros feitos pelo usuário */
const byId = Object.fromEntries(inv.filter(x => x.tipo.startsWith('ficha ') && x.id.startsWith('lugar/')).map(x => [x.id.slice(6), x]))
const bcn = inv.filter(x => x.tipo === 'ficha Barcelona').map(x => x.id.slice(6))
const tripOf = (id, name, days) => ({ v: 1, id, name, date: '2027-03-01', from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', start: '09:00', lunch: true, days: days.map((d, i) => ({ sleep: 'barcelona', stops: d.map(p => ({ k: `${id}_${p}`, p })) })), out: [], done: {}, edited: 1798377817621 })
const telasOf = days => days.filter(d => d.length).flatMap(d => [{ k: 'casa', t: 'Sair de casa' }, ...d.flatMap(p => byId[p].telas.slice(1, -1)), { k: 'casa', t: 'Voltar para casa' }])
const cut = (a, b) => bcn.slice(a, b)
const dyn = [
  ['um dia, três paradas', 'mvum1', [cut(0, 3)]],
  ['dois dias, 2 e 5 paradas', 'mvdois2', [cut(0, 2), cut(2, 7)]],
  ['sete dias, de 1 a 6 paradas por dia', 'mvsete7', [cut(0, 1), cut(1, 4), cut(4, 10), cut(10, 12), cut(12, 17), cut(17, 18), cut(18, 22)]],
  ['uma parada só', 'mvpouca', [cut(5, 6)]],
  ['um dia com doze paradas', 'mvmuita', [cut(0, 12)]],
  ['viagem antiga salva (formato de dezembro)', fix.saved.id, fix.saved.days.map(d => d.stops.map(s => s.p)), fix.saved],
].map(([nome, id, days, raw]) => ({ nome, id, path: `minha-viagem/viagem?id=${id}`, days, trip: raw ?? tripOf(id, nome, days) }))
const KEY = 'barcelona-guide-viagens'

const out = { quando: new Date().toISOString(), raiz: root, tamanhos: sizes.map(s => s.join('×')), paginas: [], dinamicos: [] }
let bad = 0
for (const [width, height] of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1024 })
  await send('Page.enable'); await send('Runtime.enable')
  const size = `${width}×${height}`
  for (const row of inv) {
    if (only && !only.includes(row.url)) continue
    const r = await audit(`${row.url}/`, row.telas)
    out.paginas.push({ tamanho: size, id: row.id, url: row.url, tipo: row.tipo, nome: row.nome, ...r })
    if (r.status !== 'ok') bad++
    process.stderr.write(`${size} ${row.url}: ${r.status}${r.fails.length ? ` — ${r.fails[0]}` : ''}\n`)
  }
  if (only && !only.includes('viagens')) continue
  for (const d of dyn) {
    const r = await audit(d.path, telasOf(d.days), { [KEY]: JSON.stringify([d.trip]) })
    out.dinamicos.push({ tamanho: size, cenario: d.nome, url: d.path, ...r })
    if (r.status !== 'ok') bad++
    process.stderr.write(`${size} Minha viagem, ${d.nome}: ${r.status}${r.fails.length ? ` — ${r.fails[0]}` : ''}\n`)
  }
  // Links antigos compartilhados: a viagem abre e pode ser começada
  for (const l of fix.links) {
    const r = { fails: [] }
    await fresh(); errors = []
    const ok = await open(`minha-viagem/viagem#d=${l.code}`)
    const has = ok && await until(`!!(${BTN} || ${byText('main button, main a', '/Guardar|Salvar|Ficar com/')})`, 5000)
    if (!ok) r.fails.push('o link antigo não abriu')
    else if (!has) r.fails.push('o link antigo abriu sem botão para começar nem para guardar a viagem')
    r.botao = await ev(`(${BTN})?.textContent.trim() ?? null`)
    if (r.botao) { const s = await start(); const want = telasOf(l.days.map(d => d.filter(p => byId[p]))); r.esperadas = want.length; r.abre = s?.c; if (!s) r.fails.push('o botão do link antigo não abriu o roteiro'); else if (!s.c.endsWith(` de ${want.length}`)) r.fails.push(`o link antigo abriu «${s.c}»; esperadas ${want.length} telas`) }
    if (errors.length) r.fails.push(`erro no console: ${errors[0]}`)
    r.status = r.fails.length ? 'falha' : 'ok'
    out.dinamicos.push({ tamanho: size, cenario: `link antigo «${l.name}»`, url: 'minha-viagem/viagem#d=…', ...r })
    if (r.status !== 'ok') bad++
    process.stderr.write(`${size} link antigo «${l.name}»: ${r.status}${r.fails.length ? ` — ${r.fails[0]}` : ''}\n`)
  }
  // Viagem alterada depois de começada: tirar uma parada não pode quebrar nem apontar para o que já não existe
  {
    const r = { fails: [] }, d = dyn[1]
    await fresh({ [KEY]: JSON.stringify([d.trip]) }); errors = []
    await open(d.path); await start()
    for (let i = 0; i < 4; i++) { const prev = (await ev(STATE))?.c; await click(`document.querySelectorAll('.run-foot button')[1]`); await until(`(() => { const s = ${STATE}; return s && s.c !== ${JSON.stringify(prev)} ? s : null })()`) }
    const less = [d.days[0].slice(0, 1), d.days[1].slice(0, 2)], trip = tripOf(d.id, d.nome, less)
    await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([trip]))})`)
    await open(d.path)
    const s = await start(), want = telasOf(less)
    r.abre = s?.c; r.esperadas = want.length
    if (!s) r.fails.push('depois de alterar a viagem, o botão não abre o roteiro')
    else if (!s.c.endsWith(` de ${want.length}`)) r.fails.push(`depois de alterar a viagem, o roteiro tem «${s.c}»; a viagem nova tem ${want.length} telas`)
    // A posição é a tela (parada e ponto), não o número: tirar a parada anterior não pode mudar onde se está
    const NEXT = `document.querySelectorAll('.run-foot button')[1]`, step = async () => { const prev = (await ev(STATE))?.c; await click(NEXT); return until(`(() => { const s = ${STATE}; return s && s.c !== ${JSON.stringify(prev)} ? s : null })()`) }
    {
      await fresh({ [KEY]: JSON.stringify([d.trip]) }); await open(d.path)
      let x = await start(), stops = 0
      for (let i = 0; i < 60 && x && stops < 2; i++) { x = await step(); if (x?.kind === 'parada') stops++ }
      x = await step(); x = await step()
      const before = x?.t
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf(d.id, d.nome, [d.days[0].slice(1), d.days[1]])]))})`)
      await open(d.path)
      const after = (await start())?.t
      if (!before || after !== before) r.fails.push(`tirar a parada anterior mudou a posição: estava em «${before}», abriu «${after}»`)
      // e acrescentar uma parada num dia anterior também não
      await fresh({ [KEY]: JSON.stringify([d.trip]) }); await open(d.path)
      x = await start()
      for (let i = 0; i < 200 && x && !(x.kind === 'parada' && x.where.startsWith('Dia 2')); i++) x = await step()
      const b2 = x?.t
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf(d.id, d.nome, [[...d.days[0], 'arc-de-triomf'], d.days[1]])]))})`)
      await open(d.path)
      const a2 = (await start())?.t
      if (!b2 || a2 !== b2) r.fails.push(`acrescentar uma parada num dia anterior mudou a posição: estava em «${b2}», abriu «${a2}»`)
    }
    // Viagem que começa hoje abre em «Agora»: o botão tem de estar lá também
    {
      const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
      await fresh({ [KEY]: JSON.stringify([{ ...tripOf('mvhoje1', 'Começa hoje', [['sagrada-familia', 'park-guell'], ['casa-batllo']]), date: hoje }]) })
      await open('minha-viagem/viagem?id=mvhoje1')
      if (!(await until(`!!(${BTN})`, 4000))) r.fails.push('viagem que começa hoje: sem o botão')
    }
    // Museu na viagem: a parada mostra o conteúdo que o guia tem sobre ele
    {
      await fresh({ [KEY]: JSON.stringify([tripOf('mvmuseu1', 'Com museu', [['museu-picasso', 'sagrada-familia']])]) })
      await open('minha-viagem/viagem?id=mvmuseu1')
      let x = await start(); x = x && await step()
      if (!x || !/Picasso/.test(x.h1) || x.len < 400 || !x.imgs) r.fails.push(`museu na viagem: tela pobre («${x?.h1}», ${x?.len} caracteres, ${x?.imgs} imagens)`)
    }
    // Lugar do planejador sem ficha própria: não pode abrir a ficha de outro lugar nem ficar sem nada
    {
      await fresh({ [KEY]: JSON.stringify([tripOf('mvsemficha', 'Sem ficha', [['castell-de-sant-ferran'], ['ribes-de-freser']])]) })
      await open('minha-viagem/viagem?id=mvsemficha')
      let x = await start(); x = x && await step()
      const tela = await ev(`document.querySelector('.run-body')?.innerText ?? ''`)
      if (!x || !/Sant Ferran/.test(x.h1)) r.fails.push(`lugar sem ficha: a parada «Castell de Sant Ferran» abriu «${x?.h1}»`)
      else if (!/Google Maps/.test(tela)) r.fails.push('lugar sem ficha: a parada não tem o caminho no mapa')
      if (x && !x.c.endsWith(' de 6')) r.fails.push(`lugar sem ficha: o roteiro tem «${x.c}», eram esperadas 6 telas`)
    }
    // Dois lugares com a mesma ficha são uma parada só, e «Continuar» volta à mesma tela
    {
      await fresh({ [KEY]: JSON.stringify([tripOf('mvmesma1', 'Mesma ficha', [['peratallada', 'pals', 'sagrada-familia']])]) })
      await open('minha-viagem/viagem?id=mvmesma1')
      let x = await start(); const names = []
      for (let i = 0; i < 80 && x && !x.last; i++) { if (x.kind === 'parada') names.push(x.t); x = await step() }
      if (names.length !== 2) r.fails.push(`mesma ficha: eram esperadas 2 paradas, o roteiro tem ${names.length} (${names.join(', ')})`)
      await open('minha-viagem/viagem?id=mvmesma1'); x = await start()
      for (let i = 0; i < 9 && x; i++) x = await step()
      const here = x?.c
      await open('minha-viagem/viagem?id=mvmesma1'); const again = (await start())?.c
      if (!here || again !== here) r.fails.push(`mesma ficha: estava em «${here}», «Continuar» abriu «${again}»`)
    }
    // Tirar a última parada com o roteiro nela não recomeça o roteiro
    {
      const tres = ['sagrada-familia', 'arc-de-triomf', 'barceloneta']
      await fresh({ [KEY]: JSON.stringify([tripOf('mvultima1', 'Última parada', [tres])]) })
      await open('minha-viagem/viagem?id=mvultima1')
      let x = await start(), stops = 0
      for (let i = 0; i < 80 && x && stops < 3; i++) { x = await step(); if (x?.kind === 'parada') stops++ }
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf('mvultima1', 'Última parada', [tres.slice(0, 2)])]))})`)
      await open('minha-viagem/viagem?id=mvultima1')
      const label = await ev(`(${BTN})?.textContent.trim() ?? ''`), y = await start()
      if (!/Continuar|Retomar/.test(label) || !y || y.kind !== 'parada' || /^1 de/.test(y.c)) r.fails.push(`tirar a última parada: botão «${label}», abriu «${y?.t}» (${y?.c})`)
    }
    // Tirar a parada em que se está leva à seguinte, sem pular nenhuma; viagem apagada tira o atalho do Início
    {
      const tres = ['sagrada-familia', 'arc-de-triomf', 'barceloneta']
      await fresh({ [KEY]: JSON.stringify([tripOf('mvatual1', 'Parada atual', [tres])]) })
      await open('minha-viagem/viagem?id=mvatual1')
      let x = await start()
      for (let i = 0; i < 6 && x; i++) x = await step()
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf('mvatual1', 'Parada atual', [tres.slice(1)])]))})`)
      await open('minha-viagem/viagem?id=mvatual1')
      const y = await start()
      if (!y || !/Arc de Triomf/.test(y.t)) r.fails.push(`tirar a parada atual: devia abrir «Arc de Triomf», abriu «${y?.t}» (${y?.c})`)
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, '[]')`)
      await open('')
      if (await ev(`!!document.querySelector('main a.going')`)) r.fails.push('viagem apagada: o atalho do roteiro continua no Início')
    }
    // Tirar o dia em que se está, na tela de volta, leva à primeira parada do dia seguinte; mesma ficha em dias diferentes não confunde
    {
      const dias = [['sagrada-familia'], ['arc-de-triomf'], ['barceloneta']]
      await fresh({ [KEY]: JSON.stringify([tripOf('mvdia1', 'Tirar o dia', dias)]) })
      await open('minha-viagem/viagem?id=mvdia1')
      let x = await start()
      x = x && await step()
      for (let i = 0; i < 60 && x && x.kind !== 'casa'; i++) x = await step()
      if (!x || x.kind !== 'casa' || x.last) r.fails.push('tirar o dia atual: não cheguei à volta do dia 1')
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf('mvdia1', 'Tirar o dia', dias.slice(1))]))})`)
      await open('minha-viagem/viagem?id=mvdia1')
      let y = await start()
      if (y && y.kind !== 'parada') y = await step()
      if (!y || !/Arc de Triomf/.test(y.t)) r.fails.push(`tirar o dia atual: a parada seguinte devia ser «Arc de Triomf», foi «${y?.t}» (${y?.c})`)
      const pares = [['poblet', 'valls'], ['santes-creus']]
      await fresh({ [KEY]: JSON.stringify([tripOf('mvpar1', 'Mesma ficha, dois dias', pares)]) })
      await open('minha-viagem/viagem?id=mvpar1')
      x = await start()
      for (let i = 0; i < 5 && x; i++) x = await step()
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf('mvpar1', 'Mesma ficha, dois dias', [['valls'], ['santes-creus']])]))})`)
      await open('minha-viagem/viagem?id=mvpar1')
      y = await start()
      if (!y || !/Valls/.test(y.t)) r.fails.push(`mesma ficha em dois dias: tirando Poblet devia abrir «Valls», abriu «${y?.t}» (${y?.c})`)
    }
    // Botões de rua da viagem com o roteiro em andamento: «Mais tarde» (a parada vai para o fim), «Já visitei» e «Pular»
    {
      const put = t => ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([t]))})`)
      const again = async () => { await open('minha-viagem/viagem?id=mvrua1'); return start() }
      await fresh({ [KEY]: JSON.stringify([tripOf('mvrua1', 'Na rua', [['sagrada-familia', 'park-guell', 'arc-de-triomf']])]) })
      await open('minha-viagem/viagem?id=mvrua1')
      let x = await start()
      for (let i = 0; i < 4 && x; i++) x = await step()
      if (!x || !/Sagrada/.test(x.t)) r.fails.push(`botões de rua: não cheguei à Sagrada Família (${x?.t})`)
      const tarde = tripOf('mvrua1', 'Na rua', [['park-guell', 'arc-de-triomf', 'sagrada-familia']])
      await put(tarde); x = await again()
      if (!x || !/Park G/.test(x.t)) r.fails.push(`«Mais tarde»: devia abrir «Park Güell», abriu «${x?.t}» (${x?.c})`)
      x = x && await step()
      await put({ ...tarde, done: { 'mvrua1_park-guell': 'feito' } }); x = await again()
      if (!x || !/Arc de Triomf/.test(x.t)) r.fails.push(`«Já visitei»: devia abrir «Arc de Triomf», abriu «${x?.t}» (${x?.c})`)
      await put(tarde); x = await again()
      if (!x || !/Park G/.test(x.t)) r.fails.push(`desmarcar «Já visitei» depois de continuar: devia voltar a «Park Güell», abriu «${x?.t}» (${x?.c})`)
      await put({ ...tarde, done: { 'mvrua1_park-guell': 'feito' } }); x = await again()
      if (!x || !/Arc de Triomf/.test(x.t)) r.fails.push(`marcar de novo «Já visitei»: devia abrir «Arc de Triomf», abriu «${x?.t}» (${x?.c})`)
      await put({ ...tarde, done: { 'mvrua1_park-guell': 'feito', 'mvrua1_arc-de-triomf': 'pulado' } }); x = await again()
      if (!x || !/Sagrada/.test(x.t) || x.kind !== 'parada') r.fails.push(`«Pular»: devia abrir a ficha da «Sagrada Família», abriu «${x?.t}» (${x?.c})`)
    }
    // O atalho do Início abre o roteiro da viagem como ela é agora
    {
      await fresh({ [KEY]: JSON.stringify([d.trip]) }); await open(d.path)
      let x = await start(), stops = 0
      for (let i = 0; i < 60 && x && stops < 2; i++) { x = await step(); if (x?.kind === 'parada') stops++ }
      const gone = x?.t
      await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify([tripOf(d.id, d.nome, [d.days[0].slice(0, 1), d.days[1]])]))})`)
      await open(''); await click(byText('main a', '/Continuar o roteiro|Retomar o roteiro/'))
      await sleep(1500)
      const y = await until(STATE)
      if (!y || y.t === gone) r.fails.push(`atalho do Início: abriu a parada retirada («${gone}»)`)
    }
    if (errors.length) r.fails.push(`erro no console: ${errors[0]}`)
    r.status = r.fails.length ? 'falha' : 'ok'
    out.dinamicos.push({ tamanho: size, cenario: 'viagem alterada depois de começada, viagem que começa hoje museu, lugar sem ficha e atalho do Início', url: d.path, ...r })
    if (r.status !== 'ok') bad++
    process.stderr.write(`${size} viagem alterada: ${r.status}${r.fails.length ? ` — ${r.fails[0]}` : ''}\n`)
  }
}
writeFileSync(outFile, JSON.stringify(out))
console.log(`${out.paginas.length} auditorias de página e ${out.dinamicos.length} de Minha viagem; ${bad} com falha.`)
ws.close(); done()
process.exit(bad ? 1 : 0)
