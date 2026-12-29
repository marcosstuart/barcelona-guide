import { dayTrips } from '../data/day-trips'
import { trips } from '../data/trips'
import { findPlace } from '../places'
import type { RunSource, RunStop } from '../run'
import { baseOf, placeOf } from './engine'
import { tripUrl } from './store'
import type { Trip } from './types'

/** A viagem feita por você, no formato do roteiro em andamento: as paradas de cada dia, na ordem, com a ficha do guia quando há. */
const join = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0])
const marks = new WeakMap<object, Set<string>>()
const seen = (day: object, id: string) => { const set = marks.get(day) ?? new Set<string>(); marks.set(day, set); if (set.has(id)) return true; set.add(id); return false }

export function tripSource(trip: Trip): RunSource {
  for (const d of trip.days) marks.delete(d)
  return {
    src: `viagem/${trip.id}`, name: trip.name, back: tripUrl(trip.id),
    days: trip.days.map(d => ({
      title: '',
      sleep: d.sleep && d.sleep !== 'barcelona' ? baseOf(d.sleep).nome : undefined,
      out: d.stops.filter(s => trip.done?.[s.k] === 'pulado').map(s => s.k),
      // «Pular» tira a parada do roteiro; «Já visitei» deixa-a, marcada como vista.
      stops: d.stops.filter(s => trip.done?.[s.k] !== 'pulado').flatMap((s): RunStop[] => {
        const done = trip.done?.[s.k] === 'feito' ? { done: true as const } : {}
        const p = placeOf(s.p)
        if (!p) return []
        // Só é ficha do guia o endereço de uma ficha (/lugar/x ou /catalunha/x). Um lugar que mora dentro de um passeio ou de outra página não abre a ficha alheia.
        const id = p.url.match(/^\/(?:lugar|catalunha)\/([^/?#]+)$/)?.[1]
        const name = p.nome.split(' — ')[0], at: [number, number] = [p.lat, p.lng]
        // Dois lugares do planejador com a mesma ficha (Peratallada e Pals, por exemplo) são uma parada só, com o nome da ficha.
        if (id && findPlace(id)) { const group = d.stops.filter(x => trip.done?.[x.k] !== 'pulado' && placeOf(x.p)?.url === p.url); return seen(d, id) ? [] : [{ ...(group.every(x => trip.done?.[x.k] === 'feito') ? { done: true as const } : {}), uid: group.map(x => x.k).join(','), id, name: join(group.map(x => placeOf(x.p)).filter(x => x?.url === p.url).map(x => x!.nome.split(' — ')[0])) }] }
        if (p.museu) return [{ ...done, uid: s.k, museu: p.museu, name, url: p.url, at }]
        // Lugar que o guia trata dentro de um passeio ou de um roteiro: fica dito qual, com o resumo dele.
        const [, kind, pid] = p.url.match(/^\/(passeios|roteiros)\/([^/?#]+)$/) ?? [], home = kind === 'passeios' ? dayTrips.find(x => x.id === pid) : kind === 'roteiros' ? trips.find(x => x.id === pid) : undefined
        const text = home ? `O guia fala deste lugar no ${kind === 'passeios' ? 'passeio' : 'roteiro'} «${home.title}». ${home.summary}` : undefined
        return [{ ...done, uid: s.k, name, url: p.url || undefined, at, text, facts: [p.preco.texto, p.res?.detalhe].filter((x): x is string => !!x) }]
      }),
    })),
  }
}
