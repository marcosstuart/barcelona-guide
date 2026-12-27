import { placeCard } from './cards'
import type { CardData } from './components/Card'
import { elements, festaKey, festaOf, festaUrl, festas, festasText, festasWith, isElement, sameSeason, seesText, shortTraditions, type ElementId, type Festa, type ShortTradition } from './data/festas'
import { photoById } from './lib'
import { findPlace } from './places'

export const traditionPhoto = (id: string, n = 1) => photoById(`tradicao-${id}${n > 1 ? `-${n}` : ''}`)
/** "Castells (torres humanas)": o nome catalão e, à parte, a tradução. */
export const nameParts = (name: string) => { const m = name.match(/^(.+?) \((.+)\)$/); return m ? { title: m[1], gloss: m[2][0].toUpperCase() + m[2].slice(1) } : { title: name, gloss: '' } }
const costTag = ({ custo }: ShortTradition) => (!custo ? undefined : /gr[aá]tu?i/i.test(custo) && !/^Em 20/.test(custo) ? 'Grátis na rua' : /€/.test(custo) ? 'Ingressos pagos' : 'Preço varia')
const short = (id: string) => shortTraditions.find(t => t.id === id)!

/** Cartão de uma festa: quando, onde e o que se vê nela. */
export function festaCard(f: Festa): CardData {
  const base = { to: festaUrl(f), title: f.name, id: festaKey(f), kicker: `${f.when} · ${f.where}`, more: f.sees.length > 0 && { label: 'Você vê', text: seesText(f) } }
  if (f.kind === 'lugar') { const p = findPlace(f.id)!, c = placeCard(p); return { ...c, ...base, text: c.text?.split(/(?<=\.)\s/)[0], facts: [p.priceTag] } }
  const t = short(f.id)
  return { ...base, text: t.resumo, photo: traditionPhoto(f.id), facts: [costTag(t)] }
}
/** Cartão de um elemento: o que é e em que festas aparece. */
export function elementCard(id: ElementId): CardData {
  const t = short(id), { title, gloss } = nameParts(t.name)
  return { to: `/festas/${id}`, title, kicker: gloss || undefined, text: t.resumo, photo: traditionPhoto(id), id: `tradicao/${id}`, facts: [costTag(t)], more: { label: 'Veja em', text: festasText(id) } }
}

/** Anterior e próximo dentro da mesma parte: de festa para festa, de elemento para elemento. */
export function neighbours(id: string) {
  const f = festaOf(id)
  const all = f ? festas.map(x => ({ id: x.id, to: festaUrl(x), name: x.name })) : elements.map(e => ({ id: e as string, to: `/festas/${e}`, name: nameParts(short(e).name).title }))
  const i = all.findIndex(x => x.id === id)
  return { prev: all[(i - 1 + all.length) % all.length], next: all[(i + 1) % all.length] }
}

/** As seções que ligam festas e elementos, em qualquer das duas fichas. Fora delas, nada. */
export function linkedOf(id: string) {
  const f = festaOf(id)
  if (f) return [{ id: 'elementos', title: 'O que você vê nesta festa', cards: f.sees.map(elementCard) }, { id: 'mesma-epoca', title: 'Na mesma época', cards: sameSeason(id).map(festaCard) }]
  return isElement(id) ? [{ id: 'em-que-festas', title: 'Em que festas ver', cards: festasWith(id).map(festaCard) }] : []
}
