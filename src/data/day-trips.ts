import type { DayPlan } from './trip-plans'
import type { SeasonId, Spot } from './trips'

/** 1 prático de transporte público · 2 possível, menos conveniente · 3 carro recomendado · 4 carro quase indispensável */
export type Access = 1 | 2 | 3 | 4
export const access: Record<Access, string> = {
  1: 'Prático sem carro',
  2: 'Possível sem carro, com menos conforto',
  3: 'Carro recomendado',
  4: 'Carro quase indispensável',
}
export type DayTrip = {
  id: string
  title: string
  cover: string
  /** Chaves de src/data/practical/transport.json */
  info?: string[]
  /** Ficha principal, se existir */
  place?: string
  stops: Spot[]
  /** Ordem das paradas no mapa, quando a programação não segue a ordem de `stops` */
  pinOrder?: number[]
  access: Access
  /** Duração total, de porta a porta */
  total: 'meio dia' | 'dia inteiro' | 'dia longo'
  there: string
  seasons: SeasonId[]
  summary: string
  plan: DayPlan
  book: string
  rain: string
  kids: string
  care?: string
}
const p = (pace: DayPlan['pace'], steps: [string, string, string?][]): DayPlan => ({ pace, steps: steps.map(([at, what, stay]) => ({ at, what, stay })) })

