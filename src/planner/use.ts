/** O que o modo de uso da viagem e a escolha pendente têm de lógica, sem tela. */
import { isPlace, placeOf, today } from './engine.ts'
import type { Trip } from './types'

/** A chave de "Já vi" de um lugar da viagem: a mesma da ficha dele. Um lugar que é só parte de uma ficha (Poblet, em "Mosteiros")
 *  usa a chave própria: marcá-lo não dá os vizinhos como vistos. */
export const seenId = (id: string) => (id.startsWith('museu-') ? `museu/${id.slice(6)}` : id)

/** O dia de hoje para quem está em viagem. A parada marcada com "Já vi" já ficou para trás; a viagem salva não muda. */
export const todayFor = (t: Trip, seen: string[], now: Date) => {
  const done = { ...t.done }
  for (const d of t.days) for (const s of d.stops) if (!done[s.k] && seen.includes(seenId(s.p))) done[s.k] = 'feito'
  return today({ ...t, done }, now)
}

/** Lugares escolhidos que ainda não entraram em viagem nenhuma. */
export type Pending = { ids: string[]; days: number }
export const noPending: Pending = { ids: [], days: 0 }
export const parsePending = (text: string | null): Pending => {
  try {
    const v = JSON.parse(text ?? 'null')
    const ids: string[] = Array.isArray(v?.ids) ? [...new Set<string>(v.ids.filter((x: unknown) => typeof x === 'string' && isPlace(x)))] : []
    return ids.length ? { ids, days: Number.isInteger(v.days) && v.days > 0 && v.days <= 21 ? v.days : 0 } : noPending
  } catch { return noPending }
}
/** O que o endereço pede (?lugar=a,b&dias=2), junto do que já estava escolhido. Com dias é um roteiro inteiro, e toma o lugar do anterior. */
export const withAsked = (old: Pending, lugar: string | null, dias: string | null): Pending => {
  const ids = (lugar ?? '').split(','), days = Number(dias) || 0
  return ids.some(isPlace) ? parsePending(JSON.stringify({ ids: days ? ids : [...old.ids, ...ids], days: days || old.days })) : old
}
export const namesOf = (ids: string[]) => ids.map(id => placeOf(id).nome.split(' — ')[0]).join(', ')
