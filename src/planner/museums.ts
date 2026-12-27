/**
 * Os museus da página Museus como lugares do planejador. Tudo vem de src/data/museums.json (nome, posição, tempo de visita, preço, reserva);
 * aqui só se passa para regras o horário que lá está em frase. O que a frase não diz fica sem regra: o plano avisa "horário a confirmar".
 */
import raw from '../data/museums.json' with { type: 'json' }
import { museumAlias, museumPlaceId } from '../data/museum-place.ts'
import type { Hours, PPlace, State } from './types'

type M = { id: string; name: string; visit: string; price: { text: string; adult: number; source: { url: string } }; hours: { text: string; source: { url: string } }; booking: string; metro: string; lat: number; lng: number; states: Record<'price' | 'hours', State> }
type Rules = Pick<Hours, 'regras' | 'excecoes' | 'fechaNosDias' | 'fechado' | 'fechaFeriados' | 'feriadosComoDomingo' | 'nota'>

const shut = (...datas: string[]) => ({ datas, fechado: true })
const only = (abre: string, fecha: string, ...datas: string[]) => ({ datas, abre, fecha })
const r = (dias: number[], abre: string, fecha: string, de?: string, ate?: string) => ({ dias, abre, fecha, ...(de ? { de, ate } : {}) })
const TS = [2, 3, 4, 5, 6], TD = [0, ...TS], ALL = [0, 1, ...TS], MONDAY = [1]
/** Fecha às segundas, menos nas que são feriado. */
const MON_BUT = [{ dias: MONDAY, excetoFeriados: true }]
const CITY = ['01-01', '05-01', '06-24', '12-25']

