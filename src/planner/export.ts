/**
 * Minha viagem: exportação da programação (texto para e-mail e arquivo de calendário .ics).
 * Funções puras, menos downloadIcs. `url` é o link compartilhável da viagem (shareUrl em store.ts).
 */
import { costDetail, costOutside, costText, euro, groupText, optionPrice, placeOf } from './engine.ts'
import { centre, dayLines, saveFile, type MapDay, type MapPoint } from '../gmaps.ts'
import type { Plan, PlanDay, Row, Trip, Warn } from './types'

type Leg = Extract<Row, { type: 'leg' }>
type Visit = Extract<Row, { type: 'visit' }>

/** Limite prático de um endereço mailto: em alguns clientes. */
export const MAILTO_MAX = 1999
const TZ = 'Europe/Madrid'
const ESTIMATE = 'Os horários estimados são só estimativas: confirme aberturas, reservas e transportes antes de ir.'

const dur = (min: number) => {
  const m = Math.max(0, Math.round(min))
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`
}
const utc = (iso: string) => new Date(`${iso}T12:00:00Z`)
const plusDays = (iso: string, n: number) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { ...o, timeZone: 'UTC' }).format(utc(iso))
const fullDate = (iso: string) => fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' })
const dayDate = (iso: string) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const tinyDate = (iso: string) => `${+iso.slice(8)}/${+iso.slice(5, 7)}`

const paceName = { rapido: 'ritmo rápido', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo' }
const modeName = { carro: 'De carro', tp: 'De transporte público' }
const important = (list: Warn[]) => list.filter(w => w.level === 'atencao')
const isLast = (plan: Plan, d: PlanDay) => d.i === plan.days.length - 1
const sleepLine = (plan: Plan, d: PlanDay) => `${isLast(plan, d) ? 'Destino final' : 'Dorme em'}: ${d.to.nome}`

const legName = (r: Leg) => {
  if (r.how === 'carro') return 'Carro'
  if (r.how === 'a-pe') return 'A pé'
  if (r.how === 'desconhecido') return 'Deslocamento'
  return /\btrem\b|\bAVE\b|Rodalies|FGC|Avant/i.test(r.text) ? 'Trem' : 'Transporte público'
}
/** O tempo de um trecho; quando não se conhece, nunca aparece como certo. */
const legTime = (r: Leg) =>
  r.how === 'desconhecido' || r.state === 'desconhecido' ? `tempo desconhecido (o plano reserva pelo menos ${dur(r.min)})` : `${dur(r.min)}${r.state === 'estimado' ? ', estimado' : ''}`
const legLine = (r: Leg) => `${legName(r)}: ${r.from} → ${r.to}, ${legTime(r)}`
/** No transporte público, também a linha, onde descer e a partida. */
const legFull = (r: Leg) => `${legLine(r)}${r.how === 'transporte' ? `. ${r.text}` : ''}`
const visitTime = (r: Visit) => (r.state === 'desconhecido' ? `duração não consta no guia (o plano reserva ${dur(r.min)})` : dur(r.min))

const optionLine = (r: Visit) => (r.options?.length ? `Opcionais pagos, fora da conta: ${r.options.map(o => `${o.nome} (${optionPrice(o.eur)}${o.fechado ? ', fechado neste dia' : ''})`).join('; ')}` : '')
const outside = (r: Visit) => (r.fora ? ' (só por fora)' : '')

const title = (trip: Trip) => {
  const end = plusDays(trip.date, trip.days.length - 1)
  return [
    trip.name,
    end === trip.date ? fullDate(trip.date) : `${fullDate(trip.date)} a ${fullDate(end)}`,
    `${modeName[trip.mode]} · ${paceName[trip.pace]} · saída às ${trip.start}`,
  ]
}

/** O almoço com o texto do roteiro, quando ele traz um. */
export const lunchLine = (text: string, time: string) => (/^(almoço|lanche|piquenique)/i.test(text) ? `${text.replace(/\.$/, '')} (${time})` : `Almoço (${time}). ${text}`)

/** Um dia da viagem para o Google Maps: as paradas não puladas, na ordem do plano. De casa só se sabe o centro da cidade. */
export function mapDay(trip: Trip, d: PlanDay): MapDay {
  const base = (b: PlanDay['from']): MapPoint => (b.id === 'barcelona' ? centre : { name: b.nome, lat: b.lat, lng: b.lng })
  const outside = d.rows.filter((r): r is Leg => r.type === 'leg' && !!r.fora)
  // Numa viagem de carro, o motor pode preferir o trem num dia
  const by = trip.mode === 'carro' && (outside.some(r => r.how === 'carro') || !outside.some(r => r.how === 'transporte')) ? 'driving' : 'transit'
  return {
    title: dayDate(d.date), by, from: base(d.from), to: base(d.to),
    stops: liveVisits(d).map(({ place: p, start, min, state, fora }) => {
      const station = by === 'driving' && p.via ? placeOf(p.via) : undefined
      return {
        name: p.nome + (fora ? ' (só por fora)' : ''), lat: p.lat, lng: p.lng, url: p.url, time: start, ...(state === 'desconhecido' ? {} : { stay: dur(min) }),
        ...(station ? { station: { name: station.nome, lat: station.lat, lng: station.lng } } : {}),
      }
    }),
  }
}
export const mapDays = (trip: Trip, plan: Plan) => plan.days.map(d => mapDay(trip, d))

function dayFull(trip: Trip, plan: Plan, d: PlanDay, maps: boolean): string[] {
  const out = [`DIA ${d.i + 1} · ${dayDate(d.date)}`, sleepLine(plan, d)]
  if (maps) out.push(...dayLines(mapDay(trip, d)))
  if (d.cost.eur || d.cost.unknown || d.cost.options) out.push(`Ingressos do dia: ${costText(d.cost)}`)
  for (const w of important(d.warns.filter(w => !w.stop))) out.push(`! Atenção: ${w.text}`)
  if (!d.rows.some(r => r.type === 'visit')) out.push('Sem paradas marcadas.')
  for (const r of d.rows) {
    if (r.type === 'leg') out.push(`${r.start} ${legFull(r)}`)
    else if (r.type === 'lunch') out.push(`${r.start} ${lunchLine(r.text, dur(r.min))}`)
    else if (r.type === 'act') out.push(`${r.start} ${r.text}${r.min ? ` (${dur(r.min)})` : ''}`)
    else if (r.type === 'visit') {
      if (r.status === 'pulado') { out.push(`(pulada) ${r.place.nome}`); continue }
      out.push(`${r.start} ${r.place.nome}${outside(r)}, ${visitTime(r)}${r.fixed ? ' (hora marcada)' : ''}${r.status === 'feito' ? ' (feito)' : ''}${r.fora ? '' : ` · ${r.cost.text}`}`)
      if (optionLine(r)) out.push(`   ${optionLine(r)}`)
      if (r.booking?.startsWith('Reserva') && !r.fixed) out.push(`   ${r.booking}`)
      for (const w of important(d.warns.filter(w => w.stop === r.stop.k))) out.push(`   ! Atenção: ${w.text}`)
    }
  }
  return out
}
const liveVisits = (d: PlanDay) => d.rows.filter((r): r is Visit => r.type === 'visit' && r.status !== 'pulado')

const costLine = (trip: Trip, plan: Plan) => [`Ingressos: ${costText(plan.cost)}.`, groupText(plan.cost, trip.people), costOutside(trip.mode)].filter(Boolean).join(' ')
/** O que entra na conta e o que ficou fora, item a item. */
const costLines = (plan: Plan) => {
  const c = costDetail(plan.days)
  return [
    c.included.length ? `Na conta: ${c.included.map(x => `${x.nome} ${euro(x.eur)}`).join('; ')}.` : '',
    c.unknown.length ? `Pagos, sem preço confirmado: ${c.unknown.join('; ')}.` : '',
    c.options.length ? `Opcionais pagos, fora da conta: ${c.options.map(x => `${x.nome} (${optionPrice(x.eur)})`).join('; ')}.` : '',
  ].filter(Boolean)
}
const compose = (trip: Trip, plan: Plan, url: string, body: string[], note = ESTIMATE) =>
  [...title(trip), costLine(trip, plan), '', ...body, 'Abrir a viagem no guia:', url, '', note].join('\n')

/** Programação completa em texto simples. `maps`: com os links do Google Maps de cada dia. */
export const tripText = (trip: Trip, plan: Plan, url: string, maps = true) =>
  compose(trip, plan, url, [
    ...important(plan.warns).flatMap(w => [`! Atenção: ${w.text}`, '']),
    ...plan.days.flatMap(d => [...dayFull(trip, plan, d, maps), '']),
    ...(costLines(plan).length ? ['CUSTO DOS INGRESSOS', ...costLines(plan), ''] : []),
    ...(trip.out.length ? ['FICOU DE FORA', ...trip.out.map(o => `${placeOf(o.p).nome}: ${o.why}`), ''] : []),
  ])

// ───────── e-mail ─────────

export type MailLevel = 'completa' | 'compacta' | 'resumo' | 'link'
const href = (subject: string, body: string) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`

/** Endereço mailto sem destinatário. `level` diz quanto da programação coube no corpo. */
export function mailDraft(trip: Trip, plan: Plan, url: string): { href: string; level: MailLevel; hasLink: boolean } {
  const subject = `Roteiro: ${trip.name}`
  const compact = () => compose(trip, plan, url, plan.days.flatMap(d => [
    `DIA ${d.i + 1} · ${dayDate(d.date)} · ${sleepLine(plan, d)}`,
    ...d.rows.flatMap(r => (r.type === 'visit' && r.status !== 'pulado' ? [`${r.start} ${r.place.nome}${outside(r)}${r.status === 'feito' ? ' (feito)' : ''}`] : r.type === 'lunch' ? [`${r.start} Almoço`] : [])),
    ...(important(d.warns).length ? [`! ${important(d.warns).length} aviso(s) importante(s): veja no link`] : []),
    '',
  ]), 'Versão resumida. Horários estimados são estimativas.')
  const summary = () => compose(trip, plan, url, [
    ...plan.days.map(d => `Dia ${d.i + 1} (${tinyDate(d.date)}): ${liveVisits(d).map(r => r.place.nome + outside(r)).join(', ') || 'livre'}`),
    '',
  ], 'Resumo; horários no link. São estimativas.')

  const tries: [MailLevel, () => string][] = [['completa', () => tripText(trip, plan, url)], ['completa', () => tripText(trip, plan, url, false)], ['compacta', compact], ['resumo', summary]]
  for (const [level, body] of tries) {
    const h = href(subject, body())
    if (h.length <= MAILTO_MAX) return { href: h, level, hasLink: true }
  }
  const linkOnly = (note: string) => href(subject, [...title(trip), `Ingressos: ${costText(plan.cost)}.`, '', url, '', note].join('\n'))
  for (const h of [linkOnly('A programação não coube aqui: abra o link. Horários são estimativas.'), href(subject.slice(0, 60), `${url}\nHorários são estimativas.`)])
    if (h.length <= MAILTO_MAX) return { href: h, level: 'link', hasLink: true }
  return { href: href(subject.slice(0, 60), [...title(trip), '', 'O link desta viagem é grande demais para este e-mail: use o botão Compartilhar no guia.'].join('\n')), level: 'link', hasLink: false }
}
export const mailtoUrl = (trip: Trip, plan: Plan, url: string) => mailDraft(trip, plan, url).href

// ───────── calendário (RFC 5545) ─────────

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n')
const bytes = new TextEncoder()
/** Dobra em linhas de no máximo 75 octetos, sem partir caracteres. */
const fold = (line: string) => {
  const out: string[] = []
  let cur = '', n = 0
  for (const ch of line) {
    const len = bytes.encode(ch).length
    if (n + len > 75) { out.push(cur); cur = ' '; n = 1 }
    cur += ch
    n += len
  }
  out.push(cur)
  return out.join('\r\n')
}
const mins = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3)
/** Data e hora locais; `m` pode passar da meia-noite. */
const local = (date: string, m: number) =>
  `${plusDays(date, Math.floor(m / 1440)).replace(/-/g, '')}T${String(Math.floor(m / 60) % 24).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`

