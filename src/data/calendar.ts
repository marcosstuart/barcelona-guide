/** Datas habituais. `id` aponta para a ficha onde a festa é explicada. */
export type CalendarEntry = { id: string; name: string; when: string }

export const calendar: { month: string; entries: CalendarEntry[] }[] = [
  { month: 'Janeiro', entries: [{ id: 'natal', name: 'Cavalcada de Reis', when: '5 de janeiro' }] },
  { month: 'Fevereiro', entries: [{ id: 'carnaval-sitges', name: 'Carnaval de Sitges', when: 'Data móvel, antes da Quaresma. Pode cair em março' }] },
  { month: 'Março', entries: [{ id: 'carnaval-sitges', name: 'Carnaval de Sitges', when: 'Só nos anos em que a Páscoa é tardia' }] },
  { month: 'Abril', entries: [{ id: 'sant-jordi', name: 'Sant Jordi', when: '23 de abril' }] },
  { month: 'Maio', entries: [
    { id: 'corpus-christi', name: 'Corpus Christi e l’Ou com Balla', when: 'Data móvel, maio ou junho' },
    { id: 'la-patum', name: 'La Patum de Berga', when: 'Semana de Corpus Christi, maio ou junho' },
  ] },
  { month: 'Junho', entries: [
    { id: 'corpus-christi', name: 'Corpus Christi e l’Ou com Balla', when: 'Data móvel, maio ou junho' },
    { id: 'la-patum', name: 'La Patum de Berga', when: 'Semana de Corpus Christi, maio ou junho' },
    { id: 'sant-joan', name: 'Revetlla de Sant Joan', when: 'Noite de 23 para 24 de junho' },
  ] },
  { month: 'Julho', entries: [] },
  { month: 'Agosto', entries: [{ id: 'festa-major-gracia', name: 'Festa Major de Gràcia', when: 'Agosto' }] },
  { month: 'Setembro', entries: [
    { id: 'santa-tecla', name: 'Santa Tecla, Tarragona', when: 'Em torno de 23 de setembro' },
    { id: 'la-merce', name: 'La Mercè, Barcelona', when: 'Em torno de 24 de setembro' },
  ] },
  { month: 'Outubro', entries: [] },
  { month: 'Novembro', entries: [] },
  { month: 'Dezembro', entries: [{ id: 'natal', name: 'Natal: Fira de Santa Llúcia e Tió', when: 'Ao longo de dezembro' }] },
]
