/** Chaves de transport.json para as fichas cujo id não é o mesmo. */
export const transitIds = (id: string) => ({
  'la-molina-masella': ['la-molina'], 'vallter-port-del-comte': ['vallter', 'port-del-comte'], 'cap-de-creus-aiguamolls': ['cap-de-creus', 'aiguamolls'], mosteiros: ['poblet', 'santes-creus'], 'peratallada-pals': ['peratallada', 'pals'],
  'costa-brava': ['tossa-de-mar', 'palamos', 'begur', 'l-escala'], 'la-patum': ['berga'], 'santa-tecla': ['tarragona'], 'carnaval-sitges': ['sitges'],
} as Record<string, string[]>)[id] ?? [id]
