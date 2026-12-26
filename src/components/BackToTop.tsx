import { useEffect, useState } from 'react'
import { Icon } from './Icon'

/** Nas páginas longas, volta ao índice da ficha ou, onde não há índice, ao topo. */
export function BackToTop({ path }: { path: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    // No computador há margem livre e a seta fica sempre à mão depois da primeira tela.
    // No celular ela cairia sobre o texto: só aparece quando a pessoa rola para cima, e some ao voltar a descer.
    const wide = matchMedia('(min-width: 1024px)')
    let last = scrollY
    const check = () => {
      const y = scrollY, far = y > innerHeight
      if (wide.matches) setOn(far)
      else if (!far) setOn(false)
      else if (y < last - 8) setOn(true)
      else if (y > last + 8) setOn(false)
      if (Math.abs(y - last) > 8) last = y
    }
    setOn(wide.matches && scrollY > innerHeight)
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [path])
  if (!on) return null
  const go = () => {
    const shown = document.getElementById('indice')
    const index = shown?.offsetParent ? shown : null // no computador a barra da esquerda faz de índice, e este fica oculto
    if (index) index.scrollIntoView()
    else scrollTo(0, 0)
    ;(index ?? document.getElementById('conteudo'))?.focus({ preventScroll: true })
  }
  return <button type="button" className="to-top" onClick={go} aria-label="Voltar ao início da página"><Icon name="up" /></button>
}
