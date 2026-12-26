import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Blocks } from '../components/ui'
import { areas, organiseIntro, tips } from '../data/practical-tips'
import { useTitle } from '../lib'

export default function Tips() {
  useTitle('Dicas práticas')
  const last = tips[tips.length - 1]
  return (
    <>
      <PageHeader title="Dicas práticas" crumbs={[{ to: '/', label: 'Início' }]}>
        <p className="actions"><Link className="btn btn-quiet" to="/chegar">Do aeroporto a casa</Link></p>
      </PageHeader>
      <div className="wrap">
      <div className="tips">
        {tips.slice(0, -1).map(t => <section key={t.title}><h2>{t.title}</h2><Blocks blocks={t.blocks} /></section>)}
      </div>
      <section className="organise">
        <h2>Como organizar as visitas</h2>
        {organiseIntro.map(p => <p key={p} className="lead">{p}</p>)}
        <div className="areas">
          {areas.map(a => <section key={a.title}><h3>{a.title}</h3><Blocks blocks={a.blocks} /></section>)}
        </div>
        <p className="actions"><Link className="btn" to="/tres-dias">Barcelona em três dias</Link><Link className="btn btn-quiet" to="/mapa">Ver no mapa</Link></p>
      </section>
      <section className="last-word"><h2>{last.title}</h2><Blocks blocks={last.blocks} /></section>
      </div>
    </>
  )
}
