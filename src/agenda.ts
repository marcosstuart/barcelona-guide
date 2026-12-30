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
  { id: 'criancas', title: 'Oficinas e jogos' },
  { id: 'arlivre', title: 'Ar livre e esporte' },
  { id: 'comida', title: 'Comida e bebida' },
]
/** O que a página oficial diz da disponibilidade. Sem campo: anunciado. */
export type Status = 'anunciado' | 'lotado' | 'inscricoes-encerradas' | 'cancelado'
export const statusLabels: Record<Exclude<Status, 'anunciado'>, string> = { lotado: 'lotado', 'inscricoes-encerradas': 'inscrições encerradas', cancelado: 'cancelado' }
/** O horário e a situação de um dia, quando a página oficial os dá dia a dia. */
export type Session = { date: string; time?: string; status?: Status }
export type AgendaEvent = {
  id: string; title: string; type: AgendaType
  /** Primeiro e último dia, "AAAA-MM-DD" */
  from: string; to: string
  /** Quando não é todos os dias do período: os dias certos */
  dates?: string[]
  /** Dias do período em que não acontece (fechado) */
  except?: string[]
  time?: string; place: string; price?: string
  /** Situação da atividade inteira; a de um dia só vai em `sessions` */
  status?: Status
  sessions?: Session[]
  /** Quando foi conferida e em que página oficial. null: a página recusou o acesso, não conferida. */
  checked?: { date: string; url: string } | null
  /** Uma ou duas frases, com palavras do guia */
  text: string
  /** Página oficial da atividade */
  url: string
  /** Newsletter de onde veio a pista */
  source: string
  /** Grande atividade, das que valem planejar com antecedência: entra na visão «Destaques» */
  featured?: boolean
  /** Só para o que é fora de Barcelona: a cidade */
  city?: string
}
/** updated: última vez que a lista mudou. checked: última vez que as atividades foram conferidas nas páginas oficiais, com ou sem mudança. */
export const agenda = agendaJson as { updated: string; checked?: string; events: AgendaEvent[] }

/** Passados mais de STALE_DAYS dias sem conferência, a página avisa. */
export const STALE_DAYS = 7
export const daysSince = (date: string, today: string) => Math.round((new Date(`${today}T12:00:00Z`).getTime() - new Date(`${date}T12:00:00Z`).getTime()) / 864e5)
export const isStale = (checked: string, today: string) => daysSince(checked, today) > STALE_DAYS

