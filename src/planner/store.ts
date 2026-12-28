/** Minha viagem: viagens guardadas só neste dispositivo, e o código de partilha por link. */
import { useSyncExternalStore } from 'react'
import { WHY, endpointOk, isDate, isPlace as okPlace, isTime, bases, routeById, settle } from './engine.ts'
import type { Trip } from './types'

const KEY = 'barcelona-guide-viagens'
/** Por que as viagens não estão sendo guardadas neste aparelho, se for o caso. */
export type StoreProblem = 'cheio' | 'indisponivel' | null
let problem: StoreProblem = null
/** Entradas guardadas que esta versão não sabe ler (de uma versão mais nova, por exemplo). Voltam a ser gravadas como estavam. */
let unread: unknown[] = []
const read = (): Trip[] => {
  let text: string | null = null
  try { text = localStorage.getItem(KEY); if (problem === 'indisponivel') problem = null } catch { problem = 'indisponivel'; return trips ?? [] }
  try {
    const v = JSON.parse(text ?? '[]')
    if (!Array.isArray(v)) return []
    const list = v.map(x => ({ x, t: clean(x) }))
    unread = list.filter(e => !e.t && e.x).map(e => e.x)
    return list.flatMap(e => (e.t ? [e.t] : []))
  } catch { return [] }
}
let trips: Trip[] | null = null
const all = () => (trips ??= read())
const listeners = new Set<() => void>()
const commit = (next: Trip[]) => {
  trips = next
  try { localStorage.setItem(KEY, JSON.stringify([...next, ...unread])); problem = null } catch (e) { problem = /quota/i.test((e as Error)?.name ?? '') ? 'cheio' : 'indisponivel' }
  listeners.forEach(l => l())
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === KEY) { trips = read(); listeners.forEach(l => l()) } })
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb) }

export const listTrips = () => all()
export const storeProblem = (): StoreProblem => { all(); return problem }
export const useStoreProblem = () => useSyncExternalStore(subscribe, storeProblem)
export const useUnread = () => useSyncExternalStore(subscribe, () => { all(); return unread.length })

export const newId = () => Math.random().toString(36).slice(2, 10)
/** Viagens guardadas, da mais recente para a mais antiga. */
export const useTrips = () => useSyncExternalStore(subscribe, all)
export const useTrip = (id: string | null | undefined) => useTrips().find(t => t.id === id)
export const getTrip = (id: string) => all().find(t => t.id === id)
/** Guarda (cria ou substitui) e atualiza a data de edição. */
export const saveTrip = (t: Trip) => {
  const next = { ...t, edited: Date.now() }
  commit([next, ...all().filter(x => x.id !== t.id)])
  return next
}
export const deleteTrip = (id: string) => commit(all().filter(t => t.id !== id))
export const duplicateTrip = (id: string) => {
  const t = getTrip(id)
  if (!t) return undefined
  // a cópia nasce sem a versão anterior guardada: essa fica com a original
  const { antes: _antes, ...copy } = structuredClone(t)
  return saveTrip({ ...copy, id: newId(), name: `${t.name} (cópia)`, done: {} })
}
/** Caminho interno do editor de uma viagem guardada. */
export const tripUrl = (id: string) => `/minha-viagem/viagem?id=${id}`

