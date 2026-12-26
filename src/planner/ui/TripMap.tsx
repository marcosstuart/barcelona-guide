import { Component, Suspense, lazy, type ReactNode } from 'react'
import type { Line, Pin } from '../../components/MapView'
import type { PlanDay } from '../types'
import { visitsOf } from './common'

const MapView = lazy(() => import('../../components/MapView'))

export const dayColours = ['#a83f24', '#174a63', '#4c6b2f', '#7a3e78', '#8a5a00', '#1f6f6a', '#5a4a3a']

class MapGuard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <p className="fine">Não foi possível mostrar o mapa. Sem internet ele não carrega; a programação ao lado continua valendo.</p> : this.props.children }
}

const ok = (p: { lat: number; lng: number }) => Number.isFinite(p.lat) && Number.isFinite(p.lng)

/** Sem `day`: visão geral com todas as paradas, uma cor por dia. */
export default function TripMap({ days, day, selected, onSelect }: { days: PlanDay[]; day?: PlanDay; selected: string | null; onSelect: (k: string) => void }) {
  const pins: Pin[] = []
  const lines: Line[] = []
  if (day) {
    const visits = visitsOf(day)
    visits.forEach((v, i) => { if (ok(v.place)) pins.push({ key: v.stop.k, name: v.place.nome, label: String(i + 1), lat: v.place.lat, lng: v.place.lng }) })
    const same = day.from.id === day.to.id
    if (ok(day.from)) pins.push({ key: 'base-from', name: `${same ? 'Saída e pernoite' : 'Saída'}: ${day.from.nome}`, label: same ? 'SD' : 'S', lat: day.from.lat, lng: day.from.lng, tone: 'option' })
    if (!same && ok(day.to)) pins.push({ key: 'base-to', name: `Pernoite: ${day.to.nome}`, label: 'D', lat: day.to.lat, lng: day.to.lng, tone: 'option' })
    if (visits.length) lines.push({ points: [day.from, ...visits.map(v => v.place), day.to].filter(ok).map(p => [p.lat, p.lng]), dashed: true })
  } else {
    days.forEach(d => visitsOf(d).forEach(v => { if (ok(v.place)) pins.push({ key: v.stop.k, name: v.place.nome, label: String(d.i + 1), lat: v.place.lat, lng: v.place.lng, colour: dayColours[d.i % dayColours.length] }) }))
  }
  if (!pins.length) return <p className="fine mv-nomap">Sem paradas para mostrar no mapa.</p>
  const key = JSON.stringify([pins.map(p => [p.key, p.label, p.lat, p.lng]), lines])
  return (
    <div className="mv-map">
      <div className="mv-map-box">
        <MapGuard key={key}>
          <Suspense fallback={<p className="loading">Carregando o mapa…</p>}>
            <MapView key={key} label={day ? `Mapa do dia ${day.i + 1}` : 'Mapa da viagem'} pins={pins} lines={lines} selected={selected} onSelect={onSelect} fitAll labelZoom={14} />
          </Suspense>
        </MapGuard>
      </div>
      <p className="mv-map-note">{day ? 'Números na ordem das visitas; S é a saída, D é onde se dorme. Linhas retas, só para orientar.' : 'O número e a cor indicam o dia.'}</p>
    </div>
  )
}
