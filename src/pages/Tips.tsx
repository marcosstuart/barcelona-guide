import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { Section } from '../components/Section'
import { Shortcuts } from '../components/Shortcuts'
import { Blocks } from '../components/ui'
import { areas, organiseIntro, tips } from '../data/practical-tips'
import { useTitle } from '../lib'
import { slug } from '../slug'

export default function Tips() {
  useTitle('Dicas práticas')
  const last = tips[tips.length - 1], first = tips.slice(0, -1)
  return (
    <>
      <PageHeader title="Dicas práticas" crumbs={[{ to: '/', label: 'Início' }]}>
        <Shortcuts links={[{ to: '/chegar', icon: 'home', label: 'Do aeroporto a casa' }]} />
      </PageHeader>
      <Paged parts={[...first, { title: 'Como organizar as visitas' }, last].map(t => ({ id: slug(t.title), title: t.title }))}>
        <div className="tips-page">
        {first.map(t => <Section key={t.title} id={slug(t.title)} title={t.title}><Blocks blocks={t.blocks} /></Section>)}
        <Section id="como-organizar-as-visitas" title="Como organizar as visitas">
          {organiseIntro.map(p => <p key={p} className="lead">{p}</p>)}
          <div className="areas">
            {areas.map(a => <section key={a.title}><h3>{a.title}</h3><Blocks blocks={a.blocks} /></section>)}
          </div>
          <p className="actions"><Link className="btn" to="/tres-dias">Barcelona em três dias</Link><Link className="btn btn-quiet" to="/mapa">Ver no mapa</Link></p>
        </Section>
        <Section id={slug(last.title)} title={last.title}><div className="prose"><Blocks blocks={last.blocks} /></div></Section>
        </div>
      </Paged>
    </>
  )
}
