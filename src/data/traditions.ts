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

export const traditionsIntro = [
  'A gastronomia mostra o que a Catalunha come. Esta parte do guia mostra o que ela celebra: as torres humanas, os gigantes que dançam, os diabos que correm com fogo, a roda da sardana, o tronco que dá presentes no Natal.',
  'Quase nada disso é espetáculo montado para turista. São grupos de bairro e de cidade, chamados colles, que ensaiam o ano inteiro e saem à rua nas festas. Você assiste de perto, de graça na maior parte das vezes, e em alguns casos pode até participar.',
  'Cada ficha explica o que é a tradição, de onde vem, como funciona e onde e quando ver. As festas em que elas aparecem juntas têm fichas próprias, indicadas em cada página.',
]
