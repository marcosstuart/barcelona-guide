import { dishes, foodRegions } from './data/food'
import type { SeasonId } from './data/trips'

/** Fotografia de cada prato, produto ou região: id em photos-food.json, sem o prefixo "comida-". */
export const foodPhoto: Record<string, string> = {
  'pa-amb-tomaquet': 'pa-amb-tomaquet', vermut: 'vermut', escalivada: 'escalivada', 'botifarra-amb-mongetes': 'botifarra', 'bomba-de-la-barceloneta': 'bomba',
  'crema-catalana': 'crema-catalana', 'calcots-e-a-calcotada': 'calcots', 'canelons-de-sant-esteve': 'canelons', 'escudella-i-carn-dolla': 'escudella', xato: 'xato',
  'faves-a-la-catalana': 'faves', 'carxofes-a-la-brasa': 'carxofes', 'panellets-e-castanhas': 'panellets', 'coca-de-sant-joan': 'coca-sant-joan', 'torro-de-agramunt-e-neules': 'torro',
  'costa-brava-e-emporda': 'suquet', 'girona-e-interior': 'xuixo', 'tarragona-e-camp-de-tarragona': 'romesco', 'terres-de-lebre-e-delta-do-ebro': 'delta', 'lleida-e-ponent': 'lleida', 'pireneus-cerdanya-e-val-daran': 'trinxat',
  ratafia: 'ratafia',
}
/** O que provar em cada lugar do guia, segundo o texto de gastronomia. */
const camp = 'tarragona-e-camp-de-tarragona', costa = 'costa-brava-e-emporda', girona = 'girona-e-interior', serra = 'pireneus-cerdanya-e-val-daran'
const here: Record<string, { dishes?: string[]; region?: string }> = {
  barceloneta: { dishes: ['bomba-de-la-barceloneta', 'vermut'] }, gracia: { dishes: ['vermut', 'pa-amb-tomaquet'] }, 'el-born': { dishes: ['vermut', 'escalivada'] },
  'la-rambla-boqueria': { dishes: ['pa-amb-tomaquet', 'carxofes-a-la-brasa'] }, 'passeig-de-sant-joan': { dishes: ['vermut'] },
  sitges: { dishes: ['xato'] }, 'carnaval-sitges': { dishes: ['xato'] },
  girona: { region: girona }, besalu: { region: girona }, garrotxa: { region: girona },
  figueres: { region: costa }, 'costa-brava': { region: costa }, 'tossa-de-mar': { region: costa }, cadaques: { region: costa }, begur: { region: costa }, 'peratallada-pals': { region: costa }, 'cap-de-creus-aiguamolls': { region: costa },
  tarragona: { region: camp }, portaventura: { region: camp }, 'santa-tecla': { region: camp }, montblanc: { region: camp, dishes: ['calcots-e-a-calcotada'] },
  'la-molina-masella': { region: serra }, 'vall-de-nuria': { region: serra }, 'vallter-port-del-comte': { region: serra },
  natal: { dishes: ['escudella-i-carn-dolla', 'canelons-de-sant-esteve', 'torro-de-agramunt-e-neules'] }, 'sant-joan': { dishes: ['coca-de-sant-joan'] },
}
export const dishSeasons: Record<string, SeasonId[]> = {
  'calcots-e-a-calcotada': ['inverno'], xato: ['inverno'], 'escudella-i-carn-dolla': ['inverno'], 'faves-a-la-catalana': ['primavera'],
  'carxofes-a-la-brasa': ['outono', 'inverno', 'primavera'], 'panellets-e-castanhas': ['outono'], 'coca-de-sant-joan': ['verao'],
}
export const tasteAt = (ids: string[], seasons: SeasonId[] = []) => {
  const found = ids.map(id => here[id]).filter(Boolean)
  const d = new Set(found.flatMap(f => f.dishes ?? []))
  if (seasons.length === 1) for (const [id, s] of Object.entries(dishSeasons)) if (s.includes(seasons[0])) d.add(id)
  const r = new Set(found.map(f => f.region).filter(Boolean))
  return { dishes: dishes.filter(x => d.has(x.id)), regions: foodRegions.filter(x => r.has(x.id)) }
}
