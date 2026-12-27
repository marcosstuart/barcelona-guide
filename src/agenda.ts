/**
 * Agenda da cidade: atividades com data, tiradas das newsletters que o guia assina e reescritas no padrão do guia (src/data/agenda.json).
 * Só funções puras: a data entra como parâmetro. Atividade vencida não aparece, mesmo que o arquivo não seja atualizado.
 */
import agendaJson from './data/agenda.json' with { type: 'json' }

export type AgendaType = 'festas' | 'feiras' | 'musica' | 'teatro' | 'exposicoes' | 'cinema' | 'criancas' | 'arlivre' | 'comida'
/** Na ordem em que aparecem na página */
export const agendaTypes: { id: AgendaType; title: string }[] = [
  { id: 'festas', title: 'Festas e tradições' },
  { id: 'feiras', title: 'Feiras e mercados' },
  { id: 'musica', title: 'Música e noite' },
  { id: 'teatro', title: 'Teatro, dança e circo' },
  { id: 'exposicoes', title: 'Exposições' },
  { id: 'cinema', title: 'Cinema' },
  { id: 'criancas', title: 'Com crianças' },
  { id: 'arlivre', title: 'Ar livre e esporte' },
  { id: 'comida', title: 'Comida e bebida' },
]
export type AgendaEvent = {
  id: string; title: string; type: AgendaType
  /** Primeiro e último dia, "AAAA-MM-DD" */
  from: string; to: string
  /** Quando não é todos os dias do período: os dias certos */
  dates?: string[]
  time?: string; place: string; price?: string
  /** Uma ou duas frases, com palavras do guia */
  text: string
  /** Página oficial da atividade */
  url: string
  /** Newsletter de onde veio a pista */
  source: string
}
export const agenda = agendaJson as { updated: string; events: AgendaEvent[] }

const noon = (date: string) => new Date(`${date}T12:00:00Z`)
export const addDays = (date: string, n: number) => new Date(noon(date).getTime() + n * 864e5).toISOString().slice(0, 10)
const short = (date: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(noon(date)).replace('.', '')

export const happensOn = (e: AgendaEvent, date: string) => (e.dates ? e.dates.includes(date) : e.from <= date && date <= e.to)

/** O fim de semana que vale para esta data: sábado e domingo; num domingo, só o próprio dia. */
export function weekendOf(date: string): string[] {
  const wd = noon(date).getUTCDay()
  if (wd === 0) return [date]
  const sat = addDays(date, 6 - wd)
  return [sat, addDays(sat, 1)]
}

/** As atividades que acontecem em pelo menos um destes dias. Primeiro as que acabam antes. */
export const eventsOn = (events: AgendaEvent[], dates: string[]) =>
  events.filter(e => dates.some(d => happensOn(e, d))).sort((a, b) => a.to.localeCompare(b.to) || a.title.localeCompare(b.title, 'pt'))

export const byType = (events: AgendaEvent[]) =>
  agendaTypes.map(t => ({ ...t, events: events.filter(e => e.type === t.id) })).filter(g => g.events.length)

/** "só hoje", "só em 31 dez", "29 dez e 5 jan", "até 6 jan", "de 2 a 5 jan" — visto a partir de `today`. */
export function whenText(e: AgendaEvent, today: string): string {
  if (e.dates) { const left = e.dates.filter(d => d >= today); return left.map(d => (d === today ? 'hoje' : short(d))).join(' e ') }
  if (e.from === e.to) return e.from === today ? 'só hoje' : `só em ${short(e.from)}`
  if (e.to === today) return 'último dia hoje'
  return e.from > today ? `de ${short(e.from)} a ${short(e.to)}` : `até ${short(e.to)}`
}

/** Os dias, a partir de hoje, em que ainda há alguma coisa anotada. */
export const lastDay = (events: AgendaEvent[]) => events.reduce((m, e) => (e.to > m ? e.to : m), '')