export const dayTrips: DayTrip[] = [
  {
    id: 'sitges', title: 'Sitges', cover: 'sitges', place: 'sitges', access: 1, total: 'dia inteiro', there: '4–6 h', seasons: [],
    stops: [{ name: 'Estação de Sitges', lat: 41.2394, lng: 1.8091 }, { name: 'Centro e igreja', lat: 41.2354, lng: 1.8114 }],
    summary: 'Mar, ruas brancas e museus pequenos, com a estação a dez minutos a pé da praia.',
    plan: p('leve', [
      ['09:30', 'Trem para Sitges.'],
      ['10:30', 'Centro antigo, da estação até a igreja de Sant Bartomeu i Santa Tecla.', '1 h'],
      ['11:30', 'Cau Ferrat e Maricel, se você gosta de arte. Fecham às segundas-feiras.', '1 h 15'],
      ['13:30', 'Almoço. No inverno, peça xató.', '1 h 30'],
      ['15:00', 'Praia no verão; calçadão à beira-mar no resto do ano.', '2 h'],
      ['17:30', 'Última volta junto à igreja e trem de volta para casa.'],
    ]),
    book: 'Mesa no fim de semana. A visita guiada ao Palau de Maricel só acontece aos domingos (em julho e agosto, às terças e quartas).', rain: 'Cau Ferrat e Maricel enchem uma manhã. Sem isso, deixe para outro dia.', kids: 'Muito bom: praia de areia e quase tudo plano.',
    care: 'Em meio dia também dá para fazer: corte os museus e almoce já em Barcelona.',
  },
  {
    id: 'montserrat', title: 'Montserrat', cover: 'montserrat', place: 'montserrat', access: 1, total: 'dia inteiro', there: '5–6 h', seasons: [],
    stops: [{ name: 'Mosteiro de Montserrat', lat: 41.5934, lng: 1.8375 }],
    summary: 'A montanha de rocha redonda, o mosteiro e uma trilha na medida das suas pernas.',
    plan: p('normal', [
      ['08:30', 'Trem saindo da Plaça d’Espanya, com passagem combinada para o Aeri ou para o trem de cremalheira.'],
      ['10:15', 'Basílica e La Moreneta, antes de chegarem os grupos.', '1 h 15'],
      ['11:45', 'Mirantes e, se você se interessar, o museu.', '1 h'],
      ['13:00', 'Almoço cedo, ou piquenique trazido de casa.', '1 h'],
      ['14:15', 'Funicular de Sant Joan e trilha, ou a caminhada mais fácil até a Santa Cova. Confirme o que está aberto.', '2 h'],
      ['16:45', 'Descida e trem de volta para casa.'],
    ]),
    book: 'Acesso à basílica e à imagem, e passagem combinada de transporte. Confirme se a Escolania canta nesse dia.', rain: 'Basílica e museu. Com neblina não há vistas: vale a pena adiar.', kids: 'Bom: teleférico e trem de cremalheira são metade da festa.',
    care: 'O trem se divide em dois ramais e a parada muda conforme você use o Aeri ou o trem de cremalheira. Escolha antes de sair. No começo de 2027 há revisão: Aeri fechado de 11/1 a 4/2 e funicular de Sant Joan de 11/1 a 12/2.',
  },
  {
    id: 'girona', title: 'Girona', cover: 'girona', place: 'girona', access: 1, total: 'dia inteiro', there: '5–6 h', seasons: [],
    stops: [{ name: 'Estação de Girona', lat: 41.9794, lng: 2.8171 }, { name: 'Catedral', lat: 41.9875, lng: 2.8263 }],
    summary: 'Catedral, bairro judeu e muralhas, tudo a pé a partir da estação.',
    plan: p('normal', [
      ['09:00', 'Trem para Girona. O rápido custa mais e poupa bastante tempo.'],
      ['10:15', 'Pontes e casas do Onyar, a caminho do Barri Vell.', '45 min'],
      ['11:00', 'Catedral e Sant Feliu.', '1 h 30'],
      ['12:45', 'Call Jueu e Museu de História dos Judeus.', '1 h'],
      ['14:00', 'Almoço no Barri Vell.', '1 h 15'],
      ['15:30', 'Passeio pelas muralhas, do norte para o sul, terminando perto da estação.', '1 h 15'],
      ['17:00', 'Xuixo, café e trem de volta para casa.'],
    ]),
    book: 'Trem rápido, com antecedência. Em maio, no Temps de Flors, reserve também a mesa.', rain: 'Catedral, museu dos judeus e banhos árabes. Deixe as muralhas.', kids: 'Bom, mas com muitas escadas. Carrinho de bebê só na parte baixa.',
  },
  {
    id: 'figueres', title: 'Figueres e Dalí', cover: 'figueres', place: 'figueres', access: 1, total: 'dia inteiro', there: '4–5 h', seasons: [],
    stops: [{ name: 'Teatro-Museu Dalí', lat: 42.268, lng: 2.9597 }, { name: 'Castell de Sant Ferran', lat: 42.2737, lng: 2.9484 }],
    summary: 'Um dia feito para o Teatro-Museu Dalí, com uma cidade agradável em volta.',
    plan: p('normal', [
      ['09:00', 'Trem para Figueres. O rápido para em Figueres-Vilafant, fora do centro.'],
      ['10:45', 'Teatro-Museu Dalí, no horário do ingresso. Não se esqueça da seção de joias.', '2 h'],
      ['13:00', 'Almoço perto da Rambla.', '1 h 15'],
      ['14:30', 'Castell de Sant Ferran, a uns 20 minutos a pé, ou centro histórico.', '1 h 30'],
      ['16:30', 'Trem de volta para casa.'],
    ]),
    book: 'Teatro-Museu Dalí, sempre. Compre-o antes do trem.', rain: 'O melhor destino para chuva: o museu é todo interior.', kids: 'Dalí costuma agradar a crianças curiosas. Fora do museu há pouco para elas.',
    care: 'Fora de julho e agosto, o Teatro-Museu fecha às segundas-feiras. Não tente juntar Cadaqués no mesmo dia: para isso há o roteiro «Na terra de Dalí».',
  },
  {
    id: 'tarragona', title: 'Tarragona romana', cover: 'tarragona', place: 'tarragona', access: 1, total: 'dia inteiro', there: '5–6 h', seasons: [],
    stops: [{ name: 'Anfiteatro', lat: 41.1147, lng: 1.2593 }, { name: 'Catedral', lat: 41.1194, lng: 1.2581 }],
    summary: 'Um anfiteatro sobre o mar e uma cidade medieval assentada sobre a romana.',
    plan: p('normal', [
      ['09:00', 'Trem regional para a estação central de Tarragona, junto ao mar.'],
      ['10:30', 'Anfiteatro e circo, com o ingresso conjunto se você for entrar em vários recintos.', '1 h 45'],
      ['12:30', 'Muralhas e Catedral.', '1 h 30'],
      ['14:00', 'Almoço na Part Alta ou no bairro de pescadores, El Serrallo.', '1 h 30'],
      ['15:45', 'Rambla Nova e Balcó del Mediterrani.', '45 min'],
      ['17:00', 'Trem de volta para casa.'],
    ]),
    book: 'Só em fins de semana de festa e em setembro, durante Santa Tecla.', rain: 'Circo e Catedral têm partes cobertas; o anfiteatro não.', kids: 'Bom para quem gosta de gladiadores. Há praia bem ao lado.',
    care: 'Os monumentos romanos fecham às segundas-feiras (salvo feriados) e, no inverno, aos domingos só abrem de manhã até o começo da tarde. O trem de alta velocidade para em Camp de Tarragona, longe do centro: para este passeio, escolha o regional.',
  },
  {
    id: 'portaventura', title: 'PortAventura', cover: 'portaventura', place: 'portaventura', access: 2, total: 'dia longo', there: '7–9 h', seasons: ['primavera', 'verao', 'outono'],
    stops: [{ name: 'PortAventura World', lat: 41.087, lng: 1.1586 }],
    summary: 'Um parque de diversões de verdade, para ir cedo e voltar cansado.',
    plan: p('exigente', [
      ['08:00', 'Saída de casa, de trem ou de carro.'],
      ['10:00', 'Entrada na abertura. Comece pelas montanhas-russas mais procuradas.', '3 h'],
      ['13:00', 'Almoço cedo, antes da fila.', '1 h'],
      ['14:00', 'Zonas temáticas, espetáculos e atrações de água nas horas de calor.', '3 h 30'],
      ['17:30', 'Repetir o que você mais gostou, com menos fila.', '1 h'],
      ['18:30', 'Volta para casa. Confirme de manhã o horário do trem.'],
    ]),
    book: 'Ingressos pela internet, depois de ver o calendário de abertura.', rain: 'Várias atrações param. Mude de dia.', kids: 'É para elas. Veja antes as alturas mínimas de cada atração.',
    care: 'Um parque por dia. Juntar Ferrari Land encurta os dois.',
  },
  {
    id: 'tossa-de-mar', title: 'Tossa de Mar', cover: 'tossa-de-mar', place: 'tossa-de-mar', access: 1, total: 'dia inteiro', there: '5–6 h', seasons: ['primavera', 'verao', 'outono'],
    stops: [{ name: 'Tossa de Mar', lat: 41.7168, lng: 2.934 }],
    summary: 'A amostra mais acessível da Costa Brava: muralha, enseadas e praia num só passeio a pé.',
    plan: p('normal', [
      ['09:15', 'Ônibus direto a partir da Estació del Nord (1 h 20), ou carro. No inverno é a primeira partida.'],
      ['10:45', 'Vila Vella: muralhas, ruínas da igreja e farol.', '1 h 30'],
      ['12:30', 'Es Codolar, a enseada por trás das muralhas.', '45 min'],
      ['13:30', 'Almoço de peixe. O prato da terra é o cim i tomba.', '1 h 30'],
      ['15:15', 'Praia, ou um trecho do Camí de Ronda.', '2 h 30'],
      ['18:55', 'Último ônibus de volta para casa no horário de inverno. Confira o horário do dia e compre a passagem com antecedência.'],
    ]),
    book: 'Ônibus, no verão e nos fins de semana.', rain: 'Fraco com chuva. Resta o pequeno museu do farol; melhor mudar de dia.', kids: 'Muito bom: praia e castelo juntos.',
  },
  {
    id: 'montblanc', info: ['montblanc', 'poblet'], title: 'Montblanc e Poblet', cover: 'montblanc', place: 'montblanc', access: 3, total: 'dia inteiro', there: '5–6 h', seasons: [],
    stops: [{ name: 'Mosteiro de Poblet', lat: 41.3811, lng: 1.0825 }, { name: 'Montblanc', lat: 41.3762, lng: 1.1621 }],
    summary: 'Um grande mosteiro cisterciense e uma vila ainda cercada de muralhas, a dez minutos um do outro.',
    plan: p('normal', [
      ['08:30', 'Saída de casa, de carro.'],
      ['10:15', 'Mosteiro de Poblet.', '1 h 30'],
      ['12:15', 'Montblanc: Plaça Major e Santa Maria.', '1 h'],
      ['13:30', 'Almoço em Montblanc.', '1 h 30'],
      ['15:15', 'Volta pelas muralhas, por fora; o passeio por cima delas, se estiver aberto nesse dia.', '1 h 15'],
      ['16:45', 'Volta para casa.'],
    ]),
    book: 'Visita guiada de Montblanc. O ingresso conjunto da Rota do Cister só compensa se você for a mais mosteiros.', rain: 'Poblet funciona bem com chuva; as muralhas não.', kids: 'A lenda do dragão ajuda. Poblet pede silêncio.',
    care: 'Em janeiro e fevereiro, o passeio sobre a muralha só abre de quinta a sábado (com intervalo à tarde) e na manhã de domingos e feriados. Sem carro, faça só Montblanc. Em dezembro de 2026 não havia trens até lá: um ônibus fazia o último trecho, com poucos horários.',
  },
  {
    id: 'santes-creus', info: ['santes-creus', 'valls'], title: 'Santes Creus e Valls', cover: 'mosteiros', place: 'mosteiros', access: 3, total: 'dia inteiro', there: '4–5 h', seasons: [],
    stops: [{ name: 'Mosteiro de Santes Creus', lat: 41.3463, lng: 1.3641 }, { name: 'Valls', lat: 41.2861, lng: 1.2499 }],
    summary: 'O mosteiro mais tranquilo da Rota do Cister, seguido de um almoço que, no inverno, pode ser calçotada.',
    plan: p('leve', [
      ['09:15', 'Saída de casa, de carro.'],
      ['10:45', 'Santes Creus: igreja, claustro e palácio real.', '1 h 30'],
      ['12:30', 'Estrada para Valls e volta pelo centro.', '45 min'],
      ['13:30', 'Almoço em Valls. Na época, calçotada com reserva.', '2 h 30'],
      ['16:30', 'Volta para casa.'],
    ]),
    book: 'Calçotada, sobretudo nos fins de semana de janeiro a março.', rain: 'Funciona bem.', kids: 'A calçotada diverte: come-se com as mãos e de babador.',
    care: 'O mosteiro fecha às segundas-feiras. De outubro a abril, aos domingos fecha às 15h. Quem dirige não bebe.',
  },
  {
    id: 'besalu-garrotxa', info: ['besalu', 'garrotxa'], title: 'Besalú e os vulcões', cover: 'besalu', place: 'garrotxa', access: 3, total: 'dia longo', there: '6 h', seasons: ['primavera', 'outono'],
    stops: [{ name: 'Besalú', lat: 42.1993, lng: 2.7012 }, { name: 'Santa Pau', lat: 42.1447, lng: 2.5711 }, { name: 'Fageda d’en Jordà', lat: 42.1506, lng: 2.5109 }],
    summary: 'Uma ponte medieval de manhã e uma floresta sobre lava à tarde.',
    plan: p('exigente', [
      ['08:15', 'Saída de casa, de carro.'],
      ['10:00', 'Besalú: ponte, judiaria e praças.', '1 h 45'],
      ['12:15', 'Santa Pau, uma vila pequena de pedra.', '45 min'],
      ['13:15', 'Almoço com fesols, o feijão de Santa Pau.', '1 h 30'],
      ['15:00', 'Fageda d’en Jordà ou Croscat. Uma das duas.', '1 h 30'],
      ['16:45', 'Volta para casa, cerca de duas horas.'],
    ]),
    book: 'Estacionamento da Fageda, se for pedido, nos fins de semana de outono.', rain: 'Besalú aguenta chuva fraca. As trilhas ficam escorregadias.', kids: 'Bom. O Croscat é o mais fácil de explicar: dá para ver o vulcão por dentro.',
    care: 'Sem carro, faça só Besalú: há ônibus direto da TEISA, com poucos horários. Dá para ver a vila em duas a três horas, mas com a viagem conte um dia inteiro.',
  },
  {
    id: 'emporda', info: ['peratallada', 'pals'], title: 'Peratallada, Pals e o mar', cover: 'peratallada-pals', place: 'peratallada-pals', access: 3, total: 'dia longo', there: '6 h', seasons: ['primavera', 'verao', 'outono'],
    stops: [{ name: 'Peratallada', lat: 41.9778, lng: 3.0899 }, { name: 'Pals', lat: 41.971, lng: 3.148 }, { name: 'Calella de Palafrugell', lat: 41.8881, lng: 3.1836 }],
    summary: 'Duas vilas medievais e, para terminar, uma enseada. Uma só.',
    plan: p('exigente', [
      ['08:15', 'Saída de casa, de carro.'],
      ['10:15', 'Peratallada.', '1 h 15'],
      ['11:45', 'Pals e a vista sobre os arrozais.', '1 h 15'],
      ['13:15', 'Almoço de arroz de Pals.', '1 h 30'],
      ['15:15', 'Calella de Palafrugell: passeio junto à água ou banho.', '1 h 30'],
      ['17:00', 'Volta para casa, cerca de hora e meia a duas horas.'],
    ]),
    book: 'Mesa para almoçar, na alta temporada.', rain: 'Dá para ver as vilas com guarda-chuva; troque a enseada por um almoço mais longo.', kids: 'Bom, com carro e paciência para curvas.',
    care: 'No verão o trânsito e o estacionamento podem estragar o plano. Com uma noite em Begur fica muito melhor.',
  },
  {
    id: 'rupit', title: 'Rupit e o Salt de Sallent', cover: 'rupit', place: 'rupit', access: 3, total: 'dia inteiro', there: '4–5 h', seasons: ['primavera', 'outono'],
    stops: [{ name: 'Rupit', lat: 42.0243, lng: 2.4654 }],
    summary: 'Ponte suspensa, ruas de pedra e uma caminhada até a falésia de onde cai a água.',
    plan: p('normal', [
      ['08:30', 'Saída de casa, por Vic.'],
      ['10:30', 'Rupit: ponte suspensa e centro.', '45 min'],
      ['11:30', 'Caminhada de ida e volta até o Salt de Sallent.', '2 h'],
      ['13:45', 'Almoço em Rupit.', '1 h 30'],
      ['15:30', 'Volta para casa, com parada em Vic se houver vontade.'],
    ]),
    book: 'Mesa para almoçar no domingo.', rain: 'Não vá ao salto com piso molhado. Vic é a alternativa óbvia.', kids: 'A vila sim. A trilha passa junto a falésias: só com crianças que obedeçam.',
    care: 'A cascata depende da chuva dos dias anteriores e pode estar seca.',
  },
  {
    id: 'vall-de-nuria', title: 'Vall de Núria', cover: 'vall-de-nuria', place: 'vall-de-nuria', access: 2, total: 'dia longo', there: '4–5 h', seasons: [],
    stops: [{ name: 'Ribes de Freser', lat: 42.3056, lng: 2.1683 }, { name: 'Núria', lat: 42.3972, lng: 2.1534, rail: true }],
    summary: 'Um vale a quase dois mil metros onde só se chega de trem de cremalheira ou a pé.',
    plan: p('exigente', [
      ['06:00', 'Saída de casa. Sem carro: ônibus da R3 em Fabra i Puig até Vic e trem das 7h24 até Ribes de Freser. De carro dá para sair às 7h.'],
      ['09:35', 'Trem de cremalheira para Núria.', '40 min'],
      ['11:00', 'Volta ao lago e santuário, ou neve no inverno.', '1 h 30'],
      ['13:00', 'Almoço em Núria.', '1 h'],
      ['14:00', 'Uma trilha curta e bem sinalizada.', '1 h 30'],
      ['16:00', 'Descida. Na baixa temporada, a última que ainda pega o trem para Barcelona sai de Núria às 17h10. Confira o horário do dia logo na chegada.'],
    ]),
    book: 'Trem de cremalheira, em agosto, no Natal e com neve.', rain: 'Com trovoada ou vento forte, adie.', kids: 'Muito bom: trem de cremalheira, lago e animais no verão.',
    care: 'São muitas horas de transporte, e mais ainda enquanto a R3 tiver ônibus entre Barcelona e La Garriga. Quem puder, durma em Ribes.',
  },
  {
    id: 'la-molina', title: 'Um dia de neve em La Molina', cover: 'la-molina-masella', place: 'la-molina-masella', access: 3, total: 'dia longo', there: '5 h', seasons: ['inverno'],
    stops: [{ name: 'La Molina', lat: 42.3367, lng: 1.9403 }],
    summary: 'Esqui ou trenó e volta no mesmo dia, para quem não se importa de madrugar.',
    plan: p('exigente', [
      ['06:45', 'Saída de casa. De carro são cerca de duas horas sem trânsito nem neve.'],
      ['09:15', 'Equipamento e passe de esqui, comprados antes pela internet.', '45 min'],
      ['10:00', 'Pistas ou aula de iniciação.', '3 h'],
      ['13:00', 'Almoço cedo.', '45 min'],
      ['13:45', 'Mais pistas.', '2 h'],
      ['16:00', 'Volta para casa, antes da fila de carros.'],
    ]),
    book: 'Passe de esqui, aluguel e aulas.', rain: 'Chuva embaixo pode ser neve em cima, ou pista fechada. Decida pelo boletim da estação.', kids: 'Bom, com aula marcada.',
    care: 'Leve correntes e confirme o estado da estrada. Masella fica ao lado e o domínio é interligado.',
  },
  {
    id: 'colonia-guell', title: 'Colònia Güell', cover: 'passeio-colonia-guell', access: 1, total: 'meio dia', there: '2 h', seasons: [],
    stops: [{ name: 'Cripta Gaudí, Colònia Güell', lat: 41.3638, lng: 2.0279 }],
    summary: 'A igreja onde Gaudí ensaiou a Sagrada Família, no meio de um vilarejo operário.',
    plan: p('leve', [
      ['09:30', 'Trem dos FGC saindo da Plaça d’Espanya.'],
      ['10:15', 'Centro de visitantes e cripta.', '1 h'],
      ['11:15', 'Volta pela colônia: casas de operários, escola e fábrica.', '45 min'],
      ['12:15', 'Trem de volta para casa, a tempo do almoço.'],
    ]),
    book: 'Ingresso da cripta, pela internet (10 € com audioguia; 15,80 € combinado com o trem).', rain: 'A cripta é interior. A volta pela colônia fica para o fim.', kids: 'Curto e fácil.',
    care: 'De segunda a sexta abre das 10h às 17h; sábados, domingos e feriados, até as 15h (vá de manhã). Fecha em 1 e 6 de janeiro, 25 e 26 de dezembro, Domingo de Ramos e Sexta-feira Santa.',
  },
  {
    id: 'penedes', info: ['sant-sadurni'], title: 'Cava em Sant Sadurní d’Anoia', cover: 'passeio-penedes', access: 1, total: 'dia inteiro', there: '4–5 h', seasons: [],
    stops: [{ name: 'Sant Sadurní d’Anoia', lat: 41.4254, lng: 1.7852 }],
    summary: 'Uma vinícola, uma degustação e um almoço sem pressa. De trem, para todos poderem brindar.',
    plan: p('leve', [
      ['10:00', 'Trem para Sant Sadurní d’Anoia.'],
      ['11:15', 'Visita a uma vinícola, com degustação.', '1 h 30'],
      ['13:15', 'Almoço na vila.', '1 h 45'],
      ['15:15', 'Centro histórico, ou uma segunda vinícola menor.', '1 h 15'],
      ['17:00', 'Trem de volta para casa.'],
    ]),
    book: 'Visita à vinícola, sempre com hora marcada. Muitas não recebem no domingo à tarde.', rain: 'Ideal: as caves são subterrâneas.', kids: 'Pouco indicado.',
    care: 'Algumas vinícolas ficam a poucos minutos da estação e outras a um bom trecho: confira a distância antes de reservar, para chegar a pé.',
  },
  {
    id: 'vic', title: 'Vic em dia de mercado', cover: 'passeio-vic', access: 1, total: 'dia inteiro', there: '4 h', seasons: [],
    stops: [{ name: 'Plaça Major de Vic', lat: 41.9304, lng: 2.2546 }],
    summary: 'Uma das praças mais bonitas da Catalunha, um templo romano e embutidos com fama merecida.',
    plan: p('leve', [
      ['09:20', 'Ônibus direto para Vic a partir de Fabra i Puig (1 h 05, a cada 20 minutos enquanto durarem as obras da R3).'],
      ['10:45', 'Plaça Major e o mercado, às terças e aos sábados.', '1 h'],
      ['11:45', 'Templo romano e Catedral.', '1 h'],
      ['13:00', 'Almoço, com llonganissa de Vic.', '1 h 30'],
      ['14:45', 'Museu de arte medieval (MEV, 8,50 € em dezembro de 2026) ou ruas do centro.', '1 h 15'],
      ['16:15', 'Ônibus direto de volta para casa. Há partidas até as 22h.'],
    ]),
    book: 'Nada, fora dos dias de grandes feiras.', rain: 'O museu episcopal é um dos melhores de arte românica.', kids: 'O mercado sim, o museu depende.',
    care: 'O museu fecha às segundas-feiras. O trem (R3) está em obras, com ônibus substituto; o fim está previsto para o primeiro trimestre de 2027.',
  },
  {
    id: 'cardona', title: 'Cardona: castelo e montanha de sal', cover: 'passeio-cardona', access: 3, total: 'dia inteiro', there: '4–5 h', seasons: [],
    stops: [{ name: 'Castelo de Cardona', lat: 41.9145, lng: 1.6845 }, { name: 'Parque Cultural da Montanha de Sal', lat: 41.9053, lng: 1.6731 }],
    summary: 'Uma fortaleza no alto e galerias de sal por baixo. Diferente de tudo o resto neste guia.',
    plan: p('normal', [
      ['08:45', 'Saída de casa, de carro.'],
      ['10:15', 'Castelo (6 €) e igreja de Sant Vicenç.', '1 h'],
      ['11:30', 'Montanha de sal, em visita guiada (adulto 12,75 €). Ajuste o dia ao horário que você reservar.', '1 h 15'],
      ['13:15', 'Almoço em Cardona.', '1 h 30'],
      ['15:00', 'Centro medieval.', '1 h'],
      ['16:15', 'Volta para casa.'],
    ]),
    book: 'Visita à montanha de sal, com hora marcada.', rain: 'A mina é coberta e o castelo também tem interior.', kids: 'Muito bom: castelo e mina.',
    care: 'O castelo e a montanha de sal não abrem às segundas-feiras (salvo feriados). Aos domingos e feriados, o castelo fecha às 15h, e a bilheteria meia hora antes. Dentro da mina está fresco: leve um casaco, mesmo no verão.',
  },
]

