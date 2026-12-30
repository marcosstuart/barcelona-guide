/**
 * O que a página da Agenda e a ficha de cada atividade mostram, dia a dia. Só funções puras: a hora de Barcelona e a posição entram como parâmetros.
 * O registro vem de agenda.json (atualizado duas vezes por semana); agenda-extra.json completa por id. Atividade sem complemento funciona.
 */
import extraJson from './data/agenda-extra.json' with { type: 'json' }
import photosJson from './data/agenda-photos.json' with { type: 'json' }
import { addDays, agenda, agendaTypes, happensOn, statusLabels, statusOn, type AgendaEvent, type AgendaType, type Status } from './agenda.ts'
import type { Moment } from './moment.ts'

/** O registro de que o complemento foi tirado. Se agenda.json mudar, o que dependia do valor antigo deixa de valer. */
type Based = { days: string; time: string; price: string; place: string }
export type Extra = {
  based?: Based
  /** Quem organiza */
  org?: string
  /** O que é, em poucas palavras */
  short?: string
  zone?: string
  /** "na Plaça de Catalunya": completa a frase "Acontece…" */
  where?: string
  /** Só quando o texto ou o tipo do registro sustentam. `kidsOn`: só nestes dias */
  kids?: boolean; kidsOn?: string[]; outdoor?: boolean
  /** O ritmo dos dias, sem datas: "de terça a domingo" */
  when?: string
  /** O registro dá o período, mas não em que dias acontece */
  daysUnknown?: boolean
  /** Horário mais claro que o do registro; null: o que o registro traz não é o horário da atividade */
  time?: string | null
  /** Horário por dia da semana (0 = domingo) e o de datas que fogem à regra (null: horário especial, que o registro não diz qual é) */
  week?: Record<string, string>
  special?: Record<string, string | null>
  /** Duração em horas, só quando o registro a diz ("Dura uma hora") */
  duration?: number
  timeNote?: string
  /** Preço curto, para a lista, e o detalhe, para a ficha */
  price?: string; priceNote?: string
  book?: string
  /** Outras palavras que a busca aceita */
  words?: string
  lat?: number; lng?: number; coordSource?: string
  /** Ficha do guia onde acontece: id do lugar, ou "museu/<id>" */
  guide?: string; guideName?: string
  /** "Fica no": o começo da frase, com o artigo certo */
  guideLead?: string
  /** O nome da ficha, quando o lugar é só uma parte dela */
  guideIn?: string
}
export type AgendaPhoto =
  | { tipo: 'divulgacao'; /** logotipo ou cartaz: inteiro, sem corte, sobre `fundo` */ fit?: 'contain'; fundo?: string; arquivo: string; organizador: string; origem: string; licenca: string }
  /** Do acervo do guia, pelo id em `foto`. Arquivo e crédito vão copiados para a página não carregar o acervo inteiro; scripts/check-content.ts confere a cópia. */
  | { tipo: 'lugar' | 'ilustrativa'; foto: string; /** de que lugar é */ de?: string; arquivo: string; grande: string; autor: string; licenca: string; fonte: string }
  | { tipo: 'sem-foto' }

const extras = extraJson.events as Record<string, Extra | undefined>
export const agendaPhotos = photosJson.events as Record<string, AgendaPhoto | undefined>

/** O que o complemento supõe do registro (scripts/check-content.ts avisa quando deixa de bater). */
export const basedOn = (e: AgendaEvent): Based => ({
  days: [e.from, e.to, ...(e.dates ? ['só', ...e.dates] : []), ...(e.except ? ['menos', ...e.except] : [])].join(' '),
  time: [e.time ?? '', ...(e.sessions ?? []).map(s => `${s.date} ${s.time ?? ''} ${s.status ?? ''}`.trim())].filter(Boolean).join('; '),
  price: e.price ?? '', place: e.place,
})

export type Item = Omit<AgendaEvent, 'time' | 'price'> & Pick<Extra, 'org' | 'where' | 'when' | 'kidsOn' | 'week' | 'special' | 'duration' | 'timeNote' | 'priceNote' | 'book' | 'words' | 'lat' | 'lng' | 'guide' | 'guideName' | 'guideLead' | 'guideIn'> & {
  /** Não se afirma que acontece num dia certo: só o período é conhecido */
  daysUnknown: boolean
  short: string; zone?: string; kids: boolean; outdoor: boolean; free: boolean
  time?: string
  /** Preço para a lista: "Grátis", "6 €", "a partir de 45 €". Sem valor: não publicado */
  price?: string
  /** "Plaça de Sant Jaume", sem o bairro */
  spot: string
}

