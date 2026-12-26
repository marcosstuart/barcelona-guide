import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'

export type Pin = { key: string; name: string; label: string; lat: number; lng: number; tone?: 'main' | 'option'; colour?: string }
export type Line = { points: [number, number][]; dashed?: boolean }

type Props = {
  pins: Pin[]
  lines?: Line[]
  selected?: string | null
  onSelect?: (key: string) => void
  cluster?: boolean
  /** Espaço ocupado em baixo por um painel, em px */
  bottomInset?: number
  /** Incrementar para voltar ao enquadramento inicial */
  recentre?: number
  /** Zoom ao escolher um ponto e a partir do qual surgem os nomes */
  focusZoom?: number
  /** Zoom máximo do enquadramento inicial */
  fitZoom?: number
  labelZoom?: number
  /** Vista fixa, sem arrastar nem zoom: não prende a rolagem da página */
  preview?: boolean
  /** Enquadrar todos os pontos, incluindo os de tom 'option' */
  fitAll?: boolean
  label: string
}

const icon = (p: Pin, on: boolean) =>
  L.divIcon({
    className: '',
    // 40 px de área de toque em volta do marcador de 34 px.
    iconSize: [40, 40],
    html: `<span class="pin ${p.tone === 'option' ? 'pin-option' : ''} ${on ? 'pin-on' : ''}"${p.colour && !on ? ` style="background:${p.colour}"` : ''}>${p.label}</span>`,
  })

export default function MapView({ pins, lines, selected, onSelect, cluster, bottomInset = 0, recentre = 0, focusZoom = 15, fitZoom = 15, labelZoom = 16, preview, fitAll, label }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const select = useRef(onSelect)
  select.current = onSelect
  const inset = useRef(bottomInset)
  inset.current = bottomInset
  const ready = useRef(false)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  const fit = (animate: boolean) => {
    if (!map.current || !pins.length) return
    map.current.fitBounds(L.latLngBounds(pins.filter(p => fitAll || p.tone !== 'option').map(p => [p.lat, p.lng])), {
      paddingTopLeft: [36, 48], paddingBottomRight: [36, 36 + inset.current], maxZoom: fitZoom, animate: animate && !still,
    })
  }

  useEffect(() => {
    // Mapa no meio de uma página (sem agrupamento): a roda do mouse e um dedo continuam rolando a página.
    const full = !preview && !!cluster
    const twoFingers = !preview && !cluster && matchMedia('(pointer: coarse)').matches
    el.current!.classList.toggle('map-two', twoFingers)
    const m = L.map(el.current!, { zoomControl: false, scrollWheelZoom: full, dragging: !preview && !twoFingers, touchZoom: !preview, doubleClickZoom: !preview, boxZoom: !preview, keyboard: !preview, minZoom: 7, fadeAnimation: !still, zoomAnimation: !still })
    map.current = m
    m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
    if (!preview) L.control.zoom({ position: 'topright', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(m)
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
    // O aviso sai com o primeiro pedaço do mapa, ou quando se vê que ele não vem.
    const box = el.current!, shown = () => box.classList.remove('map-loading')
    box.classList.add('map-loading')
    tiles.once('tileload', shown).once('tileerror', shown).addTo(m)
    m.on('zoomend', () => el.current?.classList.toggle('map-labels', m.getZoom() >= labelZoom))
    lines?.forEach(l => L.polyline(l.points, { color: l.dashed ? '#1d5673' : '#b4472a', weight: l.dashed ? 2.5 : 4, opacity: l.dashed ? 0.7 : 0.9, dashArray: l.dashed ? '2 9' : undefined }).addTo(m))
    const target: L.LayerGroup = cluster
      ? L.markerClusterGroup({
          maxClusterRadius: 44, disableClusteringAtZoom: focusZoom, showCoverageOnHover: false, animate: false,
          iconCreateFunction: c => L.divIcon({ className: '', iconSize: [84, 40], html: `<span class="pin-cluster">${c.getChildCount()} lugares</span>` }),
        })
      : L.layerGroup()
    pins.forEach(p => {
      const mk = L.marker([p.lat, p.lng], { icon: icon(p, false), alt: p.name, title: '', keyboard: true })
      mk.bindTooltip(p.name, { direction: 'right', offset: [20, 0], permanent: true, className: 'pin-name' })
      mk.on('click', () => select.current?.(p.key))
      mk.on('add', () => { const n = mk.getElement(); n?.setAttribute('aria-label', p.name) })
      markers.current.set(p.key, mk)
      target.addLayer(mk)
    })
    target.addTo(m)
    fit(false)
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current!)
    return () => { ro.disconnect(); m.remove(); markers.current.clear(); map.current = null; ready.current = false }
    // O mapa é recriado quando muda o conjunto de pontos (o componente recebe uma key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { if (recentre) fit(true) }, [recentre]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current
    if (!m) return
    pins.forEach(p => {
      const mk = markers.current.get(p.key)!
      mk.setIcon(icon(p, p.key === selected))
      mk.setZIndexOffset(p.key === selected ? 1000 : 0)
      mk.getElement()?.setAttribute('aria-label', p.name)
    })
    // Ao abrir já com um lugar escolhido, posiciona sem animação.
    const first = !ready.current
    ready.current = true
    const p = pins.find(x => x.key === selected)
    if (!p) return
    const z = Math.max(m.getZoom(), focusZoom)
    const c = m.unproject(m.project([p.lat, p.lng], z).add([0, inset.current / 2]), z)
    m.setView(c, z, { animate: !still && !first })
  }, [selected]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="map" role="region" aria-label={label} />
}
