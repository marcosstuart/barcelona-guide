/**
 * Minha viagem: motor. Calcula horários, deslocamentos e avisos de uma viagem e distribui lugares pelos dias.
 * Funções puras; todas as edições devolvem uma viagem NOVA.
 * Regras de fundo: hora marcada, abertura e transporte com horário são compromissos; durações do guia são
 * recomendações; o que não se sabe aparece como desconhecido, nunca como certo.
 */
import raw from '../data/planner.json' with { type: 'json' }
import paidRaw from '../data/paid-inside.json' with { type: 'json' }
import type { TransitOption } from '../data/types'
import type { Cost, CostDetail, Day, Hours, HoursRule, Mode, NewTrip, PBase, PPlace, PRoute, PaidOption, Pace, Plan, PlanDay, Row, State, Stop, Trip, Warn } from './types'

const D = raw as any
export const places: PPlace[] = D.lugares
export const bases: PBase[] = D.bases
export const routes: PRoute[] = D.roteiros
/** Atrações pagas dentro de lugares de acesso livre (src/data/paid-inside.json). */
const paidInside = paidRaw as unknown as Record<string, { nome: string; lugar?: string; adulto: number | null; porData?: ByDate[]; texto?: string; fonte?: string; horario?: Omit<Hours, 'est'> }[]>
type ByDate = { de: string; ate?: string; adulto: number }
const placeMap = new Map(places.map(p => [p.id, p])), baseMap = new Map(bases.map(b => [b.id, b]))
export const placeOf = (id: string): PPlace => placeMap.get(id)!
export const baseOf = (id: string): PBase => baseMap.get(id) ?? baseMap.get('barcelona')!

// ───────── utilitários ─────────
const mm = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3)
/** Hora válida, "HH:MM" */
export const isTime = (x: unknown): x is string => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x)
/** Data que existe no calendário, "AAAA-MM-DD" */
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
const clone = (t: Trip): Trip => structuredClone(t)
const baseKey = (id: string) => `base:${id}`
const isBase = (k: string) => k.startsWith('base:')
const nameOf = (k: string) => (isBase(k) ? baseOf(k.slice(5)).nome : placeOf(k).nome)
const posOf = (k: string) => (isBase(k) ? baseOf(k.slice(5)) : placeOf(k))
const inBcn = (k: string) => (isBase(k) ? k === 'base:barcelona' : placeOf(k).bcn)
export const lastDate = (t: Trip) => plus(t.date, t.days.length - 1)

const carIdx = new Map<string, number>(D.carro.nos.map((k: string, i: number) => [k, i]))
const walkIdx = new Map<string, number>(D.ape.nos.map((k: string, i: number) => [k, i]))
const carNode = (k: string) => (isBase(k) ? k : placeOf(k).via ?? k)
/** Minutos de carro, sem trânsito */
const car = (a: string, b: string): number => D.carro.min[carIdx.get(carNode(a))!]?.[carIdx.get(carNode(b))!] ?? 0
const carKm = (a: string, b: string): number => D.carro.km[carIdx.get(carNode(a))!]?.[carIdx.get(carNode(b))!] ?? 0
const walk = (a: string, b: string): number | null => { const i = walkIdx.get(a), j = walkIdx.get(b); return i === undefined || j === undefined ? null : D.ape.min[i][j] }
const season = (md: string, de?: string, ate?: string) => (!de || !ate ? true : de <= ate ? md >= de && md <= ate : md >= de || md <= ate)

