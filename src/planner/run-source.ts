import { findPlace } from '../places'
import type { RunSource } from '../run'
import { baseOf, placeOf } from './engine'
import { tripUrl } from './store'
import type { Trip } from './types'

/** A viagem feita por você, no formato do roteiro em andamento: as paradas de cada dia, na ordem, com a ficha do guia quando há. */
export function tripSource(trip: Trip): RunSource {
  return {
    src: `viagem/${trip.id}`, name: trip.name, back: tripUrl(trip.id),
    days: trip.days.map(d => ({
      title: '',
      sleep: d.sleep && d.sleep !== 'barcelona' ? baseOf(d.sleep).nome : undefined,
      stops: d.stops.flatMap(s => {
        const p = placeOf(s.p)
        if (!p) return []
        const id = p.url.split(/[?#]/)[0].split('/').filter(Boolean).pop()
        const name = p.nome.split(' — ')[0]
        return [id && findPlace(id) ? { id, name } : { name, url: p.url || undefined }]
      }),
    })),
  }
}
