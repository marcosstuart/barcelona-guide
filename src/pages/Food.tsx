import { Link } from 'react-router-dom'
import { Credit, Icon, Picture } from '../components/ui'
import { dishes, drinks, experiences, firstTastes, foodCalendar, foodIntro, foodRegions, products, sweets, type FoodEntry, type FoodItem } from '../data/food'
import { foodPhoto, tasteAt } from '../food'
import { photoById, useTitle } from '../lib'

const photoOf = (id: string) => photoById(`comida-${foodPhoto[id]}`)
const Crumbs = () => <nav className="crumbs" aria-label="Localização no guia"><Link to="/comida">Gastronomia</Link></nav>

const Items = ({ items }: { items: FoodItem[] }) => (
  <ul className="see-list">{items.map(i => <li key={i.name + i.text}>{i.name && <strong>{i.name}: </strong>}{i.text}</li>)}</ul>
)

function Entry({ e }: { e: FoodEntry }) {
  const photo = photoOf(e.id)
  // Listas soltas do texto original: "- **Nome:** descrição"
  const bullets = e.notes.flatMap(n => (n.startsWith('- ') ? n.split('\n') : [])).map(n => {
    const m = n.match(/^- (?:\*\*(.+?):\*\* )?(.*)$/)!
    return { name: m[1] ?? '', text: m[2] }
  })
  return (
    <article id={e.id} className={`dish ${photo ? '' : 'dish-plain'}`}>
      {photo && <figure><Picture photo={photo} sizes="(min-width: 900px) 38vw, 100vw" /><figcaption><Credit photo={photo} /></figcaption></figure>}
      <div>
        <h2>{e.name}</h2>
        {e.notes.filter(n => !n.startsWith('- ')).map(n => <p key={n}>{n}</p>)}
        {bullets.length > 0 && <Items items={bullets} />}
        <dl>{e.facts.map(f => (
          <div key={f.label}><dt>{f.label}</dt><dd>{f.text}{f.list.length > 0 && <ul>{f.list.map(i => <li key={i.name + i.text}>{i.name && <strong>{i.name}: </strong>}{i.text}</li>)}</ul>}</dd></div>
        ))}</dl>
      </div>
    </article>
  )
}

export default function Food() {
  useTitle('Gastronomia catalã')
  const now = new Date().getMonth()
  const cover = photoById('comida-calcots') ?? photoOf('pa-amb-tomaquet')
  return (
    <>
      <header className="away-head">
        <Picture photo={cover} sizes="100vw" eager />
        <div className="wrap away-title">
          <h1>Gastronomia catalã</h1>
          <div>
            <p className="lead">O que comer, beber e provar na Catalunha</p>
            <p className="actions">
              <Link className="btn" to="/comida/pratos">Pratos e doces</Link>
              <Link className="btn btn-quiet" to="/comida/regioes">Por região</Link>
              <Link className="btn btn-quiet" to="/comida/despensa">Produtos e bebidas</Link>
            </p>
          </div>
          {cover && <Credit photo={cover} />}
        </div>
      </header>
      <section className="wrap food-intro">{foodIntro.map(p => <p key={p}>{p}</p>)}</section>

      <section className="wrap food-now" aria-labelledby="h-cal">
        <h2 id="h-cal">Calendário gastronômico</h2>
        {foodCalendar.intro.map(p => <p key={p}>{p}</p>)}
        <ol className="food-months">{foodCalendar.months.map((m, i) => (
          <li key={m.month} aria-current={i === now ? 'date' : undefined}><h3>{m.month}{i === now && <small>agora</small>}</h3><p>{m.text}</p></li>
        ))}</ol>
      </section>

      <section className="wrap" aria-labelledby="h-first">
        <h2 id="h-first">Os sabores que não devem faltar em uma primeira visita</h2>
        {firstTastes.intro.map(p => <p key={p} className="cat-intro">{p}</p>)}
        <ol className="first-tastes">{firstTastes.items.map(t => <li key={t}>{t}</li>)}</ol>
        {firstTastes.closing.map(p => <p key={p} className="advice">{p.replace(/\*\*/g, '')}</p>)}
      </section>

      <section className="wrap finder" aria-labelledby="h-reg">
        <h2 id="h-reg">Cada região, a sua mesa</h2>
        <ul className="tiles tiles-3">{foodRegions.map(r => <li key={r.id}><Link to={`/comida/regioes#${r.id}`}><Picture photo={photoOf(r.id)} sizes="(min-width: 900px) 33vw, 50vw" /><span>{r.name}</span></Link></li>)}</ul>
      </section>

      <section className="wrap finder" aria-labelledby="h-exp">
        <h2 id="h-exp">Experiências gastronômicas que justificam uma viagem</h2>
        <Items items={experiences} />
        <p className="actions"><Link className="btn" to="/roteiros?tema=comida">Roteiros à mesa<Icon name="arrow" /></Link></p>
      </section>
    </>
  )
}

