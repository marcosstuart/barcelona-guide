import { access, type Access } from './day-trips.ts'

/** Nível de acesso de cada destino da Catalunha, avaliado para uma visita a partir de Barcelona. */
export const accessOf: Record<string, Access> = {
  sitges: 1, montserrat: 1, girona: 1, figueres: 1, tarragona: 1, portaventura: 2, 'tossa-de-mar': 1, besalu: 2,
  'costa-brava': 3, cadaques: 3, begur: 3, 'peratallada-pals': 3, rupit: 3, montblanc: 2, 'la-molina-masella': 3,
  'vall-de-nuria': 2, 'vallter-port-del-comte': 4, garrotxa: 3, 'cap-de-creus-aiguamolls': 4, mosteiros: 3,
  'la-merce': 1, 'festa-major-gracia': 1, 'sant-jordi': 1, 'sant-joan': 1, 'la-patum': 2, 'santa-tecla': 1,
  'carnaval-sitges': 1, 'corpus-christi': 1, natal: 1,
}
export const accessText = (id: string) => (accessOf[id] ? access[accessOf[id]] : undefined)

/** Fichas que juntam vários lugares: cada um com seu ponto e sua forma de chegar. */
export const separatePoints: Record<string, { name: string; lat: number; lng: number; how: string; transport?: string }[]> = {
  mosteiros: [
    { name: 'Poblet', lat: 41.3811, lng: 1.0825, transport: 'poblet', how: 'Junto a Montblanc. Combina com a vila no mesmo dia.' },
    { name: 'Santes Creus', lat: 41.3463, lng: 1.3641, transport: 'santes-creus', how: 'Entre Tarragona e o Penedès. Combina com Valls.' },
    { name: 'Sant Pere de Rodes', lat: 42.3233, lng: 3.1663, transport: 'sant-pere-de-rodes', how: 'No extremo norte da costa, perto de Cadaqués. Nunca no mesmo dia dos outros dois.' },
  ],
  'vallter-port-del-comte': [
    { name: 'Vallter', lat: 42.4246, lng: 2.2561, transport: 'vallter', how: 'No vale de Camprodon, nos Pireneus de Girona.' },
    { name: 'Port del Comte', lat: 42.1694, lng: 1.5696, transport: 'port-del-comte', how: 'Acima de Solsona, nos Pireneus de Lleida. Fica em outra região: escolha uma das duas.' },
  ],
  'cap-de-creus-aiguamolls': [
    { name: 'Cap de Creus', lat: 42.3189, lng: 3.3159, transport: 'cap-de-creus', how: 'Depois de Cadaqués, onde convém dormir.' },
    { name: 'Aiguamolls de l’Empordà', lat: 42.2246, lng: 3.093, transport: 'aiguamolls', how: 'Zona úmida e plana junto a Castelló d’Empúries. Exige uma manhã só para ela, com binóculos.' },
  ],
}