const noon = (date: string) => new Date(`${date}T12:00:00Z`)
export const addDays = (date: string, n: number) => new Date(noon(date).getTime() + n * 864e5).toISOString().slice(0, 10)
const short = (date: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(noon(date)).replace('.', '')

export const happensOn = (e: AgendaEvent, date: string) => !e.except?.includes(date) && (e.dates ? e.dates.includes(date) : e.from <= date && date <= e.to)

export const statusOn = (e: AgendaEvent, date: string): Status => e.status ?? e.sessions?.find(s => s.date === date)?.status ?? 'anunciado'
/** Acontece no dia e pode ser oferecida: nem lotada, nem com inscrições encerradas, nem cancelada. */
export const openOn = (e: AgendaEvent, date: string) => happensOn(e, date) && statusOn(e, date) === 'anunciado'

/** O rótulo quando, em todos os dias escolhidos em que acontece, não dá para ir. */
export function badgeOf(e: AgendaEvent, dates: string[]): string | undefined {
  const on = dates.filter(d => happensOn(e, d))
  if (!on.length || on.some(d => statusOn(e, d) === 'anunciado')) return e.status && e.status !== 'anunciado' ? statusLabels[e.status] : undefined
  const s = statusOn(e, on[0])
  return s === 'anunciado' ? undefined : statusLabels[s]
}

/** O fim de semana que vale para esta data: sábado e domingo; num domingo, só o próprio dia. */
export function weekendOf(date: string): string[] {
  const wd = noon(date).getUTCDay()
  if (wd === 0) return [date]
  const sat = addDays(date, 6 - wd)
  return [sat, addDays(sat, 1)]
}

/** As atividades que acontecem em pelo menos um destes dias. Primeiro as que acabam antes. */
export const eventsOn = (events: AgendaEvent[], dates: string[], onlyOpen = false) =>
  events.filter(e => dates.some(d => (onlyOpen ? openOn : happensOn)(e, d))).sort((a, b) => a.to.localeCompare(b.to) || a.title.localeCompare(b.title, 'pt'))

export const byType = (events: AgendaEvent[]) =>
  agendaTypes.map(t => ({ ...t, events: events.filter(e => e.type === t.id) })).filter(g => g.events.length)

/** "só hoje", "só em 31 dez", "29 dez e 5 jan", "até 6 jan", "de 2 a 5 jan" — visto a partir de `today`. */
export function whenText(e: AgendaEvent, today: string): string {
  const list = (l: string[]) => l.map(d => (d === today ? 'hoje' : short(d))).join(', ').replace(/, ([^,]*)$/, ' e $1')
  if (e.dates) {
    const next = e.dates.filter(d => d >= today), open = next.filter(d => statusOn(e, d) === 'anunciado')
    const off = next.filter(d => !open.includes(d)).map(d => `${d === today ? 'hoje' : short(d)}: ${statusLabels[statusOn(e, d) as keyof typeof statusLabels]}`)
    return !off.length ? list(next) : open.length ? `${list(open)} (${off.join('; ')})` : off.join('; ')
  }
  if (e.from === e.to) return e.from === today ? 'só hoje' : `só em ${short(e.from)}`
  if (e.to === today) return 'último dia hoje'
  const off = (e.except ?? []).filter(d => d >= today && d <= e.to)
  return `${e.from > today ? `de ${short(e.from)} a ${short(e.to)}` : `até ${short(e.to)}`}${off.length ? `, menos ${list(off)}` : ''}`
}

/** O horário dos dias escolhidos (ou, sem escolha, dos que faltam), dia a dia quando a página oficial os separa. */
export function timeText(e: AgendaEvent, today: string, dates: string[] = []): string {
  const next = (e.sessions ?? []).filter(s => s.date >= today)
  const picked = next.filter(s => dates.includes(s.date)), list = picked.length ? picked : next
  if (!list.length) return e.time ?? 'horário não informado'
  if (list.length === 1 && picked.length === 1 && dates.filter(d => happensOn(e, d)).length === 1) return list[0].time ?? 'horário não informado'
  return list.map(s => `${s.date === today ? 'hoje' : short(s.date)}: ${s.time ?? 'horário não informado'}`).join('; ')
}

/** A linha de fatos de uma atividade. O que a página oficial não diz aparece como "não informado", nunca como suposição. */
export const factsOf = (e: AgendaEvent, today: string, dates: string[] = []): string[] => [whenText(e, today), timeText(e, today, dates), e.place, e.price ?? 'preço não informado', ...(e.checked === null ? ['não conferido na página oficial'] : [])]

/** As atividades que ainda não venceram, vistas de `today`. */
export const liveEvents = (events: AgendaEvent[], today: string) => events.filter(e => e.to >= today && (!e.dates || e.dates.some(d => d >= today)))

/** O que dizer quando não há nada para mostrar: sem atividades anotadas no período, ou sem nenhuma na agenda. */
export const emptyText = (label: string, anyLive: boolean) => anyLive
  ? `O guia não tem nenhuma atividade anotada ${label}. Isso não quer dizer que a cidade esteja parada: veja a programação oficial em barcelona.cat/agenda ou escolha outro dia.`
  : 'O guia não tem nenhuma atividade anotada para os próximos dias. A lista é feita à mão e pode estar atrasada: veja a programação oficial em barcelona.cat/agenda.'

/** Os dias, a partir de hoje, em que ainda há alguma coisa anotada. */
export const lastDay = (events: AgendaEvent[]) => events.reduce((m, e) => (e.to > m ? e.to : m), '')
