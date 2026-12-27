/**
 * Minha viagem: exportação da programação (texto, corpo do e-mail e arquivo de calendário .ics). O PDF está em pdf.ts.
 * Funções puras. `url` é o link compartilhável da viagem (shareUrl em store.ts).
 */
import { KID_PRICE, costDetail, costOutside, costText, dayAdvice, euro, groupText, modeSummary, optionPrice, placeOf, usedMode } from './engine.ts'
import { centre, dayLines, textFile, type MapDay, type MapPoint } from '../gmaps.ts'
import type { Plan, PlanDay, Row, Trip, Warn } from './types'

export type Leg = Extract<Row, { type: 'leg' }>
export type Visit = Extract<Row, { type: 'visit' }>

/** Limite prático de um endereço mailto: em alguns clientes. */
export const MAILTO_MAX = 1999
const TZ = 'Europe/Madrid'
export const ESTIMATE = 'Os horários estimados são só estimativas: confirme aberturas, reservas e transportes antes de ir.'
/** Os quatro estados de um dado, com as mesmas palavras da tela. */
export const STATES = 'Estados dos dados: Confirmado (vem de fonte verificável), Estimado (foi calculado), Recomendação do guia (orientação nossa), Desconhecido (não temos o dado; confira).'
/** O transporte de um dia, quando não é o da viagem. */
export const dayModeLine = (trip: Trip, d: PlanDay) => (d.mode && d.mode !== trip.mode ? `Transporte deste dia: ${d.mode === 'carro' ? 'carro' : 'transporte público'}` : '')
/** Na linha de um ingresso pago, quando a viagem leva crianças. */
export const kidLine = (trip: Trip, r: Visit) => (trip.kids && !r.fora && r.cost.eur !== 0 ? KID_PRICE : '')

