import type { CategoryId, ThemeId } from './types'

export const categories: { id: CategoryId; title: string; short: string }[] = [
  { id: 'icones', title: 'Os grandes ícones de Barcelona', short: 'Grandes ícones' },
  { id: 'centro', title: 'O centro histórico e os bairros tradicionais', short: 'Centro histórico' },
  { id: 'parques', title: 'Parques, passeios e espaços ao ar livre', short: 'Ar livre' },
  { id: 'montjuic', title: 'Montjuïc, mirantes e vistas da cidade', short: 'Montjuïc e vistas' },
  { id: 'outros', title: 'Outros lugares que valem muito a pena', short: 'Outros lugares' },
]

export const themes: { id: ThemeId; title: string }[] = [
  { id: 'arquitetura', title: 'Arquitetura' },
  { id: 'historia', title: 'História' },
  { id: 'bairros', title: 'Bairros' },
  { id: 'parques', title: 'Parques e natureza' },
  { id: 'mirantes', title: 'Mirantes' },
  { id: 'cultura', title: 'Cultura' },
  { id: 'gastronomia', title: 'Gastronomia' },
  { id: 'desporto', title: 'Esporte' },
]