const freeText = /^(gr[aá]tis|gratuito|entrada (livre|gratuita))\.?$/i
/** Um horário que separa dias da semana: sem o complemento, não se sabe qual é o de cada dia. */
const weekText = /segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo|fi(m|ns) de semana/i
const sentence = (t: string) => `${t.replace(/^./, c => c.toUpperCase()).replace(/\.$/, '')}.`

export function itemOf(e: AgendaEvent, x: Extra | undefined = extras[e.id]): Item {
  const now = basedOn(e), same = (k: keyof Based) => x?.based?.[k] === now[k]
  const { time, price, ...rest } = e
  const free = !!price && freeText.test(price), days = same('days'), hours = same('time'), cost = same('price'), there = same('place')
  const week = hours && days ? x!.week : undefined
  const [spot, ...more] = e.place.split(', ')
  return {
    ...rest, spot, free,
    org: x?.org, words: x?.words, duration: x?.duration,
    // Mudou o lugar no registro: ponto no mapa, ficha e zona do complemento não valem mais.
    ...(there && { where: x!.where, lat: x!.lat, lng: x!.lng, guide: x!.guide, guideName: x!.guideName, guideLead: x!.guideLead, guideIn: x!.guideIn }),
    // Sem complemento, a dúvida vale como dúvida: período de vários dias sem dias marcados, sem exceções e sem horário (ou com horário por dia da semana).
    daysUnknown: days && hours && x!.daysUnknown !== undefined ? x!.daysUnknown : e.from !== e.to && !e.dates && !e.except && !e.sessions && !week && (!time || weekText.test(time)),
    short: x?.short ?? e.text.split(/(?<=\.)\s/)[0].replace(/\.$/, ''),
    zone: (there ? x!.zone : undefined) ?? more.at(-1),
    kids: x?.kids ?? (!!x?.kidsOn || e.type === 'criancas'), kidsOn: x?.kidsOn, outdoor: x?.outdoor ?? e.type === 'arlivre',
    when: days ? x!.when : undefined,
    book: days && hours ? x!.book : undefined,
    time: hours && x!.time !== undefined ? x!.time ?? undefined : time,
    week, special: hours && days ? x!.special : undefined, timeNote: hours ? x!.timeNote : undefined,
    price: free ? 'Grátis' : cost && x!.price ? x!.price : price?.split(/\s?\(|;|, (?!\d)/)[0],
    // Sem complemento, o preço por inteiro só vira nota quando a lista mostrou menos que ele.
    priceNote: cost && x!.priceNote ? x!.priceNote : !free && price && /\s?\(|;|, (?!\d)/.test(price) ? sentence(price) : undefined,
  }
}
export const items: Item[] = agenda.events.map(e => itemOf(e))
export const itemById = (id: string) => items.find(e => e.id === id)
/** As que ainda não venceram, e as de ontem que atravessam a meia-noite. */
export const liveItems = (now: Moment, list = items) => list.filter(e => isLive(e, now))

// ── datas ──
const noon = (d: string) => new Date(`${d}T12:00:00Z`)
export const weekday = (d: string) => noon(d).getUTCDay()
export const dayNum = (d: string) => +d.slice(8)
const monthNum = (d: string) => +d.slice(5, 7) - 1
const WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
export const WS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const monthName = (d: string) => MO[monthNum(d)]
export const monthShort = (d: string) => MS[monthNum(d)]
/** "terça-feira, 29 de dezembro" */
export const longDay = (d: string) => `${WD[weekday(d)]}, ${dayNum(d)} de ${monthName(d)}`
/** "ter 29 dez" */
export const shortDay = (d: string) => `${WS[weekday(d)]} ${dayNum(d)} ${monthShort(d)}`
/** "ter, 29 de dez" */
export const tileDay = (d: string) => `${WS[weekday(d)]}, ${dayNum(d)} de ${monthShort(d)}`
export const isWeekend = (d: string) => weekday(d) % 6 === 0
/** "na quinta-feira, 31 de dezembro", "no sábado, 2 de janeiro" */
export const inDay = (d: string) => `${isWeekend(d) ? 'no' : 'na'} ${longDay(d)}`
export const relDay = (d: string, today: string) => (d === today ? 'Hoje' : d === addDays(today, 1) ? 'Amanhã' : null)
/** Todos os dias de `a` a `b`. */
export const span = (a: string, b: string) => { const out: string[] = []; for (let d = a; d <= b && out.length < 400; d = addDays(d, 1)) out.push(d); return out }
/** "de qua 20 jan a seg 25 jan, qua 27 jan" */
export function runs(days: string[]) {
  const out: string[] = []
  let a = days[0], p = days[0]
  for (const d of [...days.slice(1), null]) {
    if (d && d === addDays(p, 1)) { p = d; continue }
    out.push(a === p ? shortDay(a) : addDays(a, 1) === p ? `${shortDay(a)} e ${shortDay(p)}` : `de ${shortDay(a)} a ${shortDay(p)}`)
    if (d) a = p = d
  }
  return out.join(', ')
}
export const brDate = (iso: string) => iso.split('-').reverse().join('/')

/** Os quatro quadros. Num sábado ou domingo, "Fim de semana" é o que está correndo: no domingo, só o próprio dia. */
export function quickRanges(today: string): { label: string; from: string; to: string; text: string }[] {
  const tomorrow = addDays(today, 1), sun = weekday(today) === 0
  const sat = sun ? today : addDays(today, 6 - weekday(today)), end = sun ? today : addDays(sat, 1), next = addDays(end, 6)
  const two = (a: string, b: string) => `sáb ${dayNum(a)}${monthNum(a) === monthNum(b) ? '' : ` de ${monthShort(a)}`} e dom ${dayNum(b)} de ${monthShort(b)}`
  return [
    { label: 'Hoje', from: today, to: today, text: tileDay(today) },
    { label: 'Amanhã', from: tomorrow, to: tomorrow, text: tileDay(tomorrow) },
    { label: 'Fim de semana', from: sat, to: end, text: sun ? tileDay(today) : two(sat, end) },
    { label: 'Próximo fim de semana', from: next, to: addDays(next, 1), text: two(next, addDays(next, 1)) },
  ]
}
/** O título da lista. */
export function rangeTitle(from: string, to: string, today: string) {
  if (from === to) { const r = relDay(from, today); return r ? `${r}, ${longDay(from)}` : cap(longDay(from)) }
  if (addDays(from, 1) === to && weekday(from) === 6) return `Fim de semana, sábado ${dayNum(from)}${monthNum(from) === monthNum(to) ? '' : ` de ${monthName(from)}`} e domingo ${dayNum(to)} de ${monthName(to)}`
  return `De ${shortDay(from)} a ${shortDay(to)}`
}

// ── um dia de uma atividade ──
/** Acontece no dia. Com horário por dia da semana, os dias sem horário (e sem exceção marcada) são de folga. */
export const occurs = (e: Item, d: string) => happensOn(e as AgendaEvent, d) && (!e.week || e.week[weekday(d)] !== undefined || (!!e.special && d in e.special))
/** O horário do dia, ou null quando a organização não o publica. */
export function hoursOn(e: Item, d: string): string | null {
  if (e.special && d in e.special) return e.special[d]
  const s = e.sessions?.find(x => x.date === d)
  return s ? s.time ?? null : (e.week ? e.week[weekday(d)] : e.time) ?? null
}
/** O dia tem horário próprio (feriado), que o registro não diz qual é. */
export const isSpecial = (e: Item, d: string) => !!e.special && d in e.special && e.special[d] === null
/** O horário do dia por extenso, com o que dizer quando não se sabe. */
export const hoursText = (e: Item, d: string) => hoursOn(e, d) ?? (isSpecial(e, d) ? 'horário especial de feriado' : 'horário não publicado')
/** "Ter 29 dez, 19h". Sem os dias no registro, não se promete nenhum. */
export const whenLine = (e: Item, d: string, sep = ', ') => (e.daysUnknown ? 'Dias e horários na página oficial' : `${cap(shortDay(d))}${sep}${hoursText(e, d)}`)
export const statusFor = (e: Item, d: string): Status => statusOn(e as AgendaEvent, d)
/** O que um texto de horário diz: início e, só se estiver escrito ("11h–14h", "das 18h às 22h"), fim. Em horas; 25 = 1h da madrugada seguinte.
 *  Texto que separa dias ("terça a sábado, 19h; domingo, 18h") ou fala de outra coisa ("luzes às 18h30") não diz o horário da atividade. */
function readTime(text: string | null): { start: number; end: number | null } | null {
  if (!text || text.includes(';') || weekText.test(text)) return null
  const at = [...text.matchAll(/(\d{1,2})h(\d{2})?/g)]
  if (!at.length || !/^((a partir )?d?[ae]?s?|às?)\s*$/i.test(text.slice(0, at[0].index))) return null
  const value = (m: RegExpMatchArray) => +m[1] + (m[2] ? +m[2] / 60 : 0), start = value(at[0]), last = at.at(-1)!
  const before = at.length > 1 ? text.slice(at.at(-2)!.index! + at.at(-2)![0].length, last.index) : ''
  if (!/^\s*(–|-|até( [àa]s?)?)\s*$/.test(before) && !(at.length === 2 && /^d[ae]s?\s/i.test(text) && /^\s*[àa]s?\s*$/.test(before))) return { start, end: null }
  const end = value(last)
  return { start, end: end <= start ? end + 24 : end }
}
/** Início e fim do dia. O fim é o publicado ou, se o registro diz a duração, o calculado; senão, null: não se supõe. */
export function rangeOn(e: Item, d: string): [number, number | null] | null {
  const t = readTime(hoursOn(e, d))
  return t && [t.start, t.end ?? (e.duration ? t.start + e.duration : null)]
}
/** Hoje, e já terminou a esta hora: só com fim conhecido. */
export const isOver = (e: Item, d: string, now: Moment) => { const end = d === now.date ? rangeOn(e, d)?.[1] : null; return !!end && end <= now.min / 60 }

// ── depois da meia-noite ──
/** Uma festa sem hora de fim publicada, que começa tarde, ainda pode estar acontecendo de madrugada. */
const LATE = 21, DAWN = 6
/** O que começou ontem e, a esta hora, ainda não terminou. `end` (em horas de hoje): null quando a hora em que termina não foi publicada. */
export function overnight(e: Item, now: Moment): { date: string; end: number | null } | null {
  const date = addDays(now.date, -1), h = now.min / 60
  if (e.daysUnknown || !occurs(e, date) || statusFor(e, date) === 'cancelado') return null
  const r = rangeOn(e, date)
  if (!r) return null
  if (r[1] !== null) return r[1] - 24 > h ? { date, end: r[1] - 24 } : null
  return r[0] >= LATE && h < DAWN ? { date, end: null } : null
}
const clock = (h: number) => { const m = Math.round(h * 60) % 1440, x = Math.floor(m / 60); return `${x === 1 || x === 0 ? 'a' : 'as'} ${x}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` }
/** "a partir das 22h30", "às 23h50" */
const beginning = (e: Item, d: string) => { const text = hoursOn(e, d) ?? ''; return /^a partir/i.test(text) ? text : `${clock(rangeOn(e, d)![0]).replace(/^a/, 'à')}` }
/** Na lista: "Começou ontem, vai até as 6h". */
export const overnightText = (e: Item, o: { date: string; end: number | null }) => (o.end === null || readTime(hoursOn(e, o.date))?.end == null ? `Começou ontem, ${beginning(e, o.date)}` : `Começou ontem, vai até ${clock(o.end)}`)
/** O dia em que a ficha abre: o próximo em que acontece ou, de madrugada, ontem. */
export const openDay = (e: Item, now: Moment): string | null => overnight(e, now)?.date ?? nextDay(e, now.date)
const diff = (a: string, b: string) => Math.round((noon(b).getTime() - noon(a).getTime()) / 864e5)
/** O último dia em que de fato acontece. */
export const lastOf = (e: Item) => { for (let d = e.to; d >= e.from; d = addDays(d, -1)) if (occurs(e, d)) return d; return e.to }
/** O primeiro dia, a partir de `from`, em que acontece. */
export function nextDay(e: Item, from: string): string | null {
  for (let d = from > e.from ? from : e.from; d <= e.to; d = addDays(d, 1)) if (occurs(e, d)) return d
  return null
}
/** "Só neste dia", "Acaba neste dia", "Últimos dias" */
export function ending(e: Item, d: string): string | null {
  if (e.from === e.to) return 'Só neste dia'
  const last = lastOf(e)
  return last === d ? 'Acaba neste dia' : d < last && diff(d, last) <= 3 ? 'Últimos dias' : null
}
/** O aviso em destaque da linha. `whole`: a linha vale por um período, não por um dia só. */
export function stateOn(e: Item, d: string, now: Moment, whole = false): string | null {
  const s = statusFor(e, d)
  if (s !== 'anunciado' && !whole) return cap(statusLabels[s])
  if (e.status && e.status !== 'anunciado') return cap(statusLabels[e.status])
  if (!whole && isOver(e, d, now)) return 'Já terminou hoje'
  return ending(e, d)
}
/** Fora da lista do dia: "Começa em 3 dias", "Começa amanhã". */
export function startsIn(e: Item, today: string): string | null {
  const first = nextDay(e, e.from), n = first ? diff(today, first) : 0
  return n <= 0 ? null : n === 1 ? 'Começa amanhã' : `Começa em ${n} dias`
}
export const isLive = (e: Item, now: Moment) => openDay(e, now) !== null
export const kidsFor = (e: Item, d: string) => e.kids && (!e.kidsOn || e.kidsOn.includes(d))

// ── distância ──
export type Point = { lat: number; lng: number }
/** Sem a localização, as distâncias são da Plaça de Catalunya, o mesmo centro de src/gmaps.ts. */
export const centre: Point = { lat: 41.387, lng: 2.17 }
export type Origin = { from: Point; /** é onde a pessoa está */ mine: boolean }
/** Quem está a mais de 30 km do centro não está em Barcelona: vale o centro. */
export const originOf = (at: Point | null): Origin => (at && Math.hypot((at.lat - centre.lat) * 111.32, (at.lng - centre.lng) * 83.5) <= 30 ? { from: at, mine: true } : { from: centre, mine: false })
/** Quilômetros a pé, aproximados: a linha reta com 30% a mais. */
export function distance(e: Item, from: Point): number | null {
  if (e.lat === undefined || e.lng === undefined) return null
  const x = ((e.lng - from.lng) * Math.PI) / 180 * Math.cos((from.lat * Math.PI) / 180), y = ((e.lat - from.lat) * Math.PI) / 180
  return Math.hypot(x, y) * 6371 * 1.3
}
/** "12 min a pé" ou "3,4 km" */
export const distanceText = (km: number) => (km < 2.2 ? `${Math.max(2, Math.round(km * 12.5))} min a pé` : `${km.toFixed(1).replace('.', ',')} km`)
/** "12 min a pé" de onde a pessoa está; "12 min a pé do centro" sem a localização. Sem quebra de linha no meio do número. */
export const farText = (e: Item, o: Origin): string | null => { const km = distance(e, o.from); return km === null ? null : `${distanceText(km).replace(/ /g, '\u00a0')}${o.mine ? '' : ' do centro'}` }

// ── filtros ──
export type DayPart = 'manha' | 'tarde' | 'noite'
export const dayParts: Record<DayPart, { label: string; from: number; to: number }> = { manha: { label: 'De manhã', from: 6, to: 13 }, tarde: { label: 'À tarde', from: 13, to: 18.5 }, noite: { label: 'À noite', from: 18.5, to: 30 } }
export type Filters = { types: AgendaType[]; free: boolean; kids: boolean; outdoor: boolean; part: DayPart | ''; now: boolean; zone: string; q: string; featured?: boolean; away?: boolean; fest?: boolean }
/** Festival: o que se apresenta assim no próprio nome. */
export const isFest = (e: { title: string }) => /festival|primavera sound|s[oó]nar|\bfest\b/i.test(e.title)
export const noFilters: Filters = { types: [], free: false, kids: false, outdoor: false, part: '', now: false, zone: '', q: '' }
export type Sort = 'hora' | 'perto'
export const typeTitle = (t: AgendaType) => agendaTypes.find(x => x.id === t)?.title ?? ''
const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´]/g, "'").trim()
export const matches = (e: Item, q: string) => { const text = plain([e.title, e.short, e.place, e.zone, typeTitle(e.type), e.words].filter(Boolean).join(' ')); return plain(q).split(/\s+/).every(w => text.includes(w)) }

