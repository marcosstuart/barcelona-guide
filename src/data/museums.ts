/** Os museus de Barcelona (museums.json) e as fotos deles (photos-museums.json). */
import data from './museums.json'
import photosJson from './photos-museums.json'
import type { State } from '../planner/types'
import type { Photo } from './types'

export type Source = { name: string; url: string }
export type Museum = {
  id: string; name: string; type: string; area: string; address: string
  /** Zona, para juntar museus no mesmo dia */
  zone: string
  text: string[]; look: string[]
  /** Para quem vale a pena: opinião, recomendação do guia */
  tip: string
  /** Recomendação do guia */
  visit: string
  price: { text: string; adult: number; source: Source }
  hours: { text: string; source: Source }
  free: { text: string; firstSunday: boolean; sunday15: boolean }
  booking: string; metro: string
  /** Estado de cada dado, com as mesmas palavras das fichas */
  states: Record<'price' | 'hours' | 'free' | 'booking', State>
  lat: number; lng: number; coordSource: string; website: string; kids: boolean
  sources: Source[]
  guide?: { to: string; label: string }[]
  note?: string
  /** Fechado temporariamente: o aviso aparece já na linha recolhida */
  closed?: string
}

export const consulted = data.consulted.split('-').reverse().join('/')
export const museums = data.museums as Museum[]
export const museumTypes: Record<string, string> = { arte: 'Arte', historia: 'História', ciencia: 'Ciência', mar: 'Mar', design: 'Design', musica: 'Música', cultura: 'Centros culturais', esporte: 'Futebol', sabores: 'Chocolate' }
/** Zonas na ordem da lista "por bairro". A nota é recomendação do guia. */
export const museumZones: { id: string; title: string; note: string }[] = [
  { id: 'centro', title: 'Barri Gòtic, El Born e Barceloneta', note: 'Ficam perto uns dos outros: dá para juntar dois no mesmo dia, a pé.' },
  { id: 'raval', title: 'El Raval e porto', note: 'O MACBA e o CCCB são vizinhos. O Marítim fica na outra ponta do bairro, junto ao porto.' },
  { id: 'montjuic', title: 'Montjuïc e Plaça d’Espanya', note: 'Dá para juntar dois no mesmo dia, contando com as subidas.' },
  { id: 'eixample', title: 'Eixample', note: 'Os dois ficam a poucos quarteirões do Passeig de Gràcia.' },
  { id: 'leste', title: 'Glòries, Poblenou e Fòrum', note: 'O Disseny e o de la Música ficam a poucos minutos um do outro. O Museu Blau é mais longe, junto ao mar.' },
  { id: 'alta', title: 'Zona alta e Les Corts', note: 'São longe do centro e uns dos outros: escolha um por dia.' },
]
export const museumPhotos = photosJson as Photo[]
export const museumPhoto = (id: string) => museumPhotos.find(p => p.id === `museum-${id}`)
