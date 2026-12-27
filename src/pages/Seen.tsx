/** "Já vi": tudo o que o guia tem para visitar e provar, para marcar neste aparelho. O que se marca fica no lugar, com "Desfazer". */
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { SavedRow } from '../components/SavedRow'
import { guideRoutes, nextToSee, progressOf, seenGroups, type GuideRoute, type Item, type Progress, type SeenGroup } from '../guide-items'
import { useTitle } from '../lib'
import { setSeen, useSaved, useSavedAtStart } from '../saved'
import './seen.css'

const parts = [{ id: 'a-seguir', title: 'O que ver a seguir' }, { id: 'roteiros', title: 'Roteiros prontos' }, ...seenGroups.map(g => ({ id: g.id, title: g.title }))]
const Bar = ({ done, total, label }: Progress & { label: string }) => <progress className="seen-bar" value={done} max={total} aria-label={label} />

type Mark = (id: string, name: string, on: boolean, verb: SeenGroup['verb']) => void

function Row({ i, verb, on, mark }: { i: Item; verb: SeenGroup['verb']; on: boolean; mark: Mark }) {
  const box = useRef<HTMLInputElement>(null)
  return (
    <SavedRow {...i} off={on}
      before={<label className="seen-check"><input ref={box} type="checkbox" checked={on} onChange={() => mark(i.id, i.name, !on, verb)} aria-label={`${verb}: ${i.name}`} /></label>}
      // O botão some ao ser tocado: o foco passa para a caixa da mesma linha.
      action={on && <button type="button" className="saved-act" aria-label={`Desfazer “${verb}”: ${i.name}`} onClick={() => { mark(i.id, i.name, false, verb); box.current?.focus() }}>Desfazer</button>} />
  )
}

function RouteRow({ r, seen }: { r: GuideRoute; seen: string[] }) {
  const { done, total } = progressOf(r.places, seen)
  const marked = r.marks.filter(m => seen.includes(m))
  const days = marked.map(m => m.split('/')[1])
  return (
    <li>
      <p><Link to={r.to}>{r.title}</Link><span className="fine">{total ? `${done} de ${total} ${total === 1 ? 'lugar' : 'lugares'}` : r.note}</span></p>
      {total > 0 && <Bar done={done} total={total} label={`Progresso: ${r.title}`} />}
      {marked.length > 0 && (
        <p className="seen-marked">
          <span className="fine">{r.marks.length > 1 && marked.length < r.marks.length ? `Você marcou “Já vi” ${days.length > 1 ? `nos dias ${days.join(' e ')}` : `no dia ${days[0]}`}.` : 'Você marcou o roteiro como “Já vi”.'}</span>
          <button type="button" className="saved-act" aria-label={`Desfazer “Já vi”: ${r.title}`} onClick={() => setSeen(marked, false)}>Desfazer</button>
        </p>
      )}
    </li>
  )
}

export default function Seen() {
  useTitle('Já vi')
  const { seen } = useSaved()
  // As listas saem do que estava marcado ao abrir a página: o que se marca agora não some delas.
  const [start, renew] = useSavedAtStart()
  const [params, setParams] = useSearchParams()
  const [said, setSaid] = useState('')
  const onlyLeft = params.get('mostrar') === 'falta'
  const show = (left: boolean) => { renew(); setParams(left ? { mostrar: 'falta' } : {}, { replace: true }) }
  const mark: Mark = (id, name, on, verb) => { setSeen([id], on); setSaid(on ? `${name}: marcado como “${verb}”.` : `${name}: marcação desfeita.`) }
  const next = nextToSee(start.seen)
  const clear = () => { if (window.confirm('Apagar todas as marcações desta página neste aparelho? Os favoritos continuam.')) { setSeen(seen, false); renew() } }
  const [three, ...others] = guideRoutes
  return (
    <>
      <PageHeader title="Já vi" sub="Marque o que já conhece. Nada some: dá para desfazer quando quiser" crumbs={[{ to: '/minha-viagem', label: 'Minha viagem' }]}>
        <p className="fine saved-intro">As marcações ficam só neste aparelho e são as mesmas do botão “Já vi” das fichas. O que você quer guardar para depois está em <Link to="/favoritos">Favoritos</Link>.</p>
      </PageHeader>
      <Paged parts={parts}>
      <div className="wrap seen">
        <p className="sr" role="status">{said}</p>
        <section id="a-seguir" tabIndex={-1} aria-labelledby="h-a-seguir">
          <h2 id="h-a-seguir">O que ver a seguir</h2>
          <p className="fine">Primeiro os lugares do roteiro de três dias; depois o resto de Barcelona, os lugares fora da cidade e os museus.</p>
          {next.length ? <ul className="saved-list">{next.map(i => <Row key={i.id} i={i} verb="Já vi" on={seen.includes(i.id)} mark={mark} />)}</ul> : <p>Você já viu todos os lugares do guia.</p>}
          {/* O lugar do botão já existe antes de ele aparecer: marcar algo mais abaixo não empurra a página. */}
          {next.length > 0 && <p className="actions" style={next.some(i => seen.includes(i.id)) ? undefined : { visibility: 'hidden' }}><button type="button" className="btn btn-quiet" onClick={renew}>Trocar os vistos por outros</button></p>}
        </section>

        <section id="roteiros" tabIndex={-1} className="seen-group" aria-labelledby="h-roteiros">
          <h2 id="h-roteiros">Roteiros prontos</h2>
          <p className="fine">Quantos lugares de cada roteiro você já viu.</p>
          <ul className="seen-routes"><RouteRow r={three} seen={seen} /></ul>
          <details>
            <summary><span>Os outros roteiros</span><span className="fine">{others.length}</span></summary>
            <ul className="seen-routes">{others.map(r => <RouteRow key={r.id} r={r} seen={seen} />)}</ul>
          </details>
        </section>

        <div className="chips seen-show" role="group" aria-label="Mostrar">
          <span>Mostrar:</span>
          <button type="button" className="chip" aria-pressed={!onlyLeft} onClick={() => show(false)}>Tudo</button>
          <button type="button" className="chip" aria-pressed={onlyLeft} onClick={() => show(true)}>Só o que falta</button>
        </div>

        {seenGroups.map((g, n) => {
          const p = progressOf(g.items.map(i => i.id), seen)
          const list = onlyLeft ? g.items.filter(i => !(start.seen.includes(i.id) && seen.includes(i.id))) : g.items
          return (
            <section key={g.id} id={g.id} tabIndex={-1} className="seen-group" aria-labelledby={`h-${g.id}`}>
              <details open={n === 0}>
                <summary>
                  <h2 id={`h-${g.id}`}>{g.title}</h2>
                  <span className="fine">{p.done} de {p.total}</span>
                  <Bar {...p} label={`Progresso: ${g.title}`} />
                </summary>
                {list.length ? <ul className="saved-list">{list.map(i => <Row key={i.id} i={i} verb={g.verb} on={seen.includes(i.id)} mark={mark} />)}</ul> : <p>Nada falta aqui.</p>}
              </details>
            </section>
          )
        })}

        {seen.length > 0 && <p className="seen-clear"><button type="button" onClick={clear}>Limpar marcações</button></p>}
      </div>
      </Paged>
    </>
  )
}
