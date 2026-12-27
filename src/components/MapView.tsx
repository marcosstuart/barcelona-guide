import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import { iconPath } from './Icon'

export type Pin = { key: string; name: string; label: string; lat: number; lng: number; tone?: 'main' | 'option'; colour?: string }
export type Line = { points: [number, number][]; dashed?: boolean }

type Props = {
  pins: Pin[]
  lines?: Line[]
  selected?: string | null
  onSelect?: (key: string) => void
  /** Agrupa os pontos próximos; 'page' é o mapa no meio de uma página, que não prende a rolagem */
  cluster?: boolean | 'page'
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
  /** Percurso com pontos muito próximos: marcadores menores, afastados uns dos outros, com um ponto preto no lugar exato */
  spread?: boolean
  /** Onde a pessoa está, se ela pediu */
  me?: { lat: number; lng: number } | null
  /** O marcador "Casa", fora do agrupamento e da lista */
  home?: { lat: number; lng: number }
  onHome?: () => void
  label: string
}

/** Afasta, em pixels, os marcadores que ficariam uns por cima dos outros. */
function nudge(at: L.Point[], gap: number) {
  const now = at.map(p => p.clone())
  for (let turn = 0; turn < 60; turn++) {
    let moved = false
    for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
      const d = now[j].subtract(now[i]), far = Math.hypot(d.x, d.y)
      if (far >= gap - .5) continue
      const unit = far ? d.divideBy(far) : L.point(1, 0), push = unit.multiplyBy((gap - far) / 2)
      now[i] = now[i].subtract(push)
      now[j] = now[j].add(push)
      moved = true
    }
    if (!moved) break
  }
  return now.map((p, i) => p.subtract(at[i]))
}

const icon = (p: Pin, on: boolean, off?: L.Point) =>
  L.divIcon({
    className: '',
    // 40 px de área de toque em volta do marcador de 34 px.
    iconSize: [40, 40],
    // Sem deslocamento, ficam os valores do Leaflet: passar `undefined` apaga o padrão e derruba os rótulos.
    ...(off && { iconAnchor: [20 - off.x, 20 - off.y] as [number, number], tooltipAnchor: off }),
    html: `<span class="pin ${p.tone === 'option' ? 'pin-option' : ''} ${on ? 'pin-on' : ''}"${p.colour && !on ? ` style="background:${p.colour}"` : ''}>${p.label}</span>`,
  })

