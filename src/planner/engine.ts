/**
 * Minha viagem: motor. Calcula horários, deslocamentos e avisos de uma viagem e distribui lugares pelos dias.
 * Funções puras; todas as edições devolvem uma viagem NOVA.
 * Regras de fundo: hora marcada, abertura e transporte com horário são compromissos; durações do guia são
 * recomendações; o que não se sabe aparece como desconhecido, nunca como certo.
 */
import raw from '../data/planner.json' with { type: 'json' }
import paidRaw from '../data/paid-inside.json' with { type: 'json' }
import stationsRaw from './stations.json' with { type: 'json' }
import type { TransitOption } from '../data/types'
import { itineraries } from '../data/itineraries.ts'
import { museumInside, museumPlaces } from './museums.ts'
import type { Cost, CostDetail, Day, Hours, HoursRule, Mode, NewTrip, OrderMode, PBase, PPlace, PRoute, PaidOption, Pace, Plan, PlanDay, RouteStep, Row, State, Stop, Trip, Warn } from './types'

const D = raw as any
export const places: PPlace[] = D.lugares
export { museumPlaces }
export const bases: PBase[] = D.bases
export const routes: PRoute[] = D.roteiros
/** Atrações pagas dentro de lugares de acesso livre (src/data/paid-inside.json). */
const paidInside = paidRaw as unknown as Record<string, { nome: string; principal?: true; lugar?: string; adulto: number | null; porData?: ByDate[]; texto?: string; fonte?: string; horario?: Omit<Hours, 'est'> }[]>
type ByDate = { de: string; ate?: string; adulto: number }
/** Minutos de um tempo publicado ("45–60 min", "15 min por fora · 1 h 30–2 h com interior"): a média do intervalo, da parte que vale. */
const published = (time: string, fora: boolean) => {
  const parts = time.split(' · '), text = fora ? parts[0] : parts[parts.length - 1]
  const one = (x: string, unit: string) => { const h = x.match(/(\d+) h(?: (\d+))?/); return h ? +h[1] * 60 + +(h[2] ?? 0) : +x.match(/\d+/)![0] * (unit === 'h' ? 60 : 1) }
  const range = text.match(/\d[\dh ]*(?:–\d[\dh ]*)?(?:min|h)?/)![0], unit = /min/.test(range) ? 'min' : 'h', ends = range.split('–')
  return ends.reduce((n, x) => n + one(x, unit), 0) / ends.length
}
/** Os três dias da casa, tal como o guia os montou: as paradas principais de cada dia, na ordem do guia, cada lugar uma vez, com os tempos, o que se vê só por fora, o almoço e o conselho publicados. */
export const houseRoute: PRoute = {
  id: 'barcelona-em-tres-dias', tipo: 'roteiro', nome: 'Barcelona em três dias', carro: 'não',
  dias: itineraries.map(d => {
    const main = d.stops.filter(s => s.kind === 'principal')
    return { dorme: 'barcelona', conselho: d.advice, paradas: [...new Set(main.map(s => s.placeId))].filter(id => places.some(p => p.id === id)).map((p, n) => {
      const here = main.filter(s => s.placeId === p), fora = here.every(s => s.fora), lunch = here.find(s => s.pause?.label === 'Almoço')?.pause
      return { p, min: Math.round(here.reduce((sum, s) => sum + published(s.time, !!s.fora), 0)), hora: '', n, ...(fora ? { fora: true as const } : {}), ...(lunch ? { almoco: lunch.text } : {}) }
    }) }
  }),
}
/** O que se oferece em "Partir de um roteiro": primeiro os três dias da casa. */
export const startRoutes: PRoute[] = [houseRoute, ...routes]
const routeMap = new Map(startRoutes.map(r => [r.id, r]))
export const routeById = (id: string | undefined) => (id ? routeMap.get(id) : undefined)
/** Regras de acesso de carro por época, registradas nas fichas. */
const access: { lugar: string; sempre?: true; traslado?: string; desde: string; ano: number; de: string; ate: string; das: string; as: string; texto: string }[] = D.acessos
const placeMap = new Map([...places, ...museumPlaces].map(p => [p.id, p])), baseMap = new Map(bases.map(b => [b.id, b]))
/** Estações de Barcelona que servem só de ponto de partida ou de chegada (src/planner/stations.json, coordenadas do OpenStreetMap). Não são lugares a visitar: ficam fora de `places`, de `isPlace` e das paradas. */
export const stations: PPlace[] = stationsRaw.estacoes.map(x => ({
  id: x.id, nome: x.nome, lat: x.lat, lng: x.lng, bcn: true, dest: 'barcelona', tipo: 'estacao', area: false, url: '', foto: null, vis: null, visEst: 'desconhecido', ab: { est: 'desconhecido' }, res: null,
  mun: 'Barcelona', acesso: null, pernoite: null, combina: [], modo: 'livre', fora: null, preco: { adulto: null, gratis: true, texto: null, fonte: null, est: 'desconhecido' },
}))
const stationMap = new Map(stations.map(p => [p.id, p]))
export const isStation = (id: unknown): id is string => typeof id === 'string' && stationMap.has(id)
export const placeOf = (id: string): PPlace => placeMap.get(id) ?? stationMap.get(id)!
/** O planejador conhece este lugar? */
export const isPlace = (id: unknown): id is string => typeof id === 'string' && placeMap.has(id)
export const baseOf = (id: string): PBase => baseMap.get(id) ?? baseMap.get('barcelona')!

// ───────── utilitários ─────────
const mm = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3)
/** Hora válida, "HH:MM" */
export const isTime = (x: unknown): x is string => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x)
/** Data que existe no calendário, "AAAA-MM-DD" */
/** Distância em linha reta, em km. */
const air = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180))
/** Bases que fazem sentido para esta viagem: Barcelona, as que já usa e as que ficam até 40 km em linha reta de alguma parada fora da cidade. */
export const usefulBases = (t: Trip) => {
  const used = new Set(['barcelona', t.from, t.to, ...t.days.map(d => d.sleep)]), away = t.days.flatMap(d => d.stops.map(s => s.p)).filter(p => !placeOf(p).bcn)
  return bases.filter(b => used.has(b.id) || away.some(p => air(b, placeOf(p)) <= 40)).map(b => b.id)
}
/** Lugares mais perto do que já está marcado no dia (ou de onde se dorme), sem os que a viagem já tem. */
export const nearDay = (t: Trip, i: number, n = 8) => {
  const has = new Set(t.days.flatMap(d => d.stops.map(s => s.p))), own = t.days[i].stops.map(s => s.p), at = own.length ? own : [baseKey(i ? t.days[i - 1].sleep : t.from), baseKey(t.days[i].sleep)]
  return places.filter(p => !has.has(p.id)).map(p => ({ p, d: Math.min(...at.map(k => air(posOf(k), p))) })).sort((a, b) => a.d - b.d).slice(0, n).map(x => x.p)
}
export const isDate = (x: unknown): x is string => typeof x === 'string' && /^20\d\d-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x + 'T12:00:00Z')) && new Date(x + 'T12:00:00Z').toISOString().slice(0, 10) === x
const tm = (x: unknown): number | null => (isTime(x) ? mm(x) : null)
const hh = (m: number) => { const x = Math.max(0, Math.round(m)); return `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }
const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}` : `${m} min`)
const r5 = (m: number) => Math.max(5, Math.round(m / 5) * 5)
const plus = (date: string, n: number) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const dow = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay()
const br = (d: string) => d.split('-').reverse().join('/')
const label = (date: string) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'))
const uid = () => Math.random().toString(36).slice(2, 10)
/** A versão guardada para desfazer nunca muda: passa adiante sem ser copiada. */
const clone = ({ antes, ...t }: Trip): Trip => ({ ...structuredClone(t), ...(antes ? { antes } : {}) })
const baseKey = (id: string) => `base:${id}`
const HOME = 'base:barcelona'
const isBase = (k: string) => k.startsWith('base:')
/** Serve de partida ou chegada (de um dia ou da viagem): qualquer lugar do guia com coordenadas, ou uma das estações. */
export const endpointOk = (k: unknown): k is string => typeof k === 'string' && Number.isFinite((placeMap.get(k) ?? stationMap.get(k))?.lat) && Number.isFinite((placeMap.get(k) ?? stationMap.get(k))?.lng)
/** O ponto escolhido vale neste dia? Um lugar de Barcelona só substitui a casa; um de fora vale com qualquer base. */
const endpointAt = (k: unknown, base: string): k is string => endpointOk(k) && (base === HOME || !placeOf(k).bcn)
/** Transporte que vale no dia `i`: o do dia, se houver, ou o da viagem. */
export const modeOfDay = (t: Pick<Trip, 'mode' | 'days'>, i: number): Mode => t.days[i]?.modo ?? t.mode
/** Os dias em que o transporte não é o da viagem (índices). */
export const otherModeDays = (t: Pick<Trip, 'mode' | 'days'>) => t.days.flatMap((d, i) => (d.modo && d.modo !== t.mode ? [i] : []))
const MODE_NAME: Record<Mode, string> = { carro: 'de carro', tp: 'de transporte público' }
/** "de carro", ou "de transporte público (de carro nos dias 2 e 3)" quando há dias com outro transporte. */
export const modeSummary = (t: Pick<Trip, 'mode' | 'days'>) => {
  const n = otherModeDays(t).map(i => i + 1)
  return n.length ? `${MODE_NAME[t.mode]} (${MODE_NAME[t.mode === 'carro' ? 'tp' : 'carro']} ${onDays(n)})` : MODE_NAME[t.mode]
}
const nameOf = (k: string) => (isBase(k) ? baseOf(k.slice(5)).nome : placeOf(k).nome)
/** Nome de quem lê o trajeto: em Barcelona parte-se de casa. */
const placeLabel = (k: string) => (k === 'base:barcelona' ? 'Casa, em Barcelona' : nameOf(k))
/** Trajeto no Google Maps. De (ou para) casa, o guia não sabe o endereço: a ponta fica em branco na ida, e no centro da cidade na volta. */
export const mapsUrl = (a: string, b: string, how: string) => {
  const at = (k: string) => `${posOf(k).lat},${posOf(k).lng}`
  return `https://www.google.com/maps/dir/?api=1${a === 'base:barcelona' ? '' : `&origin=${at(a)}`}&destination=${at(b)}&travelmode=${how === 'carro' ? 'driving' : how === 'a-pe' ? 'walking' : 'transit'}`
}
const posOf = (k: string) => (isBase(k) ? baseOf(k.slice(5)) : placeOf(k))
const inBcn = (k: string) => (isBase(k) ? k === 'base:barcelona' : placeOf(k).bcn)
export const lastDate = (t: Trip) => plus(t.date, t.days.length - 1)

const carIdx = new Map<string, number>(D.carro.nos.map((k: string, i: number) => [k, i]))
const walkIdx = new Map<string, number>(D.ape.nos.map((k: string, i: number) => [k, i]))
/** Os museus e as estações não estão nas tabelas de tempos: de carro, para fora da cidade, conta o lugar do guia mais perto. */
const nearest = new Map([...museumPlaces, ...stations].map(m => [m.id, places.filter(p => p.bcn && carIdx.has(p.id)).sort((a, b) => air(a, m) - air(b, m))[0].id]))
const carNode = (k: string) => (isBase(k) ? k : nearest.get(k) ?? placeOf(k).via ?? k)
/** Minutos de carro, sem trânsito */
const car = (a: string, b: string): number => D.carro.min[carIdx.get(carNode(a))!]?.[carIdx.get(carNode(b))!] ?? 0
const carKm = (a: string, b: string): number => D.carro.km[carIdx.get(carNode(a))!]?.[carIdx.get(carNode(b))!] ?? 0
const walk = (a: string, b: string): number | null => { const i = walkIdx.get(a), j = walkIdx.get(b); return i === undefined || j === undefined ? null : D.ape.min[i][j] }
/** A pé dentro de Barcelona: a tabela ou, para os museus, a linha reta com mais 30% por causa das ruas. */
const onFoot = (a: string, b: string) => walk(a, b) ?? Math.max(1, Math.round(air(posOf(a), posOf(b)) * 1.3 * 13))
const season = (md: string, de?: string, ate?: string) => (!de || !ate ? true : de <= ate ? md >= de && md <= ate : md >= de || md <= ate)

