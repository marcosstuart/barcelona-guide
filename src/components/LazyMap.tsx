import { Component, Suspense, lazy, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'

const MapView = lazy(() => import('./MapView'))

class MapGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? <p className="map-off">O mapa não carregou. Verifique a conexão e recarregue a página.</p> : this.props.children)
}

const wait = <p className="map-wait" role="status">Carregando o mapa…</p>

/** O mapa e a biblioteca de mapas só carregam quando ele está prestes a aparecer na tela. */
export default function LazyMap(props: ComponentProps<typeof MapView>) {
  const el = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: '500px' })
    io.observe(el.current!)
    return () => io.disconnect()
  }, [])
  return <div ref={el} className="map-slot">{!near ? wait : <MapGuard><Suspense fallback={wait}><MapView {...props} /></Suspense></MapGuard>}</div>
}