// ───────── duração da visita ─────────
const FACTOR: Record<Pace, number> = { rapido: 0.8, equilibrado: 1, tranquilo: 1.2 }
const PACE_TEXT: Record<Pace, string> = { rapido: 'ritmo rápido: 80%', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo: 120%' }
const PERIOD = { 'meio-dia': 180, dia: 360, 'fim-de-semana': 360 } as const
/** A parada vai ser vista só por fora? */
export const isOutside = (s: Pick<Stop, 'p' | 'fora'>) => !!s.fora && placeOf(s.p).modo === 'ambos'
const visit = (s: Stop, pace: Pace): { min: number; state: State; why: string; base: number } => {
  if (s.min) return { min: s.min, state: 'ajustado', why: 'Duração escolhida por você.', base: s.min }
  if (isOutside(s)) {
    const x = placeOf(s.p).fora!, m = Math.max(5, x.min)
    return { min: m, state: 'recomendacao', why: `Só por fora, cerca de ${dur(m)}. ${x.nota}`, base: m }
  }
  const p = placeOf(s.p), f = FACTOR[pace], adj = (b: number) => Math.max(15, r5(b * f))
  const tail = pace === 'equilibrado' ? '' : ` (${PACE_TEXT[pace]})`
  if (s.rmin) return { min: adj(s.rmin), state: 'recomendacao', why: `O roteiro dá ${dur(s.rmin)} a este lugar${tail}.`, base: s.rmin }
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
export const autoMinutes = (s: Stop, pace: Pace, fora: boolean) => visit({ ...s, min: undefined, fora }, pace).min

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
  if (p.preco.gratis) return { eur: 0, state: 'confirmado', text: paidInside[id] ? 'entrada livre, com atrações pagas dentro' : 'grátis' }
  const eur = priceOn(p.preco, date)
  if (eur === null) return { eur: null, state: 'desconhecido', text: 'pago, sem preço confirmado' }
  return { eur, state: 'confirmado', text: `a partir de ${euro(eur)} por adulto` }
}
/** Atrações pagas dentro de um lugar de acesso livre, com o preço e a abertura na data. `skip`: lugares que já são paradas da viagem. */
const paidAt = (id: string, date: string, skip: Set<string>): PaidOption[] =>
  (paidInside[id] ?? []).filter(x => !x.lugar || !skip.has(x.lugar)).map(x => {
    const own = x.lugar ? placeOf(x.lugar) : undefined, hours = x.horario ? openHours({ ...x.horario, est: 'confirmado' }, 'so-entrar', date) : own ? openOn(own, date) : undefined
    return {
      nome: x.nome, lugar: x.lugar, eur: own ? priceOn(own.preco, date) : priceOn(x, date), texto: own ? own.preco.texto ?? undefined : x.texto, fonte: own ? own.preco.fonte ?? undefined : x.fonte,
      aberto: hours?.text.replace(/\.$/, ''), fechado: hours?.kind === 'fechado' || undefined,
    }
  })
const noCost: Cost = { eur: 0, unknown: 0, options: 0 }
const sumCost = (list: Cost[]): Cost => list.reduce((a, c) => ({ eur: Math.round((a.eur + c.eur) * 100) / 100, unknown: a.unknown + c.unknown, options: a.options + c.options }), noCost)
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
/** Total por pessoa em palavras. O que não tem preço e o que é opcional aparece sempre como fora da conta, nunca como zero. */
export const costText = ({ eur, unknown, options }: Cost) => {
  const missing = [unknown ? count(unknown, 'ingresso sem preço confirmado', 'ingressos sem preço confirmado') : '', options ? count(options, 'atração paga opcional', 'atrações pagas opcionais') : ''].filter(Boolean).join(' e ')
  if (eur) return `a partir de ${euro(eur)} por adulto${missing ? `, sem contar ${missing}` : ''}`
  if (unknown) return `total desconhecido: ${missing}`
  return options ? `sem ingresso obrigatório; ${missing} à parte` : 'sem ingressos a pagar'
}
/** O que entra na conta e o que fica fora, com os nomes. */
export const costDetail = (days: PlanDay[]): CostDetail => {
  const out: CostDetail = { included: [], unknown: [], options: [] }
  for (const d of days) for (const r of d.rows) {
    if (r.type !== 'visit' || r.status === 'pulado') continue
    if (r.cost.eur === null) out.unknown.push(r.place.nome)
    else if (r.cost.eur) out.included.push({ nome: r.place.nome, eur: r.cost.eur })
    for (const o of r.options ?? []) if (!out.options.some(x => x.nome === o.nome && x.onde === r.place.nome)) out.options.push({ nome: o.nome, eur: o.eur, onde: r.place.nome })
  }
  return out
}
/** Preço de uma atração opcional em palavras. */
export const optionPrice = (eur: number | null) => (eur === null ? 'sem preço confirmado' : `a partir de ${euro(eur)}`)
export const costOutside = 'Fora da conta: transporte, combustível, pedágio, estacionamento, comida e dormidas.'

// ───────── abertura ─────────
type Open = { kind: 'livre' | 'desconhecido' | 'fechado' | 'aberto'; windows: [number, number, number?][]; text: string; state: State }
const inDates = (datas: string[] | undefined, date: string) => !!datas?.some(x => x === date || x === date.slice(5))
const ruleHits = (r: HoursRule, date: string) => (r.datas ? inDates(r.datas, date) : season(date.slice(5), r.de, r.ate) && (!r.dias || r.dias.includes(dow(date))))
/** A regra fala desta época do ano, mesmo que não deste dia? Fora dela, não se sabe se abre. */
const ruleCovers = (r: HoursRule, date: string) => {
  if (!r.datas) return season(date.slice(5), r.de, r.ate)
  const full = r.datas.filter(x => x.length === 10).sort()
  return !full.length || (date >= full[0] && date <= full[full.length - 1])
}
const lastIn = (r: HoursRule) => tm(r.ultimaEntrada) ?? (r.ultimaEntradaMinAntes && tm(r.fecha) !== null ? tm(r.fecha)! - r.ultimaEntradaMinAntes : undefined)
const openHours = (ab: Hours, modo: PPlace['modo'], date: string, free = 'Acesso livre à área.'): Open => {
  const wd = dow(date), rules = ab.regras ?? [], exceptions = ab.excecoes ?? []
  const names = [...new Set([...rules, ...exceptions].map(r => r.parte))]
  // O horário de uma parte vale para a visita inteira quando é nela que se entra (o MNAC, a visita ao Palau) ou quando é o próprio recinto.
  const only = names.length === 1 && names[0] && (modo !== 'livre' || names[0] === 'Recinto') ? names[0] : undefined
  const whole = (x: { parte?: string }) => !x.parte || x.parte === only
  const closedDay = (x: (parte?: string) => boolean) => ab.fechaNosDias?.some(d => (typeof d === 'number' ? x(undefined) && d === wd : x(d.parte) && d.dias.includes(wd) && !(d.excetoFeriados && isHoliday(date)))) ?? false
  if (ab.fechado?.some(r => season(date.slice(5), r.de, r.ate))) return { kind: 'fechado', windows: [], text: 'Fechado nesta época.', state: ab.est }
  // partes com horário próprio dentro de uma área livre
  const parts = names.filter((n): n is string => !!n && n !== only).map(n => {
    const mine = rules.filter(r => r.parte === n), e = exceptions.find(x => x.parte === n && inDates(x.datas, date))
    if (e) return `${n}: ${e.fechado ? 'fechado neste dia' : e.abre ? `${e.abre}–${e.fecha}` : e.nota ?? 'horário especial'}`
    const w = mine.filter(r => ruleHits(r, date) && r.abre).map(r => `${r.abre}${r.fecha ? '–' + r.fecha : ''}`)
    return `${n}: ${w.length ? [...new Set(w)].join(' e ') : closedDay(p => p === n) || mine.some(r => ruleCovers(r, date)) ? 'fechado neste dia' : 'horário desta época não registrado'}`
  }).join('; ')
  const main = rules.filter(whole), e = exceptions.find(x => whole(x) && inDates(x.datas, date)), who = only && only !== 'Recinto' ? `${only}: ` : ''
  if (e?.fechado) return { kind: 'fechado', windows: [], text: `${who}fechado neste dia.`.replace(/^f/, 'F'), state: ab.est }
  if (!main.length) return modo === 'livre' && names.length ? { kind: 'livre', windows: [], text: [free, parts && parts + '.'].filter(Boolean).join(' '), state: ab.est } : { kind: 'desconhecido', windows: [], text: 'Horário não registrado no guia: confirme antes de ir.', state: 'desconhecido' }
  if (closedDay(p => !p || p === only)) return { kind: 'fechado', windows: [], text: `${who}fechado neste dia da semana.`.replace(/^f/, 'F'), state: ab.est }
  const today = main.filter(r => ruleHits(r, date) && tm(r.abre) !== null)
  const w: Open['windows'] = tm(e?.abre) !== null ? [[mm(e!.abre!), tm(e!.fecha) ?? 1439]] : today.map(r => [mm(r.abre!), tm(r.fecha) ?? 1439, lastIn(r)] as [number, number, number?]).sort((a, b) => a[0] - b[0])
  if (!w.length) return main.some(r => ruleCovers(r, date))
    ? { kind: 'fechado', windows: [], text: `${who}pelo horário do guia, não abre neste dia.`.replace(/^p/, 'P'), state: ab.est }
    : { kind: 'desconhecido', windows: [], text: `${who}o horário desta época não está no guia: confirme antes de ir.`.replace(/^o/, 'O'), state: 'desconhecido' }
  const word = today.map(r => r.fecha).find(x => x && tm(x) === null)
  const say = (x: Open['windows'][number]) => {
    const last = x[2] !== undefined ? `, última entrada ${hh(x[2])}` : ''
    return x[1] === 1439 ? `a partir das ${hh(x[0])}${last || (word ? `, até o ${word}` : ' (hora de fechar não registrada)')}` : `${hh(x[0])}–${hh(x[1])}${last}`
  }
  return { kind: 'aberto', windows: w, text: `${who}${who ? 'aberto' : 'Aberto'} ${w.map(say).join(' e ')}${e ? ' (horário especial deste dia)' : ''}.${parts ? ` ${parts}.` : ''}`, state: ab.est }
}
const openOn = (p: PPlace, date: string): Open => {
  if (p.ab.livre) return { kind: 'livre', windows: [], text: 'Espaço público, de acesso livre.', state: 'estimado' }
  // cidades, praias e parques sem horário no guia são ruas e paisagem: não há porta que feche
  if (p.modo === 'livre' && !p.ab.regras?.length) return { kind: 'livre', windows: [], text: paidInside[p.id] ? 'Passear é livre a qualquer hora. As atrações de dentro têm horário próprio.' : 'Espaço de acesso livre.', state: 'estimado' }
  return openHours(p.ab, p.modo, date)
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
const holidaysOn = (date: string, muns: Set<string | undefined>): { names: string[]; usual: boolean } => {
  if (+date.slice(0, 4) === D.feriados.ano) return { usual: false, names: (D.feriados.dias as any[]).filter(f => f.d === date && (!f.mun || muns.has(f.mun))).map(f => (f.mun ? `${f.n.replace(/ \(.*/, '')} em ${f.mun}` : f.n)) }
  const e = easter(+date.slice(0, 4)), names: string[] = []
  if (USUAL[date.slice(5)]) names.push(USUAL[date.slice(5)])
  if (date === plus(e, -2)) names.push('Sexta-feira Santa')
  if (date === plus(e, 1)) names.push('Segunda-feira de Páscoa')
  if (muns.has('Barcelona') && date === plus(e, 50)) names.push('Segunda-feira de Pentecostes, em Barcelona')
  if (muns.has('Barcelona') && date.slice(5) === '09-24') names.push('La Mercè, em Barcelona')
  return { names, usual: true }
}
const isHoliday = (date: string) => holidaysOn(date, new Set(['Barcelona'])).names.length > 0

// ───────── deslocamentos ─────────
type Leg = { min: number; how: 'a-pe' | 'carro' | 'transporte' | 'desconhecido'; state: State; text: string; detail?: string; alt?: string; km?: number; /** Hora em que o trecho começa, quando depende de uma partida */ depart?: number; /** Última hora a que se pode sair do lugar e ainda pegar a volta conhecida */ last?: number; opcoes?: TransitOption[]; warns: Warn[] }
/** Minutos reservados entre Barcelona e a estação ou parada de saída (ou da chegada até a cidade). Estimativa do guia. */
const ACCESS = 30
/** Dia em que o transporte foi consultado */
const consulted: string = (D.extra as any[]).map(x => x.em).sort().at(-1) ?? D.geradoEm
const linkTo = (k: string) => D.links.find((l: any) => l.para.includes(k)) ?? (isBase(k) ? D.links.find((l: any) => l.para.some((p: string) => !isBase(p) && carKm(k, p) <= 3)) : undefined)
const validity = (vig: any[], date: string, what: string): Warn[] =>
  vig?.length && !vig.some(v => date >= v.de && date <= v.ate)
    ? [{ kind: 'vigencia', level: 'info', text: `${what}: o horário consultado vale de ${vig.map(v => `${br(v.de)} a ${br(v.ate)}`).join(' e de ')}. Para a sua data, confirme com o operador.` }]
    : []
/** `first`: primeiro trecho do dia, que pode começar antes da hora de saída para não perder a única partida útil. */
const leg = (a: string, b: string, t: number, trip: Trip, date: string, first = false): Leg | null => {
  if (a === b) return null
  const A = nameOf(a), B = nameOf(b), wd = dow(date)
  if (inBcn(a) && inBcn(b)) {
    const w = walk(a, b) ?? Math.round(carKm(a, b) * 13)
    const u = D.urbano.find((x: any) => x.de === a && x.para === b)
    if (u && w > 25 && !trip.walk) {
      const total = u.antes + u.veic + u.depois + 5
      return { min: total, how: 'transporte', state: 'estimado', opcoes: [{ from: u.saida, line: u.linhas.join(' + '), to: u.desce, source: { line: u.fonte } }], text: `${u.linhas.join(' + ')}, desça em ${u.desce}, cerca de ${dur(total)}`, alt: `A pé seriam ${dur(w)}.`, warns: [],
        detail: `${u.descricao} No veículo: ${u.veic} min (planejador da TMB, dia útil). A pé até a parada e depois dela: ${u.antes + u.depois} min, estimados. Mais 5 min de espera, estimados${u.freq ? ` (${u.freq})` : ''}. Fim de semana, feriados e verão não verificados. Consultado em ${br(u.em)}.` }
    }
    if (!u && w > 30 && !trip.walk) {
      // Sem pesquisa para este par: estimativa calibrada nos trajetos pesquisados na TMB (porta a porta ≈ 12 min + 30% do tempo a pé).
      const est = r5(12 + w * 0.3)
      return { min: est, how: 'transporte', state: 'estimado', text: `Metrô ou ônibus, cerca de ${dur(est)}`, alt: `A pé seriam ${dur(w)}.`, warns: [],
        detail: 'Este trajeto não foi pesquisado um a um. O tempo é uma estimativa do guia, calibrada nos 13 trajetos de Barcelona consultados no planejador da TMB; pode variar uns 10 min. Veja a linha certa no aplicativo da TMB.' }
    }
    const warns: Warn[] = []
    return { min: w, how: 'a-pe', state: 'estimado', text: `A pé, ${dur(w)}`, detail: 'Tempo calculado sobre o mapa; não conta semáforos nem paradas.', alt: u && w > 25 ? `De ${u.linhas.join(' + ')}: cerca de ${dur(u.antes + u.veic + u.depois + 5)}.` : undefined, warns }
  }
  const x = D.extra.find((e: any) => e.de === a && e.para === b && (e.sempre || trip.mode === 'tp'))
  if (x) {
    const hs: number[] = (x.partidas ?? []).map(mm), next = hs.find(h => h >= t)
    const warns: Warn[] = hs.length && next === undefined ? [{ kind: 'ultima-volta', level: 'atencao', text: `${A} → ${B}: a última partida conhecida é às ${hh(hs[hs.length - 1])}; por este plano você só estaria livre às ${hh(t)}.` }] : []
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
    return { min: c, how: 'carro', state: 'estimado', km, text: `De carro, ${dur(c)} · ${km} km`, detail: `Tempo calculado sem trânsito. Margem sugerida: mais ${extra} min. Estacionamento não pesquisado.`, warns }
  }
  // transporte público
  const unknown = (why: string): Leg => ({ min: c, how: 'desconhecido', state: 'desconhecido', km, text: `Transporte público desconhecido (de carro: ${dur(c)})`, detail: `${why} O plano conta o tempo de carro como mínimo; o tempo real será maior.`,
    warns: [{ kind: 'trecho-desconhecido', level: 'atencao', text: `${A} → ${B}: ${why} Os horários seguintes do dia contam só o tempo de carro (${dur(c)}), como mínimo.` }] })
  if (inBcn(a) !== inBcn(b)) {
    const out = inBcn(a), far = out ? b : a
    let l = linkTo(far), less = 0
    if (!l?.dur) {
      // ponto de acesso de outro lugar (Ribes para Núria): usa a ligação desse lugar, sem o trecho final
      const p = places.find(x => x.via && (x.via === far || (isBase(far) && carKm(far, x.via) <= 3)) && linkTo(x.id)?.dur)
      const e = p && D.extra.find((y: any) => y.de === p.via && y.para === p.id)
      if (p && e) { l = linkTo(p.id); less = e.min }
    }
    if (!l || !l.dur) return unknown(l?.modo ? `O guia indica "${l.modo}", mas sem tempo de viagem.` : 'O guia não tem ligação de transporte público desde Barcelona.')
    const warns = validity(l.vig, date, `${nameOf(far)} (${l.modo})`)
    const base: Leg = { min: l.dur.max - less + ACCESS, how: 'transporte', state: 'estimado', text: less ? `${out ? '' : 'Volta: '}${l.modo.replace(/ \+ trem de cremalheira/, '').replace(/ até Ribes de Freser/, '')}, cerca de ${dur(l.dur.max - less)}` : `${out ? '' : 'Volta: '}${l.modo}, ${l.dur.min === l.dur.max ? dur(l.dur.max) : `${dur(l.dur.min)} a ${dur(l.dur.max)}`}`, warns,
      detail: [out && l.de && !l.opcoes?.length ? `Saída: ${l.de}.` : '', l.trocas, out ? l.freq : l.voltaTexto ? `Volta: ${l.voltaTexto}` : '', l.preco ? `Preço: ${l.preco}` : '', `A viagem ${l.durEst === 'confirmado' && !less ? 'tem duração confirmada na fonte' : 'é estimada'}; o plano soma ${ACCESS} min, estimados, para ${out ? 'chegar ao ponto de saída e embarcar' : 'ir da chegada até a parada seguinte em Barcelona'}.`].filter(Boolean).join(' ') }
    // Com "less" (acesso por outro lugar) a descida da ligação não é a deste trecho.
    const opcoes: TransitOption[] | undefined = less ? undefined : out ? l.opcoes : l.opcoes?.map((o: TransitOption) => ({ from: o.back, line: o.line, to: o.from, source: { line: o.source.line } }))
    if (opcoes?.length) {
      base.opcoes = opcoes
      if (out && opcoes[0].to) base.text += ` · desça em ${opcoes[0].to}`
      if (out && !opcoes[0].to) base.text += ' · parada de descida não confirmada'
    }
    if (out) {
      const hs: number[] = (l.partidas ?? []).filter((x: any) => x.dias.includes(wd)).flatMap((x: any) => x.horas.map(mm)).sort((x: number, y: number) => x - y)
      if (l.partidas) {
        let next = hs.find(x => x >= t + ACCESS)
        // sair até 1 h mais cedo, de manhã, se a alternativa for esperar mais de 1 h 30 ou perder o dia
        const early = first && t < 720 ? hs.filter(x => x < t + ACCESS && x >= t + ACCESS - 60).at(-1) : undefined
        if (early !== undefined && (next === undefined || next - t > 90)) { next = early; warns.push({ kind: 'saida-antecipada', level: 'info', text: `Para pegar a partida das ${hh(early)} para ${B}, o plano sai às ${hh(early - ACCESS)}, antes da sua hora de saída.` }) }
        if (next !== undefined) { base.depart = next - ACCESS; base.text += ` · partida ${hh(next)}` }
        else warns.push({ kind: 'sem-partida', level: 'atencao', text: hs.length ? `${B}: não há partida conhecida depois das ${hh(t)} neste dia (última: ${hh(hs[hs.length - 1])}).` : `${B}: o horário do guia não tem partidas neste dia da semana.` })
      }
    } else {
      const vs = (l.volta ?? []).filter((v: any) => v.hora && (!v.dias?.length || v.dias.includes(wd)))
      if (vs.length) {
        // vários serviços podem ser alternativas ou etapas seguidas: vale o mais cedo dos últimos de cada um
        const by = new Map<string, number>()
        for (const v of vs) by.set(v.servico ?? '', Math.max(by.get(v.servico ?? '') ?? 0, mm(v.hora) + less))
        const last = Math.min(...by.values()), late = Math.max(...by.values())
        const svc = [...by].find(([, h]) => h === last)![0], other = [...by].find(([, h]) => h === late)![0]
        base.last = last
        if (t > late) warns.push({ kind: 'ultima-volta', level: 'atencao', text: `${A}: a última volta conhecida sai às ${hh(late)}, e por este plano você só estaria livre às ${hh(t)}. Encurte o dia ou durma fora.` })
        else if (t > last) warns.push({ kind: 'ultima-volta', level: 'atencao', text: `${A}: o último ${svc || 'serviço'} conhecido sai às ${hh(last)} e por este plano você só estaria livre às ${hh(t)}. O guia registra ainda ${other || 'outro serviço'} às ${hh(late)}: confirme se serve para a volta.` })
        else base.text += ` · última volta ${hh(last)}`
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
/** Avisos que tornam a parada impossível nesse dia: ao distribuir, ela procura outro dia ou fica de fora. */
const IMPOSSIBLE = ['fechado', 'ultima-volta', 'sem-partida']
const planDay = (trip: Trip, i: number): PlanDay => {
  const day = trip.days[i], date = plus(trip.date, i), from = baseKey(i ? trip.days[i - 1].sleep : trip.from), to = baseKey(i === trip.days.length - 1 ? trip.to : day.sleep)
  const rows: Row[] = [], warns: Warn[] = []
  const start = mm(trip.start), inTrip = new Set(trip.days.flatMap(d => d.stops.map(s => s.p)))
  let t = start, cur = from, lunched = !trip.lunch, drive = 0, walked = 0, visited = 0, free = 0
  const lunch = () => {
    if (lunched || t < 765 || t > 960) return
    lunched = true
    rows.push({ type: 'lunch', start: hh(t), end: hh(t + LUNCH[trip.pace]), min: LUNCH[trip.pace], state: 'recomendacao', text: `Almoço perto de ${nameOf(cur)}` })
    t += LUNCH[trip.pace]
  }
  const viaOf = (k: string) => (!isBase(k) ? placeOf(k).via : undefined)
  const go = (dest: string) => {
    // lugares a que só se chega por um acesso próprio (cremalheira): passa-se primeiro pelo ponto de acesso
    const vd = viaOf(dest), vc = viaOf(cur)
    if (vc && dest !== vc && vd !== vc) hop(vc)
    if (vd && cur !== vd && viaOf(cur) !== vd) hop(vd)
    hop(dest)
  }
  const hop = (dest: string) => {
    const l = leg(cur, dest, t, trip, date, !rows.length && cur === from)
    if (!l) return
    if (l.depart !== undefined && l.depart < t) t = l.depart
    if ((l.min < 3 && l.how !== 'desconhecido') || (l.how !== 'desconhecido' && (isBase(cur) || isBase(dest)) && !inBcn(dest) && carKm(cur, dest) <= 1)) { cur = dest; return } // o lugar e a base ficam no mesmo sítio
    if (l.depart !== undefined && l.depart > t) { rows.push({ type: 'free', start: hh(t), end: hh(l.depart), min: l.depart - t, text: 'Até a partida' }); free += l.depart - t; t = l.depart }
    rows.push({ type: 'leg', start: hh(t), end: hh(t + l.min), min: l.min, how: l.how, state: l.state, from: nameOf(cur), to: nameOf(dest), text: l.text, detail: l.detail, alt: l.alt, km: l.km, opcoes: l.opcoes, fora: inBcn(cur) && inBcn(dest) ? undefined : true })
    warns.push(...l.warns)
    if (l.how === 'carro') drive += l.min
    if (l.how === 'a-pe') walked += l.min
    t += l.min; cur = dest
  }
  const active = day.stops.filter(s => trip.done[s.k] !== 'pulado')
  for (const s of day.stops) {
    const p = placeOf(s.p), status = trip.done[s.k], fora = isOutside(s)
    // Só por fora: horário de abertura, reserva e hora marcada do ingresso não se aplicam.
    const at_ = fora ? undefined : s.at, cost = ticket(s.p, fora, date), options = fora ? [] : paidAt(s.p, date, inTrip)
    const o: Open = fora ? { kind: 'livre', windows: [], text: 'Só por fora: o horário de abertura não se aplica.', state: 'recomendacao' } : openOn(p, date), book = fora ? undefined : p.res && (p.res.tipo === 'obrigatoria' || p.res.tipo === 'recomendada') ? `Reserva ${p.res.tipo}.${p.res.detalhe ? ' ' + p.res.detalhe : ''}` : p.res?.detalhe
    if (status === 'pulado') { rows.push({ type: 'visit', options, start: hh(t), end: hh(t), min: 0, state: 'ajustado', why: 'Você pulou esta parada.', stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, status, fora, cost }); continue }
    // o almoço não passa por cima de uma hora marcada nem faz perder uma partida
    const pre = leg(cur, viaOf(s.p) && cur !== viaOf(s.p) ? viaOf(s.p)! : s.p, t, trip, date, !rows.length && cur === from), L = LUNCH[trip.pace]
    const late = at_ ? t + L + (pre?.min ?? 0) > mm(at_) : false
    const miss = pre?.depart !== undefined && leg(cur, viaOf(s.p) && cur !== viaOf(s.p) ? viaOf(s.p)! : s.p, t + L, trip, date)?.depart !== pre.depart
    if (!late && !miss) lunch()
    go(s.p)
    if (!at_ || t + L <= mm(at_) || t > mm(at_)) lunch()
    const v = visit(s, trip.pace)
    let min = v.min, why = v.why, begin = t
    if (at_) {
      const at = mm(at_)
      if (t > at + 5) warns.push({ kind: 'hora-marcada', level: 'atencao', stop: s.k, text: `${p.nome}: a hora marcada é ${s.at}, mas por este plano você chega às ${hh(t)}. Saia mais cedo ou tire algo antes.` })
      begin = Math.max(t, at)
    } else if (!fora && p.res && (p.res.tipo === 'obrigatoria' || p.res.tipo === 'recomendada')) {
      warns.push({ kind: 'reserva', level: p.res.tipo === 'obrigatoria' ? 'atencao' : 'info', stop: s.k, text: `${p.nome}: reserva ${p.res.tipo}. A hora do plano (${hh(t)}) é uma estimativa; quando comprar o ingresso, registre a hora na parada.` })
    }
    if (o.kind === 'fechado') {
      const others = trip.days.map((_, j) => j).filter(j => j !== i && openOn(p, plus(trip.date, j)).kind !== 'fechado').map(j => j + 1)
      warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: ${o.text.replace(/\.$/, '')} (${label(date)}).${others.length ? ` Pelo horário do guia, abre no dia ${others.join(', ')} da viagem.` : ''}${p.modo === 'ambos' ? ' Também dá para ver só por fora.' : ''}` })
    } else if (o.kind === 'aberto') {
      const w = o.windows.find(x => (x[2] ?? x[1] - 15) >= begin) ?? o.windows[o.windows.length - 1]
      if (begin < w[0]) {
        if (s.at) warns.push({ kind: 'abre-depois', level: 'atencao', stop: s.k, text: `${p.nome}: a hora marcada (${s.at}) é antes da abertura do guia (${hh(w[0])}). Confirme.` })
        else begin = w[0]
      }
      if (w[2] !== undefined && begin > w[2] && begin < w[1]) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: você chega às ${hh(begin)} e a última entrada é às ${hh(w[2])}.` })
      else if (begin >= w[1]) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: você chega às ${hh(begin)} e o guia indica que fecha às ${hh(w[1])}.` })
      else if (begin + min > w[1]) {
        if (!s.min && trip.pace === 'tranquilo' && w[1] - begin >= v.base) { min = Math.max(v.base, Math.floor((w[1] - begin) / 5) * 5); why += ` Limitado a ${dur(min)} porque fecha às ${hh(w[1])}.` }
        else warns.push({ kind: 'fecha-cedo', level: 'atencao', stop: s.k, text: `${p.nome}: a visita iria até ${hh(begin + min)}, mas fecha às ${hh(w[1])}. Sobram ${dur(w[1] - begin)}.` })
      }
    } else if (o.kind === 'desconhecido') warns.push({ kind: 'horario-desconhecido', level: 'info', stop: s.k, text: `${p.nome}: o guia não tem horário de abertura. Confirme antes de ir.` })
    if (v.state === 'desconhecido') warns.push({ kind: 'sem-duracao', level: 'info', stop: s.k, text: `${p.nome}: sem duração no guia; o plano reserva ${dur(min)}.` })
    const md = +date.slice(5, 7)
    if (p.tipo === 'esqui' && p.id !== 'vall-de-nuria' && !season(date.slice(5), '12-04', '04-04')) warns.push({ kind: 'sazonal', level: 'atencao', stop: s.k, text: `${p.nome}: fora da temporada de neve, que em 2026–27 vai de 4 de dezembro a 4 de abril. Confirme o que funciona nesta data.` })
    if (p.tipo === 'parque-tematico' && date > '2027-01-06') warns.push({ kind: 'sazonal', level: 'atencao', stop: s.k, text: `${p.nome}: o parque não abre todos os dias do ano, e o calendário desta data não está no guia. Confira no site oficial antes de fechar o dia.` })
    if (p.tipo === 'praia' && (md >= 11 || md <= 3)) warns.push({ kind: 'sazonal', level: 'info', stop: s.k, text: `${p.nome}: fora da época de praia; vale pelo passeio, não pelo banho.` })
    // última parada do dia: encurta a visita, se for pouco, para pegar a última volta conhecida
    if (!s.min && s === active[active.length - 1]) {
      const back = viaOf(s.p) ?? to, last = back === s.p ? undefined : leg(s.p, back, begin + min, trip, date)?.last
      const room = last === undefined ? min : Math.floor((last - begin) / 5) * 5
      if (room < min && room >= Math.max(30, v.base * 0.6)) { min = room; why += ` Encurtada para ${dur(min)} por causa da última volta conhecida, às ${hh(last!)}.` }
    }
    if (begin > t) { rows.push({ type: 'free', start: hh(t), end: hh(begin), min: begin - t, text: at_ ? `Até a hora marcada em ${p.nome}` : `Até ${p.nome} abrir` }); free += begin - t }
    // Uma visita longa que atravessa a hora do almoço já o inclui.
    if (!lunched && begin < 765 && begin + min > 870 && min >= 240) { lunched = true; why += ' Inclui a pausa para o almoço.' }
    rows.push({ type: 'visit', options, start: hh(begin), end: hh(begin + min), min, state: v.state, why, stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, fixed: !!at_ || undefined, status, fora, cost })
    visited += min; t = begin + min
  }
  // o almoço depois da última parada não pode fazer perder a volta
  const home = viaOf(cur) ?? to, lastBack = cur === home ? undefined : leg(cur, home, t, trip, date)?.last
  if (active.length && (lastBack === undefined || t > lastBack || t + LUNCH[trip.pace] <= lastBack)) lunch()
  go(to)
  const end = t
  if (active.length && end < 1080) { rows.push({ type: 'free', start: hh(end), end: '18:00', min: 1080 - end, text: `Fim de tarde livre em ${nameOf(to)}` }); free += 1080 - end }
  if (!active.length) warns.push({ kind: 'vazio', level: 'info', text: day.choice?.length ? 'O roteiro original deixa este dia à escolha.' : 'Dia sem paradas: dia livre, ou acrescente um lugar.' })
  if (end >= 1440) warns.push({ kind: 'dia-longo', level: 'atencao', text: `Este dia não é viável: passa da meia-noite e só termina às ${hh(end)} de outro dia. Tire uma parada, encurte visitas ou durma mais perto.` })
  else if (end > 1290) warns.push({ kind: 'dia-longo', level: 'atencao', text: `O dia termina às ${hh(end)}. Considere tirar uma parada, encurtar visitas ou dormir mais perto.` })
  if (drive > 240) warns.push({ kind: 'conducao', level: 'atencao', text: `São ${dur(drive)} ao volante neste dia.` })
  const { names: hol, usual } = holidaysOn(date, new Set(day.stops.map(s => placeOf(s.p).mun)))
  if (hol.length) warns.push({ kind: 'feriado', level: 'atencao', text: `${usual ? `Provável feriado (o calendário oficial de ${date.slice(0, 4)} não está no guia)` : 'Feriado'}: ${hol.join('; ')}. Transportes costumam seguir o horário de domingo e os lugares podem mudar de horário. Isso não quer dizer que fechem: confirme cada um.` })
  for (const m of new Set(day.stops.map(s => placeOf(s.p).mun))) if (m && D.feriados.semDatas.includes(m)) warns.push({ kind: 'feriado-local', level: 'info', text: `${m}: as festas locais deste município ainda não foram publicadas; pode haver feriado local.` })
  const uniq = warns.filter((w, n) => warns.findIndex(x => x.text === w.text) === n)
  warns.length = 0; warns.push(...uniq)
  const f = posOf(from), g = posOf(to)
  const paid = rows.flatMap(r => (r.type === 'visit' && r.status !== 'pulado' ? [{ eur: r.cost.eur ?? 0, unknown: r.cost.eur === null ? 1 : 0, options: r.options?.length ?? 0 }] : []))
  return { i, date, label: label(date), from: { id: from.slice(5), nome: f.nome, lat: f.lat, lng: f.lng }, to: { id: to.slice(5), nome: g.nome, lat: g.lat, lng: g.lng }, rows, start: rows[0]?.start ?? hh(start), end: hh(end), warns, driveMin: drive, walkMin: walked, visitMin: visited, freeMin: free, holidays: hol, cost: sumCost(paid) }
}

export const plan = (trip: Trip): Plan => {
  const days = trip.days.map((_, i) => planDay(trip, i)), warns: Warn[] = []
  const years = new Set(days.map(d => d.date.slice(0, 4)))
  if ([...years].some(y => +y !== D.feriados.ano)) warns.push({ kind: 'feriado', level: 'info', text: `O calendário oficial de feriados do guia só cobre ${D.feriados.ano}. Nas outras datas, o plano só avisa dos feriados habituais; feriados locais e mudanças ficam de fora. Confira por sua conta.` })
  const route = trip.src ? routes.find(r => r.id === trip.src) : undefined
  if (route?.janela && !days.some(d => (route.janela!.de.length === 10 ? d.date >= route.janela!.de && d.date <= route.janela!.ate : season(d.date.slice(5), route.janela!.de, route.janela!.ate)))) warns.push({ kind: 'sazonal', level: 'atencao', text: `“${route.nome}” depende da data, e a sua viagem cai fora dela. ${route.quando ?? ''}`.trim() })
  else if (route?.epoca?.length && !days.some(d => route.epoca!.includes(seasonOf(d.date)))) warns.push({ kind: 'sazonal', level: 'info', text: `“${route.nome}” foi pensado para outra época. ${route.quando ?? `Melhor em: ${route.epoca.map(x => SEASON_NAME[x]).join(', ')}.`}` })
  if (days.some(d => d.rows.some(r => r.type === 'leg' && r.how === 'transporte' && r.fora)) && lastDate(trip) > plus(consulted, 45)) warns.push({ kind: 'vigencia', level: 'info', text: `As horas e os tempos de ônibus e trem foram consultados em ${br(consulted)}. Confirme com o operador na semana da viagem.` })
  if (!trip.days.some(d => d.stops.length)) warns.push({ kind: 'vazio', level: 'info', text: 'A viagem ainda não tem paradas. Acrescente lugares a cada dia.' })
  if (trip.mode === 'tp') { const hard = [...new Set(trip.days.flatMap(d => d.stops).map(s => placeOf(s.p)).filter(p => (p.acesso ?? 0) >= 3).map(p => p.nome))]; if (hard.length) warns.push({ kind: 'transporte', level: 'atencao', text: `Difícil ou inviável sem carro, segundo o guia: ${hard.join(', ')}.` }) }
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
const PENALTY: Record<string, number> = { 'sem-partida': 500, fechado: 600, 'hora-marcada': 400, 'ultima-volta': 400, 'fecha-cedo': 150, 'abre-depois': 100, 'dia-longo': 200, 'trecho-desconhecido': 120 }
const score = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) + (d.end < d.start ? 1440 : 0) - d.freeMin * 0 + d.warns.reduce((s, w) => s + (PENALTY[w.kind] ?? 0), 0) + d.rows.reduce((s, r) => s + (r.type === 'leg' ? r.min * 0.5 : 0), 0) }
const fits = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) <= (trip.pace === 'tranquilo' ? 1170 : 1200) && d.driveMin <= 270 && !d.warns.some(w => w.kind === 'ultima-volta' || w.kind === 'dia-longo' || w.kind === 'sem-partida') }
/** Melhor ordem das paradas de um dia. As bloqueadas mantêm a ordem entre si. */
const orderDay = (trip: Trip, i: number) => {
  const stops = trip.days[i].stops
  if (stops.length < 2) return
  const set = (order: Stop[]) => { trip.days[i].stops = order }
  const okLocks = (order: Stop[]) => { const a = order.filter(s => s.lock), b = stops.filter(s => s.lock); return a.every((s, j) => s === b[j]) }
  let best = stops.slice(), bestScore = score(trip, i)
  const consider = (order: Stop[]) => { if (!okLocks(order)) return; set(order); const sc = score(trip, i); if (sc < bestScore - 0.01) { best = order.slice(); bestScore = sc } }
  if (stops.length <= 6) {
    const perm = (rest: Stop[], acc: Stop[]) => { if (!rest.length) return consider(acc); rest.forEach((s, j) => perm([...rest.slice(0, j), ...rest.slice(j + 1)], [...acc, s])) }
    perm(stops, [])
  } else {
    // vizinho mais próximo e depois trocas de pares
    const from = baseKey(i ? trip.days[i - 1].sleep : trip.from), rest = stops.slice(), nn: Stop[] = []
    let cur = from
    while (rest.length) { rest.sort((a, b) => car(cur, a.p) - car(cur, b.p)); const s = rest.shift()!; nn.push(s); cur = s.p }
    consider(nn)
    for (let pass = 0; pass < 2; pass++) for (let a = 0; a < best.length; a++) for (let b = a + 1; b < best.length; b++) { const o = best.slice(); [o[a], o[b]] = [o[b], o[a]]; consider(o) }
  }
  set(best)
}

// ───────── distribuição pelos dias ─────────
type Planned = { stops: Stop[]; sleep: string }
const HOME = 'base:barcelona'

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
] as const
const [W_FULL, W_NOFIT, W_DAY, W_REMOVED, W_CLOSED, W_RETURN, W_POSTPONED, W_FAR] = WHY
/** Tira da lista a parada, guardando os ajustes para o caso de ela voltar. */
const leave = (t: Trip, s: Stop, why: string) => { t.out = [...t.out.filter(o => o.p !== s.p), { p: s.p, ...(s.min ? { min: s.min } : {}), ...(s.at ? { at: s.at } : {}), ...(s.rmin ? { rmin: s.rmin } : {}), ...(s.fora ? { fora: true } : {}), why }]; delete t.done[s.k] }
/** Primeiro dia que ainda se pode mudar: os que já passaram ficam como foram. */
const firstOpen = (t: Trip, hoje?: string) => (hoje && hoje > t.date ? Math.round((Date.parse(hoje) - Date.parse(t.date)) / 864e5) : 0)

/** Redistribui (ou, com `only`, só reordena um dia). Com `hoje`, os dias que já passaram não mudam. */
export const organise = (t0: Trip, only?: number, hoje?: string): Trip => {
  const trip = clone(t0), open = firstOpen(trip, hoje)
  if (only !== undefined) { if (trip.days[only] && !trip.days[only].lock) orderDay(trip, only); return trip }
  const slots = trip.days.map((d, i) => (d.lock || i < open ? -1 : i)).filter(i => i >= 0)
  if (!slots.length) return trip
  const stays = (s: Stop) => !!(s.lock || (s.at && !isOutside(s)) || trip.done[s.k])
  const kept = new Map<number, Stop[]>(slots.map(i => [i, trip.days[i].stops.filter(stays)]))
  const pool = slots.flatMap(i => trip.days[i].stops.filter(s => !stays(s)))
  const N = slots.length, last = trip.days.length - 1, tp = trip.mode === 'tp'
  const probe = (stops: Stop[], from: string, sleep: string): Trip => ({ ...trip, from, to: sleep, days: [{ sleep, stops }], done: {} })
  const ok = (stops: Stop[], from: string, sleep: string) => {
    const p = probe(stops, from, sleep)
    if (stops.length <= 5) orderDay(p, 0)
    return fits(p, 0) && mm(planDay(p, 0).end) <= cap && !(tp && stops.length > 1 && planDay(p, 0).warns.some(w => w.kind === 'trecho-desconhecido'))
  }
  /** Hora-limite do fim do dia ao distribuir: com dias de sobra, os dias ficam mais leves */
  let cap = Infinity
  const away = bases.filter(b => b.id !== 'barcelona')
  /** Onde dormir depois de `lastP`, sabendo qual é a parada seguinte */
  const sleepAfter = (stops: Stop[], _from: string, next?: string): string => {
    if (tp) return 'barcelona'
    const lastP = stops[stops.length - 1].p
    const cost = (c: string) => car(lastP, c) + (next ? car(c, next) : 0)
    const cands = away.map(b => ({ id: b.id, c: cost(baseKey(b.id)), near: car(lastP, baseKey(b.id)) })).filter(x => x.near <= 60).sort((x, y) => x.c - y.c)
    const home = cost(HOME)
    if (cands[0] && cands[0].c + 30 < home) return cands[0].id
    return 'barcelona'
  }
  const pack = (order: Stop[], start: string): Planned[] => {
    const days: Planned[] = []
    let cur: Stop[] = [], from = start
    for (const s of order) {
      const cand = [...cur, s]
      if (cur.length && !ok(cand, from, sleepAfter(cand, from))) { const sleep = sleepAfter(cur, from, s.p); days.push({ stops: cur, sleep }); from = sleep; cur = [s] }
      else cur = cand
    }
    if (cur.length) days.push({ stops: cur, sleep: 'barcelona' })
    // o último dia tem de caber com a volta ao destino final; senão, a última parada passa para um dia novo
    for (let guard = 0; guard < 6; guard++) {
      const d = days[days.length - 1], f = days.length > 1 ? days[days.length - 2].sleep : start
      if (!d || d.stops.length < 2 || ok(d.stops, f, trip.to)) break
      const moved = d.stops.pop()!
      d.sleep = sleepAfter(d.stops, f, moved.p)
      days.push({ stops: [moved], sleep: 'barcelona' })
    }
    return days
  }
  const chain = (list: Stop[], start: string, dist: (a: string, b: string) => number) => { const rest = list.slice(), out: Stop[] = []; let cur = start; while (rest.length) { rest.sort((a, b) => dist(cur, a.p) - dist(cur, b.p)); const s = rest.shift()!; out.push(s); cur = s.p } return out }
  const driving = (days: Planned[], start: string) => days.reduce((n, d, i) => { let cur = baseKey(i ? days[i - 1].sleep : start), m = 0; for (const s of d.stops) { m += car(cur, s.p); cur = s.p } return n + m + car(cur, baseKey(i === days.length - 1 ? trip.to : d.sleep)) }, 0)
  const build = (list: Stop[]) => {
    const city = pack(chain(list.filter(s => inBcn(s.p)), HOME, (a, b) => walk(a, b) ?? 0), 'barcelona')
    const out = list.filter(s => !inBcn(s.p))
    const cityFirst = trip.from === 'barcelona'
    const start = cityFirst ? 'barcelona' : trip.from
    // dois sentidos possíveis para o circuito: fica o que cabe nos dias e, em empate, pede menos estrada
    const over = (x: Planned[]) => Math.max(0, x.length + city.length - N)
    const twoOpt = (o: Stop[]) => {
      const cost = (x: Stop[]) => x.reduce((n, st, i) => n + car(i ? x[i - 1].p : baseKey(start), st.p), 0) + (x.length ? car(x[x.length - 1].p, baseKey(trip.to)) : 0)
      let best = o, bc = cost(o), better = true
      while (better) { better = false; for (let i = 0; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) { const x = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)], c = cost(x); if (c < bc - 1) { best = x; bc = c; better = true } } }
      return best
    }
    const a = twoOpt(chain(out, baseKey(start), car)), b = chain(out, baseKey(trip.to), car).reverse()
    const options = [a, b, a.slice().reverse()].map(o => pack(o, start)).sort((x, y) => over(x) - over(y) || driving(x, start) - driving(y, start) || x.length - y.length)
    const tour = options[0] ?? []
    return cityFirst ? [...city, ...tour] : [...tour, ...city]
  }
  let list = pool.slice(), days: Planned[] = []
  for (const c of [1020, 1080, 1140, Infinity]) { cap = c; days = build(list); if (days.length <= N) break }
  const dropped: Stop[] = []
  while (days.length > N && list.length) { dropped.unshift(list.pop()!); days = build(list) }
  // dias de sobra: divide os dias de Barcelona mais cheios
  for (let spare = N - days.length; spare > 0; spare--) {
    const big = days.filter(d => d.sleep === 'barcelona' && d.stops.length >= 3 && d.stops.every(s => inBcn(s.p))).sort((x, y) => y.stops.length - x.stops.length)[0]
    if (!big) break
    const half = Math.ceil(big.stops.length / 2)
    days.splice(days.indexOf(big), 1, { stops: big.stops.slice(0, half), sleep: 'barcelona' }, { stops: big.stops.slice(half), sleep: 'barcelona' })
  }
  // os dias planejados vão primeiro para os dias sem paradas bloqueadas, mantendo a ordem cronológica
  const target = [...slots.filter(i => !kept.get(i)!.length), ...slots.filter(i => kept.get(i)!.length)].slice(0, days.length).sort((x, y) => x - y)
  // a viagem termina fora de Barcelona: o último dia do circuito fica para o fim, a caminho do destino, e a folga vem antes
  if (trip.to !== 'barcelona' && days.length && days.length < N && !target.includes(last) && slots.includes(last) && !kept.get(last)!.length && days[days.length - 1].stops.some(s => !inBcn(s.p)) && (days.length < 2 || days[days.length - 2].sleep === 'barcelona')) target[target.length - 1] = last
  slots.forEach(i => {
    const j = target.indexOf(i)
    const d = j >= 0 ? days[j] : undefined, day = trip.days[i]
    day.stops = [...kept.get(i)!, ...(d?.stops ?? [])]
    if (!day.ms) day.sleep = d?.sleep ?? 'barcelona'
    if (i === last) day.sleep = trip.to
  })
  // dias "de casa" trocam de data se isso evitar um lugar fechado
  const homeDay = (i: number) => (i ? trip.days[i - 1].sleep : trip.from) === 'barcelona' && (i === last ? trip.to : trip.days[i].sleep) === 'barcelona' && !trip.days[i].stops.some(s => s.lock || (s.at && !isOutside(s)))
  const closed = () => slots.reduce((n, i) => n + planDay(trip, i).warns.filter(w => IMPOSSIBLE.includes(w.kind)).length, 0)
  const homes = slots.filter(homeDay)
  let c = closed()
  for (const a of homes) for (const b of homes) if (a < b && c) {
    const sa = trip.days[a].stops, sb = trip.days[b].stops
    trip.days[a].stops = sb; trip.days[b].stops = sa
    const n = closed()
    if (n < c) c = n; else { trip.days[a].stops = sa; trip.days[b].stops = sb }
  }
  slots.forEach(i => orderDay(trip, i))
  // parada que cai num dia impossível (fechado, sem volta, além da meia-noite) sai: procura outro dia ou fica de fora, com o motivo
  const evicted: [Stop, string][] = dropped.map(s => [s, W_FULL])
  for (const i of slots) for (let guard = trip.days[i].stops.length; guard > 0; guard--) {
    const d = planDay(trip, i), loose = trip.days[i].stops.filter(s => !stays(s)), shut = d.warns.find(w => w.kind === 'fechado' && loose.some(s => s.k === w.stop))
    const lost = d.warns.some(w => w.kind === 'ultima-volta' || w.kind === 'sem-partida'), over = d.warns.some(w => w.kind === 'dia-longo' && /não é viável/.test(w.text))
    const bad = shut ? loose.find(s => s.k === shut.stop) : lost || over ? loose.filter(s => !inBcn(s.p)).at(-1) ?? (over ? loose.at(-1) : undefined) : undefined
    if (!bad) break
    trip.days[i].stops = trip.days[i].stops.filter(s => s !== bad)
    evicted.push([bad, shut ? W_CLOSED : lost ? W_RETURN : W_FAR])
  }
  let res = trip
  for (const [s, why] of evicted) {
    res = insert(res, s, undefined, open)
    const o = res.out.find(x => x.p === s.p)
    if (o) o.why = why
  }
  // sem paradas fora, não há por que dormir fora
  slots.forEach(i => { const d = res.days[i]; if (i !== last && !d.ms && d.sleep !== 'barcelona' && !d.stops.length && !res.days[i + 1].stops.length) d.sleep = 'barcelona' })
  return res
}

// ───────── criação ─────────
const blank = (o: NewTrip): Trip => withDays({
  v: 1, id: uid(), name: o.name?.trim() || `Viagem de ${o.date.slice(8)}/${o.date.slice(5, 7)}`, date: o.date, from: o.from, to: o.to, mode: o.mode, pace: o.pace, start: o.start ?? '09:00', lunch: o.lunch ?? true,
  days: [], out: [], done: {}, edited: Date.now(),
})
const withDays = (t: Trip, n?: number): Trip => { const len = Math.max(1, Math.min(21, Math.round(Number(n)) || 1)); t.days = Array.from({ length: len }, (_, i) => ({ sleep: i === len - 1 ? t.to : 'barcelona', stops: [] as Stop[] })); return t }
export const createTrip = (o: NewTrip): Trip => {
  const t = withDays(blank(o), o.days)
  const ids = [...new Set(o.places)].filter(p => placeMap.has(p))
  if (!ids.length) return t
  t.days[0].stops = ids.map(p => ({ k: uid(), p, ...(o.fora?.includes(p) && placeOf(p).modo === 'ambos' ? { fora: true } : {}) }))
  return organise(t)
}
export const fromRoute = (id: string, o: { date: string; mode?: Mode; pace?: Pace }): Trip => {
  const r = routes.find(x => x.id === id)
  if (!r) throw new Error('Roteiro não encontrado.')
  const to = r.dias[r.dias.length - 1].dorme
  const t = blank({ name: r.nome, date: o.date, days: r.dias.length, from: 'barcelona', to, mode: o.mode ?? (r.carro === 'sim' ? 'carro' : 'tp'), pace: o.pace ?? 'equilibrado', places: [] })
  t.src = r.id
  if (r.saida) t.start = r.saida
  t.days = r.dias.map((d, i) => ({ sleep: i === r.dias.length - 1 ? to : d.dorme, stops: d.paradas.map(s => ({ k: uid(), p: s.p, ...(s.min ? { rmin: s.min } : {}) })), ...(d.escolha ? { choice: d.sugestoes ?? [] } : {}) }))
  return t
}

// ───────── edições ─────────
const find = (t: Trip, k: string) => { for (let i = 0; i < t.days.length; i++) { const j = t.days[i].stops.findIndex(s => s.k === k); if (j >= 0) return { i, j, s: t.days[i].stops[j] } } return null }
const bestSpot = (t: Trip, i: number, s: Stop) => {
  let best = 0, bs = Infinity
  for (let j = 0; j <= t.days[i].stops.length; j++) {
    const stops = t.days[i].stops.slice(); stops.splice(j, 0, s)
    const sc = score({ ...t, days: t.days.map((d, x) => (x === i ? { ...d, stops } : d)) }, i)
    if (sc < bs - 0.01) { bs = sc; best = j }
  }
  return { j: best, score: bs }
}
export const addStop = (t0: Trip, place: string, day?: number, hoje?: string): Trip => (placeMap.has(place) ? insert(t0, { k: uid(), p: place }, day, firstOpen(t0, hoje)) : t0)
/** Encaixa uma parada (com a sua chave e os seus ajustes) no dia indicado ou no melhor dia a partir de `open`. */
function insert(t0: Trip, s: Stop, day?: number, open = 0): Trip {
  const t = clone(t0), place = s.p
  t.out = t.out.filter(o => o.p !== place)
  if (day !== undefined && t.days[day]) { t.days[day].stops.splice(bestSpot(t, day, s).j, 0, s); return t }
  const options = t.days.map((d, i) => (d.lock || i < open ? null : { i, ...bestSpot(t, i, s), base: score(t, i) })).filter((x): x is NonNullable<typeof x> => !!x)
    .map(o => { const stops = t.days[o.i].stops.slice(); stops.splice(o.j, 0, s); const tt = { ...t, days: t.days.map((d, x) => (x === o.i ? { ...d, stops } : d)) }; return { ...o, ok: fits(tt, o.i) && !planDay(tt, o.i).warns.some(w => (w.kind === 'fechado' && w.stop === s.k) || w.kind === 'sem-partida') } })
    .filter(o => o.ok).sort((a, b) => a.score - a.base - (b.score - b.base))
  if (!options.length) { leave(t, s, W_NOFIT); return t }
  t.days[options[0].i].stops.splice(options[0].j, 0, s)
  return t
}
/** Retira a parada: vai para "Ficou de fora", de onde pode voltar. */
export const removeStop = (t0: Trip, k: string): Trip => { const t = clone(t0), f = find(t, k); if (!f) return t0; t.days[f.i].stops.splice(f.j, 1); delete t.done[k]; if (!t.days.some(d => d.stops.some(s => s.p === f.s.p))) leave(t, f.s, W_REMOVED); return t }
/** Muda de dia ou de lugar na ordem. Com `fix`, a parada fica bloqueada onde foi posta (e, no mesmo dia, também as que ela passou), para sobreviver ao reorganizar. */
export const moveStop = (t0: Trip, k: string, day: number, index: number, fix = false): Trip => {
  const t = clone(t0), f = find(t, k)
  if (!f || !t.days[day]) return t0
  t.days[f.i].stops.splice(f.j, 1)
  const to = Math.max(0, Math.min(index, t.days[day].stops.length))
  t.days[day].stops.splice(to, 0, f.s)
  if (fix) { f.s.lock = true; if (day === f.i) t.days[day].stops.slice(Math.min(f.j, to), Math.max(f.j, to) + 1).forEach(s => { s.lock = true }) }
  return t
}
/** Adia: encaixa a parada no melhor dos dias seguintes; se não couber em nenhum, fica de fora com o motivo. */
export const postpone = (t0: Trip, k: string): Trip => {
  const f = find(t0, k)
  if (!f) return t0
  const t = clone(t0), { at: _at, lock: _lock, ...s } = f.s
  t.days[f.i].stops.splice(f.j, 1); delete t.done[k]
  const r = insert(t, s, undefined, f.i + 1), o = r.out.find(x => x.p === s.p)
  if (o) o.why = W_POSTPONED
  // fica no dia para onde foi: sem isto, reorganizar a traria de volta para hoje
  else { const g = find(r, k); if (g) g.s.lock = true }
  return r
}
export const patchStop = (t0: Trip, k: string, p: Partial<Pick<Stop, 'min' | 'at' | 'lock' | 'fora'>>): Trip => {
  const t = clone(t0), f = find(t, k)
  if (!f) return t0
  if (typeof p.min === 'number' && !(p.min >= 5 && p.min <= 1440)) p = { ...p, min: undefined }
  if (typeof p.at === 'string' && tm(p.at) === null) p = { ...p, at: undefined }
  for (const [key, v] of Object.entries(p)) { if (v === undefined || v === false || v === '' || v === 0) delete (f.s as any)[key]; else (f.s as any)[key] = v }
  return t
}
export const patchDay = (t0: Trip, i: number, p: Partial<Pick<Day, 'sleep' | 'lock'>>): Trip => {
  const t = clone(t0), d = t.days[i] as Day & { ms?: true }
  if (!d) return t0
  if (p.sleep !== undefined && baseMap.has(p.sleep)) { d.sleep = p.sleep; d.ms = true; if (i === t.days.length - 1) t.to = p.sleep }
  if ('lock' in p) { if (p.lock) d.lock = true; else delete d.lock }
  return t
}
export const addDay = (t0: Trip, after?: number): Trip => {
  const t = clone(t0)
  if (t.days.length >= 21) return t0
  const at = after === undefined ? t.days.length : Math.min(after + 1, t.days.length)
  if (at === t.days.length) { t.days[at - 1].sleep = (t.days[at - 1] as any).ms ? t.days[at - 1].sleep : 'barcelona'; t.days.push({ sleep: t.to, stops: [] }) }
  else t.days.splice(at, 0, { sleep: t.days[at - 1]?.sleep ?? 'barcelona', stops: [] })
  return t
}
export const removeDay = (t0: Trip, i: number): Trip => {
  const t = clone(t0)
  if (t.days.length < 2 || !t.days[i]) return t0
  const [gone] = t.days.splice(i, 1)
  for (const s of gone.stops) { delete t.done[s.k]; if (!t.days.some(d => d.stops.some(x => x.p === s.p))) leave(t, s, W_DAY) }
  t.days[t.days.length - 1].sleep = t.to
  return t
}
export const patchTrip = (t0: Trip, p: Partial<Pick<Trip, 'name' | 'date' | 'from' | 'to' | 'mode' | 'pace' | 'start' | 'lunch' | 'walk'>>): Trip => {
  const t = { ...clone(t0), ...p }
  if (!isDate(t.date)) t.date = t0.date
  if (!isTime(t.start)) t.start = t0.start
  if (!baseMap.has(t.from)) t.from = t0.from
  if (!baseMap.has(t.to)) t.to = t0.to
  if (!t.walk) delete t.walk
  t.days[t.days.length - 1].sleep = t.to
  return t
}
export const mark = (t0: Trip, k: string, s: 'feito' | 'pulado' | null): Trip => { const t = clone(t0); if (s) t.done[k] = s; else delete t.done[k]; return t }
/** Repõe o que ficou de fora, com os ajustes que tinha. Sem dia, só entra onde couber. */
export const restore = (t0: Trip, place: string, day?: number, hoje?: string): Trip => { const o = t0.out.find(x => x.p === place); return placeMap.has(place) ? insert({ ...t0, out: t0.out.filter(x => x.p !== place) }, { k: uid(), p: place, ...(o?.min ? { min: o.min } : {}), ...(o?.at ? { at: o.at } : {}), ...(o?.rmin ? { rmin: o.rmin } : {}), ...(o?.fora ? { fora: true } : {}) }, day, firstOpen(t0, hoje)) : t0 }
/** Tira de vez da lista "Ficou de fora". */
export const forget = (t0: Trip, place: string): Trip => ({ ...clone(t0), out: t0.out.filter(o => o.p !== place) })
/** Quantas paradas já foram feitas, puladas e faltam. */
export const progress = (t: Trip) => { const all = t.days.flatMap(d => d.stops), n = (s: string) => all.filter(x => t.done[x.k] === s).length; return { total: all.length, feito: n('feito'), pulado: n('pulado') } }

// ───────── sugestões e acompanhamento ─────────
export const suggest = (t: Trip, day?: number): { p: string; why: string }[] => {
  const used = new Set([...t.days.flatMap(d => d.stops.map(s => s.p)), ...t.out.map(o => o.p)])
  const ok = (p: PPlace) => !used.has(p.id) && !(day !== undefined && day < t.days.length && openOn(p, plus(t.date, day)).kind === 'fechado') && (t.mode === 'carro' || p.bcn || (p.acesso ?? 4) <= 2)
  const out: { p: string; why: string; w: number }[] = []
  const d = day !== undefined ? t.days[day] : undefined
  const mine = (d ? d.stops : t.days.flatMap(x => x.stops)).map(s => placeOf(s.p))
  if (d?.choice) for (const p of d.choice) if (!used.has(p)) out.push({ p, why: 'Sugestão do roteiro original para este dia.', w: -100 })
  for (const p of places.filter(ok)) {
    if (out.some(o => o.p === p.id)) continue
    const best = mine.map(m => ({ m, min: p.bcn && m.bcn ? walk(m.id, p.id) ?? 99 : !p.bcn && !m.bcn ? car(m.id, p.id) : 999 })).sort((a, b) => a.min - b.min)[0]
    if (best && p.bcn && best.min <= 20) out.push({ p: p.id, why: `A ${best.min} min a pé de ${best.m.nome}.`, w: best.min })
    else if (best && !p.bcn && best.min <= 35 && t.mode === 'carro') out.push({ p: p.id, why: `A ${best.min} min de carro de ${best.m.nome}.`, w: best.min + 10 })
    else if (!p.bcn && mine.some(m => m.dest !== p.dest && (places.find(x => x.dest === m.dest)?.combina ?? []).includes(p.dest))) out.push({ p: p.id, why: `O guia combina com ${mine.find(m => (places.find(x => x.dest === m.dest)?.combina ?? []).includes(p.dest))!.nome}.`, w: 60 })
    else if (!mine.length) {
      const from = baseKey(day ? t.days[day - 1].sleep : t.from)
      if (inBcn(from) && p.bcn) out.push({ p: p.id, why: 'Em Barcelona, sem sair da cidade.', w: 200 + (walk('base:barcelona', p.id) ?? 0) })
      else if (!p.bcn && car(from, p.id) <= 90) out.push({ p: p.id, why: t.mode === 'tp' ? 'Passeio fácil de transporte público.' : `A ${dur(car(from, p.id))} de carro de ${nameOf(from)}.`, w: 100 + car(from, p.id) })
    }
  }
  return out.sort((a, b) => a.w - b.w).slice(0, 6).map(({ p, why }) => ({ p, why }))
}
/** Data local, "AAAA-MM-DD" */
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = (t: Trip, now: Date) => {
  const iso = isoDate(now)
  const day = Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(t.date + 'T12:00:00Z')) / 864e5)
  if (day < 0 || day >= t.days.length) return null
  const rows = planDay(t, day).rows, n = rows.findIndex(r => r.type === 'visit' && !r.status)
  if (n < 0) return { day }
  const prev = rows.slice(0, n).reverse().find(r => r.type !== 'free' && r.type !== 'lunch')
  return { day, next: rows[n] as Extract<Row, { type: 'visit' }>, leg: prev?.type === 'leg' ? prev : undefined }
}
