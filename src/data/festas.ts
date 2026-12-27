import shortJson from './traditions-short.json' with { type: 'json' }

/**
 * As festas e os elementos das festas, cada um numa só parte.
 * Festa: tem data e lugar (La Mercè, Sant Jordi). Elemento: o que se vê dentro dela (castells, gegants), quase sempre em mais de uma.
 * A ficha de uma festa pode ser de lugar (/catalunha/la-merce) ou de tradição (/festas/pasqua); a de um elemento é sempre de tradição.
 */
export type ShortTradition = { id: string; name: string; alcance: string; resumo: string; custo: string | null }
export const shortTraditions = shortJson as ShortTradition[]

/** Os elementos, na ordem da página: a rua e a praça, o que se canta, e o que só aparece numa época. */
export const elements = [
  'castells', 'falcons', 'gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables', 'ball-de-bastons', 'sardana',
  'havaneres', 'caramelles', 'focs-de-sant-joan', 'tio-de-nadal', 'caganer-e-pessebre', 'pessebres-vivents-e-pastorets',
] as const
export type ElementId = (typeof elements)[number]
/** O nome de cada elemento no meio de uma frase. */
export const elementWord: Record<ElementId, string> = {
  castells: 'castells', falcons: 'falcons', 'gegants-i-capgrossos': 'gegants', 'bestiari-festiu': 'bestiari', 'correfocs-i-diables': 'correfocs', 'ball-de-bastons': 'ball de bastons', sardana: 'sardana',
  havaneres: 'havaneres', caramelles: 'caramelles', 'focs-de-sant-joan': 'fogueiras', 'tio-de-nadal': 'tió', 'caganer-e-pessebre': 'caganer', 'pessebres-vivents-e-pastorets': 'pastorets',
}

export type Festa = {
  id: string; name: string
  /** Onde está a ficha */
  kind: 'lugar' | 'tradicao'
  /** Data habitual e lugar, como estão nas fichas e no calendário */
  when: string; where: string
  /** O que as fichas do guia dizem que se vê nela. Vazio: as fichas não citam nenhum destes elementos. */
  sees: ElementId[]
}

/** Em ordem de calendário, de janeiro a dezembro. As ligações saem só dos textos do guia: "festasDoGuia" das tradições e "O que ver" de cada festa. */
export const festas: Festa[] = [
  { id: 'reis', name: 'Els Reis', kind: 'tradicao', when: '5 e 6 de janeiro', where: 'Barcelona, Igualada e quase toda cidade', sees: [] },
  { id: 'carnestoltes', name: 'Carnestoltes', kind: 'tradicao', when: 'Data móvel, antes da Quaresma (2027: 4 a 10 de fevereiro)', where: 'Toda a Catalunha', sees: ['gegants-i-capgrossos'] },
  { id: 'carnaval-sitges', name: 'Carnaval de Sitges', kind: 'lugar', when: 'Data móvel, antes da Quaresma (2027: 4 a 10 de fevereiro)', where: 'Sitges', sees: [] },
  { id: 'pasqua', name: 'Setmana Santa i Pasqua', kind: 'tradicao', when: 'Data móvel (2027: 21 a 29 de março)', where: 'Toda a Catalunha', sees: ['caramelles'] },
  { id: 'sant-jordi', name: 'Sant Jordi', kind: 'lugar', when: '23 de abril', where: 'Toda a Catalunha', sees: ['sardana'] },
  { id: 'corpus-christi', name: 'Corpus Christi e l’Ou com Balla', kind: 'lugar', when: 'Data móvel, maio ou junho (2027: 27 e 30 de maio)', where: 'Barcelona e Sitges', sees: ['falcons', 'gegants-i-capgrossos', 'bestiari-festiu', 'sardana'] },
  { id: 'la-patum', name: 'La Patum', kind: 'lugar', when: 'Semana de Corpus Christi, maio ou junho', where: 'Berga', sees: ['gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables'] },
  { id: 'sant-joan', name: 'Sant Joan', kind: 'lugar', when: 'Noite de 23 para 24 de junho', where: 'Toda a Catalunha', sees: ['focs-de-sant-joan', 'correfocs-i-diables', 'bestiari-festiu'] },
  { id: 'festa-major-gracia', name: 'Festa Major de Gràcia', kind: 'lugar', when: 'Agosto, habitualmente de 15 a 21', where: 'Barcelona', sees: ['castells', 'gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables', 'ball-de-bastons'] },
  { id: 'santa-tecla', name: 'Santa Tecla', kind: 'lugar', when: 'Em torno de 23 de setembro', where: 'Tarragona', sees: ['castells', 'gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables', 'ball-de-bastons'] },
  { id: 'la-merce', name: 'La Mercè', kind: 'lugar', when: 'Em torno de 24 de setembro', where: 'Barcelona', sees: ['castells', 'falcons', 'gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables', 'ball-de-bastons', 'sardana', 'havaneres'] },
  { id: 'castanyada', name: 'Castanyada', kind: 'tradicao', when: '31 de outubro e 1º de novembro', where: 'Toda a Catalunha', sees: [] },
  { id: 'natal', name: 'Natal catalão', kind: 'lugar', when: 'Dezembro até 5 de janeiro', where: 'Barcelona e toda a Catalunha', sees: ['tio-de-nadal', 'caganer-e-pessebre', 'pessebres-vivents-e-pastorets'] },
]

/** Festas da mesma época que falam uma da outra. */
const pairs = [['carnestoltes', 'carnaval-sitges'], ['natal', 'reis'], ['corpus-christi', 'la-patum']]

export const festaOf = (id: string) => festas.find(f => f.id === id)
export const isElement = (id: string): id is ElementId => (elements as readonly string[]).includes(id)
/** Em que festas se vê um elemento, em ordem de calendário. */
export const festasWith = (id: ElementId) => festas.filter(f => f.sees.includes(id))
export const sameSeason = (id: string) => pairs.flatMap(p => (p.includes(id) ? p.filter(x => x !== id) : [])).map(x => festaOf(x)!)

export const festaUrl = (f: Pick<Festa, 'id' | 'kind'>) => (f.kind === 'lugar' ? `/catalunha/${f.id}` : `/festas/${f.id}`)
/** A chave de "Já vi" e de favorito, a mesma da ficha. */
export const festaKey = (f: Pick<Festa, 'id' | 'kind'>) => (f.kind === 'lugar' ? f.id : `tradicao/${f.id}`)
const list = new Intl.ListFormat('pt-BR')
export const seesText = (f: Festa) => (f.sees.length ? list.format(f.sees.map(e => elementWord[e])) : '')
export const festasText = (id: ElementId) => list.format(festasWith(id).map(f => f.name))
