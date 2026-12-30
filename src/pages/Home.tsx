import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dayCard } from '../city-cards'
import { planUrl } from '../components/PlanPicker'
import { itineraries } from '../data/itineraries'
import { Cards } from '../components/Card'
import { Credit, Icon, Picture } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { dayTrips } from '../data/day-trips'
import { museums } from '../data/museums'
import { intro } from '../data/practical-tips'
import { asset, heroOf, photoById, useTitle } from '../lib'
import { isFestival } from '../region'
import { savedTrip, type SavedTrip } from '../saved-trip'
import { outingCard } from '../trip-cards'
import { useRun, runAlive } from '../run'
import './start.css'

// Os mesmos cartões que abrem a seção Passeios: um dia em Barcelona e bate e volta pela Catalunha.
const ready = itineraries.map(d => ({ ...dayCard(d), kicker: 'Um dia em Barcelona', title: `Um dia em Barcelona: ${d.title}` }))
const outings = ['sitges', 'montserrat', 'girona'].map(id => outingCard(dayTrips.find(t => t.id === id)!))

/** As seis seções, na ordem da barra. */
const doors = [
  { to: '/lugares', title: 'Barcelona', text: 'Os lugares da cidade', photo: heroOf('sagrada-familia') },
  { to: '/catalunha', title: 'Catalunha', text: 'Além de Barcelona', photo: heroOf('tossa-de-mar') },
  { to: '/passeios', title: 'Passeios', text: 'Roteiros prontos, em Barcelona e pela Catalunha', photo: heroOf('sitges') },
  { to: '/museus', title: 'Cultura', text: 'Museus, festas e comida local', photo: heroOf('placa-espanya-mnac') },
  { to: '/onde-comer', title: 'Onde comer', text: 'Restaurantes escolhidos pelo guia', photo: photoById('home') },
  { to: '/agenda', title: 'Agenda', text: 'O que há para fazer, por dia', photo: photoById('home') },
]

const Head = ({ id, title, to, more }: { id: string; title: string; to?: string; more?: string }) => (
  <div className="hm-h"><h2 id={`h-${id}`}>{title}</h2>{to && <Link to={to}>{more} ›</Link>}</div>
)

export default function Home() {
  useTitle('')
  const cover = photoById('home')
  const run = useRun()
  // A viagem salva só existe no aparelho de quem lê: entra depois de a página abrir.
  const [trip, setTrip] = useState<SavedTrip | null>(null)
  useEffect(() => {
    const read = () => setTrip(savedTrip())
    read()
    addEventListener('storage', read)
    return () => removeEventListener('storage', read)
  }, [])
  return (
    <>
      <section className="hm-hero">
        {/* No celular em pé, usa um recorte vertical da mesma foto, mais nítido. */}
        <picture>
          <source media="(max-aspect-ratio: 3/4)" srcSet={asset('images/home-retrato.jpg')} width={874} height={1121} />
          <Picture photo={cover} sizes="100vw" eager />
        </picture>
        <div><p className="hm-kick">Guia de Barcelona e Catalunha</p><h1>Oi, a casa é sua</h1></div>
      </section>
      <div className="wrap">
        {cover && <p className="hm-credit"><Credit photo={cover} /></p>}
        {runAlive(run) && <Link className="hm-arrive going" to="/andamento"><div><small>{run.paused ? 'Roteiro em pausa' : 'Roteiro em andamento'} · {run.name}</small><b>{run.paused ? 'Retomar o roteiro' : 'Continuar o roteiro'}</b></div><span aria-hidden="true">›</span></Link>}
        {!run && trip && <Link className="hm-arrive going" to={trip.to}><div><small>{trip.note}</small><b>Sua viagem: {trip.name}</b></div><span aria-hidden="true">›</span></Link>}
        <section className="hm-welcome" aria-label="Boas-vindas">
          <p>Este guia é para os amigos que vêm ficar aqui em casa. Tem o que vale a pena ver em Barcelona, três dias já organizados e ideias para sair da cidade. Use o que quiser, na ordem que quiser, e me pergunte o resto no café da manhã.</p>
        </section>
        <Link className="hm-arrive" to="/chegar"><div><small>Acabou de chegar?</small><b>Do aeroporto a casa</b></div><span aria-hidden="true">›</span></Link>
        <section className="hm-about" aria-label="Sobre Barcelona">
          <p className="lead">{intro[0]}</p>
          <details><summary>Continuar lendo</summary>{intro.slice(1).map(p => <p key={p}>{p}</p>)}</details>
        </section>

        <section className="hm-sec" aria-labelledby="h-hoje">
          <Head id="hoje" title="Hoje" to="/agenda" more="Ver a agenda" />
          <div className="hm-today">
            <Link to="/aberto-hoje"><b>O que fazer hoje</b><span>Aberto agora, grátis e o que fecha hoje</span></Link>
            <Link to="/agenda"><b>Agenda da cidade</b><span>Feiras, festas e música com data marcada</span></Link>
          </div>
        </section>
        <section className="hm-sec" aria-labelledby="h-roteiros">
          <Head id="roteiros" title="Roteiros em Barcelona" to="/passeios" more="Ver todos" />
          <Cards items={ready} />
          <p className="actions hm-more"><Link className="chip" to={planUrl('barcelona', 'fim-de-semana')}>2 dias</Link><Link className="chip" to={planUrl('barcelona', '3-dias')}>3 dias</Link><Link className="chip" to={planUrl('barcelona', 'longos')}>Mais longos</Link></p>
        </section>
        <section className="hm-sec" aria-labelledby="h-passeios">
          <Head id="passeios" title="Pela Catalunha, bate e volta" to="/passeios?onde=catalunha" more={`Ver os ${dayTrips.length}`} />
          <Cards items={outings} />
          <p className="actions hm-more"><Link className="chip" to={planUrl('catalunha', 'fim-de-semana')}>Fim de semana</Link><Link className="chip" to={planUrl('catalunha', 'longos')}>Roteiros longos</Link></p>
        </section>
        <section className="hm-sec" aria-labelledby="h-guia">
          <Head id="guia" title="O guia" />
          <div className="hm-big">
            {doors.map(d => <Link key={d.to} to={d.to}><Picture photo={d.photo} sizes="(min-width: 1024px) 380px, 92px" /><div><h3>{d.title}</h3><p>{d.text}</p></div></Link>)}
          </div>
        </section>
        <section className="hm-sec" aria-labelledby="h-pratico">
          <Head id="pratico" title="Prático" />
          <Link className="hm-row" to="/chegar">Do aeroporto a casa</Link>
          <Link className="hm-row" to="/dicas">Dicas práticas</Link>
          <Link className="hm-row" to="/chegar#telefones">Telefones úteis</Link>
        </section>
      </div>
    </>
  )
}
