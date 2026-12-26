/**
 * Minha viagem: motor. Calcula horários, deslocamentos e avisos de uma viagem e distribui lugares pelos dias.
 * Funções puras; todas as edições devolvem uma viagem NOVA.
 * Regras de fundo: hora marcada, abertura e transporte com horário são compromissos; durações do guia são
 * recomendações; o que não se sabe aparece como desconhecido, nunca como certo.
 */
import raw from '../data/planner.json' with { type: 'json' }
import type { TransitOption } from '../data/types'
import type { Cost, Day, Mode, NewTrip, PBase, PPlace, PRoute, Pace, Plan, PlanDay, Row, State, Stop, Trip, Warn } from './types'

const D = raw as any
export const places: PPlace[] = D.lugares
export const bases: PBase[] = D.bases
export const routes: PRoute[] = D.roteiros
const placeMap = new Map(places.map(p => [p.id, p])), baseMap = new Map(bases.map(b => [b.id, b]))
export const placeOf = (id: string): PPlace => placeMap.get(id)!
export const baseOf = (id: string): PBase => baseMap.get(id) ?? baseMap.get('barcelona')!

// ───────── utilitários ─────────
const mm = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3)
const tm = (x: unknown): number | null => (typeof x === 'string' && /^\d\d:\d\d$/.test(x) ? mm(x) : null)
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
/** Ingresso de um adulto neste lugar, entrando ou só por fora. */
export const ticket = (id: string, fora = false): { eur: number | null; state: State; text: string } => {
  const p = placeOf(id)
  if (fora && p.modo === 'ambos') return { eur: 0, state: 'recomendacao', text: 'grátis' }
  if (p.preco.gratis) return { eur: 0, state: 'confirmado', text: 'grátis' }
  if (p.preco.adulto === null) return { eur: null, state: 'desconhecido', text: 'preço não está no guia' }
  return { eur: p.preco.adulto, state: 'confirmado', text: `a partir de ${euro(p.preco.adulto)} por adulto` }
}
const sumCost = (list: Cost[]): Cost => list.reduce((a, c) => ({ eur: Math.round((a.eur + c.eur) * 100) / 100, unknown: a.unknown + c.unknown }), { eur: 0, unknown: 0 })
/** Total por pessoa em palavras: o que não tem preço nunca entra como zero. */
export const costText = ({ eur, unknown }: Cost) => {
  const n = `${unknown} ${unknown === 1 ? 'ingresso' : 'ingressos'} sem preço no guia`
  if (!unknown) return eur ? `a partir de ${euro(eur)} por pessoa` : 'sem ingressos a pagar'
  return eur ? `pelo menos ${euro(eur)} por pessoa, mais ${n}` : `${n}; o total não é conhecido`
}