/** "Agora": está acontecendo, ou começa nas próximas 2 horas. */
export const SOON = 2
export function passes(e: Item, d: string, f: Filters, now: Moment): boolean {
  if (f.types.length && !f.types.includes(e.type)) return false
  if ((f.free && !e.free) || (f.kids && !kidsFor(e, d)) || (f.outdoor && !e.outdoor)) return false
  if (f.zone && e.zone !== f.zone) return false
  if ((f.featured && !e.featured) || (f.away && !e.city) || (f.fest && !isFest(e))) return false
  if (f.q && !matches(e, f.q)) return false
  if (f.part || f.now) {
    const r = rangeOn(e, d)
    if (!r) return false
    if (f.part && !(r[0] < dayParts[f.part].to && (r[1] === null ? r[0] >= dayParts[f.part].from : r[1] > dayParts[f.part].from))) return false
    if (f.now) {
      const h = now.min / 60
      // Sem fim publicado, vale até o fim do dia: não se afirma que acabou. O que não dá mais para aproveitar não é resposta para "agora".
      if (d !== now.date || statusFor(e, d) !== 'anunciado' || !(r[0] <= h + SOON && (r[1] === null || r[1] > h))) return false
    }
  }
  return true
}
/** Quantos filtros estão ligados. */
export const filterCount = (f: Filters, sort: Sort) => f.types.length + [f.free, f.kids, f.outdoor, f.part, f.now, f.zone, f.q, f.featured, f.away, f.fest, sort === 'perto'].filter(Boolean).length

