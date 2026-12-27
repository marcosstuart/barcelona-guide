/** Favoritos: tudo o que se guardou com o coração, por tipo, numa página só. O que se tira fica no lugar, com "Desfazer", até sair da página. */
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Group, Paged } from '../components/Paged'
import { SavedRow } from '../components/SavedRow'
import { Icon } from '../components/ui'
import { favouritesOf, type FavItem } from '../guide-items'
import { useTitle } from '../lib'
import { setFav, useSaved, useSavedAtStart } from '../saved'
import './favorites.css'

function Row({ i, on, say }: { i: FavItem; on: boolean; say: (text: string) => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const press = () => { setFav(i.id, !on); say(on ? `${i.name}: tirado dos favoritos.` : `${i.name}: de volta aos favoritos.`) }
  return (
    <SavedRow name={i.name} to={i.to} note={i.note} photo={i.photo} off={!on}
      action={<button type="button" className="saved-act" ref={button} onClick={press} aria-label={on ? `Tirar dos favoritos: ${i.name}` : `Desfazer: ${i.name} volta aos favoritos`}>{on ? 'Tirar' : 'Desfazer'}</button>}>
      {/* Tirado: as ações somem, mas o lugar delas fica, para a lista não pular. */}
      <div className="saved-links" style={on ? undefined : { visibility: 'hidden' }}>
        {i.trip ? <Link to={i.trip.to} aria-label={`${i.trip.kind === 'lugar' ? 'Pôr na viagem' : 'Adaptar em Minha viagem'}: ${i.name}`}>{i.trip.kind === 'lugar' ? 'Pôr na viagem' : 'Adaptar em Minha viagem'}</Link>
          : <Link to={i.to} aria-label={`Abrir a ficha: ${i.name}`}>Abrir a ficha</Link>}
      </div>
    </SavedRow>
  )
}

export default function Favorites() {
  useTitle('Favoritos')
  const { fav } = useSaved()
  const [start] = useSavedAtStart()
  const [said, setSaid] = useState('')
  const groups = favouritesOf([...start.fav, ...fav])
  return (
    <>
      <PageHeader title="Favoritos" sub={groups.length > 0 ? 'O que você guardou para não esquecer' : undefined} crumbs={[{ to: '/minha-viagem', label: 'Minha viagem' }]}>
        {groups.length > 0 ? <p className="fine saved-intro">Ficam só neste aparelho. Para marcar por onde já passou, use <Link to="/ja-vi">Já vi</Link>.</p> : (
          <>
            <p className="lead">Toque no coração <Icon name="heart" /> de um lugar, passeio ou prato: ele fica guardado aqui, para achar depressa e pôr na viagem.</p>
            <p className="actions"><Link className="btn" to="/lugares">Ver lugares de Barcelona</Link><Link className="btn btn-quiet" to="/passeios">Ver passeios</Link></p>
          </>
        )}
      </PageHeader>
      <p className="sr" role="status">{said}</p>
      {groups.length > 0 && (
        <Paged parts={groups.map(g => ({ id: g.id, title: g.title }))}>
          <div className="wrap favs">
            {groups.map(g => <Group key={g.id} id={g.id} title={g.title}><ul className="saved-list">{g.items.map(i => <Row key={i.id} i={i} on={fav.includes(i.id)} say={setSaid} />)}</ul></Group>)}
          </div>
        </Paged>
      )}
    </>
  )
}