// ───────── abertura ─────────
type Open = { kind: 'livre' | 'desconhecido' | 'fechado' | 'aberto'; windows: [number, number][]; text: string; state: State; lastEntry?: number }
const openOn = (p: PPlace, date: string): Open => {
  const ab = p.ab, md = date.slice(5), wd = dow(date)
  if (ab.livre) return { kind: 'livre', windows: [], text: 'Espaço público, de acesso livre.', state: 'estimado' }
  if (ab.est === 'desconhecido' || !ab.regras?.length) return { kind: 'desconhecido', windows: [], text: 'Horário não registrado no guia: confirme antes de ir.', state: 'desconhecido' }
  const hits = (r: any) => (r.datas ? r.datas.some((x: string) => x === md || x === date) : season(md, r.de, r.ate) && (!r.dias || r.dias.includes(wd)))
  const main = ab.regras.filter(r => !r.parte), parts = ab.regras.filter(r => r.parte && hits(r))
  const exc = (ab.excecoes ?? []).filter(e => e.datas?.some((x: string) => x === md || x === date))
  const partText = [...new Set(parts.filter(r => r.abre).map(r => `${r.parte} ${r.abre}${r.fecha ? '–' + r.fecha : ''}`))].slice(0, 3).join('; ')
  const partExc = exc.filter(e => e.parte).map(e => `${e.parte}: ${e.fechado ? 'fechado neste dia' : e.abre ? `${e.abre}–${e.fecha}` : e.nota ?? 'horário especial'}`).join('; ')
  if (!main.length) return { kind: 'livre', windows: [], text: ['Acesso livre à área.', partExc || partText].filter(Boolean).join(' '), state: ab.est }
  const e = exc.find(x => !x.parte)
  if (e?.fechado || ab.fechaNosDias?.includes(wd)) return { kind: 'fechado', windows: [], text: 'Fechado neste dia.', state: ab.est }
  const w: [number, number][] = tm(e?.abre) !== null ? [[mm(e.abre), tm(e.fecha) ?? 1439]] : main.filter(r => hits(r) && tm(r.abre) !== null).map(r => [mm(r.abre), tm(r.fecha) ?? 1439] as [number, number]).sort((a, b) => a[0] - b[0])
  if (!w.length) return { kind: 'fechado', windows: [], text: 'Pelo horário do guia, não abre neste dia.', state: ab.est }
  const le = e?.abre ? undefined : main.filter(r => hits(r) && tm(r.ultimaEntrada) !== null && !r.fecha).map(r => mm(r.ultimaEntrada))[0]
  const word = main.filter(hits).map(r => r.fecha).find(x => x && tm(x) === null)
  return { kind: 'aberto', windows: w, lastEntry: le, text: `Aberto ${w.map(x => (x[1] === 1439 ? `a partir das ${hh(x[0])}${le ? `, última entrada ${hh(le)}` : word ? `, até o ${word}` : ' (hora de fechar não registrada)'}` : `${hh(x[0])}–${hh(x[1])}`)).join(' e ')}${e ? ' (horário especial deste dia)' : ''}.${partExc ? ' ' + partExc + '.' : ''}`, state: ab.est }
}

// ───────── deslocamentos ─────────
type Leg = { min: number; how: 'a-pe' | 'carro' | 'transporte' | 'desconhecido'; state: State; text: string; detail?: string; alt?: string; km?: number; depart?: number; opcoes?: TransitOption[]; warns: Warn[] }
const linkTo = (k: string) => D.links.find((l: any) => l.para.includes(k)) ?? (isBase(k) ? D.links.find((l: any) => l.para.some((p: string) => !isBase(p) && carKm(k, p) <= 3)) : undefined)
const validity = (vig: any[], date: string, what: string): Warn[] =>
  vig?.length && !vig.some(v => date >= v.de && date <= v.ate)
    ? [{ kind: 'vigencia', level: 'info', text: `${what}: o horário consultado vale de ${vig.map(v => `${br(v.de)} a ${br(v.ate)}`).join(' e de ')}. Para a sua data, confirme com o operador.` }]
    : []