/** Valida uma viagem vinda de fora (link ou armazenamento antigo). Devolve null se não servir; ignora o que não conhece. */
export function clean(v: any): Trip | null {
  if (!v || v.v !== 1 || !Array.isArray(v.days) || !v.days.length || v.days.length > 21 || !isDate(v.date)) return null
  const okBase = (b: unknown): b is string => typeof b === 'string' && (!bases.length || bases.some(x => x.id === b))
  const seen = new Set<string>(), whole = (x: any, max: number) => Number.isInteger(x) && x >= 0 && x < max
  // horas e textos do roteiro só valem enquanto o roteiro existir com esses passos
  const src = typeof v.src === 'string' ? routeById(v.src) : undefined, step = (d: any, n: any) => !!src?.dias[d]?.passos?.[n]
  const okStep = (x: unknown) => typeof x === 'string' && /^\d+\.\d+$/.test(x) && step(+x.split('.')[0], +x.split('.')[1])
  const days = v.days.map((d: any, i: number) => ({
    sleep: okBase(d?.sleep) ? d.sleep : 'barcelona',
    ...(d?.lock ? { lock: true } : {}),
    ...(d?.ms ? { ms: true } : {}),
    ...(Array.isArray(d?.acts) && d.acts.some((a: any) => step(a?.d, a?.n)) ? { acts: d.acts.filter((a: any) => step(a?.d, a?.n)).slice(0, 30).map((a: any) => ({ d: a.d, n: a.n })) } : {}),
    ...(d?.prog && src ? { prog: true } : {}),
    ...(endpointOk(d?.de) ? { de: d.de } : {}),
    ...(endpointOk(d?.ate) ? { ate: d.ate } : {}),
    ...(d?.modo === 'carro' || d?.modo === 'tp' ? { modo: d.modo } : {}),
    ...(d?.fixa ? { fixa: true } : {}),
    ...(typeof d?.alm?.k === 'string' && d.alm.k ? { alm: { k: d.alm.k, ...(d.alm.em ? { em: true as const } : {}) } } : {}),
    ...(d?.pedida ? { pedida: true } : {}),
    ...(Array.isArray(d?.choice) ? { choice: d.choice.filter(okPlace) } : {}),
    stops: (Array.isArray(d?.stops) ? d.stops : []).filter((s: any) => s && okPlace(s.p)).slice(0, 100).map((s: any, j: number) => {
      // O link não leva as chaves: saem da posição, para o mesmo link dar sempre os mesmos eventos de calendário.
      let k = typeof s.k === 'string' && s.k ? s.k : `d${i}s${j}`
      if (seen.has(k)) k = newId()
      seen.add(k)
      return {
        k, p: s.p,
        ...(Number.isFinite(s.min) && s.min >= 5 && s.min <= 1440 ? { min: Math.round(s.min) } : {}),
        ...(isTime(s.at) ? { at: s.at } : {}),
        ...(s.lock ? { lock: true } : {}),
        ...(Number.isFinite(s.rmin) && s.rmin > 0 ? { rmin: Math.round(s.rmin) } : {}),
        ...(s.fora === true ? { fora: true } : {}),
        ...(isTime(s.rat) ? { rat: s.rat } : {}),
        ...(isTime(s.rat0) ? { rat0: s.rat0 } : {}),
        ...(okStep(s.rs) ? { rs: s.rs } : {}),
        ...(whole(s.de, v.days.length) ? { de: s.de } : {}),
      }
    }),
  }))
  // a ordem da pessoa: a guardada na viagem ou, nas salvas pela versão anterior, a de cada dia
  const keys = (x: any): string[] | undefined => (Array.isArray(x) && x.every((k: unknown) => typeof k === 'string') ? x.slice(0, 100) : undefined)
  const old = v.days.some((d: any) => keys(d?.mud?.antes)), minha: string[][] | undefined = Array.isArray(v.minha) ? days.map((_: unknown, i: number) => keys(v.minha[i]) ?? []) : old ? days.map((d: any, i: number) => keys(v.days[i]?.mud?.antes) ?? d.stops.map((s: any) => s.k)) : undefined
  const done: Trip['done'] = {}
  if (v.done && typeof v.done === 'object') for (const [k, s] of Object.entries(v.done)) if (seen.has(k) && (s === 'feito' || s === 'pulado')) done[k] = s
  const id = typeof v.id === 'string' && /^[a-z0-9]{4,16}$/.test(v.id) ? v.id : newId(), antes = v.antes ? clean({ ...v.antes, id, antes: undefined }) : null
  return settle({
    v: 1,
    id,
    name: typeof v.name === 'string' && v.name.trim() ? v.name.trim().slice(0, 80) : 'Minha viagem',
    date: v.date,
    from: okBase(v.from) ? v.from : 'barcelona',
    to: okBase(v.to) ? v.to : 'barcelona',
    mode: v.mode === 'tp' ? 'tp' : 'carro',
    pace: v.pace === 'rapido' || v.pace === 'tranquilo' ? v.pace : 'equilibrado',
    start: isTime(v.start) ? v.start : '09:00',
    lunch: v.lunch !== false,
    ...(v.walk ? { walk: true } : {}),
    ...(v.ordem === 'minha' || v.ordem === 'rota' || v.ordem === 'conflito' ? { ordem: v.ordem } : {}),
    ...(whole(v.people, 21) && v.people > 1 ? { people: v.people } : {}),
    ...(whole(v.kids, 21) && v.kids > 0 ? { kids: v.kids } : {}),
    ...(whole(v.volante, 721) ? { volante: v.volante } : {}),
    ...(endpointOk(v.de) ? { de: v.de } : {}),
    ...(endpointOk(v.ate) ? { ate: v.ate } : {}),
    days,
    ...(minha ? { minha } : {}),
    out: (Array.isArray(v.out) ? v.out : []).filter((o: any, n: number, l: any[]) => o && okPlace(o.p) && l.findIndex(x => x?.p === o.p) === n).slice(0, 100).map((o: any) => ({ p: o.p, why: String(o.why ?? '').slice(0, 200), ...(Number.isFinite(o.min) && o.min >= 5 && o.min <= 1440 ? { min: Math.round(o.min) } : {}), ...(isTime(o.at) ? { at: o.at } : {}), ...(Number.isFinite(o.rmin) && o.rmin > 0 ? { rmin: Math.round(o.rmin) } : {}), ...(o.fora === true ? { fora: true } : {}), ...(o.lock ? { lock: true } : {}), ...(isTime(o.rat) ? { rat: o.rat } : {}), ...(okStep(o.rs) ? { rs: o.rs } : {}), ...(whole(o.d, v.days.length) ? { d: o.d, j: whole(o.j, 100) ? o.j : 0 } : {}) })),
    done,
    ...(typeof v.src === 'string' ? { src: v.src.slice(0, 60) } : {}),
    edited: Number.isFinite(v.edited) ? v.edited : Date.now(),
    ...(v.semrev ? { semrev: true } : {}),
    ...(antes ? { antes } : {}),
  })
}

