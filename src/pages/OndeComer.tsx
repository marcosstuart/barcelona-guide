import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { foodPhotoOf } from '../components/Taste'
import { useTitle } from '../lib'

/** Onde comer: os restaurantes do guia. Enquanto a curadoria não está aprovada, só o aviso. */
export default function OndeComer() {
  useTitle('Onde comer')
  return (
    <>
      <PageHeader cover title="Onde comer" sub="Restaurantes escolhidos pelo guia" photo={foodPhotoOf('pa-amb-tomaquet')} />
      <div className="wrap lp">
        <div className="soon">
          <h2>Em preparação</h2>
          <p>Os restaurantes entram aqui quando a escolha estiver pronta.</p>
          <p className="actions"><Link className="btn btn-quiet" to="/comida">Enquanto isso: o que provar na Catalunha</Link></p>
        </div>
      </div>
    </>
  )
}