const leg = (a: string, b: string, t: number, trip: Trip, date: string): Leg | null => {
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
    if (x.ate && t > mm(x.ate)) warns.push({ kind: 'ultima-volta', level: trip.mode === 'tp' ? 'atencao' : 'info', text: `${A}: para voltar a Barcelona de trem no mesmo dia, a descida tem de ser até as ${x.ate} (baixa temporada); por este plano seria às ${hh(t)}. As horas das descidas seguintes não estão no guia.` })
    const fonte = D.links.find((l: any) => l.ref === (a === 'la-molina-masella' ? 'la-molina' : 'vall-de-nuria'))?.fonte
    return { min: x.min, how: 'transporte', state: x.est, opcoes: fonte ? [{ from: x.saida, line: x.descricao.startsWith('Trem de cremalheira') ? 'Trem de cremalheira' : 'Trem R3', to: x.desce, source: { line: fonte } }] : undefined, text: `Trem, desça em ${x.desce}, ${dur(x.min)}${next !== undefined ? ` · partida ${hh(next)}` : ''}`, depart: next, detail: `${x.descricao} ${x.limites} Consultado em ${br(x.em)}.`, warns }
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
    const base: Leg = { min: l.dur.max - less, how: 'transporte', state: less ? 'estimado' : l.durEst, text: less ? `${out ? '' : 'Volta: '}${l.modo.replace(/ \+ trem de cremalheira/, '').replace(/ até Ribes de Freser/, '')}, cerca de ${dur(l.dur.max - less)}` : `${out ? '' : 'Volta: '}${l.modo}, ${l.dur.min === l.dur.max ? dur(l.dur.max) : `${dur(l.dur.min)} a ${dur(l.dur.max)}`}`, warns,
      detail: [out && l.de && !l.opcoes?.length ? `Saída: ${l.de}.` : '', l.trocas, out ? l.freq : l.voltaTexto ? `Volta: ${l.voltaTexto}` : '', l.preco ? `Preço: ${l.preco}` : '', 'O tempo é só o da viagem: não conta o caminho até a estação.'].filter(Boolean).join(' ') }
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
        const next = hs.find(x => x >= t)
        if (next !== undefined) { base.depart = next; base.text += ` · partida ${hh(next)}` }
        else warns.push({ kind: 'transporte', level: 'atencao', text: hs.length ? `${B}: não há partida conhecida depois das ${hh(t)} neste dia (última: ${hh(hs[hs.length - 1])}).` : `${B}: o horário do guia não tem partidas neste dia da semana.` })
      }
    } else {
      const vs = (l.volta ?? []).filter((v: any) => v.hora && (!v.dias?.length || v.dias.includes(wd)))
      if (vs.length) {
        // vários serviços podem ser alternativas ou etapas seguidas: vale o mais cedo dos últimos de cada um
        const by = new Map<string, number>()
        for (const v of vs) by.set(v.servico ?? '', Math.max(by.get(v.servico ?? '') ?? 0, mm(v.hora) + less))
        const last = Math.min(...by.values()), late = Math.max(...by.values())
        const svc = [...by].find(([, h]) => h === last)![0], other = [...by].find(([, h]) => h === late)![0]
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
const holidaysOn = (date: string, stops: Stop[]) => {
  const muns = new Set(stops.map(s => placeOf(s.p).mun).filter(Boolean))
  return (D.feriados.dias as any[]).filter(f => f.d === date && (!f.mun || muns.has(f.mun))).map(f => (f.mun ? `${f.n.replace(/ \(.*/, '')} em ${f.mun}` : f.n))
}
const planDay = (trip: Trip, i: number): PlanDay => {
  const day = trip.days[i], date = plus(trip.date, i), from = baseKey(i ? trip.days[i - 1].sleep : trip.from), to = baseKey(i === trip.days.length - 1 ? trip.to : day.sleep)
  const rows: Row[] = [], warns: Warn[] = []
  const start = mm(trip.start)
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
    const l = leg(cur, dest, t, trip, date)
    if (!l) return
    if ((l.min < 3 && l.how !== 'desconhecido') || (l.how !== 'desconhecido' && (isBase(cur) || isBase(dest)) && !inBcn(dest) && carKm(cur, dest) <= 1)) { cur = dest; return } // o lugar e a base ficam no mesmo sítio
    if (l.depart !== undefined && l.depart > t) { rows.push({ type: 'free', start: hh(t), end: hh(l.depart), min: l.depart - t, text: 'Até a partida' }); free += l.depart - t; t = l.depart }
    rows.push({ type: 'leg', start: hh(t), end: hh(t + l.min), min: l.min, how: l.how, state: l.state, from: nameOf(cur), to: nameOf(dest), text: l.text, detail: l.detail, alt: l.alt, km: l.km, opcoes: l.opcoes })
    warns.push(...l.warns)
    if (l.how === 'carro') drive += l.min
    if (l.how === 'a-pe') walked += l.min
    t += l.min; cur = dest
  }
  const active = day.stops.filter(s => trip.done[s.k] !== 'pulado')
  for (const s of day.stops) {
    const p = placeOf(s.p), status = trip.done[s.k], fora = isOutside(s)
    // Só por fora: horário de abertura, reserva e hora marcada do ingresso não se aplicam.
    const at_ = fora ? undefined : s.at, cost = ticket(s.p, fora)
    const o: Open = fora ? { kind: 'livre', windows: [], text: 'Só por fora: o horário de abertura não se aplica.', state: 'recomendacao' } : openOn(p, date), book = fora ? undefined : p.res && (p.res.tipo === 'obrigatoria' || p.res.tipo === 'recomendada') ? `Reserva ${p.res.tipo}.${p.res.detalhe ? ' ' + p.res.detalhe : ''}` : p.res?.tipo === 'disponivel' ? p.res.detalhe : undefined
    if (status === 'pulado') { rows.push({ type: 'visit', start: hh(t), end: hh(t), min: 0, state: 'ajustado', why: 'Você pulou esta parada.', stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, status, fora, cost }); continue }
    // o almoço não passa por cima de uma hora marcada nem faz perder uma partida
    const pre = leg(cur, viaOf(s.p) && cur !== viaOf(s.p) ? viaOf(s.p)! : s.p, t, trip, date), L = LUNCH[trip.pace]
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
      warns.push({ kind: 'reserva', level: 'info', stop: s.k, text: `${p.nome}: reserva ${p.res.tipo}. A hora do plano (${hh(t)}) é uma estimativa; quando comprar o ingresso, registre a hora na parada.` })
    }
    if (o.kind === 'fechado') {
      const others = trip.days.map((_, j) => j).filter(j => j !== i && openOn(p, plus(trip.date, j)).kind !== 'fechado').map(j => j + 1)
      warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: ${o.text.replace(/\.$/, '')} (${label(date)}).${others.length ? ` Pelo horário do guia, abre no dia ${others.join(', ')} da viagem.` : ''}` })
    } else if (o.kind === 'aberto') {
      const w = o.windows.find(x => x[1] >= begin + 15) ?? o.windows[o.windows.length - 1]
      if (begin < w[0]) {
        if (s.at) warns.push({ kind: 'abre-depois', level: 'atencao', stop: s.k, text: `${p.nome}: a hora marcada (${s.at}) é antes da abertura do guia (${hh(w[0])}). Confirme.` })
        else begin = w[0]
      }
      if (o.lastEntry && begin > o.lastEntry) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: você chega às ${hh(begin)} e a última entrada é às ${hh(o.lastEntry)}.` })
      else if (begin >= w[1]) warns.push({ kind: 'fechado', level: 'atencao', stop: s.k, text: `${p.nome}: você chega às ${hh(begin)} e o guia indica que fecha às ${hh(w[1])}.` })
      else if (begin + min > w[1]) {
        if (!s.min && trip.pace === 'tranquilo' && w[1] - begin >= v.base) { min = Math.max(v.base, Math.floor((w[1] - begin) / 5) * 5); why += ` Limitado a ${dur(min)} porque fecha às ${hh(w[1])}.` }
        else warns.push({ kind: 'fecha-cedo', level: 'atencao', stop: s.k, text: `${p.nome}: a visita iria até ${hh(begin + min)}, mas fecha às ${hh(w[1])}. Sobram ${dur(w[1] - begin)}.` })
      }
    } else if (o.kind === 'desconhecido') warns.push({ kind: 'horario-desconhecido', level: 'info', stop: s.k, text: `${p.nome}: o guia não tem horário de abertura. Confirme antes de ir.` })
    if (v.state === 'desconhecido') warns.push({ kind: 'sem-duracao', level: 'info', stop: s.k, text: `${p.nome}: sem duração no guia; o plano reserva ${dur(min)}.` })
    const md = +date.slice(5, 7)
    if (p.tipo === 'esqui' && p.id !== 'vall-de-nuria' && md >= 5 && md <= 11) warns.push({ kind: 'sazonal', level: 'atencao', stop: s.k, text: `${p.nome}: a temporada de neve vai, em geral, de dezembro a abril. Nesta data confirme o que funciona.` })
    if (p.tipo === 'praia' && (md >= 11 || md <= 3)) warns.push({ kind: 'sazonal', level: 'info', stop: s.k, text: `${p.nome}: fora da época de praia; vale pelo passeio, não pelo banho.` })
    if (begin > t) { rows.push({ type: 'free', start: hh(t), end: hh(begin), min: begin - t, text: at_ ? `Até a hora marcada em ${p.nome}` : `Até ${p.nome} abrir` }); free += begin - t }
    // Uma visita longa que atravessa a hora do almoço já o inclui.
    if (!lunched && begin < 765 && begin + min > 870 && min >= 240) { lunched = true; why += ' Inclui a pausa para o almoço.' }
    rows.push({ type: 'visit', start: hh(begin), end: hh(begin + min), min, state: v.state, why, stop: s, place: p, open: { state: o.state, text: o.text }, booking: book, fixed: !!at_ || undefined, status, fora, cost })
    visited += min; t = begin + min
  }
  if (active.length) lunch()
  go(to)
  const end = t
  if (active.length && end < 1080) { rows.push({ type: 'free', start: hh(end), end: '18:00', min: 1080 - end, text: `Fim de tarde livre em ${nameOf(to)}` }); free += 1080 - end }
  if (!active.length) warns.push({ kind: 'vazio', level: 'info', text: day.choice?.length ? 'O roteiro original deixa este dia à escolha.' : 'Dia sem paradas: dia livre, ou acrescente um lugar.' })
  if (end > 1290) warns.push({ kind: 'dia-longo', level: 'atencao', text: `O dia termina às ${hh(end)}. Considere tirar uma parada, encurtar visitas ou dormir mais perto.` })
  if (drive > 240) warns.push({ kind: 'conducao', level: 'atencao', text: `São ${dur(drive)} ao volante neste dia.` })
  const hol = holidaysOn(date, day.stops)
  if (hol.length) warns.push({ kind: 'feriado', level: 'atencao', text: `Feriado: ${hol.join('; ')}. Transportes costumam seguir o horário de domingo e os lugares podem mudar de horário. Isso não quer dizer que fechem: confirme cada um.` })
  for (const m of new Set(day.stops.map(s => placeOf(s.p).mun))) if (m && D.feriados.semDatas.includes(m)) warns.push({ kind: 'feriado-local', level: 'info', text: `${m}: as festas locais deste município ainda não foram publicadas; pode haver feriado local.` })
  const uniq = warns.filter((w, n) => warns.findIndex(x => x.text === w.text) === n)
  warns.length = 0; warns.push(...uniq)
  const f = posOf(from), g = posOf(to)
  const paid = rows.flatMap(r => (r.type === 'visit' && r.status !== 'pulado' ? [{ eur: r.cost.eur ?? 0, unknown: r.cost.eur === null ? 1 : 0 }] : []))
  return { i, date, label: label(date), from: { id: from.slice(5), nome: f.nome, lat: f.lat, lng: f.lng }, to: { id: to.slice(5), nome: g.nome, lat: g.lat, lng: g.lng }, rows, start: hh(start), end: hh(end), warns, driveMin: drive, walkMin: walked, visitMin: visited, freeMin: free, holidays: hol, cost: sumCost(paid) }
}