export const museumHours: Record<string, Rules> = {
  picasso: {
    regras: [r(TD, '10:00', '19:00', '09-28', '03-30'), r([2, 3, 0], '09:00', '20:00', '03-31', '09-27'), r([4, 5, 6], '09:00', '21:00', '03-31', '09-27')], fechaNosDias: MONDAY,
    excecoes: [shut(...CITY), only('10:00', '14:00', '12-24', '12-31'), only('10:00', '17:00', '01-05')], nota: 'As datas de mudança para o horário de verão são as de 2026.',
  },
  miro: {
    regras: [r(TD, '10:00', '19:00', '11-01', '03-31'), r(TS, '10:00', '20:00', '04-01', '10-31'), r([0], '10:00', '19:00', '04-01', '10-31')], fechaNosDias: MONDAY,
    excecoes: [shut('12-25', '12-26', '01-01'), only('10:00', '15:00', '01-05', '01-06')], nota: 'De novembro a março, abre também nos feriados.',
  },
  macba: {
    regras: [r([1, 3, 4, 5], '11:00', '19:30', '09-25', '06-24'), r([1, 3, 4, 5], '10:00', '20:00', '06-25', '09-24'), r([6], '10:00', '20:00'), r([0], '10:00', '15:00')], fechaNosDias: [2],
    excecoes: [shut('12-25', '01-01'), only('11:00', '18:00', '12-24', '12-31'), only('10:00', '15:00', '01-06')], nota: 'Outros feriados têm horário próprio.',
  },
  // em obras, sem dia certo para reabrir: nenhum horário se dá como certo
  tapies: { nota: 'Fechado para obras desde 13/10/2026; o museu não informa o dia da reabertura, que ficaria para meados de janeiro de 2027.' },
  canframis: {
    regras: [r(TS, '11:00', '18:00'), r([0], '11:00', '14:00')], fechaNosDias: MONDAY, fechado: [{ de: '08-02', ate: '08-30' }], fechaFeriados: true,
    excecoes: [shut('2027-03-26', '2027-03-27', '2027-03-28', '2027-03-29', ...['21', '22', '23', '24', '25', '26', '27', '28'].map(d => `2026-12-${d}`)), only('11:00', '14:00', '01-05', '2027-03-25', '06-23', '12-31')],
    nota: 'Fecha também na Semana Santa e no Natal, em datas que mudam de ano para ano.',
  },
  moco: { regras: [r([1, 2, 3, 4], '10:00', '19:00'), r([5, 6, 0], '10:00', '20:00')] },
  cccb: { regras: [r(TD, '10:00', '20:00')], fechaNosDias: MON_BUT, feriadosComoDomingo: true, excecoes: [shut('12-25', '01-01'), only('10:00', '15:00', '12-24', '12-26', '12-31', '01-05', '01-06')] },
  caixaforum: { regras: [r(ALL, '10:00', '20:00')], excecoes: [only('10:00', '18:00', '12-24', '12-31', '01-05'), shut('12-25', '01-01', '01-06')] },
  cosmocaixa: { regras: [r(ALL, '10:00', '20:00')], excecoes: [only('10:00', '18:00', '12-24', '12-31', '01-05'), shut('12-25', '01-01', '01-06')] },
  muhba: { regras: [r(TS, '10:00', '19:00'), r([0], '10:00', '20:00')], fechaNosDias: MONDAY, excecoes: [shut(...CITY), only('10:00', '14:00', '12-26', '01-06')] },
  // a hora de abrir em 26/12 e 6/1 é a que está em paid-inside.json, da mesma fonte
  mares: { regras: [r(TS, '10:00', '19:00'), r([0], '11:00', '20:00')], fechaNosDias: MON_BUT, feriadosComoDomingo: true, excecoes: [shut(...CITY), only('11:00', '14:00', '12-26', '01-06')] },
  born: { regras: [r(TS, '10:00', '19:00', '11-01', '02-29'), r(TS, '10:00', '20:00', '03-01', '10-31'), r([0], '10:00', '20:00')], fechaNosDias: MONDAY, feriadosComoDomingo: true, excecoes: [shut(...CITY), only('10:00', '14:00', '12-26', '01-06')] },
  mhc: {
    regras: [r([2, 4, 5, 6], '10:00', '19:00'), r([3], '10:00', '20:00'), r([0], '10:00', '14:30')], fechaNosDias: MON_BUT, feriadosComoDomingo: true,
    excecoes: [only('10:00', '14:30', '12-24', '12-31'), shut('01-01', '01-06', '05-01', '12-25', '12-26')], nota: 'Fecha também em alguns outros feriados.',
  },
  mac: { regras: [r(TS, '09:30', '19:00'), r([0], '10:00', '14:30')], fechaNosDias: MONDAY, feriadosComoDomingo: true, excecoes: [shut('12-25', '12-26', '01-01', '01-06'), only('09:30', '15:00', '12-24', '12-31')] },
  etnologic: { regras: [r(TS, '10:00', '19:00', '10-01', '04-30'), r([0], '10:00', '20:00', '10-01', '04-30'), r(TD, '10:00', '20:00', '05-01', '09-30')], fechaNosDias: MON_BUT, feriadosComoDomingo: true, excecoes: [shut(...CITY, '01-06', '12-26')] },
  pedralbes: {
    regras: [r([2, 3, 4, 5], '10:00', '14:00', '10-01', '03-31'), r([6, 0], '10:00', '17:00', '10-01', '03-31'), r([2, 3, 4, 5], '10:00', '17:00', '04-01', '09-30'), r([6], '10:00', '19:00', '04-01', '09-30'), r([0], '10:00', '20:00', '04-01', '09-30')].map(x => ({ ...x, ultimaEntradaMinAntes: 60 })),
    fechaNosDias: MONDAY,
    excecoes: [shut(...CITY, 'sexta-feira-santa'), { datas: ['12-26'], nota: 'O horário deste dia não está confirmado.' }, { datas: ['01-06', 'segunda-de-pascoa', 'segunda-de-pentecostes', '08-15', '09-11', '09-24', '10-12', '11-01', '12-06', '12-08'], nota: 'Nos feriados em que abre, é das 10h às 14h.' }],
  },
  egipci: {
    regras: [r([1, 2, 3, 4, 5], '10:00', '14:00'), r([1, 2, 3, 4, 5], '16:00', '19:30'), r([6], '10:00', '15:00'), r([6], '16:00', '19:30'), r([0], '10:00', '14:00')],
    excecoes: [shut('12-25', '12-26', '01-01', '01-06'), only('10:00', '14:00', '12-24', '12-31')],
  },
  maritim: { regras: [{ ...r(ALL, '10:00', '20:00'), ultimaEntrada: '19:00' }], excecoes: [shut('12-25', '12-26', '01-01', '01-06'), only('10:00', '15:00', '12-24', '12-31')] },
  blau: { regras: [r([2, 3, 4, 5], '10:00', '17:00', '10-01', '02-29'), r([6], '10:00', '19:00', '10-01', '02-29'), r(TS, '10:00', '19:00', '03-01', '09-30'), r([0], '10:00', '20:00')], fechaNosDias: MON_BUT, feriadosComoDomingo: true, excecoes: [shut(...CITY)] },
  disseny: { regras: [r(TD, '10:00', '20:00')], fechaNosDias: MON_BUT, feriadosComoDomingo: true, excecoes: [shut(...CITY), only('10:00', '14:30', '01-06', '12-24', '12-26', '12-31')] },
  musica: {
    regras: [r([2, 3], '10:00', '18:00'), r([4], '10:00', '21:00'), r([5, 6, 0], '10:00', '19:00')], fechaNosDias: MONDAY,
    excecoes: [only('10:00', '18:00', '06-23'), only('10:00', '15:00', '12-24', '12-31', '01-05'), shut(...CITY, '01-06', 'sexta-feira-santa', 'segunda-de-pascoa', 'segunda-de-pentecostes', '08-15', '09-11', '12-26')],
  },
  xocolata: { regras: [r([1, ...TS], '10:00', '19:00'), r([0], '10:00', '15:00')], feriadosComoDomingo: true, excecoes: [only('10:00', '15:00', '12-24', '12-31'), shut(...CITY, '01-06', 'segunda-de-pascoa', 'segunda-de-pentecostes', '09-11', '09-24', '12-08', '12-26')] },
}