const VTIMEZONE = [
  'BEGIN:VTIMEZONE', `TZID:${TZ}`,
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE',
]

export function tripIcs(trip: Trip, plan: Plan, url: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const site = url.split('#')[0].replace(/minha-viagem\/viagem.*$/, '')
  const events: string[] = []
  const uids = new Set<string>()
  const event = (key: string, lines: string[]) => {
    let uid = `${trip.id}-${key}`
    for (let n = 2; uids.has(uid); n++) uid = `${trip.id}-${key}-${n}`
    uids.add(uid)
    events.push('BEGIN:VEVENT', `UID:${uid}@barcelona-city-guide`, `DTSTAMP:${stamp}`, `SEQUENCE:${Math.floor(now.getTime() / 60000)}`, ...lines, 'END:VEVENT')
  }

  for (const d of plan.days) {
    if (!isLast(plan, d) && d.to.id !== 'barcelona')
      event(`dia${d.i + 1}-dormir`, [
        `DTSTART;VALUE=DATE:${d.date.replace(/-/g, '')}`,
        `DTEND;VALUE=DATE:${plusDays(d.date, 1).replace(/-/g, '')}`,
        `SUMMARY:${esc(`Dormir em ${d.to.nome}`)}`,
        `LOCATION:${esc(d.to.nome)}`,
        'TRANSP:TRANSPARENT',
      ])

    let clock = 0, arrive: Leg[] = []
    const when = (r: Row) => {
      let a = mins(r.start)
      while (a < clock - 720) a += 1440
      let b = mins(r.end)
      while (b < a) b += 1440
      clock = a
      return [`DTSTART;TZID=${TZ}:${local(d.date, a)}`, `DTEND;TZID=${TZ}:${local(d.date, Math.max(b, a + 1))}`]
    }
    for (const r of d.rows) {
      if (r.type === 'leg') {
        arrive.push(r)
        const time = when(r)
        if (r.min >= 30) {
          // a chave é a da parada a que se vai; no regresso, o número do dia
          const next = d.rows.slice(d.rows.indexOf(r) + 1).find((x): x is Visit => x.type === 'visit' && x.status !== 'pulado')
          event(next ? `ida-${next.stop.k}` : `dia${d.i + 1}-volta`, [
            ...time,
            `SUMMARY:${esc(`${legName(r)} para ${r.to}`)}`,
            `LOCATION:${esc(r.from)}`,
            `DESCRIPTION:${esc([legLine(r), r.text, r.detail].filter(Boolean).join('\n'))}`,
          ])
        }
      } else if (r.type === 'visit' && r.status !== 'pulado') {
        const p = r.place, town = p.mun && p.mun !== p.nome ? `, ${p.mun}` : ''
        const desc = [
          ...(r.fixed ? ['Hora marcada por você.'] : ['Hora estimada pelo guia.']),
          `Duração: ${visitTime(r)}${r.fora ? ', só por fora' : ''}.`,
          `Ingresso: ${r.cost.text}.`,
          ...(optionLine(r) ? [`${optionLine(r)}.`] : []),
          ...arrive.map(l => `Como chegar: ${legLine(l)}.`),
          ...(r.open.state === 'desconhecido' ? ['Horário de abertura desconhecido: confirme antes de ir.'] : [r.open.text]),
          ...(r.booking ? [r.booking.startsWith('Reserva') ? r.booking : `Reserva: ${r.booking}`] : []),
          ...d.warns.filter(w => w.stop === r.stop.k).map(w => `${w.level === 'atencao' ? 'Atenção' : 'Nota'}: ${w.text}`),
          `Ficha: ${site}${p.url.replace(/^\//, '')}`,
        ]
        event(r.stop.k, [
          ...when(r),
          `SUMMARY:${esc(p.nome + outside(r))}`,
          `LOCATION:${esc(p.nome + town)}`,
          ...(Number.isFinite(p.lat) && Number.isFinite(p.lng) ? [`GEO:${p.lat};${p.lng}`] : []),
          `DESCRIPTION:${esc(desc.join('\n'))}`,
        ])
        arrive = []
      }
    }
  }

  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Barcelona City Guide//Minha viagem//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(trip.name)}`, `X-WR-TIMEZONE:${TZ}`,
    ...VTIMEZONE, ...events, 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n'
}

export const icsName = (trip: Trip) =>
  `${trip.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'minha-viagem'}.ics`

/** Entrega o arquivo ao navegador; no celular ele abre no app de calendário. */
export const downloadIcs = (trip: Trip, plan: Plan, url: string) => saveFile(icsName(trip), 'text/calendar', tripIcs(trip, plan, url))
