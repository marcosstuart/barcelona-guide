import { useEffect, useState } from 'react'
import { Icon } from './Icon'

/** Nas páginas longas, volta ao índice da ficha ou, onde não há índice, ao topo. */
export function BackToTop({ path }: { path: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    // Sempre à mão depois da primeira tela.
    const check = () => setOn(scrollY > innerHeight)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [path])
  if (!on) return null
  const go = () => {
    const index = document.getElementById('indice')
    if (index) index.scrollIntoView()
    else scrollTo(0, 0)
    ;(index ?? document.getElementById('conteudo'))?.focus({ preventScroll: true })
  }
  return <button type="button" className="to-top" onClick={go} aria-label="Voltar ao início da página"><Icon name="up" /></button>
}