export type Query = { filters: Filters; sort: Sort; now: Moment; from: Point }
/** As atividades de um dia: o que já terminou vai para o fim; depois, pela distância ou pelo horário, e sem horário por último. */
/** De madrugada, a festa de ontem com hora de fim conhecida continua em "hoje". */
const stillOn = (e: Item, d: string, f: Filters, now: Moment) => d === now.date && !occurs(e, d) && !!overnight(e, now) && (!f.part || f.part === 'noite') && passes(e, addDays(d, -1), { ...f, part: '', now: false }, now)
export function listOn(list: Item[], d: string, { filters, sort, now, from }: Query): Item[] {
  const start = (e: Item) => (occurs(e, d) ? rangeOn(e, d)?.[0] ?? 99 : -1), far = (e: Item) => distance(e, from) ?? 999
  return list.filter(e => (occurs(e, d) && passes(e, d, filters, now)) || stillOn(e, d, filters, now))
    .sort((a, b) => Number(isOver(a, d, now)) - Number(isOver(b, d, now)) || (sort === 'perto' ? far(a) - far(b) : 0) || start(a) - start(b))
}
/** Num período, cada atividade uma vez, com os dias em que acontece. */
export function listIn(list: Item[], days: string[], q: Query): { item: Item; days: string[] }[] {
  const seen = new Map<Item, string[]>()
  for (const d of days) for (const e of listOn(list, d, q)) seen.get(e)?.push(d) ?? seen.set(e, [d])
  const out = [...seen].map(([item, on]) => ({ item, days: on }))
  return q.sort === 'perto' ? out.sort((a, b) => (distance(a.item, q.from) ?? 999) - (distance(b.item, q.from) ?? 999)) : out
}
export const countOn = (list: Item[], d: string) => list.filter(e => occurs(e, d)).length
/** O próximo dia, depois de `after`, com alguma atividade que passe nos filtros. */
export function nextWith(list: Item[], after: string, q: Query): string | null {
  const end = list.reduce((m, e) => (e.to > m ? e.to : m), '')
  for (let d = addDays(after, 1); d <= end; d = addDays(d, 1)) if (list.some(e => occurs(e, d) && passes(e, d, q.filters, q.now))) return d
  return null
}

