/**
 * "O que fazer hoje": o que aparece em cada bloco, para uma data e uma hora de Barcelona. Só funções puras: o relógio entra como parâmetro.
 * Quem sabe se um lugar abre é o motor do planejador (openOn); aqui só se compara a resposta dele com a hora.
 */
import museumsRaw from './data/museums.json' with { type: 'json' }
import { museumPlaceId } from './data/museum-place.ts'
import { activeTrip, holidaysOn, openOn, placeOf, plan } from './planner/engine.ts'
import { seenId } from './planner/use.ts'
import type { PPlace, Trip } from './planner/types'

/** Data "AAAA-MM-DD" e minutos desde a meia-noite, em Barcelona */
export type Moment = { date: string; min: number }

/** A hora de Barcelona, seja qual for o fuso do aparelho. */
export const momentOf = (now: Date): Moment => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]))
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }
}

const noonUtc = (date: string) => new Date(`${date}T12:00:00Z`)
const weekday = (date: string) => noonUtc(date).getUTCDay()
export const isFirstSunday = (date: string) => weekday(date) === 0 && +date.slice(8) <= 7
/** "Domingo, 27 de dezembro" */
export const dayTitle = (date: string) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(noonUtc(date)).replace(/^./, c => c.toUpperCase())
const hour = (m: number) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`
/** "às 10h", "à 1h" */
const at = (m: number) => `${m >= 60 && m < 120 ? 'à' : 'às'} ${hour(m)}`
/** "10:00–18:00" → "10h–18h" */
const hours = (text: string) => text.replace(/\b(\d\d):(\d\d)\b/g, (_, h, m) => hour(+h * 60 + +m))

const holidayNames = (date: string) => holidaysOn(date, new Set(['Barcelona'])).names

/** O planejador e a página Museus dão nomes diferentes ao mesmo museu: "museu/picasso" → "museu-picasso". */
export const plannerId = (cardId: string) => (cardId.startsWith('museu/') ? museumPlaceId(cardId.slice(6)) : cardId)

/** Hora de fechar que o guia não tem: o motor devolve o fim do dia. */
const NO_CLOSE = 1439
/** Com menos tempo do que isto até fechar, já não é sugestão. */
export const TOO_LATE = 20

export type Status =
  /** Rua, bairro, praça: não há porta */
  | { kind: 'livre'; text: string }
  /** Aberto agora */
  | { kind: 'aberto'; text: string; until: number; special: boolean }
  /** Ainda abre hoje */
  | { kind: 'abre'; text: string; until: number; special: boolean }
  /** Não abre hoje */
  | { kind: 'fechado'; text: string }
  /** Abriu hoje, mas já não dá para entrar */
  | { kind: 'fechou'; text: string }
  /** O guia não tem horário certo para este dia */
  | { kind: 'confira'; text: string }

/** O horário publicado diz alguma coisa sobre feriados? Se não, num feriado não se dá por certo que abre. */
const knowsHolidays = ({ ab }: PPlace) => !!(ab.excecoes?.length || ab.feriadosComoDomingo || ab.feriadosReligiosos || ab.fechaFeriados || ab.regras?.every(r => r.datas))

export function statusOf(id: string, { date, min }: Moment): Status {
  const p = placeOf(id), o = openOn(p, date)
  const holiday = holidayNames(date).length > 0
  if (o.kind === 'livre') {
    // Bairros com atrações de porta: o motor já diz o horário delas neste dia. Num feriado, nem todas publicam o que fazem.
    const inside = p.dentro?.length && o.text.match(/^Passear é livre\. (.+)$/)?.[1]
    return { kind: 'livre', text: !inside ? 'Acesso livre, a qualquer hora.' : holiday ? 'Passear é livre. Hoje é feriado: as atrações de dentro podem estar fechadas.' : `Passear é livre. ${hours(inside).replace('Abertura excepcional ao domingo; o texto não dá o horário', 'abre excepcionalmente neste domingo, sem hora publicada')}` }
  }
  if (o.kind === 'fechado' && !o.ref) {
    const usual = o.text.match(/fechado ((?:às|aos) [^.]+)/i)?.[1]
    return { kind: 'fechado', text: o.why === 'epoca' ? 'fechado nesta época do ano' : usual ? `fecha ${usual.replace('-feiras', '')}` : o.why === 'data' ? (holiday ? 'fechado neste feriado' : 'fechado nesta data') : 'não abre hoje, pelo horário do guia' }
  }
  if (o.kind !== 'aberto') return { kind: 'confira', text: o.note ? p.ab.excecoes?.find(e => e.nota && o.text.includes(e.nota))?.nota ?? 'horário especial, sem hora publicada' : o.ref ? 'o horário que o guia tem é de outra época' : 'o guia não tem o horário deste dia' }
  if (o.ref) return { kind: 'confira', text: 'o horário que o guia tem é de outra época' }
  if (holiday && !knowsHolidays(p)) return { kind: 'confira', text: 'hoje é feriado, e o guia não tem o horário de feriado' }

  const special = /horário especial deste dia/.test(o.text)
  const unsure = o.state === 'estimado' || /confirme|confira/i.test(p.ab.nota ?? '') || (holiday && !special && /outros feriados/i.test(p.ab.nota ?? ''))
  const tail = `${special ? ' (horário especial de hoje)' : ''}${unsure ? '; confirme antes de ir' : ''}`
  /** Última hora a que ainda se entra */
  const end = ([, close, last]: (typeof o.windows)[number]) => last ?? close
  const now = o.windows.filter(w => w[0] <= min && end(w) > min).sort((a, b) => end(b) - end(a))[0]
  if (now && now[1] === NO_CLOSE && now[2] === undefined) return { kind: 'confira', text: `abriu ${at(now[0])}, mas o guia não tem a hora de fechar` }
  if (now && end(now) - min >= TOO_LATE) {
    const [, close, last] = now, left = close - min
    const until = close === NO_CLOSE ? 'aberto' : o.dusk ? `aberto até o anoitecer, por volta das ${hour(close)}` : left < 60 ? `fecha em ${left} min` : `aberto até ${hour(close)}`
    return { kind: 'aberto', text: `${until}${last !== undefined ? `, última entrada ${at(last)}` : ''}${tail}`, until: end(now), special }
  }
  const next = o.windows.find(w => w[0] > min)
  if (next) return { kind: 'abre', text: `${o.windows.some(w => w[1] <= min) || now ? 'reabre' : 'abre'} ${at(next[0])}${next[1] === NO_CLOSE || o.dusk ? '' : ` e fecha ${at(next[1])}`}${tail}`, until: end(o.windows.at(-1)!), special }
  if (now) return { kind: 'fechou', text: now[2] !== undefined ? `última entrada ${at(now[2])}, daqui a ${now[2] - min} min` : `fecha ${at(now[1])}, daqui a ${now[1] - min} min` }
  const [, close, last] = o.windows.at(-1)!
  return { kind: 'fechou', text: last !== undefined && min < close ? `a última entrada foi ${at(last)}` : `já fechou, ${o.dusk ? 'ao anoitecer' : at(close)}` }
}

type Free = { firstSunday: boolean; sunday15: boolean }
const freeDays = new Map((museumsRaw.museums as { id: string; free: Free }[]).map(m => [museumPlaceId(m.id), m.free]))
const AFTERNOON = 15 * 60

/** Por que é grátis hoje, só pelo que os dados dizem em campo próprio; null se não for, ou se já não der para entrar. */
export function freeOn(id: string, m: Moment, status = statusOf(id, m)): { text: string; now: boolean } | null {
  if (status.kind === 'livre') return { text: 'sempre grátis', now: true }
  if (status.kind !== 'aberto' && status.kind !== 'abre') return null
  if (placeOf(id).preco.gratis) return { text: 'sempre grátis', now: true }
  const free = freeDays.get(id)
  if (free?.firstSunday && isFirstSunday(m.date)) return { text: 'grátis hoje, 1.º domingo do mês', now: true }
  if (free?.sunday15 && weekday(m.date) === 0 && status.until - AFTERNOON >= TOO_LATE) return m.min >= AFTERNOON ? { text: 'grátis agora: domingo depois das 15h', now: true } : { text: 'grátis a partir das 15h', now: false }
  return null
}

export type Item = {
  /** Chave de "Já vi" e do cartão: "barri-gotic", "museu/picasso" */
  key: string
  /** Distância, em metros */
  m: number
}
export type Entry<T extends Item> = { item: T; status: Status; free: ReturnType<typeof freeOn> }
export type Blocks<T extends Item> = { open: Entry<T>[]; outdoors: Entry<T>[]; free: Entry<T>[]; closed: Entry<T>[]; over: Entry<T>[]; check: Entry<T>[] }

/** Os lugares repartidos pelos blocos do dia. Os abertos agora vêm antes dos que ainda abrem; em cada parte, do mais perto ao mais longe. */
export function blocksFor<T extends Item>(items: T[], m: Moment): Blocks<T> {
  const all = [...items].sort((a, b) => a.m - b.m).map((item): Entry<T> => { const id = plannerId(item.key), status = statusOf(id, m); return { item, status, free: freeOn(id, m, status) } })
  const is = (...kinds: Status['kind'][]) => all.filter(e => kinds.includes(e.status.kind))
  const open = [...is('aberto'), ...is('abre')]
  return { open, outdoors: is('livre'), free: open.filter(e => e.free), closed: is('fechado'), over: is('fechou'), check: is('confira') }
}

/** O que há de particular neste dia: feriado, primeiro domingo, horários especiais. */
export function dayNotes(date: string, ids: string[]): string[] {
  const names = holidayNames(date), start = ids.map(id => statusOf(id, { date, min: 0 })), out: string[] = []
  if (names.length) out.push(`Feriado: ${names.map(n => n.replace(/ \(.*/, '')).join(' e ')}. Muitos lugares fecham ou mudam de horário.`)
  // Conta quem abre, não quem fecha: vale para 24 e 31/12, que não são feriado.
  else if (start.filter(s => s.kind === 'abre' && s.special).length >= 3) out.push('Vários lugares têm horário especial hoje.')
  if (isFirstSunday(date) && ids.some(id => freeOn(id, { date, min: 0 }))) out.push('Primeiro domingo do mês: vários museus são grátis.')
  return out
}

export type TodayStop = { k: string; key: string; name: string; url: string; start: string; status?: 'feito' | 'pulado' }
export type TodayTrip = { id: string; name: string; day: number; days: number; stops: TodayStop[] }
/** As paradas de hoje da viagem salva, com as horas do plano. Se duas viagens têm este dia, vale a mesma que "Minha viagem" abre. */
export function tripToday(trips: Trip[], { date, min }: Moment): TodayTrip | null {
  const [y, mo, d] = date.split('-').map(Number), t = activeTrip(trips, new Date(y, mo - 1, d, 0, min))
  if (!t) return null
  const day = Math.round((noonUtc(date).getTime() - noonUtc(t.date).getTime()) / 864e5)
  const stops = plan(t).days[day].rows.flatMap((r): TodayStop[] => (r.type === 'visit' ? [{ k: r.stop.k, key: seenId(r.stop.p), name: r.place.nome.split(' — ')[0], url: r.place.url, start: hours(r.start), status: r.status }] : []))
  return { id: t.id, name: t.name, day, days: t.days.length, stops }
}
