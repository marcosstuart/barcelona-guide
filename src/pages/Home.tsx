import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { threeDaysCard } from '../city-cards'
import { Cards } from '../components/Card'
import { Go } from '../components/Shortcuts'
import { Credit, Icon, Picture } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { dayTrips } from '../data/day-trips'
import { museums } from '../data/museums'
import { intro } from '../data/practical-tips'
import { trips } from '../data/trips'
import { asset, heroOf, photoById, useTitle } from '../lib'
import { isFestival } from '../region'
import { savedTrip, type SavedTrip } from '../saved-trip'
import { outingCard, tripCard } from '../trip-cards'
import { RunGo } from '../run'
import './start.css'

const ready = [threeDaysCard(), ...['sem-gastar-muito', 'com-criancas'].map(id => tripCard(trips.find(t => t.id === id)!))]
const outings = ['sitges', 'montserrat', 'girona'].map(id => outingCard(dayTrips.find(t => t.id === id)!))
const places = beyond.filter(b => !isFestival(b)).length

/** As seis seções, na ordem da barra. */
const doors = [
  { to: '/lugares', title: 'Barcelona', text: `${attractions.length} lugares: a Sagrada Família, os bairros antigos, os parques e as vistas.`, photo: heroOf('sagrada-familia') },
  { to: '/catalunha', title: 'Catalunha', text: `${places} destinos fora da cidade: praia, vilas de pedra, neve e mosteiros.`, photo: heroOf('tossa-de-mar') },
  { to: '/passeios', title: 'Passeios', text: `${dayTrips.length} passeios de um dia e ${trips.length} roteiros prontos, de um fim de semana a sete dias.`, photo: heroOf('montserrat') },
  { to: '/museus', title: 'Cultura', text: `${museums.length} museus, as festas do ano e a comida local.`, photo: heroOf('placa-espanya-mnac') },
  { to: '/onde-comer', title: 'Onde comer', text: 'Restaurantes escolhidos pelo guia. Em preparação.', photo: photoById('comida-suquet') },
  { to: '/hoje', title: 'Agenda', text: 'O que fazer hoje, a agenda da cidade, o que há por perto e as festas do ano.', photo: photoById('tradicao-castells') },
]

const Head = ({ id, title, to, more }: { id: string; title: string; to?: string; more?: string }) => (
  <div className="home-h"><h2 id={`h-${id}`}>{title}</h2>{to && <Link to={to}>{more}<Icon name="arrow" /></Link>}</div>
)

export default function Home() {
  useTitle('')
  const cover = photoById('home')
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
      <section className="start">
        {/* No celular em pé, usa um recorte vertical da mesma foto, mais nítido. */}
        <picture>
          <source media="(max-aspect-ratio: 3/4)" srcSet={asset('images/home-retrato.jpg')} width={874} height={1121} />
          <Picture photo={cover} sizes="(min-width: 1024px) 55vw, 100vw" eager className="start-photo" />
        </picture>
        <div className="start-in">
          <h1>Oi, a casa é sua</h1>
          <p>Este guia é para os amigos que vêm ficar aqui em casa. Tem o que vale a pena ver em Barcelona, três dias já organizados e ideias para sair da cidade. Use o que quiser, na ordem que quiser, e me pergunte o resto no café da manhã.</p>
          <ul className="goes">
            <Go to="/chegar" icon="home" title="Do aeroporto a casa" text="Acabou de chegar? O caminho, passo a passo" />
            <RunGo />
            {trip && <Go to={trip.to} icon="trip" title={`Sua viagem: ${trip.name}`} text={trip.note} />}
          </ul>
        </div>
      </section>
      {cover && <div className="wrap cover-credit"><Credit photo={cover} /></div>}

      <section className="wrap home-about" aria-label="Sobre Barcelona">
        <p className="lead">{intro[0]}</p>
        <details><summary>Continuar lendo</summary>{intro.slice(1).map(p => <p key={p}>{p}</p>)}</details>
      </section>

      <section className="wrap home-sec" aria-labelledby="h-hoje">
        <Head id="hoje" title="Hoje" to="/agenda" more="Ver a agenda" />
        <ul className="goes">
          <Go to="/hoje" icon="sun" title="O que fazer hoje" text="Aberto agora, grátis e o que fecha hoje" />
          <Go to="/agenda" icon="dates" title="Agenda da cidade" text="Feiras, festas e música com data marcada" />
          <Go to="/perto" icon="pin" title="Perto" text="De casa ou de onde você está" />
        </ul>
      </section>

      <section className="wrap home-sec" aria-labelledby="h-roteiros">
        <Head id="roteiros" title="Roteiros" to="/roteiros" more={`Ver os ${trips.length}`} />
        <Cards items={ready} />
      </section>

      <section className="wrap home-sec" aria-labelledby="h-passeios">
        <Head id="passeios" title="Passeios de um dia" to="/passeios" more={`Ver os ${dayTrips.length}`} />
        <Cards items={outings} />
      </section>

      <section className="wrap home-sec" aria-labelledby="h-guia">
        <Head id="guia" title="O guia" />
        <ul className="doors">
          {doors.map(d => (
            <li key={d.to}><Link to={d.to}>
              <Picture photo={d.photo} sizes="(min-width: 900px) 45vw, 130px" />
              <span className="door-text"><strong>{d.title}</strong><span>{d.text}</span></span>
              <Icon name="arrow" />
            </Link></li>
          ))}
        </ul>
      </section>

      <section className="wrap home-sec" aria-labelledby="h-pratico">
        <Head id="pratico" title="Prático" />
        <ul className="goes">
          <Go to="/chegar" icon="home" title="Do aeroporto a casa" text="De ônibus, táxi ou Uber" />
          <Go to="/dicas" icon="list" title="Dicas práticas" text="Transporte, segurança, serviços e telefones úteis" />
          <Go to="/mapa" icon="map" title="Mapa de Barcelona" text={`Os ${attractions.length} lugares e o que fica perto do quê`} />
          <Go to="/minha-viagem" icon="trip" title="Minha viagem" text="Monte o seu roteiro, favoritos e já vi" />
        </ul>
      </section>
    </>
  )
}