// ── ficha ──
export type DayOption = { date: string; off: boolean }
/** Até dez dias para escolher na ficha, a partir de hoje; `off`: a página oficial diz que nesse dia não há. O dia aberto entra sempre. */
export function dayOptions(e: Item, d: string, today: string): DayOption[] {
  // Sem os dias no registro, não há dia para oferecer.
  if (e.daysUnknown) return []
  const out: DayOption[] = []
  if (d < today && occurs(e, d)) out.push({ date: d, off: false })
  let x = today < e.from ? e.from : today
  if (d > addDays(x, 20) && occurs(e, d)) { out.push({ date: d, off: false }); x = addDays(d, 1) }
  for (let n = 0; out.length < 10 && n < 60 && x <= e.to; n++, x = addDays(x, 1)) {
    if (occurs(e, x)) out.push({ date: x, off: false })
    else if (e.except?.includes(x)) out.push({ date: x, off: true })
  }
  return out
}
/** O que dizer do dia: o horário, "lotado", "não há". */
export const dayText = (e: Item, o: DayOption, unknown: string) => { if (o.off) return 'não há'; const s = statusFor(e, o.date); return s !== 'anunciado' ? statusLabels[s] : hoursOn(e, o.date) ?? (isSpecial(e, o.date) ? 'horário especial' : unknown) }
/** Dias seguidos com o mesmo horário viram uma linha. */
export function dateRows(e: Item, options: DayOption[], today: string): { label: string; text: string; off: boolean }[] {
  if (e.daysUnknown) return [{ label: e.from <= today ? `Até ${dm(e.to)}` : `De ${dm(e.from)} a ${dm(e.to)}`, text: 'dias e horários na página oficial', off: false }]
  const rows: { a: string; b: string; text: string; off: boolean }[] = []
  for (const o of options) {
    const text = dayText(e, o, 'horário não publicado'), last = rows.at(-1)
    if (last && last.text === text && addDays(last.b, 1) === o.date) last.b = o.date
    else rows.push({ a: o.date, b: o.date, text, off: o.off })
  }
  return rows.map(r => ({ label: r.a === r.b ? cap(longDay(r.a)) : `De ${shortDay(r.a)} a ${shortDay(r.b)}`, text: r.text, off: r.off }))
}
/** A faixa de resposta: dá para ir neste dia? */
export function answer(e: Item, d: string, now: Moment): { tone: 'sim' | 'talvez' | 'nao'; text: string; note?: string } {
  const today = now.date, onDay = (n: string) => `O próximo dia é ${longDay(n)}${hoursOn(e, n) ? `, ${hoursOn(e, n)}` : ''}.`
  if (e.status && e.status !== 'anunciado') return { tone: 'nao', text: `${cap(statusLabels[e.status])}.` }
  if (e.daysUnknown) return { tone: 'talvez', text: `${e.from <= today ? `Está em cartaz até ${dm(e.to)}` : `Vai de ${dm(e.from)} a ${dm(e.to)}`}, mas os dias e horários não estão publicados aqui: confira na página oficial.` }
  const o = overnight(e, now)
  if (o && o.date === d) {
    const said = readTime(hoursOn(e, d))?.end != null
    return said ? { tone: 'sim', text: `Começou ontem, ${dm(d)}, e vai até ${clock(o.end!)}.` } : { tone: 'talvez', text: `Começou ontem, ${dm(d)}, ${beginning(e, d)}. A hora em que termina não está na agenda do guia.` }
  }
  if (!occurs(e, d) || d < today) { const n = nextDay(e, d < today ? today : d); return { tone: 'nao', text: `Não há ${inDay(d)}.`, note: n ? onDay(n) : 'Esta atividade já terminou.' } }
  const s = statusFor(e, d), h = hoursOn(e, d), r = relDay(d, today)
  if (s !== 'anunciado') { const n = nextDay(e, addDays(d, 1)); return { tone: 'nao', text: `${cap(longDay(d))}: ${statusLabels[s]}.`, note: n ? onDay(n) : undefined } }
  if (isSpecial(e, d)) return { tone: 'talvez', text: `${cap(longDay(d))}: horário especial de feriado. Confira na página oficial.` }
  if (isOver(e, d, now)) { const n = nextDay(e, addDays(d, 1)); return { tone: 'nao', text: `Já terminou hoje: ${h}.`, note: n ? onDay(n) : undefined } }
  const go = `Dá para ir ${r ? `${r.toLowerCase()}, ${longDay(d)}` : inDay(d)}`
  return h ? { tone: 'sim', text: `${go}: ${h}.` } : { tone: 'talvez', text: `${go}, mas o horário está por confirmar.`, note: 'O horário deste dia não está na agenda do guia. Confirme na página oficial antes de ir.' }
}
const dm = (d: string) => `${dayNum(d)} de ${monthName(d)}`
/** Um texto com datas perde as frases cujas datas já passaram todas ("2 de janeiro: sem reserva."). */
export function fresh(text: string | undefined, e: Item, today: string): string {
  return (text ?? '').split(/(?<=\.)\s+/).filter(t => {
    const on = [...t.matchAll(/(\d{1,2})º? de ([a-zç]+)/g)].flatMap(m => { const mo = MO.indexOf(m[2]); return mo < 0 ? [] : [`-${String(mo + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`] }).map(x => (e.from.slice(0, 4) + x < e.from ? e.to : e.from).slice(0, 4) + x)
    return !on.length || on.some(d => d >= today)
  }).join(' ')
}
/** Os dias fechados que ainda vêm, fora os que o ritmo da semana já explica. */
const closed = (e: Item, today: string) => (e.except ?? []).filter(x => x >= today && x <= e.to && !(e.week && e.week[weekday(x)] === undefined))
const joined = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' e $1')
/** "Quando", no quadro da ficha: sempre a partir dos dados, com o que ainda vem. */
export function whenBox(e: Item, today: string): { text: string; note?: string } {
  if (e.from === e.to) return { text: cap(longDay(e.from)) }
  if (e.dates) {
    const next = e.dates.filter(d => d >= today), open = next.filter(d => statusFor(e, d) === 'anunciado'), off = next.filter(d => !open.includes(d))
    return { text: open.length ? cap(runs(open)) : 'Sem dias disponíveis', note: off.map(d => `${shortDay(d)}: ${statusLabels[statusFor(e, d) as keyof typeof statusLabels]}`).join('; ') || undefined }
  }
  const off = closed(e, today), period = e.from <= today ? `Até ${dm(e.to)}` : `De ${dm(e.from)} a ${dm(e.to)}`
  if (e.daysUnknown) return { text: period, note: 'dias e sessões na página oficial' }
  return { text: `${period}${e.when ? `, ${e.when}` : ''}`, note: off.length > 0 && off.length <= 4 ? `Não há em ${joined(off.map(dm))}` : undefined }
}
export function tipsOf(e: Item, d: string, today: string): string[] {
  const off = closed(e, today), next = nextDay(e, d < today ? today : d)
  return [
    off.length > 0 && `Não há em ${joined(off.slice(0, 4).map(dm))}${off.length > 4 ? ', e em outros dias: veja as datas abaixo' : ''}.`,
    e.from === e.to ? 'Acontece num dia só.' : ending(e, d) && `Termina em ${longDay(lastOf(e))}.`,
    fresh(e.book, e, today),
    e.priceNote && e.priceNote.length > 40 && e.priceNote,
    fresh(e.timeNote, e, today),
    e.daysUnknown ? 'Os dias e as sessões estão na página oficial: confira antes de sair.'
      : next && (isSpecial(e, next) ? 'Em feriados o horário é especial: confira na página oficial.' : !hoursOn(e, next) && 'O horário não está na agenda do guia: confirme na página oficial antes de sair.'),
    kidsFor(e, d) && 'Indicado para ir com crianças.',
    e.outdoor && 'É ao ar livre: leve agasalho.',
  ].filter((t): t is string => !!t)
}