/** Destinos que pedem noite fora, com a razão e o roteiro que os trata bem. */
export const overnight: { place: string; name: string; why: string; trips: string[] }[] = [
  { place: 'cadaques', name: 'Cadaqués e Cap de Creus', why: 'São mais de duas horas de carro para cada lado, com serra no fim. Na ida e volta passa-se mais tempo na estrada do que na vila.', trips: ['na-terra-de-dali', 'costa-brava-inteira'] },
  { place: 'begur', name: 'Begur e suas enseadas', why: 'A graça está na praia de manhã cedo e no fim da tarde, quando quem veio passar o dia já foi embora.', trips: ['costa-brava', 'emporda-a-mesa'] },
  { place: 'costa-brava', name: 'Costa Brava', why: 'É uma costa inteira, não um destino. Num só dia, escolha Tossa de Mar.', trips: ['costa-brava-inteira'] },
  { place: 'cap-de-creus-aiguamolls', name: 'Aiguamolls de l’Empordà', why: 'Fica longe de Cap de Creus. Quem quer ver aves vai cedo, a partir de uma noite na região de Figueres ou Roses.', trips: ['na-terra-de-dali'] },
  { place: 'mosteiros', name: 'Sant Pere de Rodes', why: 'Está junto a Cadaqués, no extremo oposto a Poblet e Santes Creus. Junte-o a uma viagem ao Empordà.', trips: ['costa-brava-inteira'] },
  { place: 'vallter-port-del-comte', name: 'Vallter e Port del Comte', why: 'São duas estações em zonas diferentes, ambas a mais de duas horas. Escolha uma e durma por perto.', trips: ['neve-fim-de-semana'] },
]
export const dayTripOf = (place: string) => dayTrips.filter(t => t.place === place || (place === 'besalu' && t.id === 'besalu-garrotxa'))

/** Fichas visitadas em cada passeio, quando são mais de uma ou diferem da ficha principal. */
export const outingVisits: Record<string, string[]> = {
  montblanc: ['montblanc', 'poblet'], 'santes-creus': ['santes-creus', 'valls'], 'besalu-garrotxa': ['besalu', 'garrotxa', 'santa-pau'], 'la-molina': ['la-molina-masella'],
  'colonia-guell': ['cripta-gaudi-colonia-guell'], penedes: ['sant-sadurni-d-anoia'], vic: ['placa-major-de-vic'], cardona: ['cardona', 'parque-cultural-da-montanha-de-sal'],
}
