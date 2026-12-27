import { home } from './data/home'
import { lastHere } from './here'
import { FAR, howFar, straight, type Point } from './near'

/** A ordem "Mais perto primeiro": de onde a pessoa está, se já deu a localização e está em Barcelona; se não, de casa.
 *  Só no navegador: as distâncias não entram no HTML publicado. `all`: todos os pontos da lista, sem filtros. */
export function nearOrder(all: Point[]) {
  const at = lastHere()
  const mine = !!at && all.some(p => straight(at, p) <= FAR)
  const start = mine ? at! : home
  const from = mine ? 'de você' : 'de casa'
  return {
    from,
    sort: <T extends Point>(list: T[]) => [...list].sort((a, b) => straight(start, a) - straight(start, b)),
    /** "Cerca de 12 min a pé de casa" */
    far: (p: Point) => `${howFar(straight(start, p))} ${from}`.replace(/^c/, 'C'),
  }
}
