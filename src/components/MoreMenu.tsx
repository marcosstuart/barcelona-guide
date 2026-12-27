import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Icon } from './Icon'

const groups: { title: string; links: [to: string, label: string][] }[] = [
  { title: 'Ver', links: [['/lugares', 'Lugares de Barcelona'], ['/museus', 'Museus'], ['/festas', 'Festas'], ['/roteiros', 'Roteiros prontos']] },
  { title: 'Sair de Barcelona', links: [['/passeios', 'Passeios de um dia'], ['/catalunha', 'Catalunha'], ['/fora', 'Fora de Barcelona']] },
  { title: 'Para hoje', links: [['/hoje', 'O que fazer hoje'], ['/agenda', 'Agenda da cidade'], ['/perto', 'Perto']] },
  { title: 'Suas marcas', links: [['/ja-vi', 'Já vi'], ['/favoritos', 'Favoritos']] },
  { title: 'Prático', links: [['/chegar', 'Do aeroporto a casa'], ['/dicas', 'Dicas práticas']] },
]

/** O botão "Mais" do topo: o que não cabe na barra, a um toque. No celular, um painel entre o topo e a barra de baixo, que continua livre. */
export function MoreMenu() {
  const { pathname, key } = useLocation()
  const path = pathname.replace(/\/+$/, '')
  const [open, setOpen] = useState(false)
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const close = () => { setOpen(false); button.current?.focus() }
  // Qualquer navegação fecha; o foco segue para a página nova (useScroll).
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])
  return (
    <div className="more" onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" className="more-btn" ref={button} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'list'} /><span>Mais</span>
      </button>
      {open && (
        <>
          <div className="more-back" aria-hidden="true" onClick={close} />
          {/* Não é <nav>: os estilos da barra do topo pegam todo <nav> dali. */}
          <div className="more-panel" id={id} role="navigation" aria-label="Mais páginas">
            {groups.map((g, i) => (
              <div key={g.title} role="group" aria-labelledby={`${id}-${i}`}>
                <p id={`${id}-${i}`}>{g.title}</p>
                <ul>{g.links.map(([to, label]) => <li key={to}><Link to={to} aria-current={path === to ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
