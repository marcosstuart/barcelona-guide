/** Datas habituais. `id` aponta para a festa em festas.ts, que sabe onde está a ficha. */
export type CalendarEntry = { id: string; name: string; when: string }

export const calendar: { month: string; entries: CalendarEntry[] }[] = [
  { month: 'Janeiro', entries: [{ id: 'reis', name: 'Cavalcada de Reis', when: '5 de janeiro' }] },
  { month: 'Fevereiro', entries: [{ id: 'carnestoltes', name: 'Carnestoltes', when: 'Data móvel, antes da Quaresma (2027: 4 a 10 de fevereiro). Pode cair em março' }, { id: 'carnaval-sitges', name: 'Carnaval de Sitges', when: 'Data móvel, antes da Quaresma (2027: 4 a 10 de fevereiro). Pode cair em março' }] },
  { month: 'Março', entries: [
    { id: 'carnaval-sitges', name: 'Carnaval de Sitges', when: 'Só nos anos em que a Páscoa é tardia' },
    { id: 'pasqua', name: 'Setmana Santa i Pasqua', when: 'Data móvel (2027: 21 a 29 de março)' },
  ] },
  { month: 'Abril', entries: [{ id: 'sant-jordi', name: 'Sant Jordi', when: '23 de abril' }] },
  { month: 'Maio', entries: [
    { id: 'corpus-christi', name: 'Corpus Christi e l’Ou com Balla', when: 'Data móvel, maio ou junho (2027: 27 e 30 de maio)' },
    { id: 'la-patum', name: 'La Patum de Berga', when: 'Semana de Corpus Christi, maio ou junho (em 2027, fim de maio; confirme)' },
  ] },
  { month: 'Junho', entries: [
    { id: 'corpus-christi', name: 'Corpus Christi e l’Ou com Balla', when: 'Data móvel, maio ou junho (2027: 27 e 30 de maio)' },
    { id: 'la-patum', name: 'La Patum de Berga', when: 'Semana de Corpus Christi, maio ou junho (em 2027, fim de maio; confirme)' },
    { id: 'sant-joan', name: 'Revetlla de Sant Joan', when: 'Noite de 23 para 24 de junho' },
  ] },
  { month: 'Julho', entries: [] },
  { month: 'Agosto', entries: [{ id: 'festa-major-gracia', name: 'Festa Major de Gràcia', when: 'Agosto, habitualmente de 15 a 21' }] },
  { month: 'Setembro', entries: [
    { id: 'santa-tecla', name: 'Santa Tecla, Tarragona', when: 'Em torno de 23 de setembro' },
    { id: 'la-merce', name: 'La Mercè, Barcelona', when: 'Em torno de 24 de setembro' },
  ] },
  { month: 'Outubro', entries: [{ id: 'castanyada', name: 'Castanyada', when: 'Noite de 31 de outubro' }] },
  { month: 'Novembro', entries: [{ id: 'castanyada', name: 'Castanyada e Tots Sants', when: '1º de novembro' }] },
  { month: 'Dezembro', entries: [{ id: 'natal', name: 'Natal: Fira de Santa Llúcia e Tió', when: 'Ao longo de dezembro' }] },
]