// ───────── duração da visita ─────────
const FACTOR: Record<Pace, number> = { rapido: 0.8, equilibrado: 1, tranquilo: 1.2 }
const PACE_TEXT: Record<Pace, string> = { rapido: 'ritmo rápido: 80%', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo: 120%' }
const PERIOD = { 'meio-dia': 180, dia: 360, 'fim-de-semana': 360 } as const
/** A parada vai ser vista só por fora? */
export const isOutside = (s: Pick<Stop, 'p' | 'fora'>) => !!s.fora && placeOf(s.p).modo === 'ambos'
/** O que o roteiro de origem diz desta parada. */
const routeStops = (s: Stop, trip?: Trip) => { const dias = routeById(trip?.src)?.dias ?? []; return (s.rs ? dias.slice(+s.rs.split('.')[0], +s.rs.split('.')[0] + 1) : dias).flatMap(d => d.paradas).filter(x => x.p === s.p) }
const visit = (s: Stop, pace: Pace, trip?: Trip): { min: number; state: State; why: string; base: number } => {
  if (s.min) return { min: s.min, state: 'ajustado', why: 'Duração escolhida por você.', base: s.min }
  // o tempo do roteiro vale para o modo de ver que ele propõe: quem troca "por fora" por "entrar" recebe o tempo de entrar
  const seenOut = !!s.rmin && placeOf(s.p).modo === 'ambos' && routeStops(s, trip).some(x => x.fora)
  if (isOutside(s) && s.rmin && seenOut) return { min: s.rmin, state: 'recomendacao', why: `Só por fora. O roteiro dá ${dur(s.rmin)} a este lugar.`, base: s.rmin }
  if (isOutside(s)) {
    const x = placeOf(s.p).fora!, m = Math.max(5, x.min)
    return { min: m, state: 'recomendacao', why: `Só por fora, cerca de ${dur(m)}. ${x.nota}`, base: m }
  }
  const p = placeOf(s.p), f = FACTOR[pace], adj = (b: number) => Math.max(15, r5(b * f))
  const tail = pace === 'equilibrado' ? '' : ` (${PACE_TEXT[pace]})`
  if (s.rmin && !seenOut) return { min: adj(s.rmin), state: 'recomendacao', why: `O roteiro dá ${dur(s.rmin)} a este lugar${tail}.`, base: s.rmin }
  if (p.vis && 'min' in p.vis) {
    const b = r5((p.vis.min + p.vis.max) / 2)
    return { min: adj(b), state: 'recomendacao', why: `O guia recomenda ${p.vis.min === p.vis.max ? dur(p.vis.min) : `de ${dur(p.vis.min)} a ${dur(p.vis.max)}`}${tail}.`, base: b }
  }
  if (p.vis && 'periodo' in p.vis) {
    const b = PERIOD[p.vis.periodo]
    return { min: adj(b), state: 'estimado', why: `A ficha recomenda ${p.vis.periodo === 'meio-dia' ? 'meio dia' : 'um dia'}; o plano conta ${dur(adj(b))}${tail}.`, base: b }
  }
  return { min: adj(60), state: 'desconhecido', why: 'O guia não tem duração para este lugar; o plano reserva 1 h. Ajuste como preferir.', base: 60 }
}

/** Duração que o plano daria à parada, entrando ou só por fora, sem a escolhida à mão. */
export const autoMinutes = (s: Stop, pace: Pace, fora: boolean, trip?: Trip) => visit({ ...s, min: undefined, fora }, pace, trip).min

// ───────── ingressos ─────────
export const euro = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')} €`
const priceOn = (x: { adulto: number | null; porData?: ByDate[] }, date?: string) => {
  const hit = date && x.porData?.find(r => (r.de.length === 10 ? date >= r.de && (!r.ate || date <= r.ate) : season(date.slice(5), r.de, r.ate)))
  return hit ? hit.adulto : x.adulto
}
/** Ingresso de um adulto neste lugar, entrando ou só por fora. Com data, vale o preço dessa data. */
export const ticket = (id: string, fora = false, date?: string): { eur: number | null; state: State; text: string } => {
  const p = placeOf(id)
  if (fora && p.modo === 'ambos') return { eur: 0, state: 'recomendacao', text: 'grátis' }
  if (p.preco.gratis) return { eur: 0, state: p.preco.est === 'confirmado' ? 'confirmado' : 'estimado', text: paidInside[id] ? 'entrada livre, com atrações pagas dentro' : 'grátis' }
  const eur = priceOn(p.preco, date)
  if (eur === null) return { eur: null, state: 'desconhecido', text: 'pago, sem preço confirmado' }
  return { eur, state: p.preco.est === 'estimado' ? 'estimado' : 'confirmado', text: `a partir de ${euro(eur)} por adulto` }
}
/** Atrações pagas dentro de um lugar de acesso livre, com o preço e a abertura na data. `skip`: lugares que já são paradas da viagem. */
const paidAt = (id: string, date: string, skip: Set<string>): PaidOption[] =>
  (paidInside[id] ?? []).filter(x => !(x.lugar && skip.has(x.lugar)) && !skip.has(museumInside[x.nome])).map(x => {
    const p = placeOf(id), mine = p.dentro?.find(d => d.nome === x.nome), hor = mine?.horario ?? x.horario
    const own = x.lugar ? placeOf(x.lugar) : undefined, hours = hor ? openHours({ ...hor, est: 'confirmado' }, 'so-entrar', date, p.mun) : own ? openOn(own, date) : undefined
    return {
      nome: x.nome, lugar: x.lugar, eur: own ? priceOn(own.preco, date) : priceOn(x, date), texto: own ? own.preco.texto ?? undefined : mine?.texto ?? x.texto, fonte: own ? own.preco.fonte ?? undefined : x.fonte,
      aberto: hours?.text.replace(/\.$/, ''), fechado: hours?.kind === 'fechado' || undefined,
    }
  })
const noCost: Cost = { eur: 0, unknown: 0, options: 0 }
const sumCost = (list: Cost[]): Cost => list.reduce((a, c) => ({ eur: Math.round((a.eur + c.eur) * 100) / 100, unknown: a.unknown + c.unknown, options: a.options + c.options }), noCost)
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
/** O total para todos, quando a viagem tem mais de um adulto. */
export const groupText = ({ eur, unknown }: Cost, people = 1, kids = 0) => {
  if (!kids) return eur && people > 1 ? `Para ${people} adultos: a partir de ${euro(Math.round(eur * people * 100) / 100)}. Crianças não entram na conta: veja os descontos em cada site.` : ''
  const who = count(kids, 'criança', 'crianças')
  // o guia só tem preço de adulto: nos ingressos pagos, a criança fica fora do total, e a frase diz isso
  if (!eur && !unknown) return `${who}: nos lugares desta conta não há ingresso a pagar.`
  const adults = eur ? `Para ${count(people, 'adulto', 'adultos')}: a partir de ${euro(Math.round(eur * people * 100) / 100)}. ` : ''
  return `${adults}${who}: preço de criança não informado nos ingressos pagos. O total é só dos adultos, e fica incompleto: veja o preço de criança em cada site.`
}
/** Na linha de um lugar pago, quando a viagem tem crianças. */
export const KID_PRICE = 'Preço de criança não informado: fora do total.'
/** Total por adulto em palavras. O que não tem preço e o que é opcional aparece sempre como fora da conta, nunca como zero. */
export const costText = ({ eur, unknown, options }: Cost) => {
  // o que não tem preço nunca apaga o que se sabe: fica ao lado do total
  const missing = [unknown ? count(unknown, 'ingresso sem preço confirmado', 'ingressos sem preço confirmado') : '', options ? count(options, 'atração paga opcional', 'atrações pagas opcionais') : ''].filter(Boolean).join(' e ')
  if (eur) return `a partir de ${euro(eur)} por adulto${missing ? `, sem contar ${missing}` : ''}`
  if (unknown) return `${count(unknown, 'ingresso sem preço confirmado', 'ingressos sem preço confirmado')}${options ? `; ${count(options, 'atração paga opcional', 'atrações pagas opcionais')} à parte` : ''}`
  return options ? `sem ingresso obrigatório; ${missing} à parte` : 'sem ingressos a pagar'
}
/** O que entra na conta e o que fica fora, com os nomes. */
export const costDetail = (days: PlanDay[]): CostDetail => {
  const out: CostDetail = { included: [], unknown: [], options: [] }
  for (const d of days) for (const r of d.rows) {
    if (r.type !== 'visit' || r.status === 'pulado') continue
    if (r.cost.eur === null) out.unknown.push(r.place.nome)
    else if (r.cost.eur) out.included.push({ nome: r.cost.nome ?? r.place.nome, eur: r.cost.eur })
    for (const o of r.options ?? []) if (!out.options.some(x => x.nome === o.nome && x.onde === r.place.nome)) out.options.push({ nome: o.nome, eur: o.eur, onde: r.place.nome })
  }
  return out
}
/** Preço de uma atração opcional em palavras. */
export const optionPrice = (eur: number | null) => (eur === null ? 'sem preço confirmado' : `a partir de ${euro(eur)}`)
export const costOutside = (mode: Mode | 'misto') => `Fora da conta: ${mode === 'misto' ? 'combustível, pedágio, estacionamento, passagens' : mode === 'carro' ? 'combustível, pedágio, estacionamento' : 'passagens'}, comida e dormidas.`
/** O transporte da viagem para a frase acima: "misto" quando há dias de carro e dias de transporte público. */
export const usedMode = (t: Pick<Trip, 'mode' | 'days'>): Mode | 'misto' => (otherModeDays(t).length ? 'misto' : t.mode)

// ───────── abertura ─────────
type Open = { kind: 'livre' | 'desconhecido' | 'fechado' | 'aberto'; windows: [number, number, number?][]; text: string; state: State; /** Por que está fechado: dia da semana, data ou época */ why?: 'semana' | 'data' | 'epoca'; /** Horário publicado para outro período: serve só de referência */ ref?: true; /** Fecha ao anoitecer: a hora de fechar é aproximada */ dusk?: true; /** O horário deste dia é uma exceção sem hora publicada */ note?: true }
/** Hora aproximada do pôr do sol em Barcelona, por mês. Não vem de uma ficha: é a hora mais cedo de cada mês, arredondada para baixo, calculada pela fórmula solar
    padrão (NOAA) para 41,39° N 2,17° E, com a hora de verão. Em março e outubro a hora oficial muda no último domingo: antes e depois dele. */
const DUSK = ['17:30', '18:05', '18:40', '20:15', '20:45', '21:15', '21:05', '20:25', '19:30', '18:45', '17:20', '17:20'], DUSK_MARCH = '20:10', DUSK_OCTOBER = '17:45'
const dusk = (date: string) => {
  const m = +date.slice(5, 7), last = plus(`${date.slice(0, 7)}-31`, -dow(`${date.slice(0, 7)}-31`))
  return mm(m === 3 && date >= last ? DUSK_MARCH : m === 10 && date >= last ? DUSK_OCTOBER : DUSK[m - 1])
}
const inDates = (datas: string[] | undefined, date: string) => !!datas?.some(x => x === date || x === date.slice(5) || (x === 'sexta-feira-santa' && date === plus(easter(+date.slice(0, 4)), -2)) || (x === 'segunda-de-pascoa' && date === plus(easter(+date.slice(0, 4)), 1)) || (x === 'segunda-de-pentecostes' && date === plus(easter(+date.slice(0, 4)), 50)))
const ruleHits = (r: HoursRule, date: string, wd: number) => (r.datas ? inDates(r.datas, date) : season(date.slice(5), r.de, r.ate) && (!r.dias || r.dias.includes(wd)))
/** A regra fala desta época do ano, mesmo que não deste dia? Fora dela, não se sabe se abre. */
const ruleCovers = (r: HoursRule, date: string) => {
  if (!r.datas) return season(date.slice(5), r.de, r.ate)
  const full = r.datas.filter(x => x.length === 10).sort()
  return !full.length || (date >= full[0] && date <= full[full.length - 1])
}
const lastIn = (r: HoursRule) => tm(r.ultimaEntrada) ?? (r.ultimaEntradaMinAntes && tm(r.fecha) !== null ? tm(r.fecha)! - r.ultimaEntradaMinAntes : undefined)
/** Feriado em que esta parte segue o horário de domingo */
const asSunday = (ab: Omit<Hours, 'est'>, parte: string | undefined, date: string, mun?: string) => {
  const has = (x: true | string[] | undefined) => x === true || (!!parte && !!x?.includes(parte))
  return (has(ab.feriadosComoDomingo) && isHoliday(date, mun)) || (has(ab.feriadosReligiosos) && holidaysOn(date, new Set()).names.some(n => RELIGIOUS.test(n)))
}
const RELIGIOUS = /Reis|Sexta-feira Santa|Assunção|Todos os Santos|Imaculada|Natal|Sant Esteve/
const openHours = (ab: Hours, modo: PPlace['modo'], date: string, mun?: string): Open => {
  const o = readHours(ab, modo, date, mun), v = ab.validade, note = ab.nota ? ` ${ab.nota}` : ''
  if (!v || (date >= v.de && date <= v.ate) || o.kind === 'livre' || (o.kind === 'desconhecido' && !o.windows.length)) return { ...o, text: o.text + note }
  // fora do período publicado, nem "aberto" nem "fechado" são certos
  return { ...o, kind: o.kind === 'fechado' ? 'desconhecido' : o.kind, state: 'estimado', ref: true, text: `Referência, do horário de ${br(v.de)} a ${br(v.ate)}: ${o.text[0].toLowerCase()}${o.text.slice(1)} Confira para a sua data.${note}` }
}
const readHours = (ab: Hours, modo: PPlace['modo'], date: string, mun?: string): Open => {
  const free = 'Acesso livre à área.', wdOf = (parte?: string) => (asSunday(ab, parte, date, mun) ? 0 : dow(date)), rules = ab.regras ?? [], exceptions = ab.excecoes ?? []
  const names = [...new Set([...rules, ...exceptions].map(r => r.parte))]
  // O horário de uma parte vale para a visita inteira quando é nela que se entra (o MNAC, a visita ao Palau) ou quando é o próprio recinto.
  const only = names.length === 1 && names[0] && (modo !== 'livre' || names[0] === 'Recinto') ? names[0] : undefined
  const whole = (x: { parte?: string }) => !x.parte || x.parte === only
  const closedDay = (x: (parte?: string) => boolean) => ab.fechaNosDias?.some(d => (typeof d === 'number' ? x(undefined) && d === wdOf() : x(d.parte) && d.dias.includes(wdOf(d.parte)) && !(d.excetoFeriados && isHoliday(date, mun)))) ?? false
  if (ab.fechado?.some(r => season(date.slice(5), r.de, r.ate))) return { kind: 'fechado', windows: [], text: 'Fechado nesta época.', state: ab.est, why: 'epoca' }
  // partes com horário próprio dentro de uma área livre
  const parts = names.filter((n): n is string => !!n && n !== only).map(n => {
    const mine = rules.filter(r => r.parte === n), e = exceptions.find(x => x.parte === n && inDates(x.datas, date))
    if (e) return `${n}: ${e.fechado ? 'fechado neste dia' : e.abre ? `${e.abre}–${e.fecha}` : e.nota ?? 'horário especial'}`
    const w = mine.filter(r => ruleHits(r, date, wdOf(n)) && r.abre).map(r => `${r.abre}${r.fecha ? '–' + r.fecha : ''}`)
    return `${n}: ${w.length ? [...new Set(w)].join(' e ') : closedDay(p => p === n) || mine.some(r => ruleCovers(r, date)) ? 'fechado neste dia' : 'horário desta época não registrado'}`
  }).join('; ')
  const main = rules.filter(whole), e = exceptions.find(x => whole(x) && inDates(x.datas, date)), who = only && only !== 'Recinto' ? `${only}: ` : ''
  if (e?.fechado) return { kind: 'fechado', windows: [], text: `${who}fechado neste dia.`.replace(/^f/, 'F'), state: ab.est, why: 'data' }
  if (e?.nota && tm(e.abre) === null) return { kind: 'desconhecido', windows: [], text: `${who}${e.nota} Confirme antes de ir.`, state: 'desconhecido', note: true }
  if (!main.length) return modo === 'livre' && names.length ? { kind: 'livre', windows: [], text: [free, parts && parts + '.'].filter(Boolean).join(' '), state: ab.est } : { kind: 'desconhecido', windows: [], text: 'Horário não registrado no guia: confirme antes de ir.', state: 'desconhecido' }
  if (ab.fechaFeriados && !e && isHoliday(date, mun)) return { kind: 'fechado', windows: [], text: 'Fechado nos feriados.', state: ab.est, why: 'data' }
  if (closedDay(p => !p || p === only)) return { kind: 'fechado', windows: [], text: `${who}fechado ${WEEKDAYS[dow(date)]}.`.replace(/^f/, 'F'), state: ab.est, why: 'semana' }
  const today = main.filter(r => ruleHits(r, date, wdOf(only)) && tm(r.abre) !== null)
  const w: Open['windows'] = tm(e?.abre) !== null ? [[mm(e!.abre!), tm(e!.fecha) ?? 1439]] : today.map(r => [mm(r.abre!), tm(r.fecha) ?? (r.fecha === 'anoitecer' ? dusk(date) : 1439), lastIn(r)] as [number, number, number?]).sort((a, b) => a[0] - b[0])
  if (!w.length) return main.some(r => ruleCovers(r, date))
    ? { kind: 'fechado', windows: [], text: `${who}pelo horário do guia, não abre neste dia.`.replace(/^p/, 'P'), state: ab.est, why: 'semana' }
    : { kind: 'desconhecido', windows: [], text: `${who}o horário desta época não está no guia: confirme antes de ir.`.replace(/^o/, 'O'), state: 'desconhecido' }
  const word = today.map(r => r.fecha).find(x => x && tm(x) === null), dark = !e && word === 'anoitecer'
  const say = (x: Open['windows'][number]) => {
    const last = x[2] !== undefined ? `, última entrada ${hh(x[2])}` : ''
    if (dark) return `a partir das ${hh(x[0])}${last}, até o anoitecer (por volta das ${hh(x[1])}, hora aproximada)`
    return x[1] === 1439 ? `a partir das ${hh(x[0])}${last || (word ? `, até o ${word}` : ' (hora de fechar não registrada)')}` : `${hh(x[0])}–${hh(x[1])}${last}`
  }
  return { kind: 'aberto', windows: w, text: `${who}${who ? 'aberto' : 'Aberto'} ${w.map(say).join(' e ')}${e ? ' (horário especial deste dia)' : ''}.${parts ? ` ${parts}.` : ''}`, state: ab.est, ...(dark ? { dusk: true as const } : {}) }
}
export const openOn = (p: PPlace, date: string, inside = p.dentro): Open => {
  if (p.ab.livre && !inside?.length) return { kind: 'livre', windows: [], text: 'Espaço público, de acesso livre.', state: 'estimado' }
  // a rua não fecha, mas as atrações de dentro têm porta: cada uma com o horário deste dia
  if (p.modo === 'livre' && inside?.length) {
    const parts = inside.map(x => { const h = openHours({ ...x.horario, est: 'confirmado' }, 'so-entrar', date, p.mun); return `${x.curto[0].toUpperCase()}${x.curto.slice(1)}: ${h.kind === 'fechado' ? `fechado ${h.why === 'semana' ? WEEKDAYS[dow(date)] : h.why === 'epoca' ? 'nesta época' : 'neste dia'}.` : h.text.replace(/^Aberto /, '')}` })
    return { kind: 'livre', windows: [], text: `Passear é livre. ${parts.join(' ')}`, state: p.ab.regras?.length ? p.ab.est : 'estimado' }
  }
  // cidades, praias e parques sem horário no guia são ruas e paisagem: não há porta que feche
  if (p.modo === 'livre' && !p.ab.regras?.length) return { kind: 'livre', windows: [], text: paidInside[p.id]?.some(x => !/^(Ônibus|Voo)/.test(x.nome)) ? 'Passear é livre. As atrações de dentro têm horário próprio, que não está no guia.' : 'Espaço de acesso livre.', state: 'estimado' }
  return openHours(p.ab, p.modo, date, p.mun)
}

// ───────── feriados ─────────
/** Domingo de Páscoa (algoritmo gregoriano), "AAAA-MM-DD". */
const easter = (y: number) => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114
  return `${y}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`
}
const USUAL: Record<string, string> = {
  '01-01': 'Ano-Novo', '01-06': 'Reis', '05-01': 'Dia do Trabalho', '06-24': 'São João', '08-15': 'Assunção', '09-11': 'Diada da Catalunha', '10-12': 'Festa Nacional da Espanha',
  '11-01': 'Todos os Santos', '12-06': 'Dia da Constituição', '12-08': 'Imaculada Conceição', '12-25': 'Natal', '12-26': 'Sant Esteve',
}
/** Feriados de uma data. Fora do ano com calendário oficial no guia, devolve os que costumam ser feriado, marcados como tal. */
export const holidaysOn = (date: string, muns: Set<string | undefined>): { names: string[]; usual: boolean } => {
  if (+date.slice(0, 4) === D.feriados.ano) return { usual: false, names: (D.feriados.dias as any[]).filter(f => f.d === date && (!f.mun || muns.has(f.mun))).map(f => (f.mun ? `${f.n.replace(/ \(.*/, '')} em ${f.mun}` : f.n)) }
  const e = easter(+date.slice(0, 4)), names: string[] = []
  if (USUAL[date.slice(5)]) names.push(USUAL[date.slice(5)])
  if (date === plus(e, -2)) names.push('Sexta-feira Santa')
  if (date === plus(e, 1)) names.push('Segunda-feira de Páscoa')
  if (muns.has('Barcelona') && date === plus(e, 50)) names.push('Segunda-feira de Pentecostes, em Barcelona')
  if (muns.has('Barcelona') && date.slice(5) === '09-24') names.push('La Mercè, em Barcelona')
  return { names, usual: true }
}
const isHoliday = (date: string, mun = 'Barcelona') => holidaysOn(date, new Set([mun])).names.length > 0

// ───────── deslocamentos ─────────
const say = (h: string) => `${+h.slice(0, 2)}h${h.slice(3) === '00' ? '' : h.slice(3)}`
/** O que se diz na linha de uma parada impossível: o problema, a consequência e o que fazer. */
const noFit = (what: string, fix = 'Passe para outro dia ou tire.') => `Não cabe: ${what}. ${fix}`
const CHANGE = 'Mude a hora, passe para outro dia ou tire.'
type Leg = { min: number; how: 'a-pe' | 'carro' | 'transporte' | 'desconhecido'; state: State; text: string; detail?: string; alt?: string; km?: number; /** Hora em que o trecho começa, quando depende de uma partida */ depart?: number; /** Última hora a que se pode sair do lugar e ainda pegar a volta conhecida */ last?: number; opcoes?: TransitOption[]; warns: Warn[] }
/** Minutos reservados entre Barcelona e a estação ou parada de saída (ou da chegada até a cidade). Estimativa do guia. */
const ACCESS = 30
/** Dia em que o transporte foi consultado */
const consulted: string = (D.extra as any[]).map(x => x.em).sort().at(-1) ?? D.geradoEm
const linkTo = (k: string) => D.links.find((l: any) => l.para.includes(k)) ?? (isBase(k) ? D.links.find((l: any) => l.para.some((p: string) => !isBase(p) && carKm(k, p) <= 3)) : D.links.find((l: any) => l.para.some((p: string) => sameTown(k, p))))
/** Atração da mesma cidade ou ficha, a pé do centro: chega-se pela ligação do destino e o resto é a pé. */
const sameTown = (k: string, p: string) => { if (isBase(k) || isBase(p) || k === p || inBcn(k)) return false; const a = placeOf(k), b = placeOf(p); return (a.dest === b.dest || (!!a.mun && a.mun === b.mun)) && carKm(k, p) <= 3 }
/** A parte de ônibus ou trem do que a ficha diz; nada, se ela só fala de carro. */
const transitOf = (modo?: string) => { const m = (modo ?? '').replace(/^carro \(ou (.+)\)$/i, '$1').replace(/^carro, ou /i, '').replace(/ \(ou carro\)$| ou carro .*$/i, ''); return /ônibus|trem|hife/i.test(m) ? m : undefined }
const cap1 = (x: string) => x[0].toUpperCase() + x.slice(1)
const validity = (vig: any[], date: string, what: string): Warn[] =>
  vig?.length && !vig.some(v => date >= v.de && date <= v.ate)
    ? [{ kind: 'vigencia', level: 'info', text: `${what}: o horário consultado vale de ${vig.map(v => `${br(v.de)} a ${br(v.ate)}`).join(' e de ')}. Para a sua data, confirme com o operador.` }]
    : []
