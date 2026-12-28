import { useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { Go } from './components/Shortcuts'
import { Icon } from './components/Icon'

/** Uma parada: `id` é a ficha do guia (lugar ou destino); sem ficha, fica só o nome e, se houver, o endereço da página. */
export type RunStop = { id?: string; name: string; url?: string }
export type RunDay = { title: string; stops: RunStop[]; /** Onde se dorme quando a noite é fora de casa: só o nome da zona */ sleep?: string }
/** O que se segue: um roteiro pronto ("roteiro/id", "dias") ou feito por você ("viagem/id"). */
export type RunSource = { src: string; name: string; /** página do roteiro, para voltar a ela */ back: string; days: RunDay[] }
export type Run = RunSource & { pos: number; paused?: boolean }
type Store = { run: Run | null; /** onde se parou em cada roteiro já começado */ pos: Record<string, number> }

const KEY = 'guia-andamento', EVENT = 'guia-andamento'
const empty: Store = { run: null, pos: {} }
let cache: Store = empty, raw: string | null | undefined
function read(): Store {
  let text: string | null = null
  try { text = localStorage.getItem(KEY) } catch { /* sem armazenamento: nada em andamento */ }
  if (text === raw) return cache
  raw = text
  try { const v = text && JSON.parse(text); cache = v && typeof v === 'object' ? { run: v.run ?? null, pos: v.pos ?? {} } : empty } catch { cache = empty }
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

/** Começa, ou retoma do ponto em que se parou. Um roteiro em andamento de cada vez: o anterior fica guardado em pausa. */
export function startRun(source: RunSource) {
  const s = read(), pos = { ...s.pos }
  if (s.run) pos[s.run.src] = s.run.pos
  write({ run: { ...source, pos: pos[source.src] ?? 0, paused: false }, pos })
}
export const updateRun = (change: Partial<Run>) => { const s = read(); if (s.run) write({ run: { ...s.run, ...change }, pos: { ...s.pos, [s.run.src]: change.pos ?? s.run.pos } }) }
export const endRun = () => { const s = read(), pos = { ...s.pos }; if (s.run) delete pos[s.run.src]; write({ run: null, pos }) }

const label = (state: 'novo' | 'andando' | 'pausa') => (state === 'andando' ? 'Continuar o roteiro' : state === 'pausa' ? 'Retomar o roteiro' : 'Começar o roteiro')

/** O botão principal de qualquer roteiro, pronto ou feito por você: o mesmo, no mesmo lugar. */
export function StartButton({ source }: { source: RunSource }) {
  const navigate = useNavigate()
  const { run, pos } = useRunStore()
  const state = run?.src === source.src ? (run.paused ? 'pausa' : 'andando') : source.src in pos ? 'pausa' : 'novo'
  if (!source.days.some(d => d.stops.length)) return null
  return <button type="button" className="btn" onClick={() => { startRun(source); navigate('/andamento') }}><Icon name="arrow" />{label(state)}</button>
}

/** No Início: o atalho para o roteiro em andamento. */
export function RunGo() {
  const run = useRun()
  return run ? <Go to="/andamento" icon="arrow" title={label(run.paused ? 'pausa' : 'andando')} text={`${run.paused ? 'Em pausa' : 'Em andamento'}: ${run.name}`} /> : null
}
