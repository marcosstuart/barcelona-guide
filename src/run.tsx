import { anchorOf as anchorAt, completed, locate as locateAt, type Anchor } from './run-pos'
import { useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { Go } from './components/Shortcuts'
import { Icon } from './components/Icon'
import extra from 'virtual:pontos'
import { findPlace, placeUrl } from './places'

/** Uma parada: `id` é a ficha do guia (lugar ou destino), `festa` a ficha de uma festa; sem ficha, fica o nome, o texto e, se houver, o endereço da página e o ponto no mapa. */
export type RunStop = { /** a viagem dá a parada como já visitada */ done?: true; /** identidade fixa da parada numa viagem (as chaves dos lugares que ela reúne), para achar a posição depois de a viagem mudar */ uid?: string; /** o que o planejador sabe de um lugar sem ficha: preço e reserva */ facts?: string[]; id?: string; festa?: string; /** museu da página Museus, sem ficha própria */ museu?: string; /** parada que o roteiro dá como opcional ou como uma entre alternativas */ tag?: 'opcional' | 'alternativa'; note?: string; name: string; url?: string; /** pontos de «O que ver», quando não vêm da ficha do lugar */ pts?: number; text?: string; at?: [number, number] }
export type RunDay = { title: string; stops: RunStop[]; /** identidades das paradas que a viagem deu como puladas neste dia */ out?: string[]; /** Onde se dorme quando a noite é fora de casa: só o nome da zona */ sleep?: string; /** O dia, hora a hora, quando o roteiro traz */ plan?: string[] }
/** O que se segue: uma ficha ("lugar/id", "festa/id"), um passeio, um roteiro pronto ("roteiro/id", "dias", "rota/n") ou feito por você ("viagem/id"). */
export type RunSource = { src: string; name: string; /** página do roteiro, para voltar a ela */ back: string; days: RunDay[] }
export type Run = RunSource & { pos: number; paused?: boolean }

/** Uma tela do roteiro: sair de casa, a ficha de uma parada, um ponto de «O que ver» dessa parada (`pt`) ou a volta. */
export type Page = { day: number; home?: 'ida' | 'volta'; /** de onde se sai ou onde se dorme, quando não é em casa */ away?: string; stop?: RunStop; n?: number; of?: number; pt?: number; pts?: number }
/** Quantos pontos de «O que ver» uma parada tem: a lista do lugar mais os pontos extras da ficha. */
export const pointsOf = (s: RunStop) => s.pts ?? (s.id ? (findPlace(s.id)?.see.length ?? 0) + (extra[s.id] ?? 0) : 0)
/** A progressão, igual para tudo: em cada dia, sair de casa, cada parada (a ficha e depois um ponto por tela) e voltar para casa. */
export const pagesOf = (run: { days: RunDay[] }): Page[] => run.days.flatMap((d, day) => (d.stops.length ? [
  { day, home: 'ida' as const, away: run.days[day - 1]?.sleep },
  ...d.stops.flatMap((stop, i) => { const pts = pointsOf(stop), at = { day, stop, n: i + 1, of: d.stops.length, pts }; return [at, ...Array.from({ length: pts }, (_, pt) => ({ ...at, pt }))] }),
  { day, home: 'volta' as const, away: d.sleep },
] : []))
/** A ficha de um lugar como roteiro de uma parada só. */
export const placeSource = (id: string): RunSource => { const name = findPlace(id)?.name.split(' — ')[0] ?? id; return { src: `lugar/${id}`, name, back: placeUrl(id), days: [{ title: '', stops: [{ id, name }] }] } }
type Store = { run: Run | null; /** onde se parou em cada roteiro já começado */ pos: Record<string, number>; /** a mesma posição dita pelo que a tela é, para sobreviver a uma viagem alterada */ at?: Record<string, Anchor | string> }
const stopKey = (s?: RunStop) => (s ? `${s.id ?? s.festa ?? s.museu ?? ''}:${s.name}` : '')
/** A identidade de cada parada, dia a dia: a que a viagem dá (`uid`) ou, num roteiro pronto, a ficha e a vez em que aparece. */
const unitsOf = (source: { days: RunDay[] }) => {
  const count = new Map<string, number>()
  return source.days.map(d => d.stops.map(s => { if (s.uid) return s.uid.split(','); const key = stopKey(s), n = (count.get(key) ?? 0) + 1; count.set(key, n); return [`${key}#${n}`] }))
}
const seenIn = (s: Store, src: string) => { const a = s.at?.[src]; return a && typeof a !== 'string' && Array.isArray(a.seen) ? a.seen : [] }
/** As paradas que a viagem dá como já visitadas. */
const doneOf = (source: { days: RunDay[] }) => source.days.flatMap((d, day) => d.stops.flatMap((st, j) => (st.done ? unitsOf(source)[day][j] : [])))
/** Essas e as que a viagem deu como puladas (fora do roteiro enquanto estiverem assim). */
const markedOf = (source: { days: RunDay[] }) => [...doneOf(source), ...source.days.flatMap(d => d.out ?? [])]
const anchorOf = (source: { days: RunDay[] }, i: number, seen: string[] = []) => anchorAt(pagesOf(source), unitsOf(source), i, seen, markedOf(source))
const locate = (source: { days: RunDay[] }, i: number, anchor?: Anchor | string) => locateAt(pagesOf(source), unitsOf(source), i, anchor, doneOf(source), markedOf(source))

const KEY = 'guia-andamento', EVENT = 'guia-andamento'
const empty: Store = { run: null, pos: {} }
let cache: Store = empty, raw: string | null | undefined
function read(): Store {
  let text: string | null = null
  try { text = localStorage.getItem(KEY) } catch { /* sem armazenamento: nada em andamento */ }
  if (text === raw) return cache
  raw = text
  try { const v = text && JSON.parse(text); cache = v && typeof v === 'object' ? { run: v.run ?? null, pos: v.pos ?? {}, at: v.at ?? {} } : empty } catch { cache = empty }
  return cache
}
function write(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* aparelho sem espaço: vale só nesta página aberta */ }
  raw = undefined; cache = s
  try { raw = localStorage.getItem(KEY) } catch { /* idem */ }
  dispatchEvent(new Event(EVENT))
}
const subscribe = (f: () => void) => { addEventListener(EVENT, f); addEventListener('storage', f); return () => { removeEventListener(EVENT, f); removeEventListener('storage', f) } }

