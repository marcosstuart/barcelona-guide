export type Block = { p?: string; list?: string[] }
export type CategoryId = 'icones' | 'centro' | 'parques' | 'montjuic' | 'outros'
export type ThemeId = 'arquitetura' | 'historia' | 'bairros' | 'parques' | 'mirantes' | 'cultura' | 'gastronomia' | 'desporto'

export type Place = {
  id: string
  name: string
  lat: number
  lng: number
  /** Preenchido quando o ponto representa uma área e não um edifício. */
  areaNote?: string
  priceTag: string
  description: string[]
  cost: Block[]
  booking: Block[]
  see: string[]
  history: string[]
  website?: string
  nearby: string[]
}

export type Attraction = Place & { n: number; category: CategoryId; themes: ThemeId[] }

export type Photo = {
  id: string
  /** id da atração a que pertence, ou "home" */
  place: string
  role: 'hero' | 'gallery'
  /** caminho relativo a public/, sem extensão: existem <file>.jpg (1600px) e <file>-800.jpg */
  file: string
  width: number
  height: number
  alt: string
  caption: string
  title: string
  author: string
  license: string
  licenseUrl: string
  source: string
}
