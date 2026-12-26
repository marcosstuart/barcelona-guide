import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Leva à âncora, abrindo o item recolhido em que ela estiver, e põe ali o foco do teclado. */
function goTo(hash: string) {
  let id = hash.slice(1)
  try { id = decodeURIComponent(id) } catch { /* âncora mal escrita: usa como veio */ }
  const el = document.getElementById(id)
  if (!el) return false
  const fold = el.querySelector<HTMLDetailsElement>(':scope > details') ?? el.closest('details')
  if (fold) fold.open = true
  el.scrollIntoView()
  const target = fold?.querySelector('summary') ?? el
  target.focus({ preventScroll: true })
  return true
}

/** Posição e itens abertos ("1") ou recolhidos ("0") de cada página visitada. */
type State = { y: number; open: string }
const KEY = 'barcelona-guide-posicao'
const folds = () => [...document.querySelectorAll<HTMLDetailsElement>('#conteudo details')]
const state = (): State => ({ y: scrollY, open: folds().map(d => (d.open ? 1 : 0)).join('') })
const load = (): Record<string, State> => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') } catch { return {} } }

/** Rolagem e foco ao navegar: topo na página nova, âncora quando há, e a posição de antes ao voltar ou recarregar. `page` muda quando a página é outra. */
export function useScroll(page: string) {
  const { key, hash } = useLocation()
  const type = useNavigationType()
  const at = useRef<Record<string, State>>({})
  const first = useRef(true)
  const last = useRef('')
  const restoring = useRef(false)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    at.current = load()
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(at.current).slice(-60)))) } catch { /* sem armazenamento: só não restaura */ } }
    addEventListener('pagehide', save)
    return () => removeEventListener('pagehide', save)
  }, [])

  useEffect(() => {
    const entry = first.current
    first.current = false
    // Mexer num filtro troca o endereço e tira a âncora: a página é a mesma e fica onde está.
    const same = last.current === page
    last.current = page
    if (!entry && same && !hash && type === 'REPLACE') return
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const back = entry ? nav?.type === 'reload' || nav?.type === 'back_forward' : type === 'POP'
    const old = back ? at.current[page + key] : undefined
    if (!entry && !hash && type !== 'POP' && document.activeElement?.tagName !== 'INPUT') document.getElementById('conteudo')?.focus({ preventScroll: true })
    if (entry && old === undefined && !hash) return
    const go = () => {
      if (old === undefined) return hash ? goTo(hash) : (scrollTo(0, 0), true)
      const list = folds()
      // Os itens podem ainda não ter chegado: sem todos eles, a altura da página é outra.
      if (list.length !== old.open.length) return false
      list.forEach((d, i) => { d.open = old.open[i] === '1' })
      scrollTo(0, old.y)
      return Math.abs(scrollY - old.y) < 2
    }
    restoring.current = false
    if (go()) return
    restoring.current = old !== undefined
    // O conteúdo pode ainda estar carregando: tenta de novo por até 3 s, ou até a pessoa mexer na página.
    let tries = 0
    const stop = () => { restoring.current = false; clearInterval(timer); events.forEach(e => removeEventListener(e, stop)) }
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    const timer = setInterval(() => { if (go() || ++tries > 30) stop() }, 100)
    events.forEach(e => addEventListener(e, stop, { passive: true }))
    return stop
    // Clicar de novo na mesma âncora também leva até ela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, hash, hash && key])

  useEffect(() => {
    // Enquanto a página volta ao que era, não grava por cima.
    const keep = () => { if (!restoring.current) at.current[page + key] = state() }
    addEventListener('scroll', keep, { passive: true })
    // "toggle" não sobe pela página: só se ouve na captura.
    addEventListener('toggle', keep, true)
    return () => { removeEventListener('scroll', keep); removeEventListener('toggle', keep, true) }
  }, [page, key])
}

/** Ao imprimir, os itens recolhidos saem abertos; depois voltam ao que eram. */
export function useOpenForPrint() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = []
    const open = () => { opened = [...document.querySelectorAll<HTMLDetailsElement>('main details:not([open])')]; opened.forEach(d => { d.open = true; d.querySelectorAll('img').forEach(i => { i.loading = 'eager' }) }) }
    const close = () => { opened.forEach(d => { d.open = false }); opened = [] }
    addEventListener('beforeprint', open)
    addEventListener('afterprint', close)
    return () => { removeEventListener('beforeprint', open); removeEventListener('afterprint', close) }
  }, [])
}
