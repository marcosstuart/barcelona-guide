import { Suspense, lazy } from 'react'
import { PageHeader } from '../components/PageHeader'
import { useTitle } from '../lib'
import './start.css'

/** À parte: traz o motor e os horários do planejador, que "Perto" não usa. */
const DayBlocks = lazy(() => import('../components/DayBlocks'))
const AgendaSections = lazy(() => import('../components/Agenda'))
const NearSections = lazy(() => import('../components/NearList'))
const ver = [{ to: '/ver', label: 'O que ver' }]
const Wait = ({ children }: { children: string }) => <p className="loading" role="status">{children}</p>

/* O HTML publicado destas páginas não traz conteúdo (scripts/prerender.ts): a data, a hora e as distâncias só existem no navegador.
   Por isso os blocos, e a barra das seções que os lista, montam-se só ali. */
export default function Today() {
  useTitle('O que fazer hoje')
  return (
    <>
      <PageHeader title="O que fazer hoje" crumbs={ver} />
      <Suspense fallback={<Wait>Vendo o que está aberto hoje…</Wait>}><DayBlocks /></Suspense>
    </>
  )
}
/** A agenda da cidade em página própria; a mesma lista aparece, recolhida, em "O que fazer hoje". */
export function AgendaPage() {
  useTitle('Agenda da cidade')
  return (
    <>
      <PageHeader title="Agenda da cidade" crumbs={ver}><p className="lead">Feiras, festas, música e outras atividades com data marcada, hoje, no fim de semana ou no dia que você escolher.</p></PageHeader>
      <Suspense fallback={<Wait>Abrindo a agenda…</Wait>}><AgendaSections /></Suspense>
    </>
  )
}
export function Near() {
  useTitle('Perto')
  return (
    <>
      <PageHeader title="Perto" crumbs={ver}><p className="lead">O que há por perto, de casa ou de onde você está agora.</p></PageHeader>
      <Suspense fallback={<Wait>Medindo as distâncias…</Wait>}><NearSections /></Suspense>
    </>
  )
}