/** `first`: primeiro trecho do dia, que pode começar antes da hora de saída para não perder a única partida útil. */
const leg = (a: string, b: string, t: number, trip: Trip, date: string, first = false): Leg | null => {
  if (a === b) return null
  const A = nameOf(a), B = nameOf(b), wd = dow(date)
  if (inBcn(a) && inBcn(b)) {
    const w = onFoot(a, b), straight = walk(a, b) === null
    const u = D.urbano.find((x: any) => x.de === a && x.para === b)
    // no modo "otimizar o percurso", cada trecho vai pelo meio mais rápido dos dois; nos outros, a pé até 25 min
    const total = u ? u.antes + u.veic + u.depois + 5 : 0
    if (u && !trip.walk && (orderMode(trip) === 'rota' ? total < w : w > 25)) {
      return { min: total, how: 'transporte', state: 'estimado', opcoes: [{ from: u.saida, line: u.linhas.join(' + '), to: u.desce, source: { line: u.fonte } }], text: `${u.linhas.join(' + ')}, desça em ${u.desce}, cerca de ${dur(total)}`, alt: `A pé seriam ${dur(w)}.`, warns: [],
        detail: `${u.descricao} No veículo: ${u.veic} min (planejador da TMB, dia útil). A pé até a parada e depois dela: ${u.antes + u.depois} min, estimados. Mais 5 min de espera, estimados${u.freq ? ` (${u.freq})` : ''}. Fim de semana, feriados e verão não verificados. Consultado em ${br(u.em)}.` }
    }
    if (!u && w > 30 && !trip.walk) {
      // Sem pesquisa para este par: estimativa calibrada nos trajetos pesquisados na TMB (porta a porta ≈ 12 min + 30% do tempo a pé).
      const est = r5(12 + w * 0.3)
      const near = (k: string) => (isBase(k) ? undefined : placeOf(k).est)?.map(x => `${x.em} (${x.l[0].toLowerCase()}${x.l.slice(1)})`).join(' ou '), on = near(a), off = near(b), metro = isBase(b) ? undefined : placeOf(b).metro
      return { min: est, how: 'transporte', state: 'estimado', text: `Metrô ou ônibus, cerca de ${dur(est)}${off ? ` · desça em ${off}` : on ? ` · embarque em ${on}` : ''}`, alt: `A pé seriam ${dur(w)}.`, warns: [],
        detail: `${on ? `Estação perto da saída: ${on}. ` : ''}${off ? `Estação perto da chegada: ${off}. ` : ''}` + `${metro ? `Metrô do museu: ${metro} ` : ''}Veja a baldeação no mapa. ` + 'Este trajeto não foi pesquisado um a um. O tempo é uma estimativa do guia, calibrada nos 13 trajetos de Barcelona consultados no planejador da TMB; pode variar uns 10 min. ' }
    }
    const warns: Warn[] = []
    return { min: w, how: 'a-pe', state: 'estimado', text: `A pé, ${dur(w)}`, detail: `${straight ? 'Estimativa pela distância em linha reta, com 30% a mais por causa das ruas' : 'Tempo calculado sobre o mapa'}${a === HOME || b === HOME ? ', contado da Plaça de Catalunya, no centro: de onde você dorme pode mudar' : ''}; não conta semáforos nem paradas.`, alt: u && w > 25 ? `De ${u.linhas.join(' + ')}: cerca de ${dur(u.antes + u.veic + u.depois + 5)}.` : undefined, warns }
  }
  const x = D.extra.find((e: any) => e.de === a && e.para === b && (e.sempre || trip.mode === 'tp'))
  if (x) {
    const hs: number[] = (x.partidas ?? []).map(mm), next = hs.find(h => h >= t)
    const warns: Warn[] = hs.length && next === undefined ? [{ kind: 'ultima-volta', level: 'atencao', nofit: noFit(`a última partida conhecida para ${B} é às ${say(hh(hs[hs.length - 1]))}, e você só estaria livre às ${say(hh(t))}. Ficaria sem transporte`), text: `${A} → ${B}: a última partida conhecida é às ${hh(hs[hs.length - 1])}; por este plano você só estaria livre às ${hh(t)}.` }] : []
    if (x.ate && t > mm(x.ate)) warns.push({ kind: trip.mode === 'tp' ? 'ultima-volta' : 'transporte', level: trip.mode === 'tp' ? 'atencao' : 'info', text: `${A}: para voltar a Barcelona de trem no mesmo dia, a descida tem de ser até as ${x.ate} (baixa temporada); por este plano seria às ${hh(t)}. As horas das descidas seguintes não estão no guia.` })
    if (x.vig?.de && (date < x.vig.de || date > (x.vig.ate ?? plus(x.vig.de, 150)))) warns.push({ kind: 'vigencia', level: 'info', text: `${A} → ${B}: as horas são do inverno de 2026–27${x.vig.ate ? '' : ', sem data de fim publicada'}. Para a sua data, confirme com o operador.` })
    const last = hs.length ? hs[hs.length - 1] : x.ate && trip.mode === 'tp' ? mm(x.ate) : undefined
    const fonte = D.links.find((l: any) => l.ref === (a === 'la-molina-masella' ? 'la-molina' : 'vall-de-nuria'))?.fonte
    return { min: x.min, how: 'transporte', state: x.est, opcoes: fonte ? [{ from: x.saida, line: x.descricao.startsWith('Trem de cremalheira') ? 'Trem de cremalheira' : 'Trem R3', to: x.desce, source: { line: fonte } }] : undefined, text: `Trem, desça em ${x.desce}, ${dur(x.min)}${next !== undefined ? ` · partida ${hh(next)}` : ''}`, depart: next, last, detail: `${x.descricao} ${x.limites} Consultado em ${br(x.em)}.`, warns }
  }
  const c = car(a, b), km = carKm(a, b)
  if (trip.mode === 'carro') {
    const pct = D.margem[`${a}>${b}`] ?? 15, extra = Math.ceil((c * pct) / 100 / 5) * 5
    const warns: Warn[] = []
    return { min: c, how: 'carro', state: 'estimado', km, text: `De carro, ${dur(c)} · ${km} km`, detail: `Tempo calculado sem trânsito${a === HOME || b === HOME ? ', contado do centro de Barcelona' : ''}. Margem sugerida: mais ${extra} min. Estacionamento não pesquisado.`, warns }
  }
  // transporte público
  const unknown = (why: string): Leg => ({ min: c, how: 'desconhecido', state: 'desconhecido', km, text: `Sem ligação de transporte público conhecida (de carro: ${dur(c)})`, detail: `${why} O plano conta o tempo de carro como mínimo; o tempo real será maior.`,
    warns: [{ kind: 'sem-ligacao', level: 'atencao', nofit: noFit(`o guia não conhece ônibus nem trem entre ${A} e ${B}. Sem carro, você não conseguiria fazer este caminho`), text: `${A} → ${B}: ${why} Sem carro, o dia não dá para fazer assim: mude o lugar de dia, tire-o ou vá de carro. Os horários seguintes contam só o tempo de carro (${dur(c)}) e servem apenas de referência.` }] })
  /** Há ônibus ou trem, mas o guia não tem a duração. */
  const untimed = (modo: string, opcoes?: TransitOption[]): Leg => ({ min: c, how: 'transporte', state: 'desconhecido', km, opcoes, text: `${cap1(modo)} · tempo de viagem não confirmado (de carro: ${dur(c)})`, detail: 'O guia indica este transporte, mas não tem o tempo de viagem. O plano conta o tempo de carro como mínimo; o real será maior.',
    warns: [{ kind: 'trecho-desconhecido', level: 'atencao', text: `${A} → ${B}: há ${modo}, mas o tempo de viagem não está no guia. Os horários seguintes do dia contam só o tempo de carro (${dur(c)}), como mínimo. Veja o horário no operador.` }] })
  if (inBcn(a) !== inBcn(b)) {
    const out = inBcn(a), far = out ? b : a
    let l = linkTo(far), less = 0
    if (!l?.dur) {
      // ponto de acesso de outro lugar (Ribes para Núria): usa a ligação desse lugar, sem o trecho final
      const p = places.find(x => x.via && (x.via === far || (isBase(far) && carKm(far, x.via) <= 3)) && linkTo(x.id)?.dur)
      const e = p && D.extra.find((y: any) => y.de === p.via && y.para === p.id)
      if (p && e) { l = linkTo(p.id); less = e.min }
    }
    if (l && !l.dur && transitOf(l.modo)) return untimed(transitOf(l.modo)!, (out ? l.opcoes : l.opcoes?.map((o: TransitOption) => ({ from: o.back, line: o.line, to: o.from, source: { line: o.source.line } })))?.filter((o: TransitOption) => o.from))
    if (!l || !l.dur) return unknown(l?.modo ? `O guia indica "${l.modo}", mas sem tempo de viagem.` : 'O guia não tem ligação de transporte público desde Barcelona.')
    // a atração herda a ligação do destino: falta o trecho a pé entre ela e o centro
    const hub = isBase(far) || l.para.includes(far) ? undefined : l.para.find((p: string) => sameTown(far, p)), foot = hub ? Math.max(5, walk(far, hub) ?? Math.round(Math.max(carKm(far, hub), carKm(hub, far)) * 13)) : 0
    const later = l.depois && date >= l.depois.de ? l.depois : undefined
    const warns: Warn[] = later ? [{ kind: 'vigencia', level: 'info', text: `${nameOf(far)}: as horas depois de ${br(l.vig[0].ate)} vêm do planejador do operador, sem tabela publicada. Confirme na semana da viagem.` }] : validity(l.vig, date, `${nameOf(far)} (${l.modo})`)
    if (l.obras) warns.push({ kind: 'obras', level: 'atencao', text: `${nameOf(far)}: ${l.obras.texto}` })
    for (const x of l.revisoes ?? []) if (date >= x.de && date <= x.ate) warns.push({ kind: 'obras', level: 'atencao', text: `${nameOf(far)}: ${x.texto}` })
    const price = l.precos?.find((x: any) => date <= x.ate)?.texto ?? l.preco
    // na volta, "trem até Figueres" é o trem de Figueres; viagens com baldeação ficam como a ficha as descreve
    const back = / \+ /.test(l.modo) ? l.modo : l.modo.replace(/ até (?=[A-Z])/g, ' de ')
    const base: Leg = { min: l.dur.max - less + ACCESS + foot, how: 'transporte', state: 'estimado', text: less ? `${out ? '' : 'Volta: '}${l.modo.replace(/ \+ trem de cremalheira/, '').replace(/ até Ribes de Freser/, '')}, cerca de ${dur(l.dur.max - less)}` : `${out ? '' : foot ? `Volta: a pé até a estação ou parada, cerca de ${dur(foot)}, e ` : 'Volta: '}${out ? l.modo : foot ? back[0].toLowerCase() + back.slice(1) : back}, ${l.dur.min === l.dur.max ? dur(l.dur.max) : `${dur(l.dur.min)} a ${dur(l.dur.max)}`} + ${ACCESS} min ${out ? 'até a estação' : 'da chegada até a cidade'}${out && foot ? ` + a pé até ${B}, cerca de ${dur(foot)}` : ''}`, warns,
      detail: [out && l.de && !l.opcoes?.length ? `Saída: ${l.de}.` : '', l.trocas, out ? l.freq : l.voltaTexto ? `Volta: ${l.voltaTexto}` : '', price ? `Preço: ${price}` : '', `A viagem ${l.durEst === 'confirmado' && !less ? 'tem duração confirmada na fonte' : 'é estimada'}; o plano soma ${ACCESS} min, estimados, para ${out ? 'chegar ao ponto de saída e embarcar' : 'ir da chegada até a parada seguinte em Barcelona'}.`].filter(Boolean).join(' ') }
    // Com "less" (acesso por outro lugar) a descida da ligação não é a deste trecho.
    const opcoes: TransitOption[] | undefined = less ? undefined : out ? l.opcoes : l.opcoes?.map((o: TransitOption) => ({ from: o.back, line: o.line, to: o.from, source: { line: o.source.line } }))
    if (opcoes?.length) {
      base.opcoes = opcoes
      if (out && opcoes[0].to) base.text += ` · desça em ${opcoes[0].to}`
      if (out && !opcoes[0].to) base.text += ' · parada de descida não confirmada'
    }
    if (out) {
      const hs: number[] = (later ? later.horas.map(mm) : (l.partidas ?? []).filter((x: any) => x.dias.includes(wd)).flatMap((x: any) => x.horas.map(mm))).sort((x: number, y: number) => x - y)
      if (l.partidas) {
        let next = hs.find(x => x >= t + ACCESS)
        // sair até 1 h mais cedo, de manhã, se a alternativa for esperar mais de 1 h 30 ou perder o dia
        const early = first && t < 720 ? hs.filter(x => x < t + ACCESS && x >= t + ACCESS - 60).at(-1) : undefined
        if (early !== undefined && (next === undefined || next - t > 90)) { next = early; warns.push({ kind: 'saida-antecipada', level: 'info', text: `Para pegar a partida das ${hh(early)} para ${B}, o plano sai às ${hh(early - ACCESS)}, antes da sua hora de saída.` }) }
        if (next !== undefined) { base.depart = next - ACCESS; base.text += ` · partida ${hh(next)}` }
        else warns.push({ kind: 'sem-partida', level: 'atencao', nofit: noFit(hs.length ? `a última partida conhecida para ${B} é às ${say(hh(hs[hs.length - 1]))}, e você só estaria livre às ${say(hh(t))}` : `neste dia da semana o guia não tem partidas para ${B}`), text: hs.length ? `${B}: não há partida conhecida depois das ${hh(t)} neste dia (última: ${hh(hs[hs.length - 1])}).` : `${B}: o horário do guia não tem partidas neste dia da semana.` })
      }
    } else {
      // um horário que só vale para uma data não serve para as outras: aparece como referência datada
      const known = (l.volta ?? []).filter((v: any) => v.hora), other = known.filter((v: any) => v.data && v.data !== date)
      const vs = later ? [later.volta] : known.filter((v: any) => (v.data ? v.data === date : !v.dias?.length || v.dias.includes(wd)))
      const what = (v: any) => v.servico || l.modo.replace(/ [(,+].*$|,.*$/, ''), when = (v: any) => { const days = v.data ? `em ${br(v.data)}` : !v.dias?.length || v.dias.length === 7 ? '' : v.dias.join() === '1,2,3,4,5' ? 'em dias úteis' : v.dias.join() === '0,6' ? 'no fim de semana' : '', nota = v.nota && !v.data ? v.nota.replace(/\.$/, '').replace(/^Por volta de$/, 'hora aproximada').replace(/^./, (c: string) => c.toLowerCase()) : ''; const x = [days, nota].filter(Boolean).join(', '); return x ? ` (${x})` : '' }
      const basis = `, ${later ? 'no planejador do operador, consultado' : 'horário consultado'} em ${br(consulted)}`
      for (const v of other) warns.push({ kind: 'vigencia', level: 'info', text: `${A}: ${vs.length ? `a hora de volta do plano é a de ${vs.map((x: any) => `${what(x)}, ${x.hora}${when(x)}`).join('; ')}. Em outro serviço, ` : ''}em ${br(v.data)}, a última volta (${what(v).toLowerCase().replace(/r11/, 'R11').replace(/renfe/, 'Renfe')}) saía às ${v.hora}. Confira para a sua data.` })
      if (vs.length) {
        // vários serviços podem ser alternativas ou etapas seguidas: vale o mais cedo dos últimos de cada um
        const by = new Map<string, any>()
        for (const v of vs) if (!by.has(what(v)) || mm(by.get(what(v)).hora) < mm(v.hora)) by.set(what(v), v)
        const list = [...by.values()].sort((x, y) => mm(x.hora) - mm(y.hora)), first = list[0], end = list[list.length - 1], last = mm(first.hora) + less - foot, late = mm(end.hora) + less - foot
        const old = l.vig?.length && !later && !l.vig.some((v: any) => date >= v.de && date <= v.ate) ? `, no horário que valeu até ${br(l.vig[l.vig.length - 1].ate)}` : ''
        base.last = last
        if (t > late) warns.push({ kind: 'ultima-volta', level: 'atencao', nofit: noFit(`a última volta conhecida sai às ${say(hh(late))}, e você só estaria livre às ${say(hh(t))}. Ficaria sem transporte para voltar`), text: `${A}: a última volta conhecida${old} sai às ${hh(late)}, de ${what(end)}${when(end)}, e por este plano você só estaria livre às ${hh(t)}. Encurte o dia ou durma fora.` })
        else if (t > last) warns.push({ kind: 'ultima-volta', level: 'atencao', text: `${A}: o último serviço de ${what(first)}${when(first)} conhecido sai às ${hh(last)} e por este plano você só estaria livre às ${hh(t)}. O guia registra ainda ${what(end)} às ${hh(late)}${when(end)}: confirme se serve para a volta.` })
        else base.text += ` · última volta ${hh(mm(first.hora) + less)}, de ${what(first)}${when(first)}${old || basis}${foot ? `; saia de ${A} até as ${hh(last)}` : ''}`
      } else warns.push({ kind: 'transporte', level: 'info', text: `${A}: a hora da última volta não está no guia. Confirme antes de ir.` })
    }
    return base
  }
  const la = linkTo(a), lb = linkTo(b)
  if (km <= 3 || (la && la === lb)) {
    const w = Math.max(5, Math.round(km * 13))
    return { min: w, how: 'a-pe', state: 'estimado', text: `A pé, cerca de ${dur(w)}`, detail: 'Estimativa pela distância; os dois lugares ficam na mesma localidade.', warns: [] }
  }
  return unknown('Não há ligação de transporte público pesquisada entre estes dois lugares.')
}

// ───────── plano de um dia ─────────
const LUNCH: Record<Pace, number> = { rapido: 45, equilibrado: 75, tranquilo: 90 }
/** Hora a partir da qual o dia passa do limite: 21h30 */
const LATE = 1290
/** Avisos que tornam a parada impossível nesse dia: ao distribuir, ela procura outro dia ou fica de fora. */
const IMPOSSIBLE = ['fechado', 'ultima-volta', 'sem-partida']
const WEEKDAYS = ['aos domingos', 'às segundas-feiras', 'às terças-feiras', 'às quartas-feiras', 'às quintas-feiras', 'às sextas-feiras', 'aos sábados']
const NEED = { obrigatoria: 'obrigatória', recomendada: 'recomendada' }
const onDays = (n: number[]) => (n.length > 1 ? `nos dias ${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : `no dia ${n[0]}`)
const MEAL = /^(almoço|lanche|piquenique)/i
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
/** Passo publicado a que uma parada ou atividade se refere. */
export const stepOf = (t: Trip, d: number, n: number): RouteStep | undefined => (t.src ? routeMap.get(t.src)?.dias[d]?.passos?.[n] : undefined)
const stopStep = (t: Trip, s: Stop) => { const m = s.rs?.split('.').map(Number); return m && stepOf(t, m[0], m[1]) }
/** Um lugar visitado em dois dias não oferece duas vezes o mesmo museu: a atração fica no dia em que o roteiro a cita ou, sem isso, na primeira visita. */
const ownsInside = (t: Trip, s: Stop, chave?: string) => {
  const same = t.days.flatMap(d => d.stops).filter(x => x.p === s.p && t.done[x.k] !== 'pulado' && !isOutside(x))
  if (same.length < 2) return true
  const cited = chave ? same.find(x => plain(stopStep(t, x)?.x ?? '').includes(chave)) : undefined
  return (cited ?? same[0]).k === s.k
}
const planDay = (trip0: Trip, i: number): PlanDay => {
  // o transporte escolhido para o dia vale para tudo o que se calcula nele
  const day = trip0.days[i], mode = day.modo ?? trip0.mode, trip = mode === trip0.mode ? trip0 : { ...trip0, mode }
  const date = plus(trip.date, i), from0 = baseKey(i ? trip.days[i - 1].sleep : trip.from), to0 = baseKey(i === trip.days.length - 1 ? trip.to : day.sleep)
  // partida e chegada escolhidas: as do dia ou, no primeiro e no último, as da viagem. Os tempos saem das mesmas tabelas dos outros trechos.
  const de = endpointAt(day.de, from0) ? day.de : i === 0 && endpointAt(trip.de, from0) ? trip.de : undefined, ate = endpointAt(day.ate, to0) ? day.ate : i === trip.days.length - 1 && endpointAt(trip.ate, to0) ? trip.ate : undefined
  const from = de ?? from0, to = ate ?? to0
  const rows: Row[] = [], warns: Warn[] = []
  const start = mm(trip.start), inTrip = new Set(trip.days.flatMap(d => d.stops.map(s => s.p)))
  /** Parada a que o caminho leva (na volta, a última do dia): é na linha dela que se diz que o trecho não dá */
  let aim: string | undefined
  let t = start, cur = from, lunched = !trip.lunch, drive = 0, walked = 0, visited = 0, free = 0, note: string | undefined, leaving = false
  const acts = (day.acts ?? []).map(a => ({ ...a, s: stepOf(trip, a.d, a.n)! })).filter(a => a.s && (trip.lunch || !(a.s.t === 'p' && MEAL.test(a.s.x)))).sort((a, b) => mm(a.s.h) - mm(b.s.h) || a.n - b.n)
  const paced = (m: number) => (trip.pace === 'equilibrado' ? m : r5(m * FACTOR[trip.pace]))
  const gap = (until: number, text: string) => { if (until > t) { const last = rows[rows.length - 1]; if (last?.type === 'free') { last.end = hh(until); last.min += until - t; last.text = text } else rows.push({ type: 'free', start: hh(t), end: hh(until), min: until - t, text }); free += until - t; t = until } }
  // a pessoa disse onde almoçou: o almoço fica aí, e não antes
  const alm = day.alm && day.stops.some(s => s.k === day.alm!.k && trip.done[s.k] !== 'pulado') ? day.alm : undefined
  const lunch = (tip?: string, force = false) => {
    if (lunched || (!force && (alm || t < 765 || t > 960 || acts.some(a => MEAL.test(a.s.x))))) return
    lunched = true
    rows.push({ type: 'lunch', start: hh(t), end: hh(t + LUNCH[trip.pace]), min: LUNCH[trip.pace], state: 'recomendacao', text: `Almoço perto de ${nameOf(cur)}${tip ? `. No roteiro: ${tip}` : ''}` })
    t += LUNCH[trip.pace]
  }
  const viaOf = (k: string) => (!isBase(k) ? placeOf(k).via : undefined)
  // lugares a que só se chega por um acesso próprio (cremalheira): passa-se primeiro pelo ponto de acesso
  const path = (dest: string) => { const vd = viaOf(dest), vc = viaOf(cur); return [...(vc && dest !== vc && vd !== vc ? [vc] : []), ...(vd && cur !== vd && vc !== vd ? [vd] : []), dest] }
  /** A que horas se chega saindo às `at`, e se há mesmo caminho a fazer. */
  const reach = (dest: string, at: number) => {
    let k = cur, moved = false
    for (const x of path(dest)) { const l = leg(k, x, at, trip, date); if (l && !sameSpot(x, l, k)) { moved = true; at = Math.max(at, l.depart ?? at) + l.min } k = x }
    return { at, moved }
  }
  const go = (dest: string) => {
    for (const x of path(dest)) hop(x)
    note = undefined
  }
  const sameSpot = (dest: string, l: Leg, at = cur) => (l.min < 3 && l.how !== 'desconhecido') || (l.how !== 'desconhecido' && (isBase(at) || isBase(dest)) && !inBcn(dest) && carKm(at, dest) <= 1)
  const hop = (dest: string) => {
    let l = leg(cur, dest, t, trip, date, !rows.length && cur === from)
    if (!l) return
    // o roteiro publicado diz que há trem ou ônibus, e o guia não pesquisou este trecho
    const said = l.how === 'desconhecido' && note?.match(/\b(trem|ônibus)(?: ou (trem|ônibus))?/i)
    if (said) l = { ...l, how: 'transporte', text: `${cap1(said[0])}, segundo o roteiro · tempo de viagem não confirmado (de carro: ${dur(l.min)})`, detail: 'O roteiro indica este transporte, mas o tempo não está no guia. O plano conta o tempo de carro como mínimo; o real será maior.', warns: [{ kind: 'trecho-desconhecido', level: 'atencao', text: `${nameOf(cur)} → ${nameOf(dest)}: o roteiro indica ${said[0].toLowerCase()}, mas o tempo de viagem não está no guia. Os horários seguintes do dia contam só o tempo de carro (${dur(l.min)}), como mínimo.` }] }
    let byCar = l.how === 'carro' ? l.min : 0
    if (l.how === 'carro') {
      const rule = access.find(a => (a.lugar === dest || a.lugar === cur) && season(date.slice(5), a.de, a.ate)), hits = (m: number) => !!rule && m >= mm(rule.das) && m <= mm(rule.as)
      if (rule && (rule.lugar === cur ? shuttle || (!rule.sempre && hits(t)) : hits(t + l.min))) {
        const span = `das ${say(rule.das)} às ${say(rule.as)}`, rest = Math.max(0, l.min - car(rule.desde, rule.lugar)), there = rule.lugar === dest
        if (!rule.sempre) l = { ...l, text: `${l.text} · em ${rule.ano}, em datas marcadas, a estrada do farol fechava a carros ${span}: confira o ano` }
        else {
          byCar = rest
          shuttle = there
          l = { ...l, how: 'transporte', state: 'desconhecido', km: undefined, detail: `${rule.traslado ? `Traslado de ${rule.ano}, ida e volta: 7 €.` : 'Nesta época o traslado já não circulava; a pé, há o caminho antigo do farol (GR-11).'} O tempo de traslado e de espera não está no guia: o plano conta o de carro (${dur(l.min)}) como mínimo. Regra e traslado de ${rule.ano}: confira os do ano da sua viagem.`,
            text: !there ? `Volta ${rule.traslado ? 'no traslado' : 'sem carro'} até Cadaqués${rest > 5 ? ` e, de lá, de carro, ${dur(rest)}` : ''} · confira o ano` : `Neste horário, em ${rule.ano}, carros não iam até o farol (${span}). ${rule.traslado ? `Estacione no ${rule.traslado}, e siga no ônibus de traslado` : `Deixe o carro em Cadaqués; nesta época já não havia traslado. Ou chegue antes das ${say(rule.das)}`} · confira o ano` }
        }
      } else if (rule?.lugar === dest) shuttle = false
    }
    if (l.depart !== undefined && l.depart < t) t = l.depart
    if (sameSpot(dest, l)) { cur = dest; return } // o lugar e a base ficam no mesmo sítio
    if (l.depart !== undefined) gap(l.depart, 'Até a partida')
    rows.push({ type: 'leg', start: hh(t), end: hh(t + l.min), min: l.min, how: l.how, state: l.state, from: placeLabel(cur), to: placeLabel(dest), text: l.text, detail: l.detail, alt: l.alt, km: l.km, opcoes: l.opcoes, fora: inBcn(cur) && inBcn(dest) ? undefined : true, mapa: mapsUrl(cur, dest, l.how), nota: note })
    note = undefined
    warns.push(...l.warns.map(w => (w.nofit && aim ? { ...w, para: aim } : w)))
    drive += byCar
    if (l.how === 'a-pe') walked += l.min
    t += l.min; cur = dest
  }
  /** Atividades do roteiro com hora até `limit`, antes de seguir para `next`. */
  const flush = (limit: number, next: string) => {
    while (acts.length && mm(acts[0].s.h) <= limit) {
      const { s, d, n } = acts.shift()!, h = mm(s.h), min = s.min === null ? 0 : paced(s.min)
      if (s.t === 'd') {
        const moves = reach(next, t).moved
        if (!rows.length && moves && day.prog) { if (!leaving) t = h }
        else if (moves && leg(cur, path(next)[0], t, trip, date)?.depart === undefined) gap(h, 'Livre até a hora de saída do roteiro')
        if (moves) {
          note = s.x; leaving = true
          // se o roteiro ainda propõe algo antes da próxima parada, é no destino: vai já
          if (acts.length && mm(acts[0].s.h) <= limit && acts[0].s.t !== 'd') { go(next); leaving = false }
          continue
        }
      }
      gap(h, rows.length ? 'Tempo livre' : 'Começo do dia livre')
      if (s.t === 'p' && MEAL.test(s.x) && !lunched) { const m = min || LUNCH[trip.pace]; lunched = true; rows.push({ type: 'lunch', start: hh(t), end: hh(t + m), min: m, state: 'recomendacao', text: s.x }); t += m }
      else { rows.push({ type: 'act', act: { d, n }, start: hh(t), end: hh(t + min), min, state: 'recomendacao', text: s.x, quando: s.q }); t += min }
    }
  }
  const active = day.stops.filter(s => trip.done[s.k] !== 'pulado')
  /** Onde o roteiro propõe almoçar, se a parada for uma dessas */
  const mealAt = (s: Stop) => routeStops(s, trip).find(x => x.almoco)?.almoco
  let shuttle = false, over: string | undefined
  for (const s of day.stops) {
    aim = trip.done[s.k] ? undefined : s.k
    const p = placeOf(s.p), status = trip.done[s.k], fora = isOutside(s), step = stopStep(trip, s)
    // Só por fora: horário de abertura, reserva e hora marcada do ingresso não se aplicam.
    const at_ = fora ? undefined : s.at, listed = fora ? [] : paidAt(s.p, date, inTrip).filter(o => ownsInside(trip, s, p.dentro?.find(x => x.nome === o.nome)?.chave))
    // a atração principal que a programação publicada visita com hora é ingresso do plano, não opcional
    const m_ = s.rs?.split('.').map(Number), chief = m_ && routeMap.get(trip.src ?? '')?.dias[m_[0]]?.paradas.some(x => x.p === s.p && x.entra) ? listed.find(o => o.eur && !o.fechado && paidInside[s.p]?.some(x => x.principal && x.nome === o.nome)) : undefined
    const cost = chief ? { eur: chief.eur, state: 'confirmado' as State, text: `${chief.nome}: a partir de ${euro(chief.eur!)} por adulto`, nome: chief.nome, fonte: chief.fonte } : ticket(s.p, fora, date), options = listed.filter(o => o !== chief)
    const inside = fora ? [] : (p.dentro ?? []).filter(x => !inTrip.has(museumInside[x.nome]) && ownsInside(trip, s, x.chave)), main = inside.find(x => x.principal)
    const o: Open = fora ? { kind: 'livre', windows: [], text: 'Só por fora: o horário de abertura não se aplica.', state: 'recomendacao' } : openOn(p, date, inside)
    const res = fora ? undefined : p.res && (p.res.tipo === 'obrigatoria' || p.res.tipo === 'recomendada') ? { tipo: p.res.tipo, detalhe: p.res.detalhe, de: '' } : main?.res && openHours({ ...main.horario, est: 'confirmado' }, 'so-entrar', date, p.mun).kind !== 'fechado' ? { ...main.res, de: main.curto } : undefined
    const book = fora ? undefined : res ? `Reserva ${NEED[res.tipo]}${res.de ? ` (${res.de})` : ''}.${res.detalhe ? ' ' + res.detalhe : ''}` : p.res?.detalhe
    // dois lugares do mesmo passo: o texto aparece uma vez, no primeiro
    const roteiro = day.stops.find(x => x.rs === s.rs) === s ? step?.x : undefined
    if (status === 'pulado') { rows.push({ type: 'visit', options, start: hh(t), end: hh(t), min: 0, state: 'ajustado', why: 'Você pulou esta parada.', stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, status, fora, cost, roteiro }); continue }
    const rat = at_ ? undefined : tm(s.rat) ?? undefined, target = at_ ? mm(at_) : rat
    if (target !== undefined) flush(target - 1, s.p); else flush(t, s.p)
    const door = () => (viaOf(s.p) && cur !== viaOf(s.p) ? viaOf(s.p)! : s.p)
    if (alm?.k === s.k && !alm.em) lunch(undefined, true)
    // o almoço não passa por cima de uma hora marcada nem faz perder uma partida
    let pre = leg(cur, door(), t, trip, date, !rows.length && cur === from)
    const L = LUNCH[trip.pace]
    if (rat !== undefined && !rows.length && day.prog) {
      // sai à hora publicada, se ela servir para este meio de transporte; senão, à última hora que ainda chega a tempo
      const early = leaving ? t : Math.max(0, rat - 360), at = reach(s.p, t)
      if (!leaving || at.at > rat || rat - at.at > 30) for (let x = rat; x >= early; x--) if (reach(s.p, x).at <= rat) { t = x; break }
      pre = leg(cur, door(), t, trip, date)
    }
    const limit = at_ ? mm(at_) : rat
    const late = limit !== undefined ? t + L + (pre?.min ?? 0) > limit + (at_ ? 0 : 30) : false
    const miss = pre?.depart !== undefined && leg(cur, door(), t + L, trip, date)?.depart !== pre.depart
    // o almoço espera pelo lugar que o roteiro propõe, se se chega lá até as 15h
    const tip = lunched ? undefined : mealAt(s), hold = !lunched && (tip ? reach(s.p, t).at <= 900 : t < 840 && active.slice(active.indexOf(s) + 1).some(mealAt))
    if (!late && !miss && !hold) lunch()
    // com hora publicada, o tempo de folga fica onde se está, não à porta do lugar seguinte
    if (rat !== undefined && rows.length && !leaving) { pre = leg(cur, door(), t, trip, date); if (pre && pre.depart === undefined && !sameSpot(door(), pre)) gap(rat - (reach(s.p, t).at - t), 'Tempo livre') }
    go(s.p)
    leaving = false
    if ((!hold || tip) && (limit === undefined || t + L <= limit || (at_ && t > limit))) lunch(tip)
    const v = visit(s, trip.pace, trip)
    let min = v.min, why = v.why, begin = Math.max(t, rat ?? 0), until = rat !== undefined && begin > t ? 'Tempo livre' : ''
    if (at_) {
      const at = mm(at_)
      if (t > at + 5) warns.push({ kind: 'hora-marcada', level: 'atencao', stop: s.k, nofit: noFit(`a hora marcada é ${say(s.at!)} e você só chegaria às ${say(hh(t))}`, CHANGE), text: `${p.nome}: a hora marcada é ${s.at}, mas por este plano você chega às ${hh(t)}. Saia mais cedo ou tire algo antes.` })
      begin = Math.max(t, at)
    }
    if (o.kind === 'fechado') {
      const others = trip.days.map((_, j) => j).filter(j => j !== i && openOn(p, plus(trip.date, j)).kind !== 'fechado').map(j => j + 1)
      warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, nofit: noFit(`neste dia está fechado (${o.text.replace(/^.*?: /, '').replace(/\.? ?$/, '').replace(/^./, c => c.toLowerCase()).split('. ')[0]})`, `Passe para outro dia${p.modo === 'ambos' ? ', veja só por fora' : ''} ou tire.`), text: `${p.nome}: ${o.text.replace(/\.$/, '')} (${label(date)}).${others.length ? ` Pelo horário do guia, abre ${onDays(others)} da viagem.` : ''}${p.modo === 'ambos' ? ' Também dá para ver só por fora.' : ''}` })
    } else if (o.kind === 'aberto') {
      const w = o.windows.find(x => (x[2] ?? x[1] - 15) >= begin) ?? o.windows[o.windows.length - 1]
      if (begin < w[0]) {
        if (s.at) warns.push({ kind: 'abre-depois', level: 'atencao', stop: s.k, nofit: noFit(`a hora marcada é ${say(s.at)} e só abre às ${say(hh(w[0]))}`, CHANGE), text: `${p.nome}: a hora marcada (${s.at}) é antes da abertura do guia (${hh(w[0])}). Confirme.` })
        else { begin = w[0]; until = `Até ${p.nome} abrir` }
      }
      if (w[2] !== undefined && begin > w[2] && begin < w[1]) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, nofit: noFit(`você chegaria às ${say(hh(begin))} e a última entrada é às ${say(hh(w[2]))}`, CHANGE), text: `${p.nome}: você chega às ${hh(begin)} e a última entrada é às ${hh(w[2])}.` })
      else if (begin >= w[1]) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, nofit: noFit(`você chegaria às ${say(hh(begin))} e fecha ${o.dusk ? 'ao anoitecer, por volta das' : 'às'} ${say(hh(w[1]))}`, CHANGE), text: `${p.nome}: você chega às ${hh(begin)} e ${o.dusk ? `fecha ao anoitecer, por volta das ${hh(w[1])} (hora aproximada)` : `o guia indica que fecha às ${hh(w[1])}`}.` })
      else if (begin + min > w[1]) {
        if (!s.min && trip.pace === 'tranquilo' && w[1] - begin >= v.base) { min = Math.max(v.base, Math.floor((w[1] - begin) / 5) * 5); why += ` Limitado a ${dur(min)} porque fecha às ${hh(w[1])}.` }
        else warns.push({ kind: 'fecha-cedo', level: 'atencao', stop: s.k, nofit: `Não cabe inteira: a visita iria até as ${say(hh(begin + min))} e fecha ${o.dusk ? 'ao anoitecer, por volta das' : 'às'} ${say(hh(w[1]))}. Você teria só ${dur(w[1] - begin)}. Encurte, mude a hora ou passe para outro dia.`, text: `${p.nome}: a visita iria até ${hh(begin + min)}, mas fecha ${o.dusk ? `ao anoitecer, por volta das ${hh(w[1])} (hora aproximada)` : `às ${hh(w[1])}`}. Sobram ${dur(w[1] - begin)}.` })
      }
      if (o.ref) warns.push({ kind: 'referencia', level: 'info', stop: s.k, text: `${p.nome}: ${o.text}` })
    } else if (o.kind === 'desconhecido') warns.push({ kind: 'horario-desconhecido', level: 'info', stop: s.k, text: `${p.nome}: ${o.ref ? o.text : `horário a confirmar. O guia não tem horário de abertura para esta data. Confirme antes de ir.${p.ab.nota ? ` ${p.ab.nota}` : ''}`}` })
    else for (const x of inside) {
      // o lugar é de passeio livre, mas a atração por que se vai tem porta: o plano espera até 1 h pela abertura e avisa do resto
      const h = openHours({ ...x.horario, est: 'confirmado' }, 'so-entrar', date, p.mun), big = !!x.principal, cap = x.curto[0].toUpperCase() + x.curto.slice(1)
      const tell = (kind: string, text: string) => warns.push({ kind: big ? kind : 'dentro-info', level: big ? 'atencao' : 'info', stop: s.k, text: `${p.nome}: ${text}` })
      if (h.kind === 'fechado') {
        const others = big ? trip.days.map((_, j) => j).filter(j => j !== i && openHours({ ...x.horario, est: 'confirmado' }, 'so-entrar', plus(trip.date, j), p.mun).kind === 'aberto').map(j => j + 1) : []
        tell('dentro-fechado', `${cap}: fechado ${h.why === 'semana' ? WEEKDAYS[dow(date)] : h.why === 'epoca' ? 'nesta época' : 'neste dia'} (${label(date)}).${others.length ? ` Abre ${onDays(others)} da viagem.` : ''}${big ? ' O passeio pelo lugar continua livre.' : ''}`)
      } else if (h.kind === 'aberto') {
        if (big && !at_ && rat === undefined && begin < h.windows[0][0] && h.windows[0][0] - begin <= 60) { begin = h.windows[0][0]; until = `Até ${x.curto} abrir` }
        const over = h.windows.reduce((n, w) => n + Math.max(0, Math.min(begin + min, w[1]) - Math.max(begin, w[0])), 0), last = h.windows[h.windows.length - 1], need = Math.min(30, min), hours = h.windows.map(w => `${hh(w[0])}–${hh(w[1])}`).join(' e '), stay = `a visita vai das ${hh(begin)} às ${hh(begin + min)}`
        if (over < need) tell('dentro-horario', begin >= last[1] - need ? `${cap}: fecha às ${hh(last[1])} neste dia, e ${stay}.` : `${cap}: chega antes de abrir. Neste dia abre ${hours}, e ${stay}.`)
        else if (big && begin + min > last[1] + 5) warns.push({ kind: 'dentro-fecha', level: 'atencao', stop: s.k, text: `${p.nome}: ${cap} fecha às ${hh(last[1])} neste dia, e ${stay}. Comece por aí ou encurte a visita.` })
        if (h.ref) warns.push({ kind: 'referencia', level: 'info', stop: s.k, text: `${p.nome}, ${x.curto}: ${h.text}` })
      } else if (big) warns.push({ kind: 'dentro-info', level: 'info', stop: s.k, text: `${p.nome}, ${x.curto}: ${h.ref || h.note ? h.text : 'o horário desta época não está no guia. Confirme antes de ir.'}` })
    }
    if (!at_ && res) warns.push({ kind: 'reserva', level: res.tipo === 'obrigatoria' ? 'atencao' : 'info', stop: s.k, text: `${p.nome}${res.de ? `, ${res.de}` : ''}: reserva ${NEED[res.tipo]}. A hora do plano (${hh(begin)}) é uma estimativa; quando comprar o ingresso, registre a hora na parada.` })
    if (v.state === 'desconhecido') warns.push({ kind: 'sem-duracao', level: 'info', stop: s.k, text: `${p.nome}: sem duração no guia; o plano reserva ${dur(min)}.` })
    const md = +date.slice(5, 7)
    if (p.tipo === 'esqui' && p.id !== 'vall-de-nuria' && !season(date.slice(5), '12-04', '04-04')) warns.push({ kind: 'sazonal', level: 'atencao', stop: s.k, text: `${p.nome}: fora da temporada de neve, que em 2026–27 vai de 4 de dezembro a 4 de abril. Confirme o que funciona nesta data.` })
    if (p.tipo === 'parque-tematico' && date > '2027-01-06') warns.push({ kind: 'sazonal', level: 'atencao', stop: s.k, text: `${p.nome}: o parque não abre todos os dias do ano, e o calendário desta data não está no guia. Confira no site oficial antes de fechar o dia.` })
    if (p.tipo === 'praia' && (md >= 11 || md <= 3)) warns.push({ kind: 'sazonal', level: 'info', stop: s.k, text: `${p.nome}: fora da época de praia; vale pelo passeio, não pelo banho.` })
    if (trip.mode === 'carro') for (const a of access) if (a.lugar === s.p && season(date.slice(5), a.de, a.ate)) warns.push({ kind: 'acesso', level: 'atencao', stop: s.k, text: `${p.nome} de carro: em ${a.ano}, ${a.texto} Regra de ${a.ano}; confira a do ano da sua viagem.` })
    // última parada do dia: encurta a visita, se for pouco, para pegar a última volta conhecida
    if (!s.min && s === active[active.length - 1] && !acts.length) {
      const back = viaOf(s.p) ?? to, last = back === s.p ? undefined : leg(s.p, back, begin + min, trip, date)?.last
      const room = last === undefined ? min : Math.floor((last - begin) / 5) * 5
      if (room < min && room >= Math.max(30, v.base * 0.6)) { min = room; why += ` Encurtada para ${dur(min)} por causa da última volta conhecida, às ${hh(last!)}.` }
    }
    // lugar com porta e sem hora de fechar conhecida: ao fim do dia, o risco de encontrar fechado é grande
    if (!fora && p.modo !== 'livre' && begin + min > 1080 && (o.kind === 'desconhecido' || (o.kind === 'aberto' && o.windows.every(w => w[1] === 1439 && w[2] === undefined)))) warns.push({ kind: 'horario-tarde', level: 'atencao', stop: s.k, text: `${p.nome}: a visita iria das ${hh(begin)} às ${hh(begin + min)}, e o guia não sabe a que horas fecha nesta data. Pode já estar fechado: ponha mais cedo no dia ou confirme antes de ir.` })
    if (begin > t) gap(begin, at_ ? `Até a hora marcada em ${p.nome}` : until || 'Tempo livre')
    // Uma visita longa que atravessa a hora do almoço já o inclui.
    if (!lunched && begin < 765 && begin + min > 870 && min >= 240 && !acts.some(a => MEAL.test(a.s.x))) { lunched = true; why += ' Inclui a pausa para o almoço.' }
    if (!lunched && step?.t === 'p' && MEAL.test(step.x)) { lunched = true; why += ' É também a pausa para o lanche.' }
    rows.push({ type: 'visit', options, start: hh(begin), end: hh(begin + min), min, state: v.state, why, stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, fixed: !!at_ || undefined, status, fora, cost, roteiro })
    visited += min; t = begin + min
    if (alm?.k === s.k && alm.em) lunch(undefined, true)
    if (t > LATE && !status && !at_) over ??= s.k
  }
  aim = active.findLast(s => !trip.done[s.k])?.k
  flush(Infinity, viaOf(cur) ?? to)
  // o almoço depois da última parada não pode fazer perder a volta
  const home = viaOf(cur) ?? to, lastBack = cur === home ? undefined : leg(cur, home, t, trip, date)?.last
  if (active.length && (lastBack === undefined || t > lastBack || t + LUNCH[trip.pace] <= lastBack)) lunch()
  go(to)
  const end = t
  if (active.length && end < 1080) { rows.push({ type: 'free', start: hh(end), end: '18:00', min: 1080 - end, text: `${end < 780 ? 'Resto do dia livre' : end < 960 ? 'Tarde livre' : 'Fim de tarde livre'} em ${nameOf(to)}` }); free += 1080 - end }
  if (!active.length && !rows.some(r => r.type === 'act')) warns.push({ kind: 'vazio', level: 'info', text: day.choice?.length ? 'O roteiro original deixa este dia à escolha.' : 'Dia sem paradas: dia livre, ou acrescente um lugar.' })
  const blame = over ?? active.findLast(s => !trip.done[s.k] && !(s.at && !isOutside(s)))?.k
  const long = blame ? { para: blame, nofit: noFit(`com esta parada, o dia só termina às ${say(hh(end))}${end >= 1440 ? ' da madrugada seguinte' : ''}, tarde demais`, 'Passe para outro dia, encurte uma visita ou tire.') } : {}
  if (end >= 1440) warns.push({ kind: 'dia-longo', level: 'atencao', ...long, text: `Este dia não é viável: passa da meia-noite e só termina às ${hh(end)} de outro dia. Tire uma parada, encurte visitas ou durma mais perto.` })
  else if (end > LATE && day.prog && rows.some(r => (r.type === 'act' || (r.type === 'visit' && r.stop.rat)) && mm(r.end) > 1200)) warns.push({ kind: 'dia-longo', level: 'info', text: `O programa deste dia vai até a noite: termina às ${hh(end)}.` })
  else if (end > LATE) warns.push({ kind: 'dia-longo', level: 'atencao', ...long, text: `O dia termina às ${hh(end)}. Considere tirar uma parada, encurtar visitas ou dormir mais perto.` })
  else if (end > 1200) warns.push({ kind: 'dia-cheio', level: 'info', text: `É um dia cheio: termina às ${hh(end)}. Para ter folga, tire uma parada ou encurte uma visita.` })
  if (drive > LONG_DRIVE) {
    const many = day.stops.length > 1, one = trip.days.length === 1
    warns.push({ kind: 'conducao', level: 'atencao', text: `Dia ${i + 1}: são ${dur(drive)} ao volante, sem contar trânsito nem paradas. É muito para um dia só. ${one ? 'Acrescente um dia para dormir no caminho' : `${many ? 'Divida as paradas em dois dias, durma' : 'Durma'} no caminho`}${many ? ' ou tire uma parada' : day.stops.length ? ' ou troque o lugar por um mais perto' : ''}.` })
  } else if (drive > 240) warns.push({ kind: 'conducao', level: 'atencao', text: `São ${dur(drive)} ao volante neste dia.` })
  if (rows.length && mm(rows[0].start) < start) warns.push({ kind: 'saida-antecipada', level: 'info', text: `${day.prog ? 'Para seguir as horas do roteiro' : 'Para pegar a partida'}, o plano sai às ${rows[0].start}, antes da hora de saída da viagem (${trip.start}).` })
  const { names: hol, usual } = holidaysOn(date, new Set(day.stops.map(s => placeOf(s.p).mun)))
  if (hol.length) warns.push({ kind: 'feriado', level: 'atencao', text: `${usual ? 'Feriado habitual' : 'Feriado'}: ${hol.join('; ')}.${usual ? ` O guia só traz o calendário oficial de ${D.feriados.ano}: confirme o de ${date.slice(0, 4)}.` : ''} Transportes costumam seguir o horário de domingo e os lugares podem mudar de horário. Isso não quer dizer que fechem: confirme cada um.` })
  for (const m of new Set(day.stops.map(s => placeOf(s.p).mun))) if (m && D.feriados.semDatas.includes(m)) warns.push({ kind: 'feriado-local', level: 'info', text: `${m}: as festas locais deste município ainda não foram publicadas; pode haver feriado local.` })
  const uniq = warns.filter((w, n) => warns.findIndex(x => x.text === w.text) === n)
  warns.length = 0; warns.push(...uniq)
  const f = posOf(from0), g = posOf(to0), pt = (k: string) => { const x = posOf(k); return { id: k, nome: x.nome, lat: x.lat, lng: x.lng } }
  const paid = rows.flatMap(r => (r.type === 'visit' && r.status !== 'pulado' ? [{ eur: r.cost.eur ?? 0, unknown: r.cost.eur === null ? 1 : 0, options: r.options?.length ?? 0 }] : []))
  // o que já foi feito não precisa de aviso
  return { i, date, label: label(date), from: { id: from0.slice(5), nome: f.nome, lat: f.lat, lng: f.lng }, to: { id: to0.slice(5), nome: g.nome, lat: g.lat, lng: g.lng }, ...(from !== from0 ? { de: pt(from) } : {}), ...(to !== to0 ? { ate: pt(to) } : {}), rows, start: rows[0]?.start ?? hh(start), end: hh(end), warns: warns.filter(w => !(w.stop && trip.done[w.stop] === 'feito')), driveMin: drive, mode, walkMin: walked, visitMin: visited, freeMin: free, holidays: hol, cost: sumCost(paid) }
}

/** O aviso de muito tempo ao volante com o limite que a pessoa escolheu. Só muda o que se mostra: a distribuição das paradas usa sempre o aviso do guia. */
const driveLimit = (trip: Trip, d: PlanDay): PlanDay => {
  const L = trip.volante
  if (L === undefined) return d
  const rest = d.warns.filter(w => w.kind !== 'conducao')
  if (!L || d.driveMin <= L) return { ...d, warns: rest }
  const strong = d.driveMin > LONG_DRIVE ? d.warns.find(w => w.kind === 'conducao') : undefined
  return { ...d, warns: [...rest, { kind: 'conducao', level: 'atencao', text: strong ? `${strong.text} Passa do limite que você escolheu, de ${dur(L)}.` : `São ${dur(d.driveMin)} ao volante neste dia, sem contar trânsito nem paradas. Passa do limite que você escolheu, de ${dur(L)}.` }] }
}
/** Limites que se oferecem em Ajustes, em minutos; 0 é "sem aviso". Sem escolha, vale o aviso do guia, a partir de 4 h. */
export const DRIVE_LIMITS = [150, 210, 270, 0] as const
export const DRIVE_DEFAULT = 240
export const plan = (trip: Trip): Plan => {
  const days = trip.days.map((_, i) => driveLimit(trip, planDay(trip, i))), warns: Warn[] = []
  const years = new Set(days.map(d => d.date.slice(0, 4)))
  if ([...years].some(y => +y !== D.feriados.ano)) warns.push({ kind: 'feriado', level: 'info', text: `O calendário oficial de feriados do guia só cobre ${D.feriados.ano}. Nas outras datas, o plano só avisa dos feriados habituais; feriados locais e mudanças ficam de fora. Confira por sua conta.` })
  const route = routeById(trip.src)
  if (route?.janela && !days.some(d => (route.janela!.de.length === 10 ? d.date >= route.janela!.de && d.date <= route.janela!.ate : season(d.date.slice(5), route.janela!.de, route.janela!.ate)))) warns.push({ kind: 'sazonal', level: 'atencao', text: `“${route.nome}” depende da data, e a sua viagem cai fora dela. ${route.quando ?? ''}`.trim() })
  else if (route?.epoca?.length && !days.some(d => route.epoca!.includes(seasonOf(d.date)))) warns.push({ kind: 'sazonal', level: 'info', text: `“${route.nome}” foi pensado para outra época. ${route.quando ?? `Melhor em: ${route.epoca.map(x => SEASON_NAME[x]).join(', ')}.`}` })
  if (days.some(d => d.rows.some(r => r.type === 'leg' && r.how === 'transporte' && r.fora)) && lastDate(trip) > plus(consulted, 45)) warns.push({ kind: 'vigencia', level: 'info', text: `As horas e os tempos de ônibus e trem foram consultados em ${br(consulted)}. Confirme com o operador na semana da viagem.` })
  if (!trip.days.some(d => d.stops.length)) warns.push({ kind: 'vazio', level: 'info', text: 'A viagem ainda não tem paradas. Acrescente lugares a cada dia.' })
  { const hard = [...new Set(trip.days.flatMap((d, i) => (modeOfDay(trip, i) === 'tp' ? d.stops : [])).map(s => placeOf(s.p)).filter(p => (p.acesso ?? 0) >= 3).map(p => p.nome))]; if (hard.length) warns.push({ kind: 'transporte', level: 'atencao', text: `Difícil ou inviável sem carro, segundo o guia: ${hard.join(', ')}.` }) }
  let unknown = 0, estimated = 0
  for (const d of days) for (const r of d.rows) if (r.type === 'leg' || r.type === 'visit') {
    const st = [r.state, ...(r.type === 'visit' ? [r.open.state] : [])]
    unknown += st.filter(x => x === 'desconhecido').length; estimated += st.filter(x => x === 'estimado').length
  }
  return { days, warns, unknown, estimated, cost: sumCost(days.map(d => d.cost)) }
}

const SEASON_NAME: Record<string, string> = { primavera: 'primavera', verao: 'verão', outono: 'outono', inverno: 'inverno' }
const seasonOf = (date: string) => { const md = date.slice(5); return md >= '03-20' && md < '06-21' ? 'primavera' : md >= '06-21' && md < '09-22' ? 'verao' : md >= '09-22' && md < '12-21' ? 'outono' : 'inverno' }

// ───────── pontuação e ordenação ─────────
/** Limite de um dia ao volante, sem trânsito: 4h30 */
const LONG_DRIVE = 270
const PENALTY: Record<string, number> = { 'sem-partida': 500, fechado: 600, 'hora-marcada': 400, 'ultima-volta': 400, 'fecha-cedo': 150, 'abre-depois': 100, 'dia-longo': 200, 'trecho-desconhecido': 120, 'sem-ligacao': 300, 'horario-tarde': 100, 'dentro-fechado': 140, 'dentro-horario': 140, 'dentro-fecha': 100, conducao: 60 }
const score = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) + (d.end < d.start ? 1440 : 0) + d.warns.reduce((s, w) => s + (PENALTY[w.kind] ?? 0), 0) + d.rows.reduce((s, r) => s + (r.type === 'leg' ? r.min : 0), 0) }
const fits = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) <= (trip.pace === 'tranquilo' ? 1170 : 1200) && d.driveMin <= LONG_DRIVE && !d.warns.some(w => w.kind === 'ultima-volta' || w.kind === 'dia-longo' || w.kind === 'sem-partida' || w.kind === 'sem-ligacao' || (w.kind === 'trecho-desconhecido' && trip.days[i].stops.length > 1)) }
/** Melhor ordem das paradas de um dia. As bloqueadas mantêm a ordem entre si. Com `keep`, pesa a ordem publicada pelo roteiro de origem: cada inversão tem de poupar 10 min ou evitar um aviso. */
const REAL = new Set(['fechado', 'fecha-cedo', 'abre-depois', 'horario-tarde', 'hora-marcada', 'ultima-volta', 'sem-partida', 'dia-longo', 'dentro-fechado', 'dentro-horario', 'dentro-fecha'])
/** Conflitos reais de um dia: porta fechada, visita que passa do horário, hora marcada ou volta perdida, dia que não cabe. */
const conflictsOf = (trip: Trip, i: number) => planDay(trip, i).warns.filter(w => w.level === 'atencao' && REAL.has(w.kind))
const conflictCost = (trip: Trip, i: number) => conflictsOf(trip, i).reduce((n, w) => n + (PENALTY[w.kind] ?? 0), 0)
/** Preferência de ordem da viagem. Sem escolha guardada: a ordem da pessoa fica sempre; numa viagem nascida de um roteiro do guia, a ordem publicada só cede a um conflito real. */
export const orderMode = (t: Pick<Trip, 'ordem' | 'src'>): OrderMode => t.ordem ?? (t.src ? 'conflito' : 'minha')
/** O planejador não mexe sozinho na ordem deste dia. */
const holds = (t: Trip, i: number) => orderMode(t) !== 'conflito' || !!t.days[i]?.fixa
const gender = (nome: string) => (/^(Basílica|Barceloneta|Gràcia$|Plaça|Sagrada|Casa |Fundació|Catedral)/.test(nome) ? 'a' : /^Bunkers/.test(nome) ? 'os' : /^(La |Montjuïc|Tibidabo|CaixaForum|CosmoCaixa)/.test(nome) ? '' : 'o')
const article = (nome: string) => `${gender(nome)} ${nome}`.trim()
const antesDe = (nome: string) => `antes d${gender(nome) || 'e'} ${nome}`

// ───────── a ordem de quem viaja e a do planejador ─────────
// `trip.minha` guarda, dia a dia, a sequência que a pessoa escolheu, só enquanto a de agora for outra. Tudo o que o planejador muda parte dela, e as frases saem da comparação das duas, com os ajustes de agora.
/** Fora do lugar dela, a parada deixa de seguir a hora do roteiro; de volta, retoma-a. */
const noHour = ({ rat, ...s }: Stop): Stop => (rat ? { ...s, rat0: rat } : s)
const hourBack = (s: Stop): Stop => { if (!s.rat0) return s; const { rat0, ...x } = s; return { ...x, rat: rat0 } }
const keysOf = (t: Trip) => t.days.map(d => d.stops.map(s => s.k))
const ensure = (t: Trip) => { t.minha ??= keysOf(t) }
/** Acerta a sequência guardada com as paradas de hoje: tira as que saíram, encaixa as novas onde estão. Se a ordem de agora já é a da pessoa, não guarda nada. */
export const settle = (t: Trip): Trip => {
  if (t.minha) {
    const here = new Set(keysOf(t).flat()), seen = new Set<string>()
    const u = t.days.map((_, i) => (t.minha![i] ?? []).filter(k => here.has(k) && !seen.has(k) && !!seen.add(k)))
    t.days.forEach((d, i) => d.stops.forEach((s, j) => {
      if (seen.has(s.k)) return
      seen.add(s.k)
      const prev = j ? u[i].indexOf(d.stops[j - 1].k) : -1
      u[i].splice(j && prev < 0 ? u[i].length : prev + 1, 0, s.k)
    }))
    if (u.flat().join() === keysOf(t).flat().join()) delete t.minha; else t.minha = u
  }
  if (!t.minha) for (const s of t.days.flatMap(d => d.stops)) delete s.rat0
  t.days.forEach((d, i) => { if (d.pedida && (!t.minha || t.minha[i].join() === d.stops.map(s => s.k).join())) delete d.pedida })
  return t
}
/** O dia, como está agora, passa a ser a ordem da pessoa. */
const accept = (t: Trip, i: number) => { if (!t.minha) return; const now = t.days[i].stops.map(s => s.k); t.days[i].stops.forEach(s => { delete s.rat0 }); t.minha = t.days.map((_, x) => (x === i ? now : (t.minha![x] ?? []).filter(k => !now.includes(k)))) }
/** A viagem na ordem da pessoa, com os ajustes de agora. */
const mine = (t0: Trip): Trip => {
  const t = settle(clone(t0))
  if (!t.minha) return t
  const by = new Map(t.days.flatMap(d => d.stops).map(s => [s.k, s])), u = t.minha
  t.days.forEach((d, i) => { d.stops = u[i].map(k => hourBack(by.get(k)!)) })
  delete t.minha
  return orderMode(t) === 'rota' && !t.src && !t.days.some(d => d.ms) ? beds(t) : t
}
const rankOf = (t: Trip) => new Map((t.minha ?? keysOf(t)).flat().map((k, n) => [k, n]))
/** Quantos pares de paradas estão ao contrário da ordem da pessoa. */
const turns = (keys: string[], rank: Map<string, number>) => keys.reduce((n, k, a) => n + keys.slice(a + 1).filter(x => rank.get(x)! < rank.get(k)!).length, 0)
/** As paradas que mudaram de lugar: tirando estas, e só estas, as outras seguem a ordem da pessoa. As que só escorregaram ficam de fora. `weight`: quanto custa dizer que uma parada mudou; entre soluções iguais, fica a mais barata. */
const movedOf = (keys: string[], rank: Map<string, number>, weight: (k: string) => number = () => 1): Set<string> => {
  const best = keys.map(weight), prev = keys.map(() => -1)
  keys.forEach((k, b) => { for (let a = 0; a < b; a++) if (rank.get(keys[a])! < rank.get(k)! && best[a] + weight(k) > best[b] + 1e-9) { best[b] = best[a] + weight(k); prev[b] = a } })
  const out = new Set(keys)
  for (let x = best.indexOf(Math.max(...best)); x >= 0; x = prev[x]) out.delete(keys[x])
  return out
}
const travel = (t: Trip, i: number) => planDay(t, i).rows.reduce((n, r) => n + (r.type === 'leg' ? r.min : 0), 0)
const withStops = (t: Trip, change: Record<number, Stop[]>): Trip => ({ ...t, days: t.days.map((d, i) => (change[i] ? { ...d, stops: change[i] } : d)) })
export type OrderNote = { /** Parada que mudou de lugar */ k: string; /** Dia em que está e dia em que a pessoa a tinha */ day: number; from: number; txt: string }
/** Uma frase por parada que o planejador mudou de lugar, com o motivo e a hora, calculados agora. Vazio: a ordem é a da pessoa. */
export const orderNotes = (t0: Trip): OrderNote[] => {
  if (!t0.minha) return []
  const t = settle(clone(t0)), u = mine(t0)
  if (!t.minha) return []
  const rank = rankOf(t), keys = keysOf(t).flat(), dayIn = (x: Trip, k: string) => x.days.findIndex(d => d.stops.some(s => s.k === k)), stop = new Map(t.days.flatMap(d => d.stops).map(s => [s.k, s]))
  const id = (w: Warn) => `${w.kind}|${w.stop ?? w.para ?? ''}`, all = (x: Trip) => x.days.flatMap((_, i) => conflictsOf(x, i))
  const left = new Set(all(t).map(id)), solved = u.days.map((_, i) => conflictsOf(u, i).filter(w => !left.has(id(w)))), own = new Map(solved.flat().filter(w => w.stop).map(w => [w.stop!, w]))
  const moved = movedOf(keys, rank, k => 1 + (own.has(k) ? 0 : 0.001) + (dayIn(t, k) === dayIn(u, k) ? 0.0005 : 0) + (stop.get(k)!.lock ? 0.002 : 0))
  const whose = t.src ? 'na ordem do roteiro' : 'na sua ordem'
  // a primeira frase do aviso; se ela não disser a hora e a seguinte disser, as duas
  const low = (x: string) => x.replace(/^./, c => c.toLowerCase()), full = (w: Warn) => { const [a, b] = w.text.replace(/\.$/, '').split('. '); return b && !/\d\d:\d\d/.test(a) && /\d\d:\d\d/.test(b) ? `${a}; ${low(b)}` : a }
  const reason = (w: Warn) => { const x = full(w).replace(/^[^:]+: /, ''); return /^[^;(]*\D: /.test(x) ? `o horário não fechava (${x})` : low(x) }
  const total = (x: Trip) => x.days.reduce((n, _, i) => n + travel(x, i), 0), now = total(t), gain = total(u) - now
  const line = (k: string): OrderNote => {
    const s = stop.get(k)!, day = dayIn(t, k), from = dayIn(u, k), n = keys.indexOf(k), nome = article(placeOf(s.p).nome), name = (x: string) => placeOf(stop.get(x)!.p).nome
    const next = keys.slice(n + 1).find(x => !moved.has(x) && rank.get(x)! < rank.get(k)!), back = keys.slice(0, n).findLast(x => !moved.has(x) && rank.get(x)! > rank.get(k)!), near = next ?? back!
    const where = next ? antesDe(name(near)) : `depois d${gender(name(near)) || 'e'} ${name(near)}`
    const did = from === day ? `Pus ${nome} ${where}` : `Passei ${nome} do dia ${from + 1} para o dia ${day + 1}${dayIn(t, near) === day ? `, ${where},` : ''}`
    // a mesma viagem com esta parada de volta ao lugar dela: o que correria mal, ou quanto mais se andaria
    const rest = t.days.map(d => d.stops.filter(x => x !== s)), home = rest[from], at = home.findLastIndex(x => !moved.has(x.k) && rank.get(x.k)! < rank.get(k)!) + 1
    const undone = withStops(t, Object.fromEntries(rest.map((x, i) => [i, i === from ? [...home.slice(0, at), s, ...home.slice(at)] : x])))
    const longer = total(undone) - now, route = `${did} porque encurta os deslocamentos em ${dur(longer)}.`
    const mineWarn = own.get(k), other = mineWarn ? undefined : all(undone).find(w => !left.has(id(w))), any = solved[from].find(w => w.stop !== k)
    const txt = orderMode(t) === 'rota' && !t.days[day].pedida && gain > 0 ? (longer > 0 ? route : `${did} porque, com as outras mudanças, encurta os deslocamentos em ${dur(gain)}.`)
      : mineWarn ? `${did} porque, ${whose}, ${reason(mineWarn)}.`
      : other ? `${did} porque, ${moved.size === 1 ? whose : 'no lugar original'}, o horário não ${moved.size === 1 ? 'fechava' : 'fecharia'} (${full(other)}).`
      : any ? `${did} porque, ${whose}, o horário não fechava (${full(any)}).`
      : longer > 0 ? route
      : `${did.replace(/,$/, '')}, mas o motivo já não existe: dá para voltar à ${t.src ? 'ordem do roteiro' : 'sua ordem'}.`
    return { k, day, from, txt }
  }
  return keys.filter(k => moved.has(k)).map(line)
}

/** Reordena um dia pela menor mudança que lhe tira o conflito, contada sempre da ordem da pessoa. Sem conflito nela, é ela que fica. */
const orderDay = (trip: Trip, i: number, force = false) => {
  if (!force && holds(trip, i)) return
  ensure(trip)
  const rank = rankOf(trip), all = trip.days[i].stops
  // o que já foi feito, e o que vinha antes disso, não muda; o que foi pulado guarda o lugar
  const done = all.reduce((n, s, j) => (trip.done[s.k] === 'feito' ? j : n), -1), still = (s: Stop, j: number) => j <= done || trip.done[s.k] === 'pulado'
  const home = trip.minha![i] ?? [], asIs = all.filter((s, j) => !still(s, j)).map(s => (home.includes(s.k) ? hourBack(s) : s)), stops = asIs.slice().sort((a, b) => rank.get(a.k)! - rank.get(b.k)!)
  if (stops.length < 2) return
  const set = (order: Stop[]) => { let n = 0; trip.days[i].stops = all.map((s, j) => { if (still(s, j)) return s; const x = order[n]; return x === stops[n++] ? x : noHour(x) }) }
  const okLocks = (order: Stop[]) => { const a = order.filter(s => s.lock), b = asIs.filter(s => s.lock); return a.every((s, j) => s === b[j]) }
  const start = okLocks(stops) ? stops : asIs
  set(start)
  const c0 = conflictCost(trip, i)
  if (!c0) return
  const size = (o: Stop[]): [number, number] => { const k = o.map(s => s.k); return [turns(k, rank), movedOf(k, rank).size] }
  let pick = start.slice(), pc = c0, [pm, pn] = size(start), ps = score(trip, i)
  const tryOrder = (order: Stop[]) => {
    if (!okLocks(order)) return
    set(order)
    const c = conflictCost(trip, i)
    if (c > pc) return
    const [m, n] = size(order), sc = score(trip, i)
    if (c < pc || m < pm || (m === pm && (n < pn || (n === pn && sc < ps - 0.01)))) { pick = order.slice(); pc = c; pm = m; pn = n; ps = sc }
  }
  if (stops.length <= 6) { const perm = (rest: Stop[], acc: Stop[]) => { if (!rest.length) return tryOrder(acc); rest.forEach((s, j) => perm([...rest.slice(0, j), ...rest.slice(j + 1)], [...acc, s])) }; perm(stops, []) }
  else for (let pass = 0; pass < 2; pass++) { const base = pick.slice(); for (let a = 0; a < base.length; a++) for (let b = 0; b < base.length; b++) if (a !== b) { const o = base.slice(), [x] = o.splice(a, 1); o.splice(b, 0, x); tryOrder(o) } }
  set(pick)
}
const penalty = (t: Trip, i: number) => planDay(t, i).warns.reduce((n, w) => n + (w.level === 'atencao' ? PENALTY[w.kind] ?? 0 : 0), 0)
const endOf = (t: Trip, i: number) => { const d = planDay(t, i); return d.rows.length ? mm(d.end) + (mm(d.end) < mm(d.start) ? 1440 : 0) : 0 }
/** Posições em que uma parada pode entrar num dia: nunca antes do que já foi feito. */
const spotsIn = (t: Trip, stops: Stop[]) => { const from = stops.reduce((n, s, j) => (t.done[s.k] === 'feito' ? j + 1 : n), 0); return Array.from({ length: stops.length - from + 1 }, (_, n) => from + n) }
/** Tira os conflitos de horário, um de cada vez, pela menor mudança: noutra ordem do mesmo dia ou passando uma parada para outro dia. Entre as que tiram o mesmo, a que inverte menos pares da ordem da pessoa. */
const resolve = (t0: Trip, open: number): Trip => {
  let t = t0
  ensure(t)
  const rank = rankOf(t), free = (i: number) => i >= open && !t.days[i].lock && !holds(t, i), can = loose(t)
  // num roteiro publicado, só entre dias com a mesma base de partida e de chegada: o circuito fica
  const ends = (i: number) => `${i ? t.days[i - 1].sleep : t.from}>${i === t.days.length - 1 ? t.to : t.days[i].sleep}`, reach = (i: number, j: number) => j !== i && free(j) && (!t.src || ends(i) === ends(j))
  for (let guard = 0; guard < 10; guard++) {
    const real = t.days.map((_, i) => conflictCost(t, i)), rest = t.days.map((_, i) => penalty(t, i) - real[i])
    let best: { t: Trip; c: number; m: number; s: number } | undefined
    const consider = (x: Trip, touched: number[]) => {
      const c = touched.reduce((n, i) => n + conflictCost(x, i) - real[i], 0)
      if (c >= 0 || (best && c > best.c) || touched.reduce((n, i) => n + penalty(x, i) - conflictCost(x, i) - rest[i], 0) > 0) return
      // a ordem publicada pelo roteiro só muda por um ganho de verdade, não por minutos de estrada
      if (touched.some(i => t.days[i].prog) && touched.reduce((n, i) => n + quality(x, i, i + 1) - quality(t, i, i + 1), 0) > -60) return
      const m = turns(keysOf(x).flat(), rank), sc = touched.reduce((n, i) => n + score(x, i) - score(t, i), 0)
      if (!best || c < best.c || m < best.m || (m === best.m && sc < best.s)) best = { t: x, c, m, s: sc }
    }
    t.days.forEach((d, i) => {
      if (!real[i] || !free(i)) return
      const same = withStops(t, { [i]: d.stops })
      orderDay(same, i)
      consider(same, [i])
      for (const s of d.stops.filter(can)) t.days.forEach((o, j) => { if (reach(i, j)) for (const at of spotsIn(t, o.stops)) consider(withStops(t, { [i]: d.stops.filter(x => x !== s), [j]: [...o.stops.slice(0, at), noHour(s), ...o.stops.slice(at)] }), [i, j]) })
    })
    // nenhuma parada sozinha resolve: experimenta trocar entre si duas de dias diferentes
    if (!best) t.days.forEach((d, i) => {
      if (!real[i] || !free(i)) return
      const bad = new Set(conflictsOf(t, i).map(w => w.stop ?? w.para)), swap = (l: Stop[], a: Stop, b: Stop) => l.map(x => (x === a ? noHour(b) : x))
      for (const s of d.stops.filter(x => can(x) && bad.has(x.k))) t.days.forEach((o, j) => { if (reach(i, j)) for (const r of o.stops.filter(can)) consider(withStops(t, { [i]: swap(d.stops, s, r), [j]: swap(o.stops, r, s) }), [i, j]) })
    })
    if (!best) break
    t = best.t
  }
  return t
}
/** "Otimizar o percurso": minutos de deslocamento que a viagem inteira tem de poupar para valer a pena mudar a ordem. Cada par invertido tem ainda de poupar 2 minutos. */
export const ROUTE_GAIN = 15
/** A ordem com menos deslocamento, sem criar conflito de horário nem pesar mais os dias. Abaixo de ROUTE_GAIN, a da pessoa fica. `only`: só esse dia. */
const optimise = (t0: Trip, open: number, only?: number): Trip => {
  ensure(t0)
  const rank = rankOf(t0), cross = !t0.src && only === undefined, can = loose(t0)
  const free = (i: number) => (only === undefined || i === only) && i >= open && !t0.days[i].lock && !t0.days[i].fixa && !t0.days[i].prog
  const sum = (x: Trip, f: (t: Trip, i: number) => number) => x.days.reduce((n, _, i) => n + f(x, i), 0)
  const was = sum(t0, travel), pen0 = sum(t0, penalty), cap = Math.max(1080, ...t0.days.map((_, i) => endOf(t0, i))), cost = (x: Trip) => sum(x, travel) + 2 * turns(keysOf(x).flat(), rank)
  const climb = (start: Trip) => {
    let t = start
    for (let guard = 0; guard < 40; guard++) {
      const tr = t.days.map((_, i) => travel(t, i)), pen = t.days.map((_, i) => penalty(t, i)), m0 = turns(keysOf(t).flat(), rank)
      let best: { t: Trip; g: number } | undefined
      t.days.forEach((d, i) => { if (free(i)) for (const s of d.stops.filter(can)) t.days.forEach((o, j) => {
        if (!free(j) || (j !== i && (!cross || d.stops.length < 2))) return
        const rest = d.stops.filter(x => x !== s), into = j === i ? rest : o.stops
        for (const at of spotsIn(t, into)) {
          const x = withStops(t, { [i]: rest, [j]: [...into.slice(0, at), s, ...into.slice(at)] }), touched = j === i ? [i] : [i, j]
          const g = touched.reduce((n, a) => n + tr[a] - travel(x, a), 0) + 2 * (m0 - turns(keysOf(x).flat(), rank))
          if (g <= (best?.g ?? 0) || touched.some(a => penalty(x, a) > pen[a]) || (j !== i && endOf(x, j) > cap)) continue
          best = { t: x, g }
        }
      }) })
      if (!best) break
      t = best.t
    }
    return t
  }
  const starts = [t0], near = cross && t0.days.every((d, i) => free(i) && !d.ms && d.stops.every(can)) ? partition(byMap(t0), open) : undefined
  if (near && sum(near, penalty) <= pen0 && near.days.every((_, i) => endOf(near, i) <= cap)) starts.push(near)
  const best = starts.map(climb).sort((a, b) => cost(a) - cost(b))[0]
  if (was - sum(best, travel) < ROUTE_GAIN || sum(best, penalty) > pen0) return t0
  best.days.forEach(d => d.stops.forEach((s, j) => { if (s.rat) d.stops[j] = noHour(s) }))
  return best
}
/** Aplica a preferência da viagem a uma ordem que é a da pessoa. */
const adjust = (t0: Trip, open: number): Trip => {
  let t = t0
  ensure(t)
  const mode = orderMode(t), free = (i: number) => i >= open && !t.days[i].lock
  if (mode === 'rota') t = optimise(t, open)
  else if (mode === 'conflito') t = resolve(t, open)
  t.days.forEach((d, i) => {
    if (!free(i) || !d.pedida) return
    const was = d.stops, q = quality(t, i, i + 1)
    orderDay(t, i, true)
    if (d.prog && quality(t, i, i + 1) > q - 30) d.stops = was
  })
  return settle(t)
}
/** A ordem da pessoa de volta aos dias que ainda se podem mudar; nos fechados, e nos que já têm paradas feitas, fica a de agora. */
const toMine = (t0: Trip, open: number): Trip => { const t = clone(t0); t.days.forEach((d, i) => { if (i < open || d.lock || d.stops.some(s => t.done[s.k] === 'feito')) accept(t, i) }); return mine(t) }
/** Depois de um ajuste: se o planejador tinha mudado a ordem, volta a experimentar a da pessoa e só repete a mudança se o motivo continuar. */
const review = (t: Trip, open = 0): Trip => (t.minha ? adjust(toMine(t, open), open) : settle(t))

// ───────── distribuição pelos dias ─────────
type Planned = { stops: Stop[]; sleep: string }

/** Motivos guardados em "Ficou de fora". A ordem é a do código do link: acrescente só no fim. */
export const WHY = [
  'Não coube nos dias da viagem neste ritmo. Acrescente um dia, mude o ritmo ou tire outra parada.',
  'Não coube em nenhum dia sem estourar o horário ou cair num dia fechado. Escolha um dia à mão ou acrescente um dia.',
  'Dia removido.',
  'Retirada por você.',
  'Fechado nas datas livres da viagem, pelo horário do guia. Mude as datas ou veja só por fora, se der.',
  'Com os horários conhecidos de transporte público, não dá para ir e voltar no mesmo dia. Saia mais cedo, mude a data, vá de carro ou acrescente à mão a um dia em que durma lá.',
  'Adiada por você, mas não coube nos dias seguintes. Escolha um dia à mão ou acrescente um dia.',
  'Longe demais para um dia só. Durma mais perto ou acrescente à mão.',
  'O guia não conhece ligação de transporte público até este lugar que caiba nesta viagem. Vá de carro ou tire-o dos planos.',
  'Na ordem que você escolheu, não dá para ir e voltar no mesmo dia. Ponha este lugar no começo de um dia, acrescente um dia ou deixe o planejador reorganizar.',
] as const
const [W_FULL, W_NOFIT, W_DAY, W_REMOVED, W_CLOSED, W_RETURN, W_POSTPONED, W_FAR, W_NOLINK, W_ORDER] = WHY
/** Tira da lista a parada, guardando os ajustes para o caso de ela voltar. */
const leave = (t: Trip, s: Stop, why: string, d?: number, j?: number) => { t.out = [...t.out.filter(o => o.p !== s.p), { p: s.p, ...(s.min ? { min: s.min } : {}), ...(s.at ? { at: s.at } : {}), ...(s.rmin ? { rmin: s.rmin } : {}), ...(s.fora ? { fora: true } : {}), ...(s.lock ? { lock: true } : {}), ...(s.rat ? { rat: s.rat } : {}), ...(s.rs ? { rs: s.rs } : {}), ...(d !== undefined ? { d, j } : {}), why }]; delete t.done[s.k] }
/** Primeiro dia que ainda se pode mudar: os que já passaram ficam como foram. */
const firstOpen = (t: Trip, hoje?: string) => (hoje && hoje > t.date ? Math.round((Date.parse(hoje) - Date.parse(t.date)) / 864e5) : 0)

/** Tira dos dias `slots` as paradas soltas que caem num dia impossível (fechado, sem volta, sem ligação, além da meia-noite), com o motivo de cada uma. Muda `trip`. */
const evict = (trip: Trip, slots: number[], stays: (s: Stop) => boolean, onlyShut = false): [Stop, string][] => {
  const out: [Stop, string][] = []
  for (const i of slots) for (let guard = trip.days[i].stops.length; guard > 0; guard--) {
    const d = planDay(trip, i), loose = trip.days[i].stops.filter(s => !stays(s)), strict = holds(trip, i)
    // quem pediu para manter a ordem fica com a parada e o aviso de horário; só sai o que está fechado em todos os dias livres
    const shut = d.warns.find(w => w.kind === 'fechado' && loose.some(s => s.k === w.stop && (!strict || slots.every(x => closedOn(trip, s, x)))))
    const lost = d.warns.some(w => w.kind === 'ultima-volta' || w.kind === 'sem-partida'), over = d.warns.some(w => w.kind === 'dia-longo' && /não é viável/.test(w.text))
    let why: string = shut ? W_CLOSED : lost ? W_RETURN : W_FAR
    let bad = shut ? loose.find(s => s.k === shut.stop) : lost || over ? loose.filter(s => !inBcn(s.p)).at(-1) ?? (over ? loose.at(-1) : undefined) : undefined
    if (onlyShut && !shut) break
    if (!bad) {
      // sem ligação: sai a parada cuja falta liga mais trechos
      const cut = (stops: Stop[]) => planDay({ ...trip, days: trip.days.map((x, j) => (j === i ? { ...x, stops } : x)) }, i).warns.filter(w => w.kind === 'sem-ligacao').length, now = d.warns.filter(w => w.kind === 'sem-ligacao').length
      if (now) bad = loose.map(s => ({ s, n: cut(trip.days[i].stops.filter(x => x !== s)) })).filter(x => x.n < now).sort((a, b) => a.n - b.n)[0]?.s
      why = W_NOLINK
    }
    if (!bad) break
    trip.days[i].stops = trip.days[i].stops.filter(s => s !== bad)
    out.push([bad, why])
  }
  return out
}
/** Procura outro dia para o que saiu; o que não couber em nenhum fica de fora, com o motivo por que saiu. */
const resettle = (trip: Trip, evicted: [Stop, string][], open = 0): Trip => {
  let res = trip
  for (const [s, why] of evicted) {
    res = insert(res, s, undefined, open)
    const o = res.out.find(x => x.p === s.p)
    if (o && o.why !== W_NOLINK) o.why = why
  }
  return settle(res)
}

/** Onde dormir depois de `lastP`, sabendo qual é a parada seguinte. */
const sleepAfter = (t: Trip, lastP: string, next?: string): string => {
  if (t.mode === 'tp') return 'barcelona'
  const cost = (c: string) => car(lastP, c) + (next ? car(c, next) : 0)
  const near = bases.filter(b => b.id !== 'barcelona' && car(lastP, baseKey(b.id)) <= 60).map(b => ({ id: b.id, c: cost(baseKey(b.id)) })).sort((x, y) => x.c - y.c)[0]
  return near && near.c + 30 < cost(HOME) ? near.id : 'barcelona'
}
/** Dia com mais de 4h30 ao volante: experimenta outra dormida, na véspera ou no próprio dia, sem tirar nem mudar paradas. */
const easeDrive = (t0: Trip, slots: number[]): Trip => {
  let res = t0
  const last = res.days.length - 1
  if (res.mode === 'carro') {
    const excess = (t: Trip) => t.days.reduce((n, _, i) => n + Math.max(0, planDay(t, i).driveMin - LONG_DRIVE), 0), trouble = (t: Trip) => t.days.reduce((n, _, i) => n + penalty(t, i) - (planDay(t, i).warns.some(w => w.kind === 'conducao' && w.level === 'atencao') ? PENALTY.conducao : 0), 0)
    for (const i of slots) for (const j of [i - 1, i]) {
      if (planDay(res, i).driveMin <= LONG_DRIVE || j === last || !slots.includes(j) || !slots.includes(j + 1) || res.days[j].ms) continue
      const around = [...res.days[j].stops, ...res.days[j + 1].stops], was = excess(res), bad = trouble(res)
      const tries = bases.filter(b => b.id !== res.days[j].sleep && (b.id === 'barcelona' || around.some(s => car(s.p, baseKey(b.id)) <= 60))).map(b => ({ ...res, days: res.days.map((d, x) => (x === j ? { ...d, sleep: b.id } : d)) })).filter(t => excess(t) < was && trouble(t) <= bad)
      if (tries.length) res = tries.sort((x, y) => excess(x) - excess(y) || quality(x, 0) - quality(y, 0))[0]
    }
  }
  // sem paradas fora, não há por que dormir fora
  return { ...res, days: res.days.map((d, i) => (slots.includes(i) && i !== last && !d.ms && d.sleep !== 'barcelona' && !d.stops.length && !res.days[i + 1].stops.length ? { ...d, sleep: 'barcelona' } : d)) }
}
/** Escolhe de novo as dormidas, com as paradas nos dias em que estão. */
const beds = (t0: Trip): Trip => {
  const flat = t0.days.flatMap((d, i) => d.stops.map(s => ({ i, p: s.p })))
  const t = { ...t0, days: t0.days.map((d, i) => { const before = flat.findLast(x => x.i <= i), next = flat.find(x => x.i > i); return { ...d, sleep: d.lock ? d.sleep : i === t0.days.length - 1 ? t0.to : before && next ? sleepAfter(t0, before.p, next.p) : 'barcelona' } }) }
  return easeDrive(t, t.days.map((_, i) => i).filter(i => !t.days[i].lock))
}
/**
 * Reparte a lista pelos dias abertos em trechos seguidos: a sequência da viagem inteira não muda. Entre todos os cortes possíveis, fica o de menos avisos,
 * menos deslocamento e dias mais equilibrados. Paradas presas, feitas ou com hora marcada ficam no dia delas. `memo` serve a várias chamadas da mesma viagem.
 */
const partition = (t0: Trip, open: number, memo = new Map<string, number>()): Trip => {
  const t = clone(t0), last = t.days.length - 1, can = loose(t), keep = t.days.some(d => d.ms), shut = (i: number) => i < open || !!t.days[i].lock
  const seq = t.days.flatMap((d, i) => d.stops.map(s => ({ s, pin: shut(i) || !can(s) ? i : -1 }))), n = seq.length
  if (!n) return t
  const bed = (i: number, cut: number) => (i === last ? t.to : keep || shut(i) ? t.days[i].sleep : cut && cut < n ? sleepAfter(t, seq[cut - 1].s.p, seq[cut].s.p) : 'barcelona')
  const cost = (i: number, a: number, b: number): number => {
    const from = i ? bed(i - 1, a) : t.from, to = bed(i, b), key = `${i}|${from}|${to}|${seq.slice(a, b).map(x => x.s.k)}`, known = memo.get(key)
    if (known !== undefined) return known
    const x: Trip = { ...t, days: t.days.map((d, j) => (j === i ? { ...d, sleep: to, stops: seq.slice(a, b).map(y => y.s) } : j === i - 1 ? { ...d, sleep: from } : d)) }, d = planDay(x, i), end = endOf(x, i)
    const hours = b > a && d.rows.length ? (end - mm(d.start)) / 60 : 0
    const c = d.warns.reduce((m, w) => m + (w.level !== 'atencao' ? 0 : (PENALTY[w.kind] ?? 0) + (w.kind === 'dia-longo' ? 800 : w.kind === 'sem-ligacao' || IMPOSSIBLE.slice(1).includes(w.kind) ? 1200 : 0)), 0)
      + x.days[i].stops.filter(s => closedOn(x, s, i)).length * 1200 + d.rows.reduce((m, r) => m + (r.type === 'leg' ? r.min : 0), 0) + Math.max(0, end - 1140) + Math.max(0, d.driveMin - 180) + (d.driveMin > LONG_DRIVE ? 500 : 0) + (end >= 1440 ? 1e4 : 0) + hours * hours * 6 + (b > a ? i : 0)
    memo.set(key, c)
    return c
  }
  const best: number[][] = [Array.from({ length: n + 1 }, (_, j) => (j ? Infinity : 0))], cut: number[][] = []
  t.days.forEach((_, i) => {
    const now = Array<number>(n + 1).fill(Infinity), from = Array<number>(n + 1).fill(-1)
    for (let a = 0; a <= n; a++) if (best[i][a] < Infinity) for (let b = a, over = 0; b <= n; b++) {
      if (b > a) { const { pin } = seq[b - 1]; if (pin >= 0 ? pin !== i : shut(i)) break }
      // passou da meia-noite: mais paradas só pioram, não é preciso calcular o dia
      const c = over ? over + (b - a) * 1e4 : cost(i, a, b)
      if (!over && c >= 1e4 && b > a) over = c
      if (best[i][a] + c < now[b]) { now[b] = best[i][a] + c; from[b] = a }
    }
    best.push(now); cut.push(from)
  })
  if (best[last + 1][n] === Infinity) return t
  for (let i = last, b = n; i >= 0; i--) { const a = cut[i][b]; t.days[i].stops = seq.slice(a, b).map(x => x.s); t.days[i].sleep = bed(i, b); b = a }
  return keep ? t : easeDrive(t, t.days.map((_, i) => i).filter(i => !shut(i)))
}
/** As mesmas paradas numa sequência de vizinhança: a cidade primeiro, o resto num circuito curto. É só um ponto de partida para "Otimizar o percurso". */
const byMap = (t0: Trip): Trip => {
  const all = t0.days.flatMap(d => d.stops), start = baseKey(t0.from)
  const chain = (list: Stop[], from: string, dist: (a: string, b: string) => number) => { const rest = list.slice(), out: Stop[] = []; let cur = from; while (rest.length) { rest.sort((a, b) => dist(cur, a.p) - dist(cur, b.p)); const s = rest.shift()!; out.push(s); cur = s.p } return out }
  const cost = (x: Stop[]) => x.reduce((n, s, i) => n + car(i ? x[i - 1].p : start, s.p), 0) + (x.length ? car(x[x.length - 1].p, baseKey(t0.to)) : 0)
  let tour = chain(all.filter(s => !inBcn(s.p)), start, car), better = true
  while (better) { better = false; for (let i = 0; i < tour.length - 1; i++) for (let j = i + 1; j < tour.length; j++) { const x = [...tour.slice(0, i), ...tour.slice(i, j + 1).reverse(), ...tour.slice(j + 1)]; if (cost(x) < cost(tour) - 1) { tour = x; better = true } } }
  const city = chain(all.filter(s => inBcn(s.p)), HOME, onFoot), list = t0.from === 'barcelona' ? [...city, ...tour] : [...tour, ...city]
  return { ...t0, days: t0.days.map((d, i) => ({ ...d, stops: i ? [] : list })) }
}
/** Distribui a viagem pelos dias a partir da ordem da pessoa e aplica a preferência de ordem. O que não cabe de maneira nenhuma fica de fora, com o motivo. */
const compose = (t0: Trip, open = 0): Trip => {
  let t = toMine(t0, open)
  const slots = t.days.map((_, i) => i).filter(i => i >= open && !t.days[i].lock), can = loose(t), stays = (s: Stop) => !can(s), memo = new Map<string, number>()
  if (!slots.length || !t.days.some(d => d.stops.length)) return t
  const drop = (s: Stop, why: string) => { t = clone(t); t.days.forEach(d => { d.stops = d.stops.filter(x => x.k !== s.k) }); leave(t, s, why) }
  const tooLong = (x: Trip) => slots.filter(i => x.days[i].stops.length > 1 && x.days[i].stops.some(can) && planDay(x, i).warns.some(w => w.kind === 'dia-longo' && w.level === 'atencao')).at(-1)
  if (orderMode(t) === 'conflito') {
    t = partition(t, open, memo)
    ensure(t)
    t = resolve(t, open)
    // o que nenhuma ordem resolve sai do dia: procura outro ou fica de fora, com o motivo
    for (let guard = 0; guard < 4; guard++) { const x = clone(t), gone = evict(x, slots, stays); if (!gone.length) break; t = resettle(x, gone, open) }
    for (let guard = 0, i = tooLong(t); i !== undefined && guard < 60; guard++, i = tooLong(t)) { const x = clone(t), s = x.days[i].stops.findLast(can)!; x.days[i].stops = x.days[i].stops.filter(y => y !== s); t = resettle(x, [[s, W_FULL]], open) }
    return settle(t)
  }
  // sozinha, num dia livre, dá para ir e voltar? Então o que atrapalha é a ordem
  const alone = (s: Stop) => slots.some(i => !planDay({ ...t, date: plus(t.date, i), from: 'barcelona', to: 'barcelona', done: {}, days: [{ sleep: 'barcelona', stops: [s] }] }, 0).warns.some(w => IMPOSSIBLE.slice(1).includes(w.kind)))
  for (let guard = t.days.flatMap(d => d.stops).length; guard >= 0; guard--) {
    const x = partition(t, open, memo), gone = evict(clone(x), slots, stays), i = tooLong(x)
    if (gone.length) { const [s, why] = gone[0]; drop(s, why === W_RETURN && alone(s) ? W_ORDER : why) }
    else if (i !== undefined) drop(x.days[i].stops.findLast(can)!, W_FULL)
    else { t = x; break }
  }
  return adjust(t, open)
}

/** Nota de uma viagem, do dia `open` em diante: quanto menor, melhor. Conta avisos graves, tempo em trajetos, dias que acabam tarde e o que ficou de fora. */
const quality = (t: Trip, open: number, end = Infinity) => t.out.length * 350 + t.days.reduce((n, _, i) => {
  if (i < open || i >= end) return n
  const d = planDay(t, i), late = mm(d.end) + (mm(d.end) < mm(d.start) ? 1440 : 0)
  return n + d.warns.reduce((s, w) => s + (w.level === 'atencao' ? PENALTY[w.kind] ?? 0 : 0), 0) + d.rows.reduce((s, r) => s + (r.type === 'leg' ? r.min : 0), 0) + (d.rows.length ? Math.max(0, late - 1140) : 0) + Math.max(0, d.driveMin - 180)
}, 0)
/** Mantém dias, bases e o circuito: só melhora a ordem dentro de cada dia e troca entre si dias com a mesma base, quando isso evita uma porta fechada. `daysFirst`: tenta primeiro trocar os dias, para não mexer na ordem por causa de uma data que ainda vai mudar. */
const tidy = (t0: Trip, open: number, daysFirst = false): Trip => {
  const t = clone(t0), movable = (i: number) => i >= open && !t.days[i].lock
  ensure(t)
  const reorder = () => t.days.forEach((d, i) => {
    if (!movable(i)) return
    const was = d.stops, q = quality(t, open)
    orderDay(t, i)
    // a ordem publicada pelo roteiro só muda por um ganho de verdade, não por minutos de estrada
    if (d.prog && quality(t, open) > q - 60) d.stops = was
  })
  const ends = (i: number) => `${i ? t.days[i - 1].sleep : t.from}>${i === t.days.length - 1 ? t.to : t.days[i].sleep}`
  const loose = (i: number) => movable(i) && !holds(t, i) && !t.days[i].stops.some(s => s.lock || (s.at && !isOutside(s)) || t.done[s.k])
  const swap = (a: number, b: number) => { const { sleep: sa, ms: ma, modo: va, ...x } = t.days[a], { sleep: sb, ms: mb, modo: vb, ...y } = t.days[b]; t.days[a] = { ...y, sleep: sa, ...(ma ? { ms: ma } : {}), ...(va ? { modo: va } : {}) }; t.days[b] = { ...x, sleep: sb, ...(mb ? { ms: mb } : {}), ...(vb ? { modo: vb } : {}) }; const u = t.minha!; [u[a], u[b]] = [u[b], u[a]] }
  if (daysFirst) {
    // a melhor troca de cada vez, até nenhuma evitar mais uma porta fechada
    for (let guard = t.days.length; guard > 0; guard--) {
      const now = quality(t, open), pairs = t.days.flatMap((_, a) => t.days.flatMap((_, b) => (a < b && loose(a) && loose(b) && ends(a) === ends(b) && t.days[a].stops.length + t.days[b].stops.length ? [[a, b]] : [])))
      const best = pairs.map(([a, b]) => { swap(a, b); const n = quality(t, open); swap(a, b); return { a, b, n } }).sort((x, y) => x.n - y.n)[0]
      if (!best || best.n > now - 100) break
      swap(best.a, best.b)
    }
    reorder()
    return settle(t)
  }
  reorder()
  let q = quality(t, open)
  for (let a = 0; a < t.days.length; a++) for (let b = a + 1; b < t.days.length; b++) {
    if (!loose(a) || !loose(b) || ends(a) !== ends(b) || !(t.days[a].stops.length + t.days[b].stops.length)) continue
    swap(a, b)
    const n = quality(t, open)
    if (n <= q - 100) q = n; else swap(a, b)
  }
  return settle(t)
}
/**
 * Reorganiza a viagem ou, com `only`, só a ordem de um dia. Com `hoje`, os dias que já passaram não mudam; o que foi feito ou pulado fica onde está.
 * Parte sempre da ordem da pessoa, com os ajustes de agora. Viagem nascida de um roteiro: dias, bases e sequência ficam. Nas outras, a lista é repartida de novo pelos dias, na sequência escolhida.
 * Se nada do que experimenta for melhor do que está, devolve a mesma viagem.
 */
/** Quando nenhuma ordem resolve: o que está errado no dia e as saídas concretas, cada uma já experimentada. */
export const fixes = (t0: Trip, i: number, hoje?: string): { text: string; actions: { label: string; done: string; trip: Trip }[]; /** parada com o problema */ k: string; /** só resta tirar */ last?: true }[] => {
  const bad = ['fecha-cedo', 'dentro-fecha', 'dentro-horario', 'fechado', 'dentro-fechado'], day = t0.days[i], open = firstOpen(t0, hoje)
  if (!day || day.lock) return []
  const weigh = (t: Trip) => t.days.reduce((n, _, j) => n + planDay(t, j).warns.reduce((s, w) => s + (w.level === 'atencao' ? PENALTY[w.kind] ?? 0 : 0), 0), 0)
  const now = planDay(t0, i), was = weigh(t0), out: ReturnType<typeof fixes> = [], done = new Set<string>()
  for (const w of now.warns) {
    const s = day.stops.find(x => x.k === (w.stop ?? w.para))
    if (!s || !(bad.includes(w.kind) || w.nofit) || t0.done[s.k] || done.has(s.k) || out.length > 3) continue
    done.add(s.k)
    const nome = placeOf(s.p).nome, row = now.rows.find(r => r.type === 'visit' && r.stop.k === s.k), actions: (typeof out)[number]['actions'] = []
    if (row && (w.kind === 'fecha-cedo' || w.kind === 'dentro-fecha')) for (let m = Math.floor((row.min - 1) / 5) * 5; m >= 30; m -= 5) {
      const t = patchStop(t0, s.k, { min: m })
      if (planDay(t, i).warns.some(x => x.stop === s.k && bad.includes(x.kind))) continue
      if (weigh(t) < was) actions.push({ label: `Encurtar ${nome} para ${dur(m)}`, done: `${nome}: agora ${dur(m)}.`, trip: t })
      break
    }
    // o dia em que melhor cabe, já experimentado: só se propõe se ali a parada não ficar com outro problema
    const best = t0.days.flatMap((d, j) => {
      if (j === i || j < open || d.lock) return []
      const t = moveToDay(t0, s.k, j), n = weigh(t)
      return n < was && !planDay(t, j).warns.some(x => (x.stop ?? x.para) === s.k && (x.nofit || bad.includes(x.kind))) ? [{ j, t, n }] : []
    }).sort((x, y) => x.n - y.n || Math.abs(x.j - i) - Math.abs(y.j - i))[0]
    if (best) actions.push({ label: `${best.j > i ? 'Adiar' : 'Adiantar'} ${nome} para o dia ${best.j + 1}`, done: `${nome} foi para o dia ${best.j + 1}.`, trip: best.t })
    const last = !actions.length
    if (last) actions.push({ label: `Tirar ${nome} do dia`, done: `${nome} saiu do dia. Está em “Ficou de fora”, se quiser repor.`, trip: removeStop(t0, s.k) })
    out.push({ text: w.nofit ?? w.text, actions, k: s.k, ...(last && { last }) })
  }
  return out
}
const loose = (t: Trip) => (s: Stop) => !(s.lock || (s.at && !isOutside(s)) || t.done[s.k])
/** Passa a parada para outro dia, no melhor lugar da ordem. */
const relocate = (t0: Trip, k: string, day: number): Trip => {
  const t = clone(t0), f = find(t, k)!
  t.days[f.i].stops.splice(f.j, 1)
  delete f.s.rat; delete f.s.rat0; delete f.s.de
  t.days[day].stops.splice(bestSpot(t, day, f.s).j, 0, f.s)
  return t
}
/** O que continua fechado à hora da visita sai do dia: vai para outro onde caiba ou para "Ficou de fora", com o motivo. */
const dropShut = (t0: Trip, open: number): Trip => {
  const slots = t0.days.map((_, i) => i).filter(i => i >= open && !t0.days[i].lock)
  // num circuito com dormidas fora, os outros dias com a mesma base já foram tentados: não se leva a parada para outra região
  const away = !!t0.src && t0.days.some(d => d.sleep !== 'barcelona')
  let t = t0
  for (let guard = 0; guard < 4; guard++) {
    const x = clone(t)
    ensure(x)
    const gone = evict(x, slots, s => !loose(t0)(s), true)
    if (!gone.length) break
    if (away) { gone.forEach(([s, why]) => leave(x, s, why)); t = settle(x) } else t = resettle(x, gone, open)
  }
  return t
}
const resolveMine = (t: Trip, open: number) => settle(resolve(t, open))
const sameTrip = (a: Trip, b: Trip) => JSON.stringify([keysOf(a), a.days.map(d => d.sleep), a.out.map(o => o.p)]) === JSON.stringify([keysOf(b), b.days.map(d => d.sleep), b.out.map(o => o.p)])
export const organise = (t0: Trip, only?: number, hoje?: string): Trip => {
  const open = firstOpen(t0, hoje), mode = orderMode(t0), changed = (t: Trip) => (sameTrip(t, t0) ? t0 : t)
  if (only !== undefined) {
    if (!t0.days[only] || t0.days[only].lock || only < open) return t0
    let t = clone(t0)
    // é a pessoa que pede outra ordem para este dia: vale mesmo que ela tenha escolhido manter a dela
    delete t.days[only].fixa
    if (mode === 'rota' && !conflictCost(t, only)) t = optimise(t, open, only)
    else { orderDay(t, only, true); if (holds(t, only)) t.days[only].pedida = true }
    if (t.days[only].prog && quality(t, only, only + 1) > quality(t0, only, only + 1) - 30) return t0
    return changed(settle(t))
  }
  const u = toMine(t0, open), cur = adjust(clone(u), open)
  // um dia que a pessoa pediu para reordenar fica como pediu; e, num roteiro publicado, só o modo "conflito" mexe nos dias
  if (mode !== 'conflito' && (t0.src || cur.days.some(d => d.pedida))) return changed(cur)
  // tudo sai da ordem da pessoa, e não da última arrumação: repetir o pedido dá sempre o mesmo
  const rank = rankOf(u), weigh = (t: Trip) => quality(t, open) + 10 * turns(keysOf(t).flat().filter(k => rank.has(k)), t0.src ? rankOf(t) : rank), legs = (t: Trip) => t.days.reduce((n, _, i) => n + travel(t, i), 0)
  const options = t0.src ? [cur, resolveMine(tidy(u, open), open), resolveMine(tidy(u, open, true), open)].map(t => dropShut(t, open)) : [compose(t0, open)].filter(t => mode !== 'rota' || legs(t) <= legs(cur))
  const best = options.map(t => ({ t, q: weigh(t) })).sort((a, b) => a.q - b.q)[0]
  return changed(best && best.q <= weigh(cur) - 5 ? best.t : cur)
}
/** O que mudou de dia ou saiu da viagem entre duas versões dela, para dizer a quem reorganizou. */
export const dayChanges = (a: Trip, b: Trip): { moved: { from: number; to: number; p: string[]; why: string }[]; out: string[]; order: { day: number; txt: string }[]; /** A ordem voltou a ser a da pessoa */ back: boolean } => {
  const moved: { from: number; to: number; p: string[]; why: string }[] = []
  const legs = (t: Trip) => t.days.reduce((n, _, i) => n + planDay(t, i).rows.reduce((m, r) => m + (r.type === 'leg' ? r.min : 0), 0), 0), saved = legs(a) - legs(b)
  // o motivo de cada mudança de dia: o conflito que a parada tinha no dia de origem ou, sem conflito, o que a viagem ganhou
  const back = !!a.minha && !b.minha, general = back ? 'porque a viagem voltou à sua ordem' : saved > 0 ? `para encurtar os deslocamentos da viagem (${dur(saved)} a menos)` : 'para os dias ficarem mais equilibrados'
  a.days.forEach((d, from) => d.stops.forEach(s => {
    const to = b.days.findIndex(x => x.stops.some(y => y.k === s.k))
    if (to < 0 || to === from) return
    const w = conflictsOf(a, from).find(x => x.stop === s.k) ?? conflictsOf(a, from).find(x => !x.stop)
    const why = w ? `porque, no dia ${from + 1}, ${w.text.replace(/^[^:]+: /, '').split('. ')[0].replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}` : general
    const same = moved.find(m => m.from === from && m.to === to && m.why === why)
    if (same) same.p.push(s.p); else moved.push({ from, to, p: [s.p], why })
  }))
  const had = new Set(a.out.map(o => o.p))
  // a parada que mudou de dia já vem dita acima
  const said = new Set(orderNotes(a).map(n => n.txt)), dayIn = (t: Trip, k: string) => t.days.findIndex(d => d.stops.some(s => s.k === k))
  const order = orderNotes(b).filter(n => !said.has(n.txt) && dayIn(a, n.k) === n.day).map(({ day, txt }) => ({ day, txt }))
  return { moved, out: b.out.filter(o => !had.has(o.p)).map(o => o.p), order, back }
}
/** A mesma viagem em menos dias, se tudo couber sem criar avisos graves; senão, null. */
const CLOSING = ['fecha-cedo', 'dentro-fecha', 'dentro-horario', 'dentro-fechado', 'fechado', 'ultima-volta']
export const fewerDays = (t0: Trip): Trip | null => {
  if (t0.src || t0.days.length < 2 || Object.keys(t0.done).length || t0.days.some(d => d.lock || d.ms || d.modo || d.de || d.ate || d.stops.some(s => s.lock || s.at))) return null
  const p = plan(t0).days, all = mine(t0).days.flatMap(d => d.stops)
  if (!all.length || !p.some(d => !d.rows.length || mm(d.end) < 900)) return null
  const grave = (d: PlanDay[]) => d.reduce((n, x) => n + x.warns.filter(w => w.level === 'atencao' && PENALTY[w.kind]).length, 0), had = grave(p)
  let best: Trip | null = null
  for (let n = t0.days.length - 1; n >= 1; n--) {
    const t: Trip = { ...clone(t0), minha: undefined, days: Array.from({ length: n }, (_, i) => ({ sleep: i === n - 1 ? t0.to : 'barcelona', stops: i ? [] : structuredClone(all) })) }
    delete t.minha
    const r = compose(t)
    // com folga: um dia só na cidade acaba até as 18h; com passeio fora, não acaba mais tarde do que já acabava
    if (r.out.length > t0.out.length) break
    const packed = plan(r).days, late = Math.max(1080, ...p.filter((_, i) => t0.days[i].stops.some(s => !inBcn(s.p))).map(d => mm(d.end)))
    if (grave(packed) > had || packed.some((d, i) => d.warns.some(w => CLOSING.includes(w.kind)) || d.end < d.start || mm(d.end) > (r.days[i].stops.some(s => !inBcn(s.p)) ? late : 1080))) break
    best = r
  }
  return best
}

// ───────── criação ─────────
const blank = (o: NewTrip): Trip => withDays({
  v: 1, id: uid(), name: o.name?.trim() || `Viagem de ${o.date.slice(8)}/${o.date.slice(5, 7)}`, date: o.date, from: o.from, to: o.to, mode: o.mode, pace: o.pace, start: o.start ?? '09:00', lunch: o.lunch ?? true, ...(o.ordem ? { ordem: o.ordem } : {}), ...(endpointOk(o.de) ? { de: o.de } : {}), ...(endpointOk(o.ate) ? { ate: o.ate } : {}),
  days: [], out: [], done: {}, edited: Date.now(),
})
const withDays = (t: Trip, n?: number): Trip => { const len = Math.max(1, Math.min(21, Math.round(Number(n)) || 1)); t.days = Array.from({ length: len }, (_, i) => ({ sleep: i === len - 1 ? t.to : 'barcelona', stops: [] as Stop[] })); return t }
export const createTrip = (o: NewTrip): Trip => {
  const t = withDays(blank(o), o.days)
  const ids = [...new Set(o.places)].filter(p => placeMap.has(p))
  if (!ids.length) return t
  t.days[0].stops = ids.map(p => ({ k: uid(), p, ...(o.fora?.includes(p) && placeOf(p).modo === 'ambos' ? { fora: true } : {}) }))
  return compose(t)
}
export const fromRoute = (id: string, o: { date: string; mode?: Mode; pace?: Pace }): Trip => {
  const r = routeById(id)
  if (!r) throw new Error('Roteiro não encontrado.')
  const to = r.dias[r.dias.length - 1].dorme
  const t = blank({ name: r.nome, date: o.date, days: r.dias.length, from: 'barcelona', to, mode: o.mode ?? (r.carro === 'sim' ? 'carro' : 'tp'), pace: o.pace ?? 'equilibrado', places: [] })
  t.src = r.id
  if (r.saida) t.start = r.saida
  t.days = r.dias.map((d, i) => {
    const used = new Set(d.paradas.map(s => s.n)), acts = (d.passos ?? []).flatMap((_, n) => (used.has(n) ? [] : [{ d: i, n }]))
    return {
      sleep: i === r.dias.length - 1 ? to : d.dorme,
      stops: d.paradas.map(s => ({ k: uid(), p: s.p, ...(s.min ? { rmin: s.min } : {}), ...(s.hora ? { rat: s.hora } : {}), ...(d.passos ? { rs: `${i}.${s.n}` } : {}), ...(s.fora ? { fora: true } : {}) })),
      ...(acts.length ? { acts } : {}), ...(d.passos?.length ? { prog: true as const } : {}), ...(d.escolha ? { choice: d.sugestoes ?? [] } : {}),
    }
  })
  // sem horas publicadas, os dias e a ordem ajustam-se à abertura dos lugares nestas datas; o que fecha em todas fica de fora, com o motivo
  if (r.dias.some(d => d.passos?.length)) return t
  const fit = tidy(t, 0, true), slots = fit.days.map((_, i) => i)
  ensure(fit)
  return resettle(fit, evict(fit, slots, () => false))
}
/** O conselho que o roteiro de origem publica para o dia de onde vieram as paradas deste dia, mesmo que os dias tenham trocado. */
export const dayAdvice = (t: Trip, i: number): string | undefined => {
  const mine = t.days[i]?.stops.map(s => s.p) ?? [], best = (routeById(t.src)?.dias ?? []).map(d => ({ d, n: d.paradas.filter(x => mine.includes(x.p)).length })).sort((a, b) => b.n - a.n)[0]
  return best?.n && best.n * 2 >= mine.length ? best.d.conselho : undefined
}

// ───────── viagens antigas do roteiro da casa ─────────
/** Copiada do roteiro de três dias antes de ele levar os seus tempos e o que se vê só por fora? As novas guardam o tempo do roteiro em cada parada (`rmin`); as antigas, em nenhuma. */
export const outdated = (t: Trip): boolean => {
  if (t.src !== houseRoute.id) return false
  const of = new Set(houseRoute.dias.flatMap(d => d.paradas.map(x => x.p))), all = [...t.days.flatMap(d => d.stops), ...t.out]
  return !all.some(s => s.rmin) && t.days.flatMap(d => d.stops).filter(s => of.has(s.p)).length >= 3
}
/** Ninguém mexeu à mão: sem tempos, horas, bloqueios nem marcas, e cada dia só com paradas de um dia do roteiro. */
const untouched = (t: Trip) => {
  const used = new Set<number>()
  return !Object.keys(t.done).length && t.days.every(d => {
    if (d.lock || d.ms || d.stops.some(s => s.lock || s.min || s.at || s.fora || s.de !== undefined)) return false
    if (!d.stops.length) return true
    const i = houseRoute.dias.findIndex((r, n) => !used.has(n) && d.stops.every(s => r.paradas.some(x => x.p === s.p)))
    used.add(i)
    return i >= 0
  })
}
/**
 * Atualiza uma viagem antiga para a versão corrigida do roteiro, guardando em `antes` a que estava. Dá às paradas do roteiro o tempo publicado e o "só por fora".
 * Numa viagem em que ninguém mexeu, os dias e a ordem também se ajustam às datas, como numa nova. Nas outras, dias, ordem e tudo o que foi escolhido à mão ficam.
 */
export const upgrade = (t0: Trip, hoje?: string): Trip => {
  if (!outdated(t0)) return t0
  const { antes: _old, semrev: _no, ...before } = t0, asIs = untouched(t0), t = clone(t0), route = houseRoute.dias.flatMap(d => d.paradas)
  for (const s of [...t.days.flatMap(d => d.stops), ...t.out]) {
    const x = route.find(r => r.p === s.p)
    if (!x?.min) continue
    s.rmin = x.min
    // quem marcou hora, duração ou "feito" escolheu entrar: fica como está
    if (x.fora && !s.min && !s.at && !('k' in s && t.done[s.k])) s.fora = true
  }
  delete t.semrev
  const open = firstOpen(t, hoje), next = asIs ? dropShut(tidy(t, open, true), open) : t
  return { ...next, antes: structuredClone(before) }
}
/** Volta à viagem como estava antes da atualização. */
export const downgrade = (t: Trip): Trip => (t.antes ? { ...structuredClone(t.antes), id: t.id, semrev: true } : t)

// ───────── edições ─────────
const find = (t: Trip, k: string) => { for (let i = 0; i < t.days.length; i++) { const j = t.days[i].stops.findIndex(s => s.k === k); if (j >= 0) return { i, j, s: t.days[i].stops[j] } } return null }
const bestSpot = (t: Trip, i: number, s: Stop) => {
  let best = 0, bs = Infinity, bc = Infinity
  const after = t.days[i].stops.reduce((n, x, j) => (t.done[x.k] === 'feito' ? j + 1 : n), 0)
  // a parada nova entra no fim do dia; só no modo "conflito" pode entrar antes, se isso evitar um conflito real
  const fixed = holds(t, i)
  for (let j = fixed ? t.days[i].stops.length : after; j <= t.days[i].stops.length; j++) {
    const stops = t.days[i].stops.slice(); stops.splice(j, 0, s)
    const tt = { ...t, days: t.days.map((d, x) => (x === i ? { ...d, stops } : d)) }, sc = score(tt, i), c = conflictCost(tt, i)
    if (c <= bc) { bs = sc; bc = c; best = j }
  }
  return { j: best, score: bs }
}
export const addStop = (t0: Trip, place: string, day?: number, hoje?: string): Trip => (placeMap.has(place) ? settle(insert(t0, { k: uid(), p: place }, day, firstOpen(t0, hoje))) : t0)
/** Encaixa uma parada (com a sua chave e os seus ajustes) no dia indicado ou no melhor dia a partir de `open`. */
function insert(t0: Trip, s: Stop, day?: number, open = 0): Trip {
  const t = clone(t0), place = s.p
  t.out = t.out.filter(o => o.p !== place)
  // uma parada nova entra, na ordem da pessoa, no fim do dia: se o planejador a puser antes, é uma mudança dele, e diz por quê
  const put = (i: number, j: number) => { t.days[i].stops.splice(j, 0, s); if (!t.minha?.flat().includes(s.k)) { if (!t.minha && j < t.days[i].stops.length - 1) t.minha = keysOf(t).map(u => u.filter(k => k !== s.k)); t.minha?.[i].push(s.k) } }
  if (day !== undefined && t.days[day]) { put(day, bestSpot(t, day, s).j); return t }
  const shutBefore = (x: Trip, i: number) => new Set(planDay(x, i).warns.filter(w => w.kind === 'fechado').map(w => w.stop))
  const nolink = (x: Trip, i: number) => planDay(x, i).warns.filter(w => w.kind === 'sem-ligacao').length
  const tried = t.days.map((d, i) => (d.lock || i < open ? null : { i, ...bestSpot(t, i, s), base: score(t, i) })).filter((x): x is NonNullable<typeof x> => !!x)
    .map(o => { const stops = t.days[o.i].stops.slice(); stops.splice(o.j, 0, s); const tt = { ...t, days: t.days.map((d, x) => (x === o.i ? { ...d, stops } : d)) }; return { ...o, cut: nolink(tt, o.i) > nolink(t, o.i), ok: fits(tt, o.i) && !planDay(tt, o.i).warns.some(w => (w.kind === 'fechado' && !shutBefore(t, o.i).has(w.stop)) || w.kind === 'sem-partida') } })
  const options = tried.filter(o => o.ok).sort((a, b) => a.score - a.base - (b.score - b.base))
  // se nem sozinha se chega lá, o motivo é a ligação, não a falta de espaço
  if (!options.length) { leave(t, s, tried.length && tried.every(o => o.cut) && nolink({ ...t, from: 'barcelona', to: 'barcelona', days: [{ sleep: 'barcelona', stops: [s] }] }, 0) ? W_NOLINK : W_NOFIT); return t }
  put(options[0].i, options[0].j)
  return t
}
/** Retira a parada: vai para "Ficou de fora", de onde pode voltar. */
export const removeStop = (t0: Trip, k: string): Trip => { const t = clone(t0), f = find(t, k); if (!f) return t0; t.days[f.i].stops.splice(f.j, 1); delete t.done[k]; if (!t.days.some(d => d.stops.some(s => s.p === f.s.p))) leave(t, f.s, W_REMOVED, f.i, f.j); return review(t) }
/** Muda de dia ou de lugar na ordem. Com `fix`, a parada fica bloqueada onde foi posta (e, no mesmo dia, também as que ela passou), para sobreviver ao reorganizar. */
export const moveStop = (t0: Trip, k: string, day: number, index: number, fix = false): Trip => {
  const t = clone(t0), f = find(t, k)
  if (!f || !t.days[day]) return t0
  t.days[f.i].stops.splice(f.j, 1)
  delete f.s.rat; delete f.s.rat0; delete f.s.de
  const to = Math.max(0, Math.min(index, t.days[day].stops.length))
  t.days[day].stops.splice(to, 0, f.s)
  if (fix) { f.s.lock = true; if (day === f.i) t.days[day].stops.slice(Math.min(f.j, to), Math.max(f.j, to) + 1).forEach(s => { s.lock = true }) }
  // o dia, como a pessoa o deixou, passa a ser a ordem dela
  for (const i of new Set([f.i, day])) { accept(t, i); delete t.days[i].pedida }
  return settle(t)
}
/** Passa a parada para outro dia, no melhor lugar da ordem dele, e deixa-a presa a esse dia. `day` igual ao número de dias: num dia novo, no fim. */
export const moveToDay = (t0: Trip, k: string, day: number): Trip => {
  const f = find(t0, k), base = day === t0.days.length ? addDay(t0) : t0
  if (!f || f.i === day || !base.days[day]) return t0
  const t = relocate({ ...base, ...(base.minha ? { minha: base.minha.map((u, i) => (i === day ? [...u.filter(x => x !== k), k] : u.filter(x => x !== k))) } : {}) }, k, day), g = find(t, k)!
  // entrou antes do fim do dia para evitar um conflito: a mudança é do planejador, e fica explicada
  if (!t.minha && g.j < t.days[day].stops.length - 1) t.minha = keysOf(t).map((u, i) => (i === day ? [...u.filter(x => x !== k), k] : u))
  g.s.lock = true
  return settle(t)
}
/** Este lugar está fechado, pelo horário do guia, no dia `i` da viagem? */
export const closedOn = (t: Trip, s: Stop, i: number) => !isOutside(s) && openOn(placeOf(s.p), plus(t.date, i)).kind === 'fechado'
/** Adia: encaixa a parada no melhor dos dias seguintes; se não couber em nenhum, fica de fora com o motivo. */
export const postpone = (t0: Trip, k: string): Trip => {
  const f = find(t0, k)
  if (!f) return t0
  const t = clone(t0), { at: _at, lock: _lock, rat: _rat, rat0: _rat0, ...s } = { ...f.s, de: f.s.de ?? f.i }
  t.days[f.i].stops.splice(f.j, 1); delete t.done[k]
  if (t.minha) t.minha = t.minha.map(u => u.filter(x => x !== k))
  const r = insert(t, s, undefined, f.i + 1), o = r.out.find(x => x.p === s.p)
  if (o) o.why = W_POSTPONED
  // fica no dia para onde foi: sem isto, reorganizar a traria de volta para hoje
  else { const g = find(r, k); if (g) { if (!r.days[g.i].lock) orderDay(r, g.i); g.s.lock = true } }
  return settle(r)
}
export const patchStop = (t0: Trip, k: string, p: Partial<Pick<Stop, 'min' | 'at' | 'lock' | 'fora'>>): Trip => {
  const t = clone(t0), f = find(t, k)
  if (!f) return t0
  if (typeof p.min === 'number' && !(p.min >= 5 && p.min <= 1440)) p = { ...p, min: undefined }
  if (typeof p.at === 'string' && tm(p.at) === null) p = { ...p, at: undefined }
  for (const [key, v] of Object.entries(p)) { if (v === undefined || v === false || v === '' || v === 0) delete (f.s as any)[key]; else (f.s as any)[key] = v }
  // presa ou com hora no dia para onde o planejador a levou: a pessoa aceitou essa mudança
  if ((p.lock || p.at) && t.minha && !t.minha[f.i]?.includes(k)) accept(t, f.i)
  return review(t)
}
/** O que o planejador mudou na ordem do dia e por quê; nada, se a ordem é a da pessoa. */
export const orderNote = (t: Trip, i: number): string | undefined => orderNotes(t).filter(n => n.day === i).map(n => n.txt).join(' ') || undefined
/** "Manter minha ordem": repõe a sequência da pessoa na viagem inteira e deixa os dias que tinham mudado fora das mudanças automáticas. Os avisos de horário aparecem. */
export const keepOrder = (t0: Trip): Trip => {
  if (!orderNotes(t0).length) return t0
  const t = mine(t0)
  t.days.forEach((d, i) => { delete d.pedida; if (d.stops.map(s => s.k).join() !== t0.days[i].stops.map(s => s.k).join()) d.fixa = true })
  return t
}
/** Deixa o planejador voltar a ajustar a ordem dos dias que a pessoa tinha mantido. */
export const freeOrder = (t0: Trip, hoje?: string): Trip => {
  if (!t0.days.some(d => d.fixa)) return t0
  const t = clone(t0)
  for (const d of t.days) if (d.fixa) { delete d.fixa; if (orderMode(t) !== 'conflito') d.pedida = true }
  return adjust(t, firstOpen(t, hoje))
}
/** Muda a preferência de ordem da viagem e aplica-a, a partir da ordem da pessoa, aos dias abertos. */
export const setOrder = (t0: Trip, mode: OrderMode, hoje?: string): Trip => {
  const open = firstOpen(t0, hoje), t = toMine(t0, open)
  t.ordem = mode
  for (const d of t.days) { delete d.fixa; delete d.pedida }
  return adjust(t, open)
}
export const patchDay = (t0: Trip, i: number, p: Partial<Pick<Day, 'sleep' | 'lock' | 'de' | 'ate' | 'modo'>>): Trip => {
  const t = clone(t0), d = t.days[i] as Day & { ms?: true }
  if (!d) return t0
  if (p.sleep !== undefined && baseMap.has(p.sleep)) { d.sleep = p.sleep; d.ms = true; if (i === t.days.length - 1) t.to = p.sleep }
  if ('lock' in p) { if (p.lock) d.lock = true; else delete d.lock }
  for (const key of ['de', 'ate'] as const) if (key in p) { if (endpointOk(p[key])) d[key] = p[key]; else delete d[key] }
  if ('modo' in p) { if (p.modo === 'carro' || p.modo === 'tp') d.modo = p.modo; else delete d.modo }
  return review(t)
}
/** Mantém certos os índices de dia guardados nas paradas quando um dia entra ou sai. */
const shift = (t: Trip, at: number, by: 1 | -1) => {
  const go = (d: number) => (by < 0 && d === at ? undefined : d >= at ? d + by : d)
  for (const s of t.days.flatMap(d => d.stops)) if (s.de !== undefined) { const n = go(s.de); if (n === undefined) delete s.de; else s.de = n }
  for (const o of t.out) if (o.d !== undefined) { const n = go(o.d); if (n === undefined) { delete o.d; delete o.j } else o.d = n }
}
export const addDay = (t0: Trip, after?: number): Trip => {
  const t = clone(t0)
  if (t.days.length >= 21) return t0
  const at = after === undefined ? t.days.length : Math.min(after + 1, t.days.length)
  if (at === t.days.length) { t.days[at - 1].sleep = (t.days[at - 1] as any).ms ? t.days[at - 1].sleep : 'barcelona'; t.days.push({ sleep: t.to, stops: [] }); t.minha?.push([]) }
  else { t.days.splice(at, 0, { sleep: t.days[at - 1]?.sleep ?? 'barcelona', stops: [] }); t.minha?.splice(at, 0, []); shift(t, at, 1) }
  return t
}
export const removeDay = (t0: Trip, i: number): Trip => {
  const t = clone(t0)
  if (t.days.length < 2 || !t.days[i]) return t0
  const [gone] = t.days.splice(i, 1)
  t.minha?.splice(i, 1)
  shift(t, i, -1)
  for (const s of gone.stops) { delete t.done[s.k]; if (!t.days.some(d => d.stops.some(x => x.p === s.p))) leave(t, s, W_DAY) }
  t.days[t.days.length - 1].sleep = t.to
  return review(t)
}
export const patchTrip = (t0: Trip, p: Partial<Pick<Trip, 'name' | 'date' | 'from' | 'to' | 'mode' | 'pace' | 'start' | 'lunch' | 'walk' | 'people' | 'kids' | 'volante' | 'de' | 'ate'>>, hoje?: string): Trip => {
  const t = { ...clone(t0), ...p }
  if (!isDate(t.date)) t.date = t0.date
  if (!isTime(t.start)) t.start = t0.start
  if (!baseMap.has(t.from)) t.from = t0.from
  if (!baseMap.has(t.to)) t.to = t0.to
  if (!t.walk) delete t.walk
  if (!t.people || t.people < 2) delete t.people
  if (!(Number.isInteger(t.kids) && t.kids! > 0 && t.kids! <= 20)) delete t.kids
  if (!(Number.isInteger(t.volante) && t.volante! >= 0 && t.volante! <= 720)) delete t.volante
  for (const key of ['de', 'ate'] as const) if (!endpointOk(t[key])) delete t[key]
  // quem escolhe outra hora de sair deixa de seguir a do roteiro
  if (p.start !== undefined && t.start !== t0.start) for (const d of t.days) delete d.prog
  t.days[t.days.length - 1].sleep = t.to
  // só o nome ou o número de pessoas não mexe nos horários
  return Object.keys(p).every(k => k === 'name' || k === 'people' || k === 'kids' || k === 'volante') ? t : review(t, firstOpen(t, hoje))
}
/** Almoço tomado agora: antes de chegar à parada `k` ou, com `em`, nela. Sem `k`, a hora do almoço volta a ser a do guia. */
export const lunchAt = (t0: Trip, i: number, k?: string, em = false): Trip => { const t = clone(t0); if (!t.days[i]) return t0; if (k) t.days[i].alm = em ? { k, em: true } : { k }; else delete t.days[i].alm; return t }
export const mark = (t0: Trip, k: string, s: 'feito' | 'pulado' | null): Trip => { const t = clone(t0); if (s) t.done[k] = s; else delete t.done[k]; return t }
/** Repõe o que ficou de fora, com os ajustes que tinha. Sem dia, só entra onde couber. */
export const restore = (t0: Trip, place: string, day?: number, hoje?: string): Trip => {
  if (!placeMap.has(place)) return t0
  const o = t0.out.find(x => x.p === place), open = firstOpen(t0, hoje), t = { ...clone(t0), out: t0.out.filter(x => x.p !== place) }
  const s: Stop = { k: uid(), p: place, ...(o?.min ? { min: o.min } : {}), ...(o?.at ? { at: o.at } : {}), ...(o?.rmin ? { rmin: o.rmin } : {}), ...(o?.fora ? { fora: true } : {}), ...(o?.lock ? { lock: true } : {}), ...(o?.rat ? { rat: o.rat } : {}), ...(o?.rs ? { rs: o.rs } : {}) }
  // retirada por engano: volta ao mesmo dia e à mesma posição
  if (day === undefined && o?.d !== undefined && t.days[o.d] && o.d >= open) { t.days[o.d].stops.splice(Math.min(o.j ?? 0, t.days[o.d].stops.length), 0, s); return settle(t) }
  delete s.rat
  return settle(insert(t, s, day, open))
}
/** Tira do dia uma atividade de texto do roteiro. */
export const dropAct = (t0: Trip, i: number, d: number, n: number): Trip => { const t = clone(t0), acts = t.days[i].acts?.filter(a => a.d !== d || a.n !== n); if (acts?.length) t.days[i].acts = acts; else delete t.days[i].acts; return t }
/** Tira de vez da lista "Ficou de fora". */
export const forget = (t0: Trip, place: string): Trip => ({ ...clone(t0), out: t0.out.filter(o => o.p !== place) })
/** Quantas paradas já foram feitas, puladas e faltam. */
export const progress = (t: Trip) => { const all = t.days.flatMap(d => d.stops), n = (s: string) => all.filter(x => t.done[x.k] === s).length; return { total: all.length, feito: n('feito'), pulado: n('pulado') } }

// ───────── sugestões e acompanhamento ─────────
export const suggest = (t: Trip, day?: number): { p: string; why: string }[] => {
  const used = new Set([...t.days.flatMap(d => d.stops.map(s => s.p)), ...t.out.map(o => o.p)])
  const mode = day !== undefined ? modeOfDay(t, day) : t.mode
  const ok = (p: PPlace) => !used.has(p.id) && !(day !== undefined && day < t.days.length && openOn(p, plus(t.date, day)).kind === 'fechado') && (mode === 'carro' || p.bcn || (p.acesso ?? 4) <= 2)
  const out: { p: string; why: string; w: number }[] = []
  const d = day !== undefined ? t.days[day] : undefined
  const mine = (d ? d.stops : t.days.flatMap(x => x.stops)).map(s => placeOf(s.p))
  if (d?.choice) for (const p of d.choice) if (!used.has(p)) out.push({ p, why: 'Sugestão do roteiro original para este dia.', w: -100 })
  for (const p of places.filter(ok)) {
    if (out.some(o => o.p === p.id)) continue
    const best = mine.map(m => ({ m, min: p.bcn && m.bcn ? walk(m.id, p.id) ?? 99 : !p.bcn && !m.bcn ? car(m.id, p.id) : 999 })).sort((a, b) => a.min - b.min)[0]
    if (best && p.bcn && best.min <= 20) out.push({ p: p.id, why: `A ${best.min} min a pé de ${best.m.nome}.`, w: best.min })
    else if (best && !p.bcn && best.min <= 35 && mode === 'carro') out.push({ p: p.id, why: `A ${best.min} min de carro de ${best.m.nome}.`, w: best.min + 10 })
    else if (!p.bcn && mine.some(m => m.dest !== p.dest && (places.find(x => x.dest === m.dest)?.combina ?? []).includes(p.dest))) out.push({ p: p.id, why: `O guia combina com ${mine.find(m => (places.find(x => x.dest === m.dest)?.combina ?? []).includes(p.dest))!.nome}.`, w: 60 })
    else if (!mine.length) {
      const from = baseKey(day ? t.days[day - 1].sleep : t.from)
      if (inBcn(from) && p.bcn) out.push({ p: p.id, why: 'Em Barcelona, sem sair da cidade.', w: 200 + (walk('base:barcelona', p.id) ?? 0) })
      else if (!p.bcn && car(from, p.id) <= 90) out.push({ p: p.id, why: mode === 'tp' ? 'Passeio fácil de transporte público.' : `A ${dur(car(from, p.id))} de carro de ${nameOf(from)}.`, w: 100 + car(from, p.id) })
    }
  }
  return out.sort((a, b) => a.w - b.w).slice(0, 6).map(({ p, why }) => ({ p, why }))
}
/** Data local, "AAAA-MM-DD" */
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** Paradas adiadas, puladas ou retiradas a partir de um dia, e para que dia cada uma foi. */
export const putOff = (t: Trip, i: number): { p: string; k?: string; to?: number; why?: string }[] => [
  ...t.days[i].stops.filter(s => t.done[s.k] === 'pulado').map(s => ({ p: s.p, k: s.k })),
  ...t.days.flatMap((d, to) => (to === i ? [] : d.stops.filter(s => s.de === i).map(s => ({ p: s.p, k: s.k, to })))),
  ...t.out.filter(o => o.d === i).map(o => ({ p: o.p, why: o.why })),
]
/**
 * O dia de hoje na viagem, à hora de `now`: a próxima parada ainda por fazer, o trajeto até ela, as que já deviam ter passado sem marcação,
 * e os avisos de feriado e de horário especial.
 */
export const today = (t: Trip, now: Date) => {
  const iso = isoDate(now)
  const day = Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(t.date + 'T12:00:00Z')) / 864e5)
  if (day < 0 || day >= t.days.length) return null
  const d = planDay(t, day), rows = d.rows, clock = now.getHours() * 60 + now.getMinutes(), late = mm(d.end) < mm(d.start) ? 1440 : 0
  type V = Extract<Row, { type: 'visit' }>
  const left = rows.filter((r): r is V => r.type === 'visit' && !r.status)
  const over = (r: V) => mm(r.end) + (mm(r.end) < mm(d.start) ? 1440 : 0) <= clock
  const missed = left.filter(over), next = left.find(r => !over(r)), warns = d.warns.filter(w => w.kind === 'feriado' || (w.level === 'atencao' && /^(fechado|fecha-cedo|dentro-|abre-depois|horario-tarde|ultima-volta|sem-ligacao|obras|acesso)/.test(w.kind) && (!w.stop || left.some(r => r.stop.k === w.stop && !over(r)))))
  const base: { day: number; warns: Warn[]; missed: V[]; ended: boolean; next?: V; now?: boolean; leg?: Extract<Row, { type: 'leg' }> } = { day, warns, missed, ended: !next && mm(d.end) + late <= clock }
  if (!next) return base
  const n = rows.indexOf(next), prev = rows.slice(0, n).reverse().find(r => r.type !== 'free' && r.type !== 'lunch' && r.type !== 'act' && !(r.type === 'visit' && r.status === 'pulado'))
  return { ...base, next, now: mm(next.start) <= clock, leg: prev?.type === 'leg' ? prev : undefined }
}
/** A viagem que está acontecendo na data, se houver: a mais curta, em caso de várias. */
export const activeTrip = (list: Trip[], now: Date) => { const iso = isoDate(now); return list.filter(t => iso >= t.date && iso <= lastDate(t)).sort((a, b) => a.days.length - b.days.length || b.edited - a.edited)[0] as Trip | undefined }
