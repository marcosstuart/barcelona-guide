import { Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'
import { NearList, useNear } from '../components/NearList'
import { PageHeader } from '../components/PageHeader'
import { useHere } from '../here'
import { useTitle } from '../lib'
import './start.css'

/** À parte: traz o motor e os horários do planejador, que "Perto" não usa. */
const DayBlocks = lazy(() => import('../components/DayBlocks'))
const AgendaToday = lazy(() => import('../components/Agenda'))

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
/** A agenda da cidade em página própria; a mesma lista aparece em "O que fazer hoje". */
export function AgendaPage() {
  useTitle('Agenda da cidade')
  return (
    <>
      <PageHeader title="Agenda" crumbs={[{ to: '/', label: 'Início' }]}><p className="lead">O que acontece em Barcelona: hoje, no fim de semana ou no dia que você escolher.</p></PageHeader>
      <div className="wrap today agenda-page">
        <Suspense fallback={<p className="loading" role="status">Abrindo a agenda…</p>}><AgendaToday /></Suspense>
        <p className="actions"><Link className="btn btn-quiet" to="/hoje">O que está aberto hoje</Link></p>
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