export const useRunStore = () => useSyncExternalStore(subscribe, read, () => empty)
export const useRun = () => useRunStore().run

/** Onde se parou neste roteiro; nada, se nunca começou ou se já chegou à última tela (aí recomeça do início, nunca abre só o final). */
/** Onde retomar: a tela e o que conta como visto. Sem nada guardado, ou com o roteiro terminado, nada. */
const resume = (s: Store, source: RunSource) => {
  const mine = s.run?.src === source.src ? s.run : null, i = mine ? mine.pos : s.pos[source.src], last = pagesOf(source).length - 1
  if (i === undefined) return undefined
  // Roteiro de viagem guardado antes de as paradas terem identidade: vale o número da tela.
  const uid = (r: { days: RunDay[] }) => r.days.some(d => d.stops.some(st => st.uid)), legacy = !!mine && !uid(mine) && uid(source)
  const at = locate(source, i, legacy ? undefined : s.at?.[source.src] ?? (mine ? anchorOf(mine, mine.pos) : undefined))
  return at.exact && at.k >= last ? undefined : at
}
const placeIn = (s: Store, source: RunSource) => resume(s, source)?.k
/** Começa, ou retoma do ponto em que se parou. Um roteiro em andamento de cada vez: o anterior fica guardado em pausa. As paradas vêm sempre da página, para valer o que a viagem tem agora. */
export function startRun(source: RunSource) {
  const s = read(), pos = { ...s.pos }, at = { ...s.at }
  if (s.run && s.run.src !== source.src) { pos[s.run.src] = s.run.pos; const a = anchorOf(s.run, s.run.pos, seenIn(s, s.run.src)); if (a) at[s.run.src] = a }
  const from = resume(s, source), to = from?.k ?? 0, a = anchorOf(source, to, from?.seen)
  write({ run: { ...source, pos: to, paused: false }, pos: { ...pos, [source.src]: to }, at: a ? { ...at, [source.src]: a } : at })
}
export const updateRun = (change: Partial<Run>) => { const s = read(); if (!s.run) return; const to = change.pos ?? s.run.pos, a = anchorOf(s.run, to, change.pos === 0 && change.paused === false ? [] : [...seenIn(s, s.run.src), ...completed(pagesOf(s.run), unitsOf(s.run), s.run.pos, to)]); write({ run: { ...s.run, ...change }, pos: { ...s.pos, [s.run.src]: to }, at: a ? { ...s.at, [s.run.src]: a } : s.at }) }
/** Roteiro de uma viagem que foi apagada ou ficou sem paradas não está mais em andamento: os atalhos somem. */
export function runAlive(run: Run | null): run is Run {
  if (!run) return false
  if (!run.src.startsWith('viagem/')) return true
  try {
    const trips = JSON.parse(localStorage.getItem('barcelona-guide-viagens') ?? '[]'), trip = Array.isArray(trips) && trips.find(t => t?.id === run.src.slice(7))
    // «Pular» tira a parada do roteiro: uma viagem só com paradas puladas não tem roteiro.
    return !!trip && Array.isArray(trip.days) && trip.days.some((d: { stops?: { k?: string }[] }) => d?.stops?.some(st => trip.done?.[st?.k ?? ''] !== 'pulado'))
  } catch { return false }
}
export const endRun = () => { const s = read(), pos = { ...s.pos }, at = { ...s.at }; if (s.run) { delete pos[s.run.src]; delete at[s.run.src] } write({ run: null, pos, at }) }

const label = (state: 'novo' | 'andando' | 'pausa') => (state === 'andando' ? 'Continuar o roteiro' : state === 'pausa' ? 'Retomar o roteiro' : 'Começar o roteiro')

/** O botão principal de qualquer roteiro, pronto ou feito por você: o mesmo, no mesmo lugar. */
export function StartButton({ source }: { source: RunSource }) {
  const navigate = useNavigate()
  const store = useRunStore()
  const state = placeIn(store, source) === undefined ? 'novo' : store.run?.src === source.src && !store.run.paused ? 'andando' : 'pausa'
  if (!source.days.some(d => d.stops.length)) return null
  return <button type="button" className="btn" onClick={() => { startRun(source); navigate('/andamento') }}><Icon name="play" />{label(state)}</button>
}

/** No Início: o atalho para o roteiro em andamento. */
export function RunGo() {
  const run = useRun()
  // Roteiro de uma viagem que já foi apagada: o atalho some.
  if (!runAlive(run)) return null
  return run ? <Go to="/andamento" icon="arrow" title={label(run.paused ? 'pausa' : 'andando')} text={`${run.paused ? 'Em pausa' : 'Em andamento'}: ${run.name}`} /> : null
}