/** Atrações de dentro de um bairro (paid-inside.json) que também são um museu desta lista: quem põe o museu na viagem não o vê oferecido outra vez no bairro. */
export const museumInside: Record<string, string> = {
  'Museu Picasso': 'museu-picasso', 'MUHBA Plaça del Rei': 'museu-muhba', 'Museu Frederic Marès': 'museu-mares', 'Sítio arqueológico do El Born CCM': 'museu-born', 'El Born Centre de Cultura i Memòria': 'museu-born', 'Fundació Joan Miró': 'museu-miro',
}
/** "1 h 30–2 h" → [90, 120]. Só a primeira duração: "30 min; 1 h 30 com a visita guiada" é meia hora. */
const minutes = (text: string): { min: number; max: number } | null => {
  if (!/^\d/.test(text)) return null
  const [first, last = first] = text.split(';')[0].split('–'), unit = /min/.test(last) ? 'min' : 'h'
  const one = (x: string) => { const h = x.match(/(\d+) h(?: (\d+))?/); return h ? +h[1] * 60 + +(h[2] ?? 0) : +x.match(/\d+/)![0] * (unit === 'min' ? 1 : 60) }
  return { min: one(first), max: one(last) }
}

export const museumPlaces: PPlace[] = (raw.museums as unknown as M[]).filter(m => !museumAlias[m.id]).map(m => {
  const { regras, ...rest } = museumHours[m.id] ?? {}
  return {
    id: museumPlaceId(m.id), nome: m.name.split(' — ')[0], lat: m.lat, lng: m.lng, bcn: true, dest: 'barcelona', tipo: 'museu', area: false, url: `/museus#${m.id}`, foto: null, museu: m.id, metro: m.metro,
    vis: minutes(m.visit), visEst: 'recomendacao', modo: 'so-entrar', fora: null,
    preco: { adulto: m.price.adult || null, gratis: m.price.adult === 0, texto: m.price.text, fonte: m.price.source.url, est: m.states.price === 'confirmado' ? 'confirmado' : 'estimado' },
    ab: regras ? { est: m.states.hours, regras, ...rest, fonte: m.hours.source.url } : { est: 'desconhecido', ...rest, fonte: m.hours.source.url },
    res: { tipo: 'disponivel', detalhe: m.booking }, mun: 'Barcelona', acesso: null, pernoite: null, combina: [],
  }
})
