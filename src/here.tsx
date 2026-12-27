import { useState } from 'react'
import { Icon } from './components/ui'
import type { Point } from './near'

type State = 'parado' | 'explica' | 'procura' | 'negado' | 'erro' | 'ok'

/** A última posição dada, só na memória enquanto o site está aberto: serve à ordem "Mais perto primeiro" das listas. */
let last: Point | null = null
export const lastHere = () => last

/** A posição de quem lê: pedida só depois do toque em "Usar agora" e mantida só enquanto a página está aberta. */
export function useHere() {
  const [state, setState] = useState<State>('parado')
  const [at, setAt] = useState<Point | null>(null)
  const ask = () => {
    if (!('geolocation' in navigator)) return setState('erro')
    setState('procura')
    navigator.geolocation.getCurrentPosition(
      p => { last = { lat: p.coords.latitude, lng: p.coords.longitude }; setAt(last); setState('ok') },
      e => { last = null; setAt(null); setState(e.code === e.PERMISSION_DENIED ? 'negado' : 'erro') },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    )
  }
  return { at, state, ask, explain: () => setState('explica'), close: () => setState(at ? 'ok' : 'parado'), forget: () => { last = null; setAt(null); setState('parado') } }
}
export type Here = ReturnType<typeof useHere>

/** A explicação antes do pedido do navegador, e o que dizer se ele não der certo. `keep`: o que continua valendo sem a localização. */
export function AskHere({ here, keep, note }: { here: Here; keep: string; note?: string }) {
  const { state, ask, close } = here
  return (
    <div className="here" role="status">
      {state === 'explica' && (
        <div className="here-box">
          <p>Usar minha localização agora? Ela não é guardada nem enviada. {note}</p>
          <p className="actions"><button type="button" className="btn" onClick={ask}>Usar agora</button><button type="button" className="btn btn-quiet" onClick={close}>Agora não</button></p>
        </div>
      )}
      {state === 'procura' && <div className="here-box"><p>Procurando onde você está…</p></div>}
      {(state === 'negado' || state === 'erro') && (
        <div className="here-box">
          <p>{state === 'negado' ? 'Tudo bem, sem a localização.' : 'Não deu para saber onde você está.'} {keep}{state === 'negado' && ' Se mudar de ideia, libere a localização para este site nos ajustes do navegador.'}</p>
          <p className="actions">{state === 'erro' && <button type="button" className="btn" onClick={ask}>Tentar de novo</button>}<button type="button" className="btn btn-quiet" onClick={close}>Fechar</button></p>
        </div>
      )}
    </div>
  )
}
export const HereButton = ({ here, label }: { here: Here; label: string }) => (
  <button type="button" aria-pressed={!!here.at} onClick={here.at ? here.forget : here.explain}><Icon name="centre" />{label}</button>
)