export const plan = (trip: Trip): Plan => {
  const days = trip.days.map((_, i) => planDay(trip, i)), warns: Warn[] = []
  const years = new Set(days.map(d => d.date.slice(0, 4)))
  if ([...years].some(y => +y !== D.feriados.ano)) warns.push({ kind: 'feriado', level: 'info', text: `O calendário de feriados do guia só cobre ${D.feriados.ano}. Para outras datas, confira os feriados por sua conta.` })
  if (!trip.days.some(d => d.stops.length)) warns.push({ kind: 'vazio', level: 'info', text: 'A viagem ainda não tem paradas. Acrescente lugares a cada dia.' })
  if (trip.mode === 'tp') { const hard = [...new Set(trip.days.flatMap(d => d.stops).map(s => placeOf(s.p)).filter(p => (p.acesso ?? 0) >= 3).map(p => p.nome))]; if (hard.length) warns.push({ kind: 'transporte', level: 'atencao', text: `Difícil ou inviável sem carro, segundo o guia: ${hard.join(', ')}.` }) }
  let unknown = 0, estimated = 0
  for (const d of days) for (const r of d.rows) if (r.type === 'leg' || r.type === 'visit') {
    const st = [r.state, ...(r.type === 'visit' ? [r.open.state] : [])]
    unknown += st.filter(x => x === 'desconhecido').length; estimated += st.filter(x => x === 'estimado').length
  }
  return { days, warns, unknown, estimated, cost: sumCost(days.map(d => d.cost)) }
}

