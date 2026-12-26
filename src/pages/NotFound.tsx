import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { useTitle } from '../lib'

export function NotFound() {
  useTitle('Página não encontrada')
  return (
    <PageHeader title="Esta rua não está no guia" crumbs={[{ to: '/', label: 'Início' }]}>
      <p className="lead">A página que você quer abrir não existe ou mudou de lugar.</p>
      <p className="actions"><Link className="btn" to="/lugares">Ver os 22 lugares</Link><Link className="btn btn-quiet" to="/mapa">Ver no mapa</Link></p>
    </PageHeader>
  )
}
