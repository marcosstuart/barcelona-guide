import { Link } from 'react-router-dom'
import type { FoodEntry, FoodItem } from '../data/food'
import { foodPhoto, type tasteAt } from '../food'
import { photoById } from '../lib'
import { slug } from '../slug'
import { Cards, type CardData } from './Card'

export const foodPhotoOf = (id: string) => photoById(`comida-${foodPhoto[id]}`)
export const dishCard = (d: FoodEntry): CardData => {
  const when = d.facts.find(f => f.label === 'Quando')
  return { to: `/comida/pratos#${d.id}`, title: d.name, text: d.facts[0].text, photo: foodPhotoOf(d.id), id: `prato/${d.id}`, facts: [when?.text ? when.text.split(/[.;]/)[0] : 'Todo o ano'] }
}

/** Âncora de um produto, doce ou experiência. */
export const itemId = (name: string) => `item-${slug(name)}`
export const Items = ({ items, anchors }: { items: FoodItem[]; /** dá a cada item o seu endereço */ anchors?: boolean }) => (
  <ul className="items">{items.map(i => <li key={i.name + i.text} id={anchors ? itemId(i.name) : undefined} tabIndex={anchors ? -1 : undefined}>{i.name && <strong>{i.name}</strong>}{i.name ? i.text[0].toUpperCase() + i.text.slice(1) : i.text}</li>)}</ul>
)

/** Seção "O que provar" das fichas. */
export const Taste = ({ dishes: d, regions }: ReturnType<typeof tasteAt>) => (
  <>
    {regions.map(r => {
      const list = r.facts.find(f => f.list.length)?.list ?? []
      return <div key={r.id} className="taste-region"><Items items={list} /><p className="actions"><Link className="btn btn-quiet" to={`/comida/regioes#${r.id}`}>A cozinha de {r.name}</Link></p></div>
    })}
    {d.length > 0 && <Cards items={d.map(dishCard)} row />}
  </>
)
