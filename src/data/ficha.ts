import { use } from 'react'
import loadFicha from 'virtual:fichas'
import loadStory from 'virtual:historias'
import type { ExtraSight, Molde, Photo, Sight, Story, Trail, Walk } from './types'

/** Detalhes de "O que ver", trilhas e fotos de uma ficha. Vêm num arquivo próprio, pedido só ao abrir a página. */
export type FichaData = { sights: Sight[]; extras?: ExtraSight[]; trails: Trail[]; photos: Photo[]; walk?: Walk; molde?: Molde }
const empty: FichaData = { sights: [], trails: [], photos: [] }

/** Um arquivo por chave, pedido uma vez. */
function onDemand<T, E>(load: Record<string, (() => Promise<{ default: T }>) | undefined>, none: E) {
  const asked = new Map<string, Promise<T | E>>()
  return (key: string): T | E => {
    let data = asked.get(key)
    if (!data) {
      data = load[key]?.().then(m => m.default) ?? Promise.resolve(none)
      // Falha de rede: a próxima tentativa pede de novo.
      data.catch(() => asked.delete(key))
      asked.set(key, data)
    }
    return use(data)
  }
}
export const useFichaData = onDemand<FichaData, FichaData>(loadFicha, empty)
/** Texto de um passeio, roteiro ou dia: `passeio:<id>`, `roteiro:<id>`, `dias:<n>`, `rota:<n>`. */
export const useStory = onDemand<Story, undefined>(loadStory, undefined)
