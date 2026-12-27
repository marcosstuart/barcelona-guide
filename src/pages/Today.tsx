import { Suspense, lazy } from 'react'
import { NearList, useNear } from '../components/NearList'
import { PageHeader } from '../components/PageHeader'
import { useHere } from '../here'
import { useTitle } from '../lib'
import './start.css'

/** À parte: traz o motor e os horários do planejador, que "Perto" não usa. */
const DayBlocks = lazy(() => import('../components/DayBlocks'))

/** O HTML publicado desta página não traz conteúdo (scripts/prerender.ts): a data, a hora e as distâncias só existem no navegador. */
export default function Today() {
  useTitle('O que fazer hoje')
  return (
    <>
      <PageHeader title="O que fazer hoje" crumbs={[{ to: '/', label: 'Início' }]} />
      <div className="wrap today">
        <Suspense fallback={<p className="loading" role="status">Vendo o que está aberto hoje…</p>}><DayBlocks /></Suspense>
      </div>
    </>
  )
}
export function Near() {
  useTitle('Perto')
  const near = useNear(useHere())
  return (
    <>
      <PageHeader title="Perto" crumbs={[{ to: '/', label: 'Início' }]}><p className="lead">O que há por perto, de casa ou de onde você está agora.</p></PageHeader>
      <div className="wrap today"><NearList near={near} hint /></div>
    </>
  )
}
