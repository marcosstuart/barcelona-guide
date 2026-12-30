import { Link } from 'react-router-dom'
import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { FilterBar, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { Group, MainList, Paged } from '../components/Paged'
import { Go, Shortcuts } from '../components/Shortcuts'
import { Icon, Picture } from '../components/ui'
import { accessOf } from '../data/access'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { dayTrips } from '../data/day-trips'
import { museums } from '../data/museums'
import { heroOf, photoById, placeText, useTitle } from '../lib'
import { isFestival } from '../region'
import { outingCard } from '../trip-cards'
import './start.css'

const places = beyond.filter(b => !isFestival(b))

const doors = [
  { to: '/lugares', title: 'Barcelona', text: `${attractions.length} lugares: a Sagrada Família, os bairros antigos, os parques e as vistas.`, photo: heroOf('sagrada-familia') },
  { to: '/museus', title: 'Museus', text: `${museums.length} museus: o que há lá dentro, quanto custa e quando é grátis.`, photo: heroOf('placa-espanya-mnac') },
  { to: '/fora', title: 'Fora de Barcelona', text: `${dayTrips.length} passeios de um dia e ${places.length} destinos na Catalunha: praia, vilas e montanha.`, photo: heroOf('montserrat') },
  { to: '/festas', title: 'Festas', text: 'As festas do ano, com data e lugar, e o que você vê nelas: torres humanas, gigantes, diabos com fogo.', photo: photoById('tradicao-castells') },
]

/** O que ver: a porta de entrada das quatro listas. */
export default function Ver() {
  useTitle('O que ver')
  return (
    <>
      <PageHeader title="O que ver"><p className="lead">Escolha por onde começar.</p></PageHeader>
      <Paged parts={[{ id: 'listas', title: 'Por onde começar' }, { id: 'agora', title: 'Para hoje' }, { id: 'planejar', title: 'Mapas e roteiros' }]}>
      <div className="wrap">
        <MainList id="listas" title="Por onde começar" bar={null}>
        <ul className="doors">
          {doors.map((d, n) => (
            <li key={d.to}><Link to={d.to}>
              <Picture photo={d.photo} sizes="(min-width: 900px) 45vw, 130px" eager={n < 2} />
              <span className="door-text"><strong>{d.title}</strong><span>{d.text}</span></span>
              <Icon name="arrow" />
            </Link></li>
          ))}
        </ul>
        </MainList>
        <Group id="agora" title="Para hoje">
          <ul className="goes">
            <Go to="/aberto-hoje" icon="sun" title="O que fazer hoje" text="O que está aberto agora, o que é grátis e o que fecha hoje" />
            <Go to="/agenda" icon="later" title="Agenda da cidade" text="Feiras, festas e música com data marcada" />
            <Go to="/lugares-perto" icon="pin" title="Perto" text="Do mais perto ao mais longe, de casa ou de onde você está" />
          </ul>
        </Group>
        <Group id="planejar" title="Mapas e roteiros">
          <ul className="goes">
            <Go to="/mapa" icon="map" title="Mapa de Barcelona" text={`Os ${attractions.length} lugares, e o que fica perto do quê`} />
            <Go to="/catalunha/mapa" icon="map" title="Mapa da Catalunha" text="Praias, vilas, montanhas e mosteiros" />
            <Go to="/roteiros" icon="days" title="Roteiros prontos" text="Já organizados, dia a dia" />
          </ul>
        </Group>
      </div>
      </Paged>
    </>
  )
}

/** Fora de Barcelona: os passeios de um dia e os destinos da Catalunha, com um só filtro de carro. */
export function Away() {
  useTitle('Fora de Barcelona')
  const f = useFilters()
  const outings = dayTrips.filter(t => f.byCar(t.access) && f.hit(`/passeios/${t.id}`, t.title, t.summary, ...t.stops.map(s => s.name)))
  const towns = places.filter(b => f.byCar(accessOf[b.id]) && f.hit(`/catalunha/${b.id}`, ...placeText(b)))
  return (
    <>
      <PageHeader cover title="Fora de Barcelona" sub="Passeios de um dia e a Catalunha" crumbs={[{ to: '/catalunha', label: 'Catalunha' }]} photo={heroOf('montserrat')}>
        <p className="lead">Os <strong>passeios</strong> vêm prontos, hora a hora, para ir e voltar no mesmo dia. Os <strong>destinos</strong> contam o que há em cada lugar, para você decidir quanto tempo ficar.</p>
        <Shortcuts links={[
          { to: '/catalunha/mapa', icon: 'map', label: 'Mapa', name: 'Mapa da Catalunha' },
          { to: '/catalunha/rotas', icon: 'days', label: 'Roteiros', name: 'Roteiros na Catalunha' },
          { to: '/catalunha/calendario', icon: 'dates', label: 'Calendário', name: 'Calendário de festas' },
        ]} />
      </PageHeader>
      <Paged parts={[outings.length > 0 && { id: 'passeios', title: 'Passeios de um dia' }, towns.length > 0 && { id: 'destinos', title: 'Destinos na Catalunha' }]}>
        <div className="wrap">
          <FilterBar q={f.q} onQ={f.onQ} car={f.car} count={outings.length + towns.length} noun={['opção', 'opções']} clear={f.clear} />
          {outings.length > 0 && <Group id="passeios" title="Passeios de um dia"><Cards items={outings.map(outingCard)} /><p className="actions"><Link className="btn btn-quiet" to="/passeios?onde=catalunha">Escolher por época e duração</Link></p></Group>}
          {towns.length > 0 && <Group id="destinos" title="Destinos na Catalunha"><Cards items={towns.map(b => placeCard(b))} /><p className="actions"><Link className="btn btn-quiet" to="/catalunha">Escolher por tipo: praia, neve, vilas…</Link></p></Group>}
        </div>
      </Paged>
    </>
  )
}
