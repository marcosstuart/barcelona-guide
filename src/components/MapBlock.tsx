import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import LazyMap from './LazyMap'
import type { Line, Pin } from './MapView'
import { Section } from './Section'
import { Block8, Icon } from './ui'

export const googleMaps = (p: { lat: number; lng: number }) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`
export const appleMaps = (p: { lat: number; lng: number; name: string }) => `https://maps.apple.com/?ll=${p.lat},${p.lng}&q=${encodeURIComponent(p.name)}`

export type MapBlockProps = {
  label: string
  /** `note`: o que distingue o ponto (dia, opcional…) */
  pins: (Pin & { note?: string })[]
  lines?: Line[]
  legend?: { kind: 'walk' | 'ride' | 'opt'; text: string }[]
  note?: ReactNode
  /** Página de mapa do guia, já no lugar certo */
  seeOn?: string
  fitZoom?: number
  labelZoom?: number
  focusZoom?: number
  /** Muitos pontos juntos: agrupa-os até se aproximar */
  cluster?: 'page'
  /** Depois do mapa: o arquivo para o Google Maps */
  extra?: ReactNode
  /** Ponto pedido por outra parte da página; o objeto muda a cada pedido */
  ask?: { key: string } | null
}

/** Mapa único das fichas: mapa, legenda, lista numerada com Google e Apple Maps, "Ver no mapa". */
export function MapBlock({ label, pins, lines, legend, note, seeOn, extra, ask, ...zoom }: MapBlockProps) {
  const [picked, setPicked] = useState<string | null>(null)
  const [whole, setWhole] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  // Numa lista longa, o mapa pode ter ficado fora da tela.
  const show = (key: string) => { setPicked(key); box.current?.scrollIntoView({ block: 'nearest' }) }
  const all = () => { setPicked(null); setWhole(n => n + 1) }
  useEffect(() => { if (ask) setPicked(ask.key) }, [ask])
  return (
    <Section id="mapa" title="Mapa">
      <div className="mb-map" ref={box}><LazyMap label={label} pins={pins} lines={lines} selected={picked} onSelect={setPicked} recentre={whole} {...zoom} /></div>
      {pins.length > 1 && <p className="mb-all"><button type="button" onClick={all}>Ver todos no mapa</button></p>}
      {!!legend?.length && <p className="legend">{legend.map(l => <span key={l.text} className={`lg-${l.kind}`}>{l.text}</span>)}</p>}
      {note && <p className="fine mb-note">{note}</p>}
      <ol className="mb-list">
        {pins.map(p => (
          <li key={p.key} aria-current={picked === p.key || undefined}>
            <button type="button" onClick={() => show(p.key)} aria-label={`Mostrar ${p.name} no mapa`}><Block8 colour={p.tone === 'option' ? 'var(--sea)' : undefined}>{p.label}</Block8><span>{p.name}{p.note && <small>{p.note}</small>}</span></button>
            <span className="mb-links"><a href={googleMaps(p)} target="_blank" rel="noreferrer" aria-label={`${p.name} no Google Maps`}>Google Maps</a><a href={appleMaps(p)} target="_blank" rel="noreferrer" aria-label={`${p.name} no Apple Maps`}>Apple Maps</a></span>
          </li>
        ))}
      </ol>
      {seeOn && <p className="actions"><Link className="btn btn-quiet" to={seeOn}><Icon name="map" />Ver no mapa geral</Link></p>}
      {extra}
    </Section>
  )
}
