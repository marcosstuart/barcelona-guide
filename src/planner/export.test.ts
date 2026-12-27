/** Testes da exportação (texto, e-mail, calendário, mapa e PDF). Executar: node src/planner/export.test.ts */
import { registerHooks } from 'node:module'
import { inflateSync } from 'node:zlib'
import type { Mode, Trip } from './types'

/* store.ts e engine.ts importam sem extensão (resolvido pelo Vite); o Node precisa dela. */
registerHooks({ resolve: (spec, ctx, next) => (/^\.\/(engine|store)$/.test(spec) ? next(`${spec}.ts`, ctx) : next(spec, ctx)) })
const e = await import('./engine.ts')
const x = await import('./export.ts')
const s = await import('./store.ts')
const pdf = await import('./pdf.ts')
const g = await import('../gmaps.ts')

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name} ${detail}`) } }

const octets = (l: string) => new TextEncoder().encode(l).length
const unfold = (ics: string) => ics.replace(/\r\n[ \t]/g, '')
const fullUrl = (t: Trip) => `https://exemplo.github.io/barcelona/minha-viagem/viagem#d=${s.encodeTrip(t)}`

function checkAll(tag: string, t: Trip) {
  const p = e.plan(t), url = fullUrl(t)
  const ics = x.tripIcs(t, p, url, new Date('2026-12-26T10:00:00Z'))
  const lines = ics.split('\r\n')
  check(`${tag}: termina em CRLF`, ics.endsWith('\r\n'))
  check(`${tag}: só CRLF`, !/[^\r]\n|\r(?!\n)/.test(ics))
  check(`${tag}: linhas até 75 octetos`, lines.every(l => octets(l) <= 75))
  const stack: string[] = []
  let nested = true
  for (const l of unfold(ics).split('\r\n')) {
    if (l.startsWith('BEGIN:')) stack.push(l.slice(6))
    if (l.startsWith('END:')) nested &&= stack.pop() === l.slice(4)
  }
  check(`${tag}: BEGIN/END casados`, nested && !stack.length)
  for (const must of ['BEGIN:VCALENDAR', 'VERSION:2.0', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'TZID:Europe/Madrid']) check(`${tag}: ${must}`, lines.includes(must))
  check(`${tag}: PRODID e nome`, /^PRODID:/m.test(ics) && /^X-WR-CALNAME:/m.test(ics))
  const events = unfold(ics).split('BEGIN:VEVENT').slice(1).map(b => b.split('END:VEVENT')[0])
  const prop = (ev: string, n: string) => ev.match(new RegExp(`\\r\\n${n}[;:]([^\\r]*)`))?.[1]
  const value = (v = '') => v.slice(v.lastIndexOf(':') + 1)
  check(`${tag}: UIDs únicos`, new Set(events.map(v => prop(v, 'UID'))).size === events.length)
  for (const ev of events) {
    const a = value(prop(ev, 'DTSTART')), b = value(prop(ev, 'DTEND'))
    check(`${tag}: DTSTART < DTEND`, /^\d{8}(T\d{6})?$/.test(a) && a < b, `${a} ${b}`)
    check(`${tag}: DTSTAMP`, prop(ev, 'DTSTAMP') === '20261226T100000Z')
    for (const n of ['SUMMARY', 'LOCATION', 'DESCRIPTION']) {
      const v = prop(ev, n)
      if (v !== undefined) check(`${tag}: escape em ${n}`, !/(?<!\\)(\\\\)*[,;]/.test(v) && !/\\(?![\\;,n])/.test(v.replace(/\\\\/g, '')), v)
    }
    check(`${tag}: sem undefined/NaN`, !/undefined|NaN|\[object/.test(ev))
  }
  const visits = p.days.flatMap(d => d.rows).filter(r => r.type === 'visit' && r.status !== 'pulado')
  check(`${tag}: um evento por visita`, events.filter(v => v.includes('\r\nGEO:')).length === visits.length)
  check(`${tag}: visita sem hora marcada é estimada`, events.filter(v => v.includes('\r\nGEO:')).every(v => /DESCRIPTION:(Hora estimada pelo guia|Hora marcada)/.test(v)))
  check(`${tag}: almoço não vira evento`, !events.some(v => /SUMMARY:Almo/.test(v)))
  check(`${tag}: UIDs estáveis`, x.tripIcs(t, p, url, new Date('2026-12-26T10:00:00Z')) === ics)

  const text = x.tripText(t, p, url)
  for (let i = 1; i <= t.days.length; i++) check(`${tag}: texto tem o dia ${i}`, text.includes(`DIA ${i} · `))
  check(`${tag}: texto tem link e aviso de estimativa`, text.includes(url) && /estimativas/.test(text))
  check(`${tag}: texto sem undefined/NaN`, !/undefined|NaN|\[object/.test(text))

  const draft = x.mailDraft(t, p, url)
  const q = new URLSearchParams(draft.href.slice('mailto:?'.length))
  const body = q.get('body') ?? ''
  check(`${tag}: mailto < 2000`, draft.href.length < 2000, String(draft.href.length))
  check(`${tag}: mailto sem destinatário`, draft.href.startsWith('mailto:?subject='))
  const link = body.match(/https:\/\/\S+#d=[\w-]+/)?.[0]
  check(`${tag}: mailto contém o link`, draft.hasLink && !!link, draft.level)
  const back = link ? s.decodeTrip(link.split('#d=')[1]) : null
  const shape = (v: Trip | null) => JSON.stringify(v && [v.date, v.from, v.to, v.mode, v.pace, v.days.map(d => [d.sleep, d.stops.map(st => [st.p, st.min, st.at, st.fora])])])
  check(`${tag}: link do e-mail abre a mesma viagem`, shape(back) === shape(t))
  console.log(`${tag}: ${events.length} eventos, e-mail ${draft.level} (${draft.href.length}), link completo ${url.length}`)
}

const city = e.places.filter(p => p.bcn).map(p => p.id)
const out = ['girona', 'montserrat', 'tossa-de-mar', 'sitges', 'begur', 'cadaques'].filter(id => e.places.some(p => p.id === id))
for (const mode of ['carro', 'tp'] as Mode[]) {
  for (const days of [1, 3, 10]) {
    const t = e.createTrip({ name: `Teste, com; vírgula \\ e barra ${days}d`, date: '2027-03-27', days, from: 'barcelona', to: 'barcelona', mode, pace: 'equilibrado', places: days === 1 ? city.slice(0, 4) : [...city.slice(0, days * 3), ...out.slice(0, days)] })
    checkAll(`createTrip ${mode} ${days}d`, t)
  }
  for (const n of [1, 3, 10]) {
    const r = e.routes.find(r => r.dias.length === n) ?? [...e.routes].sort((a, b) => Math.abs(a.dias.length - n) - Math.abs(b.dias.length - n))[0]
    checkAll(`fromRoute ${mode} ${r.id} (${r.dias.length}d)`, e.fromRoute(r.id, { date: '2027-10-30', mode }))
  }
}
const facades = e.places.filter(p => p.modo === 'ambos').map(p => p.id).slice(0, 3)
const outsideTrip = e.createTrip({ date: '2027-05-01', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: facades, fora: facades })
checkAll('só por fora', outsideTrip)
check('texto diz só por fora', x.tripText(outsideTrip, e.plan(outsideTrip), fullUrl(outsideTrip)).includes('(só por fora)'))
check('texto traz o custo', x.tripText(outsideTrip, e.plan(outsideTrip), fullUrl(outsideTrip)).includes('Ingressos: '))
checkAll('viagem vazia', e.createTrip({ date: '2027-05-01', days: 2, from: 'barcelona', to: 'girona', mode: 'tp', pace: 'rapido', places: [] }))

// ───── fuso: a regra do VTIMEZONE dá a mesma diferença que o fuso real de Madrid ─────
{
  const lastSunday = (y: number, m: number) => { const d = new Date(Date.UTC(y, m, 0)); return d.getUTCDate() - d.getUTCDay() }
  /** Diferença em horas segundo as regras escritas no arquivo (hora local) */
  const byRule = (y: number, m: number, d: number, h: number) => {
    const n = m * 1e4 + d * 100 + h
    return n >= 3e4 + lastSunday(y, 3) * 100 + 2 && n < 10e4 + lastSunday(y, 10) * 100 + 3 ? 2 : 1
  }
  const real = (y: number, m: number, d: number, h: number, off: number) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).format(new Date(Date.UTC(y, m - 1, d, h - off)))
  const two = (n: number) => String(n).padStart(2, '0')
  for (const y of [2026, 2027, 2028]) for (const [m, d] of [[1, 10], [3, lastSunday(y, 3) - 1], [3, lastSunday(y, 3)], [3, lastSunday(y, 3) + 1], [7, 1], [10, lastSunday(y, 10) - 1], [10, lastSunday(y, 10)], [11, 1], [12, 25]])
    check('ics: horário de verão', real(y, m, d, 9, byRule(y, m, d, 9)) === `${two(d)}/${two(m)}/${y}, 09`, `${y}-${m}-${d}`)
  const t = e.createTrip({ date: '2027-03-27', days: 2, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: city.slice(0, 4) })
  const ics = x.tripIcs(t, e.plan(t), fullUrl(t))
  check('ics: VTIMEZONE completo', ['BEGIN:DAYLIGHT', 'BEGIN:STANDARD', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU'].every(l => ics.includes(l)))
  check('ics: DTSTART e DTEND com fuso', (ics.match(/DTSTART;TZID=Europe\/Madrid:/g) ?? []).length === (ics.match(/DTEND;TZID=Europe\/Madrid:/g) ?? []).length && !/DT(START|END):\d{8}T\d{6}\r/.test(ics.split('END:VTIMEZONE')[1]))
}
// dia inteiro, duração e identificadores
{
  const t = e.createTrip({ date: '2027-12-31', days: 2, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: [] })
  t.days[0].sleep = 'girona'; t.days[1].stops = [{ k: 'a1', p: 'girona', min: 90 }]
  const ics = unfold(x.tripIcs(t, e.plan(t), fullUrl(t)))
  check('ics: dormida é evento de dia inteiro e vira o ano', ics.includes('DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101'))
  const ev = ics.split('BEGIN:VEVENT').find(v => v.includes(`UID:${t.id}-a1@`))!
  const [a, b] = ['DTSTART', 'DTEND'].map(k => ev.match(new RegExp(`${k};TZID=Europe/Madrid:\\d{8}T(\\d\\d)(\\d\\d)`))!.slice(1).map(Number))
  check('ics: a duração do evento é a da visita', b[0] * 60 + b[1] - a[0] * 60 - a[1] === 90, `${a} ${b}`)
  const code = s.encodeTrip(t), uids = (v: Trip) => x.tripIcs({ ...v, id: 'fixo' }, e.plan(v), 'https://exemplo.org/').match(/UID:.*/g)!.join()
  check('ics: o mesmo link dá os mesmos UIDs', uids(s.decodeTrip(code)!) === uids(s.decodeTrip(code)!))
}
// texto completo: custos com o que fica de fora
{
  const t = e.createTrip({ date: '2027-03-10', days: 2, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: ['sagrada-familia', 'girona'] })
  const text = x.tripText(t, e.plan(t), fullUrl(t))
  check('texto: custo é "a partir de" e diz o que falta', /Ingressos: a partir de .* sem contar .*opciona/.test(text) && /Opcionais pagos, fora da conta:/.test(text) && text.includes('Fora da conta: '))
}
// e-mail de viagem longa cabe e leva o link
{
  const t = e.createTrip({ date: '2027-03-10', days: 21, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'rapido', places: e.places.slice(0, 50).map(p => p.id) }), d = x.mailDraft(t, e.plan(t), fullUrl(t))
  check('e-mail: 21 dias e 50 lugares', d.href.length < 2000 && d.hasLink, `${d.href.length} ${d.level}`)
  checkAll('viagem longa', t)
}

// ───── texto e corpo do e-mail ─────
{
  check('horas do guia', x.clock('Aberto 09:30–18:00, das 05:20-23:00, às 13:00') === 'Aberto 9h30–18h, das 5h20–23h, às 13h')
  const t = e.fromRoute('uma-semana-sem-carro', { date: '2027-05-11', mode: 'tp' }), p = e.plan(t), url = fullUrl(t), text = x.tripText(t, p, url)
  check('texto: abre com título, datas e resumo', text.startsWith(`${t.name}\n11 a 17 de maio de 2027\n7 dias · `), text.slice(0, 120))
  check('texto: nenhuma hora com dois pontos', !/\b\d{1,2}:\d\d\b/.test(text.replace(/https:\S+/g, '')))
  check('texto: colunas alinhadas', text.split(/\nDIA /).slice(1).every(d => d.split(/\n\n\n/)[0].trimEnd().split('\n\n').slice(1).every(b => b.split('\n').every(l => /^(\d{1,2}h(\d\d)? {1,5}| {7})\S/.test(l) && /\S/.test(l[7])))))
  check('texto: nunca mais de duas linhas em branco', !/\n{4}/.test(text))
  const body = x.mailBody(t, p, url)
  check('e-mail: um bloco por dia, link e anexos', (body.match(/^DIA \d/gm) ?? []).length === 7 && body.includes(url) && ['PDF', 'KML', 'ICS'].every(f => new RegExp(`^${f}: `, 'm').test(body)))
  check('e-mail: só cita o que vai anexado', !/KML|ICS/.test(x.mailBody(t, p, url, { kml: false, ics: false })))
  const range = (date: string, days: number) => x.tripHead(e.createTrip({ date, days, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'rapido', places: [] })).dates
  check('datas', range('2027-05-01', 1) === '1 de maio de 2027' && range('2027-04-30', 2) === '30 de abril a 1 de maio de 2027' && range('2027-12-31', 2) === '31 de dezembro de 2027 a 1 de janeiro de 2028', range('2027-04-30', 2))
  const files = [x.icsFile(t, p, url), g.kmlFile(t.name, x.mapDays(t, p), 'https://exemplo.org/')]
  check('arquivos: nome, tipo e conteúdo', files[0].name === 'uma-semana-sem-carro.ics' && files[0].type.startsWith('text/calendar') && files[1].name === 'uma-semana-sem-carro.kml' && (await files[0].text()).startsWith('BEGIN:VCALENDAR') && (await files[1].text()).includes('Sagrada Família'))
}

// ───── PDF ─────
/** O texto de cada folha, lido do próprio arquivo. */
async function pages(file: File) {
  const raw = Buffer.from(await file.arrayBuffer()), src = raw.toString('latin1'), out: string[] = []
  for (const m of src.matchAll(/\/Length (\d+)[^>]*>>\s*stream\r?\n/g)) {
    const from = m.index + m[0].length, ops = inflateSync(raw.subarray(from, from + +m[1])).toString('latin1')
    out.push([...ops.matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)].map(t => new TextDecoder('windows-1252').decode(Buffer.from(t[1].replace(/\\(.)/g, '$1'), 'latin1'))).join('\n'))
  }
  return { src, count: (src.match(/\/Type \/Page\b(?!s)/g) ?? []).length, text: out }
}
{
  check('pdf: troca o que a fonte não tem', pdf.winAnsi('A → B ≈ 3, col·legi, «çãõ» 4 € 😀ő') === 'A › B cerca de  3, col·legi, «çãõ» 4 € o', pdf.winAnsi('A → B ≈ 3, col·legi, «çãõ» 4 € 😀ő'))
  const flat = (v: string) => pdf.winAnsi(x.clock(v)).replace(/\s+/g, '')
  const trips = [
    e.fromRoute('uma-semana-sem-carro', { date: '2027-05-11', mode: 'tp' }), e.fromRoute('costa-brava-inteira', { date: '2027-07-12', mode: 'carro' }), outsideTrip,
    e.createTrip({ name: `Família & amigos (${'x'.repeat(60)}) 😀`, date: '2027-03-27', days: 12, from: 'barcelona', to: 'girona', mode: 'carro', pace: 'rapido', places: e.places.slice(0, 45).map(p => p.id) }),
    e.createTrip({ date: '2027-05-01', days: 2, from: 'barcelona', to: 'girona', mode: 'tp', pace: 'rapido', places: [] }),
  ]
  for (const t of trips) {
    const p = e.plan(t), url = fullUrl(t), file = await pdf.tripPdf(t, p, url), doc = await pages(file), all = flat(doc.text.join('')), tag = `pdf ${t.name.slice(0, 20)}`
    check(`${tag}: é um PDF com nome`, doc.src.startsWith('%PDF-') && file.type === 'application/pdf' && file.name.endsWith('.pdf'))
    check(`${tag}: uma folha de texto por página, numeradas`, doc.text.length === doc.count && doc.text.every((v, i) => v.includes(`Página ${i + 1} de ${doc.count}`)), `${doc.text.length} ${doc.count}`)
    check(`${tag}: mais de uma página quando é longa`, t.days.length < 5 || doc.count > 1, String(doc.count))
    check(`${tag}: todos os dias`, p.days.every(d => all.includes(flat(`DIA ${d.i + 1}${d.label[0].toUpperCase()}${d.label.slice(1)}`))))
    const visits = p.days.flatMap(d => x.liveVisits(d))
    check(`${tag}: todas as paradas, com ingresso`, visits.every(r => all.includes(flat(r.place.nome)) && (r.fora || all.includes(flat(`Ingresso: ${r.cost.text}`)))))
    // hora, nome e ingresso da mesma parada ficam na mesma folha
    check(`${tag}: nenhuma parada cortada`, visits.every(r => doc.text.some(v => { const q = flat(v), i = q.indexOf(flat(`${r.start}–${r.end} ${r.place.nome}`)); return i >= 0 && (r.fora || q.indexOf(flat(`Ingresso: ${r.cost.text}`), i) > i) })))
    check(`${tag}: link da viagem`, doc.src.includes(url))
    check(`${tag}: sem undefined, NaN ou hora com dois pontos`, !/undefined|NaN|\[object/.test(all) && !/\b\d{1,2}:\d\d\b/.test(doc.text.join('\n')))
    console.log(`${tag}: ${doc.count} páginas, ${Math.round(file.size / 1024)} KB`)
  }
}

// ───── armazenamento ─────
{
  const KEY = 'barcelona-guide-viagens', box = new Map<string, string>()
  let mode: 'ok' | 'cheio' | 'bloqueado' = 'ok'
  const stub = {
    getItem: (k: string) => { if (mode === 'bloqueado') throw new Error('SecurityError'); return box.get(k) ?? null },
    setItem: (k: string, v: string) => { if (mode === 'cheio') throw Object.assign(new Error('x'), { name: 'QuotaExceededError' }); if (mode === 'bloqueado') throw new Error('SecurityError'); box.set(k, v) },
  }
  Object.defineProperty(globalThis, 'localStorage', { value: stub, configurable: true })
  const v1 = { v: 1, id: 'velha', name: 'Antiga', date: '2027-03-10', from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', start: '09:00', lunch: true, days: [{ sleep: 'barcelona', stops: Array.from({ length: 30 }, (_, i) => ({ k: `k${i}`, p: e.places[i].id })) }], out: [{ p: 'girona', why: 'Dia removido.' }], done: { k0: 'feito' }, edited: 1 }
  box.set(KEY, JSON.stringify([v1, { v: 9, id: 'futura', coisa: 1 }]))
  const fresh = await import(`./store.ts?teste` as string) as typeof s
  const list = fresh.listTrips()
  check('guardar: viagem antiga continua legível, com todas as paradas', list.length === 1 && list[0].days[0].stops.length === 30 && list[0].done.k0 === 'feito', JSON.stringify(list).slice(0, 200))
  fresh.saveTrip({ ...list[0], name: 'Mudada' })
  const saved = JSON.parse(box.get(KEY)!)
  check('guardar: entrada de versão futura não é apagada', saved.length === 2 && saved.some((v: any) => v.id === 'futura') && saved.some((v: any) => v.name === 'Mudada'))
  check('guardar: sem problema', fresh.storeProblem() === null)
  mode = 'cheio'; fresh.saveTrip({ ...list[0], name: 'Só em memória' })
  check('guardar: cheio é avisado e a viagem segue em memória', fresh.storeProblem() === 'cheio' && fresh.listTrips()[0].name === 'Só em memória')
  mode = 'bloqueado'; fresh.saveTrip({ ...list[0], name: 'Bloqueado' })
  check('guardar: bloqueado é avisado', fresh.storeProblem() === 'indisponivel')
  mode = 'ok'; fresh.saveTrip({ ...list[0], name: 'Voltou' })
  check('guardar: o aviso some quando volta a guardar', fresh.storeProblem() === null && box.get(KEY)!.includes('Voltou'))
  const old = Buffer.from(JSON.stringify({ ...v1, id: undefined, done: undefined })).toString('base64url')
  check('link: formato antigo continua abrindo', s.decodeTrip(old)?.name === 'Antiga' && s.decodeTrip(old)?.days[0].stops.length === 30)
}

// ───── correções do teste de uso ─────
{
  const t0 = e.fromRoute('primeiro-fim-de-semana', { date: '2027-05-11', mode: 'tp' }), first = t0.days[0].stops[0], second = t0.days[0].stops[1]
  const t = e.patchTrip(e.mark(e.mark(t0, first.k, 'feito'), second.k, 'pulado'), { people: 3 }), p = e.plan(t), text = x.tripText(t, p, fullUrl(t))
  check('texto: marca o que foi feito', new RegExp(`${e.placeOf(first.p).nome.replace(/[()]/g, '\\$&')}, .*\\(feito\\)`).test(text))
  check('texto: a pulada não tem hora', text.includes(`(pulada) ${e.placeOf(second.p).nome}`))
  check('texto: lugar livre com atração paga não é "grátis"', !/Gòtic\), .*\n.*grátis/.test(text) && /entrada livre, com atrações pagas dentro/.test(text))
  check('texto: total para o grupo', /Para 3 adultos: a partir de \d/.test(text) && /por adulto/.test(text))
  check('texto: transporte público fala de passagens', /Fora da conta: passagens/.test(text))
  const car = e.fromRoute('costa-brava-inteira', { date: '2027-07-12', mode: 'carro' }), cp = e.plan(car), ct = x.tripText(car, cp, fullUrl(car))
  check('texto: carro diz combustível, pedágio e estacionamento', /Fora da conta: combustível, pedágio, estacionamento/.test(ct))
  for (const tr of [t0, car, e.createTrip({ date: '2027-05-11', days: 4, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['barri-gotic', 'el-born', 'gracia', 'montserrat', 'sitges', 'montjuic'] })]) {
    const pl = e.plan(tr), days = x.tripText(tr, pl, fullUrl(tr)).split(/\nDIA /).slice(1)
    check('texto: almoço em todos os dias que o têm', pl.days.every((d, i) => d.rows.filter(r => r.type === 'lunch').length === 0 || /almoço|lanche|piquenique/i.test(days[i])))
    check('texto: atividades do roteiro entram', pl.days.every((d, i) => d.rows.every(r => r.type !== 'act' || days[i].includes(x.clock(x.actLine(r.text, r.min))))))
  }
  // cartão do roteiro e viagem copiada: a mesma conta
  const tickets = JSON.parse((await import('node:fs')).readFileSync(new URL('../data/route-tickets.json', import.meta.url), 'utf8')) as Record<string, string[]>
  const paid = JSON.parse((await import('node:fs')).readFileSync(new URL('../data/paid-inside.json', import.meta.url), 'utf8')), mainPrice = (id: string) => paid[id].find((x: any) => x.principal).adulto as number
  const page = await import('../cost.ts')
  {
    // os três dias da casa: os cartões e a página contam o que a viagem copiada visita, com a Pedrera, Sant Pau e Santa Maria del Mar por fora
    const { itineraries } = await import('../data/itineraries.ts'), v = itineraries.flatMap(d => d.stops.filter(s => s.visit !== 'exterior' && s.kind === 'principal').map(s => ({ id: s.placeId, both: s.visit === 'ambos', ...(s.fora ? { out: true } : {}) })))
    const cost = e.plan(e.fromRoute('barcelona-em-tres-dias', { date: '2027-05-11' })).cost
    check('custo: três dias, cartão e viagem com o mesmo número', page.tickets(v).max === cost.eur, `${page.tickets(v).max} × ${cost.eur}`)
  }
  for (const r of e.routes) {
    // o texto do cartão e o da página, com o mesmo número da viagem copiada (data de preço-base)
    const cost = e.plan(e.fromRoute(r.id, { date: '2027-05-11' })).cost, v = page.routeVisits(r.id), num = (t: string) => (/a partir de|Ingressos?:? \d/i.test(t) || /\d €/.test(t) ? +(t.match(/(\d+(?:,\d+)?) €/)?.[1] ?? '0').replace(',', '.') : 0)
    if (v) {
      if (cost.eur) for (const [where, text] of [['cartão', page.ticketShort(v)], ['página', page.ticketLong(v)]]) check(`custo: ${where} e viagem com o mesmo número`, Math.abs(num(text) - cost.eur) < 0.01, `${r.id}: "${text}" × ${e.costText(cost)}`)
      else check('custo: sem ingresso certo, o cartão não promete total', num(page.ticketShort(v)) === 0 && (!/^Ingressos/.test(page.ticketShort(v)) || cost.unknown > 0), `${r.id}: "${page.ticketShort(v)}" × ${e.costText(cost)}`)
    }
    // cada atração principal entra na conta de um dia só
    if (v) for (const m of v.filter(y => y.main)) check('custo: a principal conta só no dia da visita', r.dias.filter((_, i) => page.tickets(page.dayStops(r.id, [m.id], i + 1)).counted.length).length === 1 && page.tickets(page.dayStops(r.id, [m.id], (m.day ?? 0) + 1)).options.every(o => !o.principal), `${r.id} ${m.id}`)
    check('custo: nunca "total desconhecido"', !/desconhecido/.test(e.costText(cost)), e.costText(cost))
    const listed = (tickets[r.id] ?? []).reduce((n, v) => n + (v[0] === '-' ? 0 : v[0] === '+' ? mainPrice(v.slice(1).split('#')[0]) : e.ticket(v).eur ?? 0), 0), copy = e.plan(e.fromRoute(r.id, { date: '2027-05-11' })).cost.eur
    check('custo: cartão e viagem copiada dão o mesmo', Math.abs(listed - copy) < 0.01, `${r.id}: ${listed} × ${copy}`)
  }
}

// ───── rodada 3: conselho do dia e trecho sem ligação ─────
{
  const t = e.fromRoute('barcelona-em-tres-dias', { date: '2027-05-11' }), p = e.plan(t), text = x.tripText(t, p, fullUrl(t)), flat = (v: string) => pdf.winAnsi(x.clock(v)).replace(/\s+/g, '')
  const advice = t.days.map((_, i) => e.dayAdvice(t, i)!), body = x.mailBody(t, p, fullUrl(t)), doc = flat((await pages(await pdf.tripPdf(t, p, fullUrl(t)))).text.join(''))
  check('conselho: no texto, no corpo do e-mail e no PDF, nos três dias', advice.length === 3 && advice.every(a => a && text.includes(`Conselho do roteiro: ${x.clock(a)}`) && body.includes(x.clock(a)) && doc.includes(flat(`Conselho do roteiro: ${a}`))))
  check('conselho: cada um no seu dia', text.split(/\nDIA /).slice(1).every((d, i) => d.includes(x.clock(advice[i]))))
  const lost = e.addStop(e.createTrip({ date: '2027-07-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [] }), 'santa-pau', 0), lp = e.plan(lost)
  const lt = x.tripText(lost, lp, fullUrl(lost)), ld = flat((await pages(await pdf.tripPdf(lost, lp, fullUrl(lost)))).text.join(''))
  check('sem ligação: o texto e o PDF dizem-no', /Trecho sem ligação conhecida: /.test(lt) && !/Deslocamento/.test(lt) && ld.includes(flat('Trecho sem ligação conhecida:')) && !ld.includes('Deslocamento'), lt.slice(0, 400))
  check('sem conselho, sem linha', !/Conselho/.test(lt))
  const up = { ...t, antes: structuredClone(t) }
  check('link: não leva a versão anterior guardada', s.encodeTrip(up) === s.encodeTrip(t))
  checkAll('museus', e.createTrip({ date: '2027-05-11', days: 2, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['museu-picasso', 'museu-cosmocaixa', 'museu-tapies', 'gracia'] }))
}

console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
