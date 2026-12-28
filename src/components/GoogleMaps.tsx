import { useEffect, useState } from 'react'
import { dayLinks, dayNote, downloadKml, linkText, mapStops, modeName, type MapDay, type MapPoint } from '../gmaps'
import { Icon } from './Icon'

/** "Abrir no Google Maps" de um dia: um botão, ou um por trecho quando a rota não cabe num link só. Sem paradas com coordenada, nada. */
export function DayRoute({ day: plain, of, label = 'Abrir no Google Maps', fold, fromHome }: { day: MapDay; /** De que dia se trata, para leitores de tela */ of: string; label?: string; /** Recolhe os trechos quando são vários */ fold?: boolean; /** Roteiros do guia: a rota começa e acaba em casa */ fromHome?: boolean }) {
  // A casa só entra no navegador, depois de a página abrir: assim as coordenadas não ficam escritas nas páginas publicadas.
  const [home, setHome] = useState<MapPoint>()
  useEffect(() => { if (fromHome) import('../data/home').then(m => setHome({ name: 'Casa', lat: m.home.lat, lng: m.home.lng })) }, [fromHome])
  const day = home ? { ...plain, home } : plain
  const links = dayLinks(day)
  const open = (p?: MapPoint) => !p || p.name === 'centro de Barcelona', a = open(plain.from), b = open(plain.to)
  const ends = home && (a || b) ? `${a && b ? 'Começa e termina' : a ? 'Começa' : 'Termina'} em casa. ` : ''
  if (!links.length) return null
  const note = dayNote(day, links), n = mapStops(day).filter(s => !s.extra).length
  const one = links.length === 1 ? links[0] : undefined
  const body = (
    <>
      <ul className="gmaps-links">
        {links.map((l, i) => (
          <li key={l.href}>
            <a className="btn btn-quiet" href={l.href} target="_blank" rel="noopener noreferrer">
              {one ? <><Icon name="out" />{label}</> : linkText(l, i, day)}<span className="sr"> ({one ? `${of}, ${modeName[l.mode]}, ` : ''}abre em nova aba)</span>
            </a>
          </li>
        ))}
      </ul>
      {(one || note || ends) && <p className="fine">{one && `Rota ${modeName[one.mode].replace('transporte', 'de transporte')}, ${n} ${n === 1 ? 'parada' : 'paradas'}.`} {ends}{note}</p>}
    </>
  )
  return (
    <div className="gmaps" role="group" aria-label={`Google Maps: ${of}`}>
      {!one && fold
        ? <details className="gmaps-fold"><summary className="btn btn-quiet"><Icon name="out" />{label} ({links.length} partes)</summary>{body}</details>
        : <>{!one && <p className="gmaps-t"><Icon name="out" />{label}</p>}{body}</>}
    </div>
  )
}

/** Endereço público do guia, com barra no fim. */
export const siteUrl = () => `${location.origin}${import.meta.env.BASE_URL}`
export const KmlHelp = ({ id }: { id?: string }) => <p className="fine gmaps-help" id={id}>Para ter os pontos, com os nomes, no seu Google Maps. Só dá para fazer no computador: baixe o arquivo (KML é o formato de mapas do Google) e, no <a href="https://www.google.com/mymaps" target="_blank" rel="noopener noreferrer">Google My Maps</a>, vá em Criar um novo mapa → Importar → escolha o arquivo. Depois ele aparece no app do Google Maps, em Você → Maps.</p>

/** O roteiro inteiro num arquivo, com a instrução ao lado. */
export function KmlDownload({ name, days, label = 'Baixar para o Google Maps (KML)' }: { name: string; days: MapDay[]; label?: string }) {
  return (
    <div className="gmaps">
      <button type="button" className="btn btn-quiet" aria-describedby="kml-ajuda" onClick={() => downloadKml(name, days, siteUrl())}><Icon name="download" />{label}</button>
      <KmlHelp id="kml-ajuda" />
    </div>
  )
}