const b64 = (bytes: Uint8Array) => { let s = ''; bytes.forEach(b => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
/* Formato 2 do link, compacto: [2, data, nome, de, para, "opções", saída, roteiro, dias, fora].
   Opções: c|t (carro ou transporte), r|e|q (ritmo), a|- (almoço), w|- (caminhar).
   As opções podem terminar com o número de adultos.
   Depois de "fora" pode vir a preferência de ordem: "m" (a minha, sempre), "r" (otimizar o percurso) ou "c" (só por conflito real).
   Só quando a viagem os tem, vem ainda um texto de extras, "k2;v210;de=lugar;ate=lugar": crianças, limite de minutos ao volante, e ponto de partida e de chegada da viagem (a ordem, se faltar, fica vazia antes dele).
   Dia: "base[!m][!l][!g][!f][!de=lugar][!ate=lugar][!v=c|t][!c=lugar+lugar][!t=dia.passo+dia.passo]|parada|parada", com g = segue as horas do roteiro, v = transporte só deste dia e t = atividades de texto;
   parada: "id[;min][;@HHMM][;l][;f][;rMIN][;hHHMM][;sDIA.PASSO][;dDIA]"; em "fora", ";wN" é o motivo e ";kDIA.POSIÇÃO", de onde saiu.
   O formato 1 (o objeto da viagem em JSON) continua a ser lido. */
type Bits = { p: string; min?: number; at?: string; lock?: boolean; fora?: boolean; rmin?: number; rat?: string; rs?: string; de?: number }
const packStop = (s: Bits) => [s.p, s.min ?? '', s.at ? `@${s.at.replace(':', '')}` : '', s.lock ? 'l' : '', s.fora ? 'f' : '', s.rmin ? `r${s.rmin}` : '', s.rat ? `h${s.rat.replace(':', '')}` : '', s.rs ? `s${s.rs}` : '', s.de !== undefined ? `d${s.de}` : ''].filter(x => x !== '').join(';')
const unpackStop = (text: string) => {
  const [p, ...bits] = text.split(';'), s: Bits & { why?: string; d?: number; j?: number } = { p }
  for (const b of bits) {
    if (/^\d+$/.test(b)) s.min = +b
    else if (b[0] === '@') s.at = `${b.slice(1, 3)}:${b.slice(3)}`
    else if (b === 'l') s.lock = true
    else if (b === 'f') s.fora = true
    else if (b[0] === 'r') s.rmin = +b.slice(1)
    else if (b[0] === 'h') s.rat = `${b.slice(1, 3)}:${b.slice(3)}`
    else if (b[0] === 's') s.rs = b.slice(1)
    else if (b[0] === 'd') s.de = +b.slice(1)
    else if (b[0] === 'k') [s.d, s.j] = b.slice(1).split('.').map(Number)
    else if (b[0] === 'w') s.why = WHY[+b.slice(1)]
  }
  return s
}
const home = (b: string) => (b === 'barcelona' ? '' : b)
/** O que só algumas viagens têm: vai no fim do código, e as outras ficam com o código de sempre. */
const extras = (t: Trip) => [t.kids ? `k${t.kids}` : '', t.volante !== undefined ? `v${t.volante}` : '', t.de ? `de=${t.de}` : '', t.ate ? `ate=${t.ate}` : ''].filter(Boolean).join(';')
const unextras = (text: unknown) => {
  const bits = typeof text === 'string' ? text.split(';') : [], num = (c: string) => { const b = bits.find(x => new RegExp(`^${c}\\d+$`).test(x)); return b ? +b.slice(1) : undefined }
  return { kids: num('k'), volante: num('v'), de: bits.find(b => b.startsWith('de='))?.slice(3), ate: bits.find(b => b.startsWith('ate='))?.slice(4) }
}
/** Código da viagem para pôr num link. Leva dias, bases, ordem, durações, horas marcadas, bloqueios, modo de ver e o que ficou de fora; não leva o acompanhamento (feito/pulado) nem o identificador local. */
export const encodeTrip = (t: Trip) => b64(new TextEncoder().encode(JSON.stringify([
  2, t.date, t.name, home(t.from), home(t.to), `${t.mode === 'carro' ? 'c' : 't'}${t.pace === 'rapido' ? 'r' : t.pace === 'tranquilo' ? 'q' : 'e'}${t.lunch ? 'a' : '-'}${t.walk ? 'w' : '-'}${t.people ?? ''}`, t.start, t.src ?? '',
  t.days.map(d => [[home(d.sleep), d.ms ? 'm' : '', d.lock ? 'l' : '', d.prog ? 'g' : '', d.fixa ? 'f' : '', d.de ? `de=${d.de}` : '', d.ate ? `ate=${d.ate}` : '', d.modo ? `v=${d.modo === 'carro' ? 'c' : 't'}` : '', d.acts?.length ? `t=${d.acts.map(a => `${a.d}.${a.n}`).join('+')}` : '', d.choice?.length ? `c=${d.choice.join('+')}` : ''].filter((x, i) => !i || x).join('!'), ...d.stops.map(packStop)].join('|')),
  t.out.map(o => `${packStop(o)};w${Math.max(0, (WHY as readonly string[]).indexOf(o.why))}${o.d !== undefined ? `;k${o.d}.${o.j ?? 0}` : ''}`),
  ...(t.ordem || extras(t) ? [t.ordem === 'minha' ? 'm' : t.ordem === 'rota' ? 'r' : t.ordem === 'conflito' ? 'c' : ''] : []),
  ...(extras(t) ? [extras(t)] : []),
])))
const expand = (v: any[]) => ({
  v: 1, date: v[1], name: v[2], from: v[3] || 'barcelona', to: v[4] || 'barcelona', start: v[6], src: v[7] || undefined,
  mode: v[5]?.[0] === 't' ? 'tp' : 'carro', pace: v[5]?.[1] === 'r' ? 'rapido' : v[5]?.[1] === 'q' ? 'tranquilo' : 'equilibrado', lunch: v[5]?.[2] !== '-', walk: v[5]?.[3] === 'w', people: +(v[5]?.slice(4) || 1),
  days: v[8].map((text: string) => {
    const [head, ...stops] = text.split('|'), [sleep, ...flags] = head.split('!')
    return { sleep: sleep || 'barcelona', ms: flags.includes('m'), lock: flags.includes('l'), prog: flags.includes('g'), fixa: flags.includes('f'), de: flags.find(f => f.startsWith('de='))?.slice(3), ate: flags.find(f => f.startsWith('ate='))?.slice(4), modo: flags.includes('v=c') ? 'carro' : flags.includes('v=t') ? 'tp' : undefined, acts: flags.find(f => f.startsWith('t='))?.slice(2).split('+').map(x => ({ d: +x.split('.')[0], n: +x.split('.')[1] })), choice: flags.find(f => f.startsWith('c='))?.slice(2).split('+'), stops: stops.map(unpackStop) }
  }),
  out: v[9]?.map(unpackStop),
  ordem: v[10] === 'm' ? 'minha' : v[10] === 'r' ? 'rota' : v[10] === 'c' ? 'conflito' : undefined,
  ...unextras(v[11]),
})
/** Lê um código de partilha, de qualquer versão. Devolve uma viagem com identificador novo, ainda não guardada, ou null se o código não servir. */
export const decodeTrip = (code: string): Trip | null => {
  try {
    const v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(unb64(code)))
    const t = clean({ ...(Array.isArray(v) ? (v[0] === 2 ? expand(v) : null) : v), id: newId(), done: {}, antes: undefined })
    // a explicação de uma troca de ordem é de quem a viu: o link leva a ordem, não a nota
    if (t) { delete t.minha; settle(t) }
    return t
  } catch { return null }
}
/** Endereço completo para compartilhar. */
export const shareUrl = (t: Trip) => `${location.origin}${import.meta.env.BASE_URL}minha-viagem/viagem#d=${encodeTrip(t)}`
