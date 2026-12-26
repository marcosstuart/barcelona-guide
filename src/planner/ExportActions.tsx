/** Botões "Enviar por e-mail" e "Adicionar ao calendário" do cabeçalho da viagem. */
import { useState } from 'react'
import { Icon } from '../components/ui'
import { downloadIcs, mailDraft, tripText } from './export'
import { shareUrl } from './store'
import type { Plan, Trip } from './types'

/* Viagem só de leitura ganha um identificador novo a cada visita; este sai do link e mantém os eventos estáveis. */
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) }

export default function ExportActions({ trip, plan, readOnly, onOpen }: { trip: Trip; plan: Plan; readOnly: boolean; onOpen: () => void }) {
  const [msg, setMsg] = useState('')
  const say = (text: string) => { onOpen(); setMsg(text) }
  const email = async () => {
    try {
      const url = shareUrl(trip)
      // Nos celulares os apps de e-mail aceitam o corpo inteiro; no computador alguns programas cortam links longos
      const full = `mailto:?subject=${encodeURIComponent(trip.name)}&body=${encodeURIComponent(tripText(trip, plan, url))}`
      if (window.matchMedia?.('(pointer: coarse)').matches && full.length < 15000) { window.location.href = full; say(''); return }
      const draft = mailDraft(trip, plan, url)
      let note = ''
      if (draft.level !== 'completa') {
        note = 'Para caber no e-mail, a programação vai resumida.'
        try {
          await navigator.clipboard.writeText(tripText(trip, plan, url))
          note += ' A versão completa foi copiada: cole no corpo se quiser.'
        } catch { /* sem acesso à área de transferência */ }
      }
      window.location.href = draft.href
      say(note)
    } catch (e) {
      console.warn(e)
      say('Não foi possível preparar o e-mail.')
    }
  }
  const calendar = () => {
    try {
      const url = shareUrl(trip)
      downloadIcs(readOnly ? { ...trip, id: hash(url) } : trip, plan, url)
      say('Abra o arquivo para adicionar ao calendário. Se mudar a viagem, exporte de novo.')
    } catch (e) {
      console.warn(e)
      say('Não foi possível criar o arquivo de calendário.')
    }
  }
  return (
    <>
      <button type="button" className="btn btn-quiet" onClick={email}><Icon name="mail" />Enviar por e-mail</button>
      <button type="button" className="btn btn-quiet" onClick={calendar}><Icon name="calendar" />Adicionar ao calendário</button>
      <div className="mv-toast" aria-live="polite">
        {msg && <p><span>{msg}</span><button type="button" className="mv-ico" aria-label="Fechar aviso" onClick={() => setMsg('')}><Icon name="close" /></button></p>}
      </div>
    </>
  )
}
