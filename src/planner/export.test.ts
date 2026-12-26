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

console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