export default function MapView({ pins, lines, selected, onSelect, cluster, bottomInset = 0, recentre = 0, focusZoom = 15, fitZoom = 15, labelZoom = 16, preview, fitAll, spread, me, home, onHome, label }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const select = useRef(onSelect)
  select.current = onSelect
  const goHome = useRef(onHome)
  goHome.current = onHome
  const inset = useRef(bottomInset)
  inset.current = bottomInset
  const ready = useRef(false)
  const chosen = useRef(selected)
  chosen.current = selected
  const offs = useRef(new Map<string, L.Point>())
  /** A pessoa mexeu no mapa: não se reenquadra sozinho */
  const moved = useRef(false)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  const fit = (animate: boolean) => {
    if (!map.current || !pins.length) return
    map.current.fitBounds(L.latLngBounds(pins.filter(p => fitAll || p.tone !== 'option').map(p => [p.lat, p.lng])), {
      // No mapa de tela cheia há botões no alto.
      paddingTopLeft: [36, cluster === true && !preview ? 84 : 48], paddingBottomRight: [spread || cluster === 'page' ? 76 : 36, 36 + inset.current], maxZoom: fitZoom, animate: animate && !still && !spread,
    })
    // Afastar os marcadores pode empurrar algum para fora: recua até caberem todos, longe dos botões de zoom.
    const m = map.current, size = m.getSize()
    if (!spread || !size.x) return
    const out = () => pins.some(p => {
      const at = m.latLngToContainerPoint([p.lat, p.lng]).add(offs.current.get(p.key) ?? [0, 0])
      return (fitAll || p.tone !== 'option') && (at.x < 20 || at.x > size.x - 20 || at.y < 20 || at.y > size.y - 34 || (at.x > size.x - 70 && at.y < 110))
    })
    for (let n = 0; n < 12 && out(); n++) m.setZoom(m.getZoom() - .25, { animate: false })
  }

  /** Esconde os nomes que cairiam sobre outro nome, outro marcador ou fora do mapa; o do ponto escolhido vem primeiro. */
  const tidy = () => {
    const box = el.current
    if (!box) return
    const names = pins.flatMap(p => { const n = markers.current.get(p.key)?.getTooltip()?.getElement(); return n?.isConnected ? [{ key: p.key, n }] : [] })
    names.forEach(x => { x.n.style.visibility = ''; x.n.style.marginLeft = x.n.style.marginTop = '' })
    if (!box.classList.contains('map-labels')) return
    const dots = pins.flatMap(p => { const n = markers.current.get(p.key)?.getElement()?.querySelector('.pin'); return n?.isConnected ? [{ key: p.key, r: n.getBoundingClientRect() }] : [] })
    box.querySelectorAll('.pin-home, .pin-cluster').forEach(n => dots.push({ key: '', r: n.getBoundingClientRect() }))
    const edge = box.getBoundingClientRect()
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2
    const kept: DOMRect[] = []
    names.sort((a, b) => Number(b.key === chosen.current) - Number(a.key === chosen.current)).forEach(({ key, n }) => {
      const first = key === chosen.current
      const bad = (r: DOMRect) => r.right > edge.right || r.left < edge.left || kept.some(k => hit(k, r)) || dots.some(d => d.key !== key && hit(d.r, r))
      // À direita do ponto; sem espaço, à esquerda ou embaixo.
      const w = n.offsetWidth
      const free = [[0, 0], [-w - 46, 0], [-w / 2 - 23, 34]].find(([x, y]) => { n.style.marginLeft = x ? `${x}px` : ''; n.style.marginTop = y ? `${y - n.offsetHeight / 2 + 12}px` : ''; return !bad(n.getBoundingClientRect()) })
      if (!free) { n.style.marginLeft = n.style.marginTop = ''; if (!first) { n.style.visibility = 'hidden'; return } }
      const r = n.getBoundingClientRect()
      kept.push(r)
    })
  }

  useEffect(() => {
    // Mapa no meio de uma página (sem agrupamento): a roda do mouse e um dedo continuam rolando a página.
    const full = !preview && cluster === true
    const twoFingers = !preview && !full && matchMedia('(pointer: coarse)').matches
    el.current!.classList.toggle('map-two', twoFingers)
    const m = L.map(el.current!, { zoomControl: false, scrollWheelZoom: full, dragging: !preview && !twoFingers, touchZoom: !preview, doubleClickZoom: !preview, boxZoom: !preview, keyboard: !preview, minZoom: 7, zoomSnap: spread ? .25 : 1, fadeAnimation: !still, zoomAnimation: !still })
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
          maxClusterRadius: cluster === true && !preview ? 56 : 44, disableClusteringAtZoom: focusZoom, showCoverageOnHover: false, animate: false,
          iconCreateFunction: c => L.divIcon({ className: '', iconSize: [84, 40], html: `<span class="pin-cluster">${c.getChildCount()} lugares</span>` }),
        })
      : L.layerGroup()
    pins.forEach(p => {
      const mk = L.marker([p.lat, p.lng], { icon: icon(p, false), alt: p.name, title: '', keyboard: true })
      mk.bindTooltip(p.name, { direction: 'right', offset: [20, 0], permanent: true, className: 'pin-name' })
      mk.on('click', () => select.current?.(p.key))
      // O Leaflet não transforma Enter em clique.
      mk.on('keypress', e => { if ((e as L.LeafletKeyboardEvent).originalEvent.key === 'Enter') select.current?.(p.key) })
      mk.on('add', () => { const n = mk.getElement(); n?.setAttribute('aria-label', p.name) })
      markers.current.set(p.key, mk)
      target.addLayer(mk)
    })
    target.addTo(m)
    if (spread) {
      box.classList.add('map-spread')
      pins.forEach(p => L.circleMarker([p.lat, p.lng], { radius: 3.5, weight: 1.5, color: '#fff', fillColor: '#20242a', fillOpacity: 1, interactive: false }).addTo(m))
      // Risco fino entre o ponto exato e o marcador afastado, por baixo dos marcadores.
      const leads = L.layerGroup().addTo(m)
      m.on('zoomend', () => {
        leads.clearLayers()
        nudge(pins.map(p => m.project([p.lat, p.lng])), 31).forEach((d, i) => {
          const at = L.latLng(pins[i].lat, pins[i].lng)
          if (Math.hypot(d.x, d.y) > 12) leads.addLayer(L.polyline([at, m.unproject(m.project(at).add(d))], { color: '#20242a', weight: 1.5, opacity: .8, interactive: false }))
          offs.current.set(pins[i].key, d)
          markers.current.get(pins[i].key)?.setIcon(icon(pins[i], pins[i].key === chosen.current, d)).getElement()?.setAttribute('aria-label', pins[i].name)
        })
      })
    }
    fit(false)
    tidy()
    m.on('zoomend moveend', () => requestAnimationFrame(tidy))
    // O mapa pode nascer antes de ter o tamanho final: enquanto ninguém mexeu nele, volta a enquadrar tudo.
    m.on('dragstart', () => { moved.current = true })
    const hands = () => { moved.current = true }
    box.addEventListener('pointerdown', hands)
    box.addEventListener('keydown', hands)
    const ro = new ResizeObserver(() => { m.invalidateSize(); if (!moved.current && !chosen.current) fit(false) })
    ro.observe(el.current!)
    return () => { ro.disconnect(); box.removeEventListener('pointerdown', hands); box.removeEventListener('keydown', hands); moved.current = false; m.remove(); markers.current.clear(); map.current = null; ready.current = false }
    // O mapa é recriado quando muda o conjunto de pontos (o componente recebe uma key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const m = map.current
    if (!m || !home) return
    const mk = L.marker([home.lat, home.lng], {
      icon: L.divIcon({ className: '', iconSize: [40, 40], html: `<span class="pin-home"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath('home')}" /></svg></span>` }),
      alt: 'Casa', title: 'Casa', keyboard: true, zIndexOffset: 500,
    }).on('click', () => goHome.current?.())
      .on('keypress', e => { if ((e as L.LeafletKeyboardEvent).originalEvent.key === 'Enter') goHome.current?.() })
      .addTo(m)
    mk.getElement()?.setAttribute('aria-label', 'Casa')
    requestAnimationFrame(tidy)
    return () => { mk.remove() }
  }, [home]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (recentre) { moved.current = false; fit(true) } }, [recentre]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current
    if (!m) return
    pins.forEach(p => {
      const mk = markers.current.get(p.key)!
      mk.setIcon(icon(p, p.key === selected, offs.current.get(p.key)))
      mk.setZIndexOffset(p.key === selected ? 1000 : 0)
      mk.getElement()?.setAttribute('aria-label', p.name)
    })
    requestAnimationFrame(tidy)
    // Ao abrir já com um lugar escolhido, posiciona sem animação.
    const first = !ready.current
    ready.current = true
    const p = pins.find(x => x.key === selected)
    if (!p) return
    const z = Math.max(m.getZoom(), focusZoom)
    const c = m.unproject(m.project([p.lat, p.lng], z).add([0, inset.current / 2]), z)
    m.setView(c, z, { animate: !still && !first })
  }, [selected]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current
    if (!m || !me) return
    const dot = L.circleMarker([me.lat, me.lng], { radius: 9, weight: 3, color: '#fff', fillColor: '#174a63', fillOpacity: 1 }).bindTooltip('Você está aqui', { permanent: true, direction: 'top', offset: [0, -8], className: 'pin-name pin-me' }).addTo(m)
    moved.current = true
    const z = Math.max(m.getZoom(), focusZoom - 1)
    m.setView(m.unproject(m.project([me.lat, me.lng], z).add([0, inset.current / 2]), z), z, { animate: !still })
    return () => { dot.remove() }
  }, [me]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="map" role="region" aria-label={label} />
}
