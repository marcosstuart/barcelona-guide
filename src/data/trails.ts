import data from './trails.json'
import type { Trail } from './types'

export const trails = data as Trail[]
export const trailsOf = (place: string) => trails.filter(t => t.place === place)

/** Trilhas citadas num passo de programa (passeios e roteiros): o texto do passo fica como está e ganha só a ligação. */
const inSteps: [RegExp, string[]][] = [
  [/Santa Cova/, ['ermites', 'santa-cova']],
  [/Camí de Ronda entre Calella de Palafrugell e Llafranc/, ['calella-sant-sebastia']],
  [/trecho do Camí de Ronda\.$/, ['es-codolar', 'cala-pola']],
  [/^Fageda d’en Jordà( ou Croscat|\.| cedo)/, ['joan-maragall', 'vulcoes']],
  [/Salt de Sallent/, ['salt-de-sallent']],
  [/^Cap de Creus:/, ['punta-cap-de-creus']],
  [/^Uma trilha (curta e bem )?sinalizada/, ['forat-embut', 'cami-vell']],
]
export const trailsInStep = (what: string) => inSteps.find(([re]) => re.test(what))?.[1] ?? []
