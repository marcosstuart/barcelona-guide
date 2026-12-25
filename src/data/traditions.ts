import data from './traditions.json' with { type: 'json' }

/** Tradições e cultura popular: textos novos, com fontes. Gerado por scripts/build-traditions.py. */
export interface Tradition {
  id: string
  name: string
  alcance: 'toda a Catalunha' | 'regional' | 'local'
  alcanceNota: string | null
  resumo: string
  descricao: string[]
  historia: string[]
  comoFunciona: string[]
  ver: string[]
  onde: { lugar: string; nota: string }[]
  quando: string[]
  visitante: string[]
  custo: string | null
  reserva: string | null
  curiosidades: string[]
  festasDoGuia: string[]
  lugaresDoGuia: string[]
  fontes: { titulo: string; url: string }[]
}

export const traditions = data as Tradition[]

export const traditionGroups: { id: string; title: string; lead: string; ids: string[] }[] = [
  { id: 'rua', title: 'Na praça e na rua', lead: 'O que aparece em quase toda festa major: torres humanas, figuras gigantes, fogo e dança.', ids: ['castells', 'falcons', 'gegants-i-capgrossos', 'bestiari-festiu', 'correfocs-i-diables', 'ball-de-bastons', 'sardana'] },
  { id: 'canto', title: 'Música e canto', lead: 'Duas tradições para ouvir: uma veio do mar, a outra sai às ruas na Páscoa.', ids: ['havaneres', 'caramelles'] },
  { id: 'ano', title: 'O ano catalão', lead: 'Do Carnaval aos Reis, o que as famílias fazem em casa e na rua a cada estação.', ids: ['carnestoltes', 'pasqua', 'focs-de-sant-joan', 'castanyada', 'tio-de-nadal', 'caganer-e-pessebre', 'pessebres-vivents-e-pastorets', 'reis'] },
]

export const traditionsIntro = [
  'A gastronomia mostra o que a Catalunha come. Esta parte do guia mostra o que ela celebra: as torres humanas, os gigantes que dançam, os diabos que correm com fogo, a roda da sardana, o tronco que dá presentes no Natal.',
  'Quase nada disso é espetáculo montado para turista. São grupos de bairro e de cidade, chamados colles, que ensaiam o ano inteiro e saem à rua nas festas. Você assiste de perto, de graça na maior parte das vezes, e em alguns casos pode até participar.',
  'Cada ficha explica o que é a tradição, de onde vem, como funciona e onde e quando ver. As festas em que elas aparecem juntas têm fichas próprias, indicadas em cada página.',
]