// ── arquivo de calendário ──
const icsText = (t: string) => t.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
/** Linhas com no máximo 75 octetos, como pede o formato. */
const fold = (line: string) => {
  const enc = new TextEncoder(), out: string[] = []
  let cur = '', size = 0
  for (const c of line) { const n = enc.encode(c).length; if (size + n > 74) { out.push(cur); cur = ' '; size = 1 } cur += c; size += n }
  return [...out, cur].join('\r\n')
}
/** Só o que se sabe: sem horário, o dia inteiro; sem fim publicado, só o início. Horário de Barcelona. */
export function icsOf(e: Item, d: string, url: string, stamp: Date): string {
  const text = hoursOn(e, d) ?? '', r = rangeOn(e, d), day = (x: string) => x.replace(/-/g, '')
  const at = (h: number) => { const date = addDays(d, Math.floor(h / 24)), m = Math.round((h % 24) * 60); return `${day(date)}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00` }
  // Fim, só o que está escrito; o calculado pela duração não vai.
  const end = readTime(text)?.end ?? null
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Guia de Barcelona//Agenda//PT', 'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Madrid',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:agenda-${e.id}-${day(d)}@guia-de-barcelona`, `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    ...(r ? [`DTSTART;TZID=Europe/Madrid:${at(r[0])}`, ...(end !== null ? [`DTEND;TZID=Europe/Madrid:${at(end)}`] : [])] : [`DTSTART;VALUE=DATE:${day(d)}`]),
    `SUMMARY:${icsText(e.daysUnknown ? `${e.title} (confirmar o dia)` : e.title)}`, `LOCATION:${icsText(`${e.place}, Barcelona`)}`,
    `DESCRIPTION:${icsText(`${e.daysUnknown ? 'Dias e horários na página oficial: confirme antes de ir. ' : text ? `Horário: ${text}. ` : isSpecial(e, d) ? 'Horário especial de feriado: confira na página oficial. ' : `Horário não publicado: confirme na página oficial. ${e.timeNote ? `${e.timeNote} ` : ''}`}${e.text}\nPágina oficial: ${e.url}`)}`,
    `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}