export function Dishes() {
  useTitle('Pratos e tradições')
  const groups = [['barcelona', 'Pratos e experiências gastronômicas de Barcelona'], ['epoca', 'Pratos sazonais e tradições gastronômicas']] as const
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>Pratos e tradições</h1>
      <nav className="jump" aria-label="Pratos nesta página">{dishes.map(d => <Link key={d.id} to={`#${d.id}`}>{d.name.split(' — ')[0]}</Link>)}</nav>
      {groups.map(([g, title]) => (
        <section key={g} className="dish-group"><p className="days-title">{title}</p>{dishes.filter(d => d.group === g).map(d => <Entry key={d.id} e={d} />)}</section>
      ))}
    </div>
  )
}

export function FoodRegions() {
  useTitle('Especialidades por região')
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>Especialidades por região</h1>
      <nav className="jump" aria-label="Regiões nesta página">{foodRegions.map(d => <Link key={d.id} to={`#${d.id}`}>{d.name}</Link>)}</nav>
      {foodRegions.map(r => <Entry key={r.id} e={r} />)}
    </div>
  )
}

export function Pantry() {
  useTitle('Produtos, bebidas e doces')
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>Produtos, bebidas e doces</h1>
      <section className="dish-group"><h2>Produtos locais que vale a pena conhecer</h2>{products.intro.map(p => <p key={p} className="cat-intro">{p}</p>)}<Items items={products.items} /></section>
      <section className="dish-group"><p className="days-title">Bebidas típicas</p>{drinks.map(d => <Entry key={d.id} e={d} />)}</section>
      <section className="dish-group"><h2>Doces e sobremesas tradicionais</h2>{sweets.intro.map(p => <p key={p} className="cat-intro">{p}</p>)}<Items items={sweets.items} /></section>
    </div>
  )
}

/** "O que provar" num lugar ou num roteiro. */
export function Taste({ dishes: d, regions, title }: ReturnType<typeof tasteAt> & { title: string }) {
  if (!d.length && !regions.length) return null
  return (
    <section className="wrap taste">
      <h2>{title}</h2>
      {regions.map(r => {
        const list = r.facts.find(f => f.list.length)?.list ?? []
        return <div key={r.id}><Items items={list} /><Link className="more" to={`/comida/regioes#${r.id}`}>A cozinha de {r.name}<Icon name="arrow" /></Link></div>
      })}
      {d.length > 0 && <ul className="taste-dishes">{d.map(x => {
        const when = x.facts.find(f => f.label === 'Quando')
        return (
          <li key={x.id}>
            {photoOf(x.id) && <Picture photo={photoOf(x.id)} sizes="(min-width: 900px) 160px, 30vw" />}
            <div><h3><Link to={`/comida/pratos#${x.id}`}>{x.name}</Link></h3><p>{x.facts[0].text}</p>{when && <p className="fine">{when.text}</p>}</div>
          </li>
        )
      })}</ul>}
    </section>
  )
}
export const TasteHere = ({ id }: { id: string }) => <Taste {...tasteAt([id])} title="O que provar aqui" />
