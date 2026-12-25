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
  /** Quando o "perto" aponta para uma ficha que junta vários lugares: qual deles fica perto. */
  nearbyNote?: Record<string, string>
}

export type Attraction = Place & { n: number; category: CategoryId; themes: ThemeId[] }

export type Photo = {
  id: string
  /** id da atração a que pertence, ou "home" */
  place: string
  /** 'sight' = foto de um item de "O que ver"; não entra na galeria da ficha. */
  role: 'hero' | 'gallery' | 'sight'
  /** caminho relativo a public/, sem extensão: existem <file>.jpg (1600px) e <file>-800.jpg (em 'sight': 1000px e <file>-400.jpg) */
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

/** Detalhe de um item de "O que ver" (src/data/sights/<ficha>.json). */
export type Sight = {
  /** índice do item em place.see */
  see: number
  name: string
  /** id em photos-sights.json */
  photo: string | null
  text: string[]
  look?: string[]
  sources: { name: string; url: string }[]
}
export type SightFile = { place: string; items: Sight[] }
