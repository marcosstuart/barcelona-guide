import { Component, Suspense, lazy, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'

const MapView = lazy(() => import('./MapView'))

class MapGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? <p className="map-off">O mapa não carregou. Verifique a conexão e recarregue a página.</p> : this.props.children)
}

const wait = <p className="map-wait" role="status">Carregando o mapa…</p>

/**
 * O mapa e a biblioteca de mapas só carregam a pedido: pelo botão "Ver mapa" ou por um toque que peça um ponto.
 * Antes disso, nenhuma imagem é pedida ao OpenStreetMap. `auto` é só das páginas de mapa, que existem para mostrá-lo.
 */
export default function LazyMap({ auto, redraw, ...props }: ComponentProps<typeof MapView> & { auto?: boolean; /** Muda quando o desenho é outro: refaz o mapa já aberto, sem voltar ao botão */ redraw?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const [asked, setAsked] = useState(false)
  const wanted = props.selected != null || !!props.recentre
  useEffect(() => { if (auto || wanted) setAsked(true) }, [auto, wanted])
  return (
    <div ref={el} className="map-slot" tabIndex={-1}>
      {asked ? <MapGuard key={redraw}><Suspense fallback={wait}><MapView key={redraw} {...props} /></Suspense></MapGuard> : auto ? wait : (
        <div className="map-ask">
          <p>{props.label}</p>
          <button type="button" className="btn" onClick={() => { setAsked(true); el.current?.focus({ preventScroll: true }) }}>Ver mapa</button>
          <p className="fine">As imagens vêm do OpenStreetMap, só depois do toque.</p>
        </div>
      )}
    </div>
  )
}
