import { accessText } from './data/access'
import { beyond, regionCategories, type BeyondPlace } from './data/beyond'

export type Fact = { text: string; source: string; state?: 'confirmado' | 'estimado' } | null
export type Verified = {
  transport: Fact
  needsCar: 'não' | 'recomendado' | 'sim'
  season: Fact
  price: Fact
  hours: Fact
  booking: Fact
  pending: string[]
}

const files = import.meta.glob<{ default: Record<string, Verified> }>('./data/verified/*.json', { eager: true })
const verified: Record<string, Verified> = Object.assign({}, ...Object.values(files).map(f => f.default))

export const verifiedOf = (id: string): Verified | undefined => verified[id]
export const categoryOf = (p: BeyondPlace) => regionCategories.find(c => c.id === p.categories[0])!
export const inCategory = (id: string) => beyond.filter(b => b.categories.some(c => c === id))
export const isFestival = (p: BeyondPlace) => p.categories.includes('festas')

export const carLabel = (p: BeyondPlace) => accessText(p.id)
