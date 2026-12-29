import { Suspense, lazy } from 'react'
import { PageHeader } from '../components/PageHeader'
import { heroOf, useTitle } from '../lib'
import './start.css'

/** À parte: traz o motor e os horários do planejador, que "Lugares perto" não usa. */
const DayBlocks = lazy(() => import('../components/DayBlocks'))
const NearSections = lazy(() => import('../components/NearList'))
const Wait = ({ children }: { children: string }) => <p className="loading" role="status">{children}</p>

/* O HTML publicado destas páginas não traz conteúdo (scripts/prerender.ts): a data, a hora e as distâncias só existem no navegador.
   Por isso os blocos, e a barra das seções que os lista, montam-se só ali. */
export default function Today() {
  useTitle('Abertos hoje')
  return (
    <>
      <PageHeader cover title="Agenda" sub="O que há para fazer, por dia" photo={heroOf('gracia')} />
      <Suspense fallback={<Wait>Vendo o que está aberto hoje…</Wait>}><DayBlocks /></Suspense>
    </>
  )
}
export function Near() {
  useTitle('Lugares perto')
  return (
    <>
      <PageHeader cover title="Agenda" sub="O que há por perto, de casa ou de onde você está agora" photo={heroOf('passeig-de-sant-joan')} />
      <Suspense fallback={<Wait>Medindo as distâncias…</Wait>}><NearSections /></Suspense>
    </>
  )
}
