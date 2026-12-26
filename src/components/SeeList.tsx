import { Credit, Rich } from './ui'
import type { Photo, Sight } from '../data/types'
import { asset, photoById } from '../lib'

/** "Nome: frase" -> nome em destaque. */
const Line = ({ text }: { text: string }) => {
  const k = text.indexOf(': ')
  return k > 0 ? <><strong>{text.slice(0, k)}:</strong> <Rich text={text.slice(k + 2)} /></> : <Rich text={text} />
}

const SightPhoto = ({ photo, size }: { photo: Photo; size: 'thumb' | 'full' }) => {
  const thumb = size === 'thumb'
  const width = thumb ? 400 : photo.width
  return (
    <img
      className={thumb ? 'sight-thumb' : 'sight-photo'}
      src={asset(`${photo.file}${thumb ? '-400' : ''}.jpg`)}
      width={width}
      height={Math.round(photo.height * width / photo.width)}
      alt={thumb ? '' : photo.alt}
      loading="lazy"
      decoding="async"
    />
  )
}

function SightItem({ line, sight }: { line: string; sight: Sight }) {
  const photo = sight.photo ? photoById(sight.photo) : undefined
  return (
    <li className="sight">
      <details>
        <summary>
          {photo ? <SightPhoto photo={photo} size="thumb" /> : <span className="sight-thumb sight-nophoto" />}
          <span><Line text={line} /><span className="sight-more" /></span>
        </summary>
        <div className="sight-body">
          {photo && <figure><SightPhoto photo={photo} size="full" /><figcaption>{photo.caption}. <Credit photo={photo} /></figcaption></figure>}
          {sight.text.map(p => <p key={p}>{p}</p>)}
          {!!sight.look?.length && <><h4>Repare em</h4><ul className="sight-look">{sight.look.map(t => <li key={t}>{t}</li>)}</ul></>}
          {!!sight.highlights?.length && <><h4>Imperdíveis</h4><ul className="sight-highlights">{sight.highlights.map(h => {
            const hp = h.photo ? photoById(h.photo) : undefined
            return <li key={h.name}>
              {hp && <figure><SightPhoto photo={hp} size="full" /><figcaption>{hp.caption}. <Credit photo={hp} /></figcaption></figure>}
              <h5>{h.name}</h5>
              {h.text.map(p => <p key={p}>{p}</p>)}
            </li>
          })}</ul></>}
          {sight.sources.length > 0 && <p className="sight-sources">{sight.sources.length > 1 ? 'Fontes' : 'Fonte'}: {sight.sources.map((s, n) => <span key={s.url}>{n > 0 && '; '}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p>}
        </div>
      </details>
    </li>
  )
}

/** `items` pode ser só um grupo de `see`; o índice do detalhe conta-se sempre sobre `see` inteiro. */
export function SeeList({ items, see, sights }: { items: string[]; see: string[]; sights: Sight[] }) {
  const of = (s: string) => sights.find(x => x.see === see.indexOf(s))
  return (
    <ul className={`see-list${items.some(of) ? ' sight-list' : ''}`}>
      {items.map(s => {
        const sight = of(s)
        return sight ? <SightItem key={s} line={s} sight={sight} /> : <li key={s}><Line text={s} /></li>
      })}
    </ul>
  )
}
