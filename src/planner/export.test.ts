/** Testes da exportação (e-mail e calendário). Executar: node src/planner/export.test.ts */
import { registerHooks } from 'node:module'
import type { Mode, Trip } from './types'

/* store.ts e engine.ts importam sem extensão (resolvido pelo Vite); o Node precisa dela. */
registerHooks({ resolve: (spec, ctx, next) => (/^\.\/(engine|store)$/.test(spec) ? next(`${spec}.ts`, ctx) : next(spec, ctx)) })
const e = await import('./engine.ts')
const x = await import('./export.ts')
const s = await import('./store.ts')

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
  check('texto: custo é "a partir de" e diz o que falta', /Ingressos: a partir de .* sem contar .*opciona/.test(text) && /Opcionais pagos, fora da conta:/.test(text) && text.includes(e.costOutside))
}
// e-mail de viagem longa cabe e leva o link
{
  const t = e.createTrip({ date: '2027-03-10', days: 21, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'rapido', places: e.places.slice(0, 50).map(p => p.id) }), d = x.mailDraft(t, e.plan(t), fullUrl(t))
  check('e-mail: 21 dias e 50 lugares', d.href.length < 2000 && d.hasLink, `${d.href.length} ${d.level}`)
  checkAll('viagem longa', t)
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

console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