export const dur = (min: number) => {
  const m = Math.max(0, Math.round(min))
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`
}
const utc = (iso: string) => new Date(`${iso}T12:00:00Z`)
const plusDays = (iso: string, n: number) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { ...o, timeZone: 'UTC' }).format(utc(iso))
const fullDate = (iso: string) => fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' })
const dayDate = (iso: string) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const tinyDate = (iso: string) => `${+iso.slice(8)}/${+iso.slice(5, 7)}`

/** Horas como o guia as escreve: "09:30–18:00" → "9h30–18h". */
export const clock = (text: string) =>
  text.replace(/(\d:\d\d)-(?=\d{1,2}:\d\d)/g, '$1–').replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h: string, m: string) => `${+h}h${m === '00' ? '' : m}`)
/** "27 a 29 de março de 2027", sem repetir o mês nem o ano. */
const dateRange = (a: string, b: string) => {
  if (a === b) return fullDate(a)
  if (a.slice(0, 7) === b.slice(0, 7)) return `${+a.slice(8)} a ${fullDate(b)}`
  return `${a.slice(0, 4) === b.slice(0, 4) ? fmt(a, { day: 'numeric', month: 'long' }) : fullDate(a)} a ${fullDate(b)}`
}

const paceName = { rapido: 'ritmo rápido', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo' }
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
/** As duas linhas abaixo do título: datas e resumo. */
export const tripHead = (trip: Trip) => ({
  dates: dateRange(trip.date, plusDays(trip.date, trip.days.length - 1)),
  summary: [
    count(trip.days.length, 'dia', 'dias'), count(trip.days.reduce((n, d) => n + d.stops.length, 0), 'parada', 'paradas'),
    modeSummary(trip), paceName[trip.pace], `saída às ${clock(trip.start)}`,
  ].join(' · '),
})
export const important = (list: Warn[]) => list.filter(w => w.level === 'atencao')
const isLast = (plan: Plan, d: PlanDay) => d.i === plan.days.length - 1
export const sleepLine = (plan: Plan, d: PlanDay) => `${isLast(plan, d) ? 'Destino final' : 'Dorme em'}: ${d.to.nome}`

export const legName = (r: Leg) => {
  if (r.how === 'carro') return 'Carro'
  if (r.how === 'a-pe') return 'A pé'
  if (r.how === 'desconhecido') return 'Trecho sem ligação conhecida'
  // só a linha usada: depois do ponto vem onde descer, que pode citar outras
  return /\btrem\b|\bAVE\b|Rodalies|FGC|Avant/i.test(r.text.split(' · ')[0]) ? 'Trem' : 'Transporte público'
}
/** O tempo de um trecho; quando não se conhece, nunca aparece como certo. */
export const legTime = (r: Leg) =>
  r.how === 'desconhecido' || r.state === 'desconhecido' ? `tempo desconhecido (o plano reserva pelo menos ${dur(r.min)})` : `${dur(r.min)}${r.state === 'estimado' ? ', estimado' : ''}`
const legLine = (r: Leg) => `${legName(r)}: ${r.from} → ${r.to}, ${legTime(r)}`
export const visitTime = (r: Visit) => (r.state === 'desconhecido' ? `duração desconhecida (o plano reserva ${dur(r.min)})` : dur(r.min))

export const optionLine = (r: Visit) => (r.options?.length ? `Opcionais pagos, fora da conta: ${r.options.map(o => `${o.nome} (${optionPrice(o.eur)}${o.fechado ? ', fechado neste dia' : ''})`).join('; ')}` : '')
export const outside = (r: Visit) => (r.fora ? ' (só por fora)' : '')

const title = (trip: Trip) => [trip.name, tripHead(trip).dates, tripHead(trip).summary]

/** O almoço com o texto do roteiro, quando ele traz um. */
export const lunchLine = (text: string, time: string) => (/^(almoço|lanche|piquenique)/i.test(text) ? `${text.replace(/\.$/, '')} (${time})` : `Almoço (${time}). ${text}`)

/** Uma atividade do roteiro, com a duração quando se sabe. */
export const actLine = (text: string, min: number) => (min ? `${text.replace(/\.$/, '')} (${dur(min)})` : text)

/** Um dia da viagem para o Google Maps: as paradas não puladas, na ordem do plano. De casa só se sabe o centro da cidade. */
export function mapDay(trip: Trip, d: PlanDay): MapDay {
  const base = (b: PlanDay['from']): MapPoint => (b.id === 'barcelona' ? centre : { name: b.nome, lat: b.lat, lng: b.lng })
  const outside = d.rows.filter((r): r is Leg => r.type === 'leg' && !!r.fora)
  // Numa viagem de carro, o motor pode preferir o trem num dia
  const by = (d.mode ?? trip.mode) === 'carro' && (outside.some(r => r.how === 'carro') || !outside.some(r => r.how === 'transporte')) ? 'driving' : 'transit'
  return {
    // com partida ou chegada escolhida, a rota do dia começa e acaba nesse lugar do guia
    title: dayDate(d.date), by, from: d.de ? { name: d.de.nome, lat: d.de.lat, lng: d.de.lng } : base(d.from), to: d.ate ? { name: d.ate.nome, lat: d.ate.lat, lng: d.ate.lng } : base(d.to),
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

/** A hora numa coluna; o que se segue alinha-se por baixo do texto. */
const PAD = ' '.repeat(7)
const at = (hour: string, text: string) => `${clock(hour).padEnd(PAD.length)}${clock(text)}`
const below = (text: string) => `${PAD}${clock(text)}`

/** O conselho que o roteiro de origem dá para o dia, se houver. */
export const adviceLine = (trip: Trip, d: PlanDay) => { const a = dayAdvice(trip, d.i); return a ? `Conselho do roteiro: ${a}` : '' }

/** Um dia em blocos separados por uma linha em branco: cabeçalho e, depois, cada parada com o deslocamento que leva a ela. */
function dayFull(trip: Trip, plan: Plan, d: PlanDay, maps: boolean): string[] {
  const out = [`DIA ${d.i + 1} · ${dayDate(d.date)}`, sleepLine(plan, d)]
  if (dayModeLine(trip, d)) out.push(dayModeLine(trip, d))
  if (d.cost.eur || d.cost.unknown || d.cost.options) out.push(`Ingressos do dia: ${costText(d.cost)}`)
  if (maps) out.push(...dayLines(mapDay(trip, d)))
  if (adviceLine(trip, d)) out.push(clock(adviceLine(trip, d)))
  for (const w of important(d.warns.filter(w => !w.stop))) out.push(clock(`! Atenção: ${w.text}`))
  if (!d.rows.some(r => r.type === 'visit')) out.push('Sem paradas marcadas.')
  // o deslocamento abre o bloco da parada a que leva
  let afterLeg = false
  for (const r of d.rows) {
    if (r.type === 'free') continue
    if (!afterLeg) out.push('')
    afterLeg = r.type === 'leg'
    if (r.type === 'leg') out.push(at(r.start, legLine(r)), ...(r.how === 'transporte' ? [below(r.text)] : []))
    else if (r.type === 'lunch') out.push(at(r.start, lunchLine(r.text, dur(r.min))))
    else if (r.type === 'act') out.push(at(r.start, actLine(r.text, r.min)))
    else if (r.status === 'pulado') out.push(below(`(pulada) ${r.place.nome}`))
    else {
      out.push(at(r.start, `${r.place.nome}${outside(r)}, ${visitTime(r)}${r.fixed ? ' (hora marcada)' : ''}${r.status === 'feito' ? ' (feito)' : ''}`))
      if (!r.fora) out.push(below(`Ingresso: ${r.cost.text}`))
      if (kidLine(trip, r)) out.push(below(kidLine(trip, r)))
      if (optionLine(r)) out.push(below(optionLine(r)))
      if (r.booking?.startsWith('Reserva') && !r.fixed) out.push(below(r.booking))
      for (const w of important(d.warns.filter(w => w.stop === r.stop.k))) out.push(below(`! Atenção: ${w.text}`))
    }
  }
  return out
}
export const liveVisits = (d: PlanDay) => d.rows.filter((r): r is Visit => r.type === 'visit' && r.status !== 'pulado')

export const costLine = (trip: Trip, plan: Plan) => [`Ingressos: ${costText(plan.cost)}.`, groupText(plan.cost, trip.people, trip.kids), costOutside(usedMode(trip))].filter(Boolean).join(' ')
/** O que entra na conta e o que ficou fora, item a item. */
export const costLines = (plan: Plan) => {
  const c = costDetail(plan.days)
  return [
    c.included.length ? `Na conta: ${c.included.map(x => `${x.nome} ${euro(x.eur)}`).join('; ')}.` : '',
    c.unknown.length ? `Pagos, sem preço confirmado: ${c.unknown.join('; ')}.` : '',
    c.options.length ? `Opcionais pagos, fora da conta: ${c.options.map(x => `${x.nome} (${optionPrice(x.eur)})`).join('; ')}.` : '',
  ].filter(Boolean)
}

/** Programação completa em texto simples. `maps`: com os links do Google Maps de cada dia. */
export const tripText = (trip: Trip, plan: Plan, url: string, maps = true) => {
  const list = costLines(plan)
  return [
    ...title(trip), '',
    costLine(trip, plan), '',
    ...important(plan.warns).flatMap(w => [clock(`! Atenção: ${w.text}`), '']),
    ...plan.days.flatMap(d => ['', ...dayFull(trip, plan, d, maps), '']), '',
    ...(list.length ? ['CUSTO DOS INGRESSOS', ...list, ''] : []),
    ...(trip.out.length ? ['FICOU DE FORA', ...trip.out.map(o => clock(`${placeOf(o.p).nome}: ${o.why}`)), ''] : []),
    'VIAGEM NO GUIA', url, '',
    ESTIMATE, STATES,
  ].join('\n')
}

// ───────── e-mail ─────────

/** Os arquivos que vão com o e-mail. Uma viagem sem paradas não tem mapa nem, às vezes, calendário. */
export type Attached = { kml: boolean; ics: boolean }
/** Quanto da programação coube no corpo: paradas com hora e o conselho de cada dia, só as paradas com hora, só os nomes, ou só o link. O PDF leva sempre tudo. */
export type MailLevel = 'tudo' | 'horas' | 'nomes' | 'link'

/** Corpo curto do e-mail, em texto simples: a formatação e os detalhes ficam no PDF. */
export function mailBody(trip: Trip, plan: Plan, url: string, files: Attached = { kml: true, ics: true }, level: MailLevel = 'tudo'): string {
  const days = plan.days.flatMap(d => {
    const visits = liveVisits(d), names = visits.map(r => r.place.nome + outside(r))
    if (level === 'nomes') return [`Dia ${d.i + 1} (${tinyDate(d.date)}): ${names.join(', ') || 'livre'}`]
    return [
      `DIA ${d.i + 1} · ${fmt(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}`,
      ...(visits.length ? visits.map((r, i) => `${clock(r.start)} · ${names[i]}`) : ['Sem paradas marcadas']),
      sleepLine(plan, d), ...(level === 'tudo' && adviceLine(trip, d) ? [clock(adviceLine(trip, d))] : []), '',
    ]
  })
  return [
    ...title(trip), '',
    ...(level === 'link' ? [] : level === 'nomes' ? [...days, ''] : days),
    'Viagem no guia:', url, '',
    'ANEXOS',
    'PDF: a programação completa',
    ...(files.kml ? ['KML: as paradas, para o Google My Maps'] : []),
    ...(files.ics ? ['ICS: os horários, para o calendário'] : []),
  ].join('\n')
}

/** Endereço mailto sem destinatário, para quando o navegador não envia arquivos. Não leva anexos. */
export function mailDraft(trip: Trip, plan: Plan, url: string, files?: Attached): { href: string; level: MailLevel; hasLink: boolean } {
  const href = (subject: string, body: string) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`
  for (const level of ['tudo', 'horas', 'nomes', 'link'] as const) {
    const h = href(trip.name, mailBody(trip, plan, url, files, level))
    if (h.length <= MAILTO_MAX) return { href: h, level, hasLink: true }
  }
  const short = [...trip.name].slice(0, 40).join(''), bare = href(short, url)
  return bare.length <= MAILTO_MAX ? { href: bare, level: 'link', hasLink: true } : { href: href(short, [...title(trip), '', 'A programação completa está no PDF.'].join('\n')), level: 'link', hasLink: false }
}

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

export const fileName = (trip: Trip, ext: string) =>
  `${trip.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'minha-viagem'}.${ext}`

/** O arquivo de calendário. */
export const icsFile = (trip: Trip, plan: Plan, url: string) => textFile(fileName(trip, 'ics'), 'text/calendar', tripIcs(trip, plan, url))