// ───────── pontuação e ordenação ─────────
const PENALTY: Record<string, number> = { fechado: 600, 'hora-marcada': 400, 'ultima-volta': 400, 'fecha-cedo': 150, 'abre-depois': 100, 'dia-longo': 200, 'trecho-desconhecido': 120 }
const score = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) + (d.end < d.start ? 1440 : 0) - d.freeMin * 0 + d.warns.reduce((s, w) => s + (PENALTY[w.kind] ?? 0), 0) + d.rows.reduce((s, r) => s + (r.type === 'leg' ? r.min * 0.5 : 0), 0) }
const fits = (trip: Trip, i: number) => { const d = planDay(trip, i); return mm(d.end) <= (trip.pace === 'tranquilo' ? 1170 : 1200) && d.driveMin <= 270 && !d.warns.some(w => w.kind === 'ultima-volta' || w.kind === 'dia-longo') }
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

export const organise = (t0: Trip, only?: number): Trip => {
  const trip = clone(t0)
  if (only !== undefined) { if (trip.days[only] && !trip.days[only].lock) orderDay(trip, only); return trip }
  const slots = trip.days.map((d, i) => (d.lock ? -1 : i)).filter(i => i >= 0)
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
    // dois sentidos possíveis para o circuito: fica o que pede menos dias e, em empate, menos estrada
    const twoOpt = (o: Stop[]) => {
      const cost = (x: Stop[]) => x.reduce((n, st, i) => n + car(i ? x[i - 1].p : baseKey(start), st.p), 0) + (x.length ? car(x[x.length - 1].p, baseKey(trip.to)) : 0)
      let best = o, bc = cost(o), better = true
      while (better) { better = false; for (let i = 0; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) { const x = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)], c = cost(x); if (c < bc - 1) { best = x; bc = c; better = true } } }
      return best
    }
    const a = twoOpt(chain(out, baseKey(start), car)), b = chain(out, baseKey(trip.to), car).reverse()
    const options = [a, b, a.slice().reverse()].map(o => pack(o, start)).sort((x, y) => x.length - y.length || driving(x, start) - driving(y, start))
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
  slots.forEach(i => {
    const j = target.indexOf(i)
    const d = j >= 0 ? days[j] : undefined, day = trip.days[i]
    day.stops = [...kept.get(i)!, ...(d?.stops ?? [])]
    if (!day.ms) day.sleep = d?.sleep ?? 'barcelona'
    if (i === last) day.sleep = trip.to
  })
  // dias "de casa" trocam de data se isso evitar um lugar fechado
  const homeDay = (i: number) => (i ? trip.days[i - 1].sleep : trip.from) === 'barcelona' && (i === last ? trip.to : trip.days[i].sleep) === 'barcelona' && !trip.days[i].stops.some(s => s.lock || (s.at && !isOutside(s)))
  const closed = () => slots.reduce((n, i) => n + planDay(trip, i).warns.filter(w => w.kind === 'fechado').length, 0)
  const homes = slots.filter(homeDay)
  let c = closed()
  for (const a of homes) for (const b of homes) if (a < b && c) {
    const sa = trip.days[a].stops, sb = trip.days[b].stops
    trip.days[a].stops = sb; trip.days[b].stops = sa
    const n = closed()
    if (n < c) c = n; else { trip.days[a].stops = sa; trip.days[b].stops = sb }
  }
  slots.forEach(i => orderDay(trip, i))
  // o que não coube: tenta encaixar num dia com folga; o resto fica de fora, com o motivo
  let res = trip
  for (const s of dropped) {
    const before = res.out.length
    res = insert(res, s)
    if (res.out.length > before) res.out[res.out.length - 1].why = `Não coube em ${N} ${N === 1 ? 'dia' : 'dias'} neste ritmo. Acrescente um dia, mude o ritmo ou tire outra parada.`
  }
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
export const addStop = (t0: Trip, place: string, day?: number): Trip => (placeMap.has(place) ? insert(t0, { k: uid(), p: place }, day) : t0)
/** Encaixa uma parada (com a sua chave e os seus ajustes) no dia indicado ou no melhor dia. */
function insert(t0: Trip, s: Stop, day?: number): Trip {
  const t = clone(t0), place = s.p
  t.out = t.out.filter(o => o.p !== place)
  if (day !== undefined && t.days[day]) { t.days[day].stops.splice(bestSpot(t, day, s).j, 0, s); return t }
  const options = t.days.map((d, i) => (d.lock ? null : { i, ...bestSpot(t, i, s), base: score(t, i) })).filter((x): x is NonNullable<typeof x> => !!x)
    .map(o => { const stops = t.days[o.i].stops.slice(); stops.splice(o.j, 0, s); const tt = { ...t, days: t.days.map((d, x) => (x === o.i ? { ...d, stops } : d)) }; return { ...o, ok: fits(tt, o.i) && !planDay(tt, o.i).warns.some(w => w.kind === 'fechado' && w.stop === s.k) } })
    .filter(o => o.ok).sort((a, b) => a.score - a.base - (b.score - b.base))
  if (!options.length) { t.out.push({ p: place, ...(s.min ? { min: s.min } : {}), ...(s.at ? { at: s.at } : {}), ...(s.fora ? { fora: true } : {}), why: 'Não coube em nenhum dia sem estourar o horário ou cair num dia fechado. Escolha um dia à mão ou acrescente um dia.' }); return t }
  t.days[options[0].i].stops.splice(options[0].j, 0, s)
  return t
}
export const removeStop = (t0: Trip, k: string): Trip => { const t = clone(t0), f = find(t, k); if (!f) return t0; t.days[f.i].stops.splice(f.j, 1); delete t.done[k]; return t }
export const moveStop = (t0: Trip, k: string, day: number, index: number): Trip => {
  const t = clone(t0), f = find(t, k)
  if (!f || !t.days[day]) return t0
  t.days[f.i].stops.splice(f.j, 1)
  t.days[day].stops.splice(Math.max(0, Math.min(index, t.days[day].stops.length)), 0, f.s)
  return t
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
  for (const s of t.days[i].stops) { t.out.push({ p: s.p, ...(s.min ? { min: s.min } : {}), ...(s.at ? { at: s.at } : {}), ...(s.fora ? { fora: true } : {}), why: 'Dia removido.' }); delete t.done[s.k] }
  t.days.splice(i, 1)
  t.days[t.days.length - 1].sleep = t.to
  return t
}
export const patchTrip = (t0: Trip, p: Partial<Pick<Trip, 'name' | 'date' | 'from' | 'to' | 'mode' | 'pace' | 'start' | 'lunch' | 'walk'>>): Trip => {
  const t = { ...clone(t0), ...p }
  if (!baseMap.has(t.from)) t.from = t0.from
  if (!baseMap.has(t.to)) t.to = t0.to
  if (!t.walk) delete t.walk
  t.days[t.days.length - 1].sleep = t.to
  return t
}
export const mark = (t0: Trip, k: string, s: 'feito' | 'pulado' | null): Trip => { const t = clone(t0); if (s) t.done[k] = s; else delete t.done[k]; return t }
export const restore = (t0: Trip, place: string, day?: number): Trip => { const o = t0.out.find(x => x.p === place); return placeMap.has(place) ? insert({ ...t0, out: t0.out.filter(x => x.p !== place) }, { k: uid(), p: place, ...(o?.min ? { min: o.min } : {}), ...(o?.at ? { at: o.at } : {}), ...(o?.fora ? { fora: true } : {}) }, day) : t0 }

// ───────── sugestões e acompanhamento ─────────
export const suggest = (t: Trip, day?: number): { p: string; why: string }[] => {
  const used = new Set(t.days.flatMap(d => d.stops.map(s => s.p)))
  const ok = (p: PPlace) => !used.has(p.id) && (t.mode === 'carro' || p.bcn || (p.acesso ?? 4) <= 2)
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
export const today = (t: Trip, now: Date) => {
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const day = Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(t.date + 'T12:00:00Z')) / 864e5)
  if (day < 0 || day >= t.days.length) return null
  const rows = planDay(t, day).rows, n = rows.findIndex(r => r.type === 'visit' && !r.status)
  if (n < 0) return { day }
  const prev = rows.slice(0, n).reverse().find(r => r.type !== 'free' && r.type !== 'lunch')
  return { day, next: rows[n] as Extract<Row, { type: 'visit' }>, leg: prev?.type === 'leg' ? prev : undefined }
}
