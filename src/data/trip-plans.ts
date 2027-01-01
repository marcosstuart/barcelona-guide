/**
 * Programa de cada dia dos roteiros. As horas são sugestões de ritmo, não horários de abertura.
 * Uma string remete para o passeio de um dia com esse id (src/data/day-trips.ts): o programa é o mesmo.
 */
export type Step = { at: string; what: string; stay?: string }
export type DayPlan = { pace: 'leve' | 'normal' | 'exigente'; steps: Step[]; alt?: string }

const d = (pace: DayPlan['pace'], steps: [string, string, string?][], alt?: string): DayPlan =>
  ({ pace, steps: steps.map(([at, what, stay]) => ({ at, what, stay })), alt })

export const tripPlans: Record<string, (DayPlan | string)[]> = {
  // Expansão de 2027, programas: início
  "osona-rupit-sau": [
    d("normal", [["09:00", "Saída de casa.", ""], ["10:45", "Pantà de Sau: área de lazer e a torre de Sant Romà, conforme o nível da água.", "1 h"], ["11:45", "Trilha curta das carvoarias, junto à represa.", "1 h 30"], ["13:30", "Almoço na região.", "1 h 30"], ["15:30", "Mosteiro de Sant Pere de Casserres.", "1 h 30"], ["17:30", "Estrada para Vic.", ""]], "Com chuva, deixe a trilha de terra e fique com Casserres e o centro de Vic."),
    d("normal", [["09:30", "Estrada para Rupit.", ""], ["10:30", "Rupit: ponte suspensa, carrer del Fossar e praça dels Cavallers.", "1 h"], ["11:45", "Caminhada ao Salt de Sallent.", "2 h"], ["14:00", "Almoço em Rupit.", "1 h 30"], ["15:45", "Volta para casa.", ""]], "Se o piso estiver molhado, fique na vila e evite a beira das falésias."),
  ],
  "garrotxa-natural": [
    d("leve", [["10:00", "Saída de casa.", ""], ["12:00", "Besalú: ponte fortificada e ruas medievais.", "1 h 30"], ["13:45", "Almoço em Besalú.", "1 h 30"], ["15:30", "Estrada para Olot ou Santa Pau.", ""]]),
    d("exigente", [["08:00", "Estrada para Sadernes.", ""], ["09:00", "Caminhada pela riera de Sant Aniol, com lanche na mochila.", "5 h"], ["14:30", "Volta para Olot ou Santa Pau.", ""]], "Em dia cansado, vá só até o Pont d’en Valentí e volte. Com chuva, troque pelo centro de Olot."),
    d("normal", [["09:00", "Vulcão de Santa Margarida e a ermida na cratera.", "1 h 30"], ["11:00", "Croscat e o corte no interior do cone.", "1 h"], ["12:30", "Santa Pau a pé.", "1 h"], ["13:45", "Almoço em Santa Pau.", "1 h 30"], ["15:30", "Volta para casa.", ""]]),
  ],
  "alt-emporda-natural": [
    d("normal", [["09:00", "Saída de casa.", ""], ["12:00", "Farol do Cap de Creus e a volta curta pela ponta.", "1 h 30"], ["14:00", "Almoço em Cadaqués.", "1 h 30"], ["16:00", "Centro histórico e igreja de Santa Maria.", "2 h"]], "Com vento forte, fique em Cadaqués e deixe o cabo para outra hora."),
    d("normal", [["09:30", "Estrada para Sant Pere de Rodes.", ""], ["10:30", "Mosteiro de Sant Pere de Rodes e a vista sobre o mar.", "1 h 30"], ["13:00", "Almoço na região.", "1 h 30"], ["15:30", "Aiguamolls de l’Empordà: trilha entre as lagoas, com binóculos.", "2 h"], ["18:00", "Volta para Cadaqués.", ""]]),
    d("normal", [["09:00", "Estrada para Espolla.", ""], ["10:15", "Dólmens de Espolla, a começar pela Cabana Arqueta.", "1 h 30"], ["12:00", "Centro de Reprodução de Tartarugas, em Garriguella.", "1 h"], ["13:30", "Almoço na região.", "1 h 15"], ["15:00", "Volta para casa.", ""]], "Com o centro de tartarugas fechado, fique nos dólmens e siga para o mosteiro de Sant Quirze de Colera."),
  ],
  "nuria-e-ripolles": [
    d("leve", [["09:30", "Trem de casa para Ripoll, pela linha R3.", ""], ["12:00", "Mosteiro de Ripoll.", "1 h 30"], ["13:45", "Almoço em Ripoll.", "1 h 30"], ["15:30", "Trem para Ribes de Freser.", ""], ["17:00", "Passeio em Ribes e a exposição sobre a cremalheira.", "1 h"]]),
    d("normal", [["09:00", "Cremalheira de Ribes a Núria, passando por Queralbs.", ""], ["10:00", "Volta pelo vale de Núria, junto ao lago, ou uma trilha mais longa.", "3 h"], ["13:15", "Almoço em Núria.", "1 h 15"], ["15:00", "Descida de cremalheira e trem para casa.", ""]], "Com tempestade, fique perto do santuário e desça mais cedo."),
  ],
  "montsec-e-mont-rebei": [
    d("normal", [["09:30", "Saída de casa.", ""], ["13:00", "Almoço em Àger.", "1 h 30"], ["15:00", "Vila de Àger e o conjunto de Sant Pere.", "2 h"], ["17:30", "Descanso e jantar cedo.", ""], ["21:00", "Sessão noturna no Parc Astronòmic, no horário reservado.", "2 h"]], "Com céu fechado, a observação com telescópio pode não acontecer: conte com o planetário."),
    d("exigente", [["08:00", "Estrada para La Masieta.", ""], ["09:30", "Caminho do congost, ida e volta, com água e proteção solar.", "3 h 30"], ["13:30", "Lanche junto ao estacionamento.", "45 min"], ["14:30", "Volta para casa.", ""]], "Com chuva ou vento, não entre no desfiladeiro."),
  ],
  "priorat-e-montsant": [
    d("leve", [["09:30", "Saída de casa.", ""], ["12:00", "Siurana: ruas de pedra, igreja de Santa Maria e mirantes.", "2 h"], ["14:15", "Almoço na região.", "1 h 30"], ["16:00", "Descida aa represa de Siurana; na temporada, caiaque.", "1 h 30"]]),
    d("normal", [["10:00", "Cartoixa d’Escaladei.", "1 h 30"], ["11:45", "Trilha curta de La Pietat.", "1 h"], ["13:15", "Almoço em Escaladei ou La Morera.", "1 h 30"], ["15:30", "La Morera de Montsant e o centro do parque.", "1 h 30"]], "Às segundas, com a cartuxa fechada, troque pela caminhada do Bosc de Bonrepòs."),
    d("leve", [["09:30", "Estrada para Poblet.", ""], ["11:00", "Mosteiro de Poblet.", "2 h"], ["13:15", "Almoço na região.", "1 h 15"], ["15:00", "Volta para casa.", ""]]),
  ],
  "terra-alta-e-ports": [
    d("normal", [["09:00", "Saída de casa.", ""], ["12:00", "Almoço em Horta de Sant Joan.", "1 h 15"], ["13:30", "Via Verda até Bot e o desvio para a Fontcalda, no trecho que couber no dia.", "3 h"], ["17:00", "Centro histórico de Horta e o Centre Picasso, se estiver aberto.", "1 h 15"]], "Com chuva, fique no centro de Horta."),
    d("normal", [["09:00", "Estrets d’Arnes pelo acesso de Lliberós, ida e volta.", "1 h 30"], ["11:00", "Vista das Roques de Benet.", "45 min"], ["12:15", "Vila de Arnes.", "45 min"], ["13:15", "Almoço em Arnes.", "1 h 30"], ["15:00", "Volta para casa.", ""]], "Com o acesso fechado, troque o desfiladeiro por outro trecho da Via Verda."),
  ],
  "val-d-aran-pirineus": [
    d("leve", [["08:00", "Saída de casa. A estrada é longa.", ""], ["16:00", "Vielha: centro antigo e o Cristo de Mijaran em Sant Miquèu.", "1 h 30"]]),
    d("normal", [["09:00", "Artiga de Lin e os Uelhs deth Joeu.", "2 h"], ["12:30", "Almoço no vale.", "1 h 30"], ["15:00", "Saut deth Pish, na Val de Varradòs.", "1 h 30"]], "Sem carro ou com o acesso fechado, fique nas vilas: Bossòst e o museu de Vielha."),
    d("leve", [["09:00", "Arties: Santa Maria e o centro antigo.", "1 h 30"], ["11:00", "Volta para casa, com almoço no caminho.", ""]]),
  ],
  "costa-brava-natural": [
    d("normal", [["09:00", "Saída de casa.", ""], ["11:00", "Platja de Castell e o povoado ibérico.", "2 h"], ["13:30", "Almoço em Palamós.", "1 h 30"], ["15:30", "Caminho de ronda até a Cala s’Alguer.", "1 h 30"], ["17:30", "Estrada para Begur ou Palafrugell.", ""]]),
    d("normal", [["09:30", "Calella de Palafrugell: as arcadas e o porto.", "1 h"], ["10:45", "Caminho de ronda até Llafranc.", "1 h 30"], ["12:30", "Almoço em Llafranc.", "1 h 30"], ["14:30", "Subida ao farol de Sant Sebastià.", "1 h"], ["16:00", "Banho e volta a Calella pelo mesmo caminho.", "2 h"]], "Com calor forte, caminhe cedo e deixe o farol para outra hora."),
    d("normal", [["09:30", "Estrada para L’Estartit.", ""], ["10:30", "Saída de barco ou snorkel guiado nas Illes Medes.", "2 h"], ["12:45", "Espai Medes, no porto.", "45 min"], ["13:45", "Almoço em L’Estartit.", "1 h 30"], ["15:30", "Volta para casa.", ""]], "Com mar ruim, caminhe pela Gola del Ter e pela Pletera."),
  ],
  // Expansão de 2027, programas: fim
  'primeiro-fim-de-semana': [
    d('normal', [
      ['09:00', 'Bairro Gótico enquanto as ruas estão calmas: Plaça Sant Jaume, Plaça del Rei e a fachada da Catedral.', '1 h 30'],
      ['10:45', 'La Rambla e Mercat de la Boqueria. O mercado fecha aos domingos, salvo aberturas excepcionais.', '45 min'],
      ['12:00', 'El Born: Carrer Montcada, o antigo mercado e Santa Maria del Mar.', '1 h 30'],
      ['13:30', 'Almoço numa das praças de El Born.', '1 h 30'],
      ['15:30', 'Parc de la Ciutadella para descansar as pernas.', '45 min'],
      ['17:00', 'Barceloneta: calçadão à beira-mar e fim de tarde na areia.', '1 h 30'],
    ], 'Com chuva, troque o parque e a praia pelo interior da Catedral e pelo museu da Plaça del Rei.'),
    d('normal', [
      ['10:30', 'Sagrada Família por dentro, com ingresso de manhã. É quando a luz entra pelos vitrais azuis e verdes.', '2 h'],
      ['12:45', 'Metrô até o Passeig de Gràcia e passeio pelas fachadas: La Pedrera, Casa Batlló, Casa Amatller.', '1 h'],
      ['14:00', 'Almoço no Eixample ou, melhor, em Gràcia.', '1 h 15'],
      ['15:45', 'Park Güell, com hora marcada na zona monumental.', '1 h 30'],
      ['17:45', 'Desça a pé até Gràcia e termine o dia numa das praças.', '1 h'],
    ], 'No domingo, a Sagrada Família só abre às 10h30; nos outros dias, dá para começar mais cedo. Com chuva, troque o Park Güell pelo interior da Casa Batlló ou de La Pedrera.'),
  ],
  'gaudi-e-modernismo': [
    d('normal', [
      ['09:30', 'La Pedrera por dentro: pátios, apartamento e terraço das chaminés.', '1 h 30'],
      ['11:15', 'Desça o Passeig de Gràcia com calma até o quarteirão da Casa Batlló, da Amatller e da Lleó Morera.', '45 min'],
      ['12:00', 'Casa Batlló: por dentro, se você ainda não estiver cansado de Gaudí; por fora, se estiver.', '1 h 15'],
      ['13:30', 'Almoço no Eixample.', '1 h'],
      ['15:00', 'Palau de la Música, numa visita guiada: elas terminam no meio da tarde, por volta das 15h30. Se houver concerto à noite, troque a visita pelo concerto.', '1 h'],
    ]),
    d('exigente', [
      ['10:30', 'Sagrada Família por dentro.', '2 h'],
      ['12:45', 'A pé pela Avinguda de Gaudí até o Recinte Modernista de Sant Pau.', '1 h 15'],
      ['14:15', 'Almoço junto a Sant Pau.', '1 h'],
      ['16:00', 'Park Güell, com hora marcada.', '1 h 30'],
      ['18:00', 'Gràcia: Casa Vicens por fora e jantar cedo numa das praças.', '1 h 30'],
    ], 'No domingo, a Sagrada Família só abre às 10h30; nos outros dias, dá para começar às 9h. Três interiores num dia é muito: se apertar, veja Sant Pau só do portão. Com chuva, corte o Park Güell.'),
  ],
  'cidade-e-mar': [
    d('leve', [
      ['10:00', 'El Born: antigo mercado, Carrer Montcada e Santa Maria del Mar.', '1 h 30'],
      ['11:45', 'Parc de la Ciutadella e Arc de Triomf.', '1 h 15'],
      ['13:30', 'Almoço na Barceloneta. É aqui que se prova a bomba.', '1 h 30'],
      ['15:30', 'Praia ou calçadão à beira-mar até o Port Olímpic.', '2 h ou mais'],
    ], 'Com vento ou chuva, fique por El Born: o mercado e os museus da Carrer Montcada enchem a tarde.'),
    'sitges',
  ],
  'sem-gastar-muito': [
    d('normal', [
      ['09:30', 'Bairro Gótico: muralha romana, Plaça del Rei, Plaça Sant Felip Neri.', '1 h 30'],
      ['11:15', 'La Rambla e uma volta pela Boqueria (fecha aos domingos). Compre fruta e pão para o lanche.', '45 min'],
      ['12:15', 'El Born, por fora: mercado, Santa Maria del Mar, Fossar de les Moreres.', '1 h'],
      ['13:30', 'Lanche no Parc de la Ciutadella, à sombra e com vista para a cascata.', '1 h 30'],
      ['15:30', 'Arc de Triomf e Passeig de Sant Joan, a pé e sem pressa.', '1 h'],
    ], 'Com chuva, os museus municipais têm horas de entrada gratuita. Confirme quais no dia.'),
    d('exigente', [
      ['09:30', 'Plaça d’Espanya e subida até a escadaria do MNAC, pela vista.', '1 h'],
      ['11:00', 'Jardins de Montjuïc até o Mirador de l’Alcalde.', '1 h 30'],
      ['13:30', 'Almoço levado de casa num dos jardins, ou menu do dia no Poble-sec.', '1 h'],
      ['15:30', 'Praças de Gràcia.', '1 h'],
      ['17:00', 'Ônibus e subida final a pé até os Bunkers del Carmel. De outubro a abril o recinto fecha às 17h30: nesses meses, suba uma hora antes.', '1 h'],
    ], 'Há várias subidas. Com chuva ou calor forte, fique só com Gràcia e deixe os mirantes para outro dia.'),
  ],
  'dias-de-chuva': [
    d('normal', [
      ['09:30', 'Sagrada Família por dentro. Mesmo sem sol, os vitrais valem.', '2 h'],
      ['12:00', 'Sant Pau: os pavilhões são ligados por túneis, por isso você se molha pouco.', '1 h 15'],
      ['13:30', 'Almoço perto de Sant Pau.', '1 h 15'],
      ['15:00', 'Palau de la Música, em visita guiada (elas acabam no meio da tarde).', '1 h'],
      ['16:30', 'Santa Maria del Mar para fechar o dia.', '45 min'],
    ], 'No domingo, a Sagrada Família só abre às 10h30: comece por ela nesse horário e encurte Sant Pau. Para um dia mais leve, tire Sant Pau.'),
    d('leve', [
      ['10:00', 'MNAC: a pintura românica primeiro, o Modernismo depois.', '2 h 30'],
      ['13:00', 'Almoço no museu ou no Poble-sec.', '1 h 15'],
      ['15:30', 'La Pedrera ou Casa Batlló. Uma, não as duas.', '1 h 30'],
      ['17:30', 'Chocolate quente no Eixample ou no Gótico.', '45 min'],
    ], 'Às segundas-feiras, muitos museus fecham. Nesse caso, faça as duas casas de Gaudí.'),
  ],
  'neve-fim-de-semana': [
    d('exigente', [
      ['Cedo', 'Primeira conexão possível da R3 para La Molina, com ônibus até La Garriga enquanto houver obras. É uma viagem longa: leve café da manhã.', ''],
      ['Manhã', 'Ônibus até as pistas, aluguel de equipamento e primeira descida.', '2 h 30'],
      ['Almoço', 'Na estação de esqui, cedo, antes da fila.', '1 h'],
      ['Tarde', 'Pistas, aula de iniciação ou brincadeira na neve.', '2 h 30'],
      ['Fim da tarde', 'Ônibus para a estação e trem até Ribes de Freser. Confirme de manhã o horário do último.', ''],
    ], 'Sem neve ou com as pistas fechadas, vá direto a Núria, onde o vale vale por si.'),
    d('normal', [
      ['09:30', 'Trem de cremalheira saindo de Ribes. A subida dura cerca de 40 minutos.', '40 min'],
      ['10:30', 'Volta ao lago, santuário e zona de neve para principiantes.', '2 h 30'],
      ['13:00', 'Almoço em Núria.', '1 h'],
      ['14:30', 'Mais um passeio curto ou outra descida de trenó.', '1 h 30'],
      ['16:30', 'Descida e trem de volta para casa.', ''],
    ], 'Com vento forte ou aviso de avalanches, não saia dos percursos abertos.'),
  ],
  'romanos-e-montanhas-russas': [
    d('normal', [
      ['09:00', 'Trem regional para a estação central de Tarragona, junto ao mar.', ''],
      ['10:30', 'Anfiteatro e circo romano.', '1 h 45'],
      ['12:30', 'Muralhas e Catedral.', '1 h 30'],
      ['14:00', 'Almoço na Part Alta ou em El Serrallo.', '1 h 30'],
      ['15:45', 'Rambla Nova, Balcó del Mediterrani e praia, se o tempo ajudar.', '2 h'],
      ['18:00', 'Entrada na hospedagem, em Tarragona ou Salou.', ''],
    ], 'Os monumentos romanos fecham às segundas-feiras (salvo feriados): não comece a viagem numa segunda.'),
    d('exigente', [
      ['09:30', 'De Tarragona ou Salou ao parque, de trem ou ônibus local.', ''],
      ['10:00', 'Entrada no PortAventura na abertura. Comece pelas montanhas-russas mais procuradas.', '3 h'],
      ['13:00', 'Almoço cedo, antes da fila.', '1 h'],
      ['14:00', 'Zonas temáticas, espetáculos e atrações de água nas horas de calor.', '3 h 30'],
      ['17:30', 'Repetir o que você mais gostou, com menos fila.', '1 h'],
      ['Fim do dia', 'Volta para Barcelona de trem. Confirme de manhã o horário: há poucos trens diretos.', ''],
    ], 'Com chuva forte, várias atrações param. Veja o calendário e a previsão antes de comprar o ingresso.'),
  ],
  'vilas-de-pedra': [
    d('normal', [
      ['08:30', 'Saída de casa, de carro.', ''],
      ['10:15', 'Besalú: ponte fortificada, judiaria e praças.', '2 h'],
      ['12:30', 'Almoço em Besalú.', '1 h 15'],
      ['14:45', 'Chegada a Girona. Deixe o carro fora do centro histórico.', ''],
      ['15:15', 'Catedral, Call Jueu e casas do Onyar.', '2 h'],
      ['17:30', 'Muralhas no fim da tarde e jantar no Barri Vell.', '1 h'],
    ], 'Com chuva, passe mais tempo na Catedral e no Museu de História dos Judeus.'),
    d('normal', [
      ['09:30', 'Saída de Girona em direção ao Empordà.', '45 min'],
      ['10:15', 'Peratallada: fosso, muralha e ruas com a marca das carroças.', '1 h 30'],
      ['12:15', 'Pals: Torre de les Hores e mirante sobre os arrozais.', '1 h 15'],
      ['13:45', 'Almoço em Pals ou arredores, de preferência arroz.', '1 h 30'],
      ['16:00', 'Volta para casa, cerca de duas horas sem trânsito.', ''],
    ], 'No domingo à tarde, a entrada em Barcelona costuma ser lenta. Sair antes das 16h ajuda.'),
  ],
  carnaval: [
    d('leve', [
      ['10:30', 'Bairro Gótico sem lista: Catedral, Plaça del Rei e um café.', '2 h'],
      ['13:00', 'Almoço em El Born.', '1 h 30'],
      ['15:00', 'Santa Maria del Mar e lojas do bairro.', '1 h 30'],
      ['17:00', 'De volta para casa, para cuidar das máscaras.', ''],
    ]),
    d('exigente', [
      ['10:00', 'Trem para Sitges, antes da multidão.', ''],
      ['11:00', 'Centro antigo, igreja e orla.', '2 h'],
      ['13:00', 'Almoço, com mesa reservada muito antes.', '1 h 30'],
      ['15:00', 'Escolha um lugar para o desfile. Os horários e o percurso saem no programa oficial.', ''],
      ['Noite', 'Volta para casa de trem. Conte com filas na estação.', ''],
    ], 'Se chover, veja no site oficial se o desfile muda de horário ou de dia.'),
  ],
  'barcelona-a-mesa': [
    d('normal', [
      ['10:00', 'Boqueria, de segunda a sábado. Olhe primeiro, compre depois: as bancas do fundo são mais calmas.', '1 h'],
      ['11:30', 'El Born a pé, com parada para pa amb tomàquet.', '1 h 30'],
      ['13:30', 'Barceloneta: uma bomba e, depois, peixe ou arroz ao almoço.', '1 h 30'],
      ['15:30', 'Orla para fazer a digestão.', '1 h'],
      ['19:30', 'Jantar leve: escalivada e crema catalana.', ''],
    ]),
    d('leve', [
      ['11:00', 'Passeig de Sant Joan, do Arc de Triomf para cima.', '1 h'],
      ['12:15', 'Vermute em Gràcia, com azeitonas, conservas e batatas fritas.', '1 h'],
      ['13:45', 'Almoço demorado: botifarra amb mongetes ou, no inverno, escudella.', '2 h'],
      ['16:00', 'Volta pelas praças do bairro e café.', '1 h'],
    ], 'A hora do vermute é um hábito de fim de semana. Em outros dias também se bebe, mas falta o ambiente.'),
  ],
  'calcots-e-cava': [
    'penedes',
    d('exigente', [
      ['10:30', 'Saída de casa, de carro.', ''],
      ['12:00', 'Valls: centro antigo e a praça onde os castellers têm história.', '1 h'],
      ['13:30', 'Calçotada, com reserva. Primeiro os calçots com molho, depois carne, feijão e sobremesa.', '3 h'],
      ['17:00', 'Café e uma volta a pé antes de dirigir.', '45 min'],
      ['18:00', 'Volta para casa.', ''],
    ], 'Quem dirige bebe água. Se ninguém quiser abrir mão, dormir em Valls ou Montblanc resolve o problema.'),
  ],
  'delta-do-ebro': [
    d('exigente', [
      ['08:30', 'Saída de casa. São mais de duas horas de estrada.', ''],
      ['11:00', 'Deltebre: percurso plano entre arrozais, de carro ou de bicicleta.', '2 h'],
      ['13:30', 'Almoço de arroz do Delta.', '1 h 30'],
      ['15:30', 'Lagoas e observação de aves. Leve binóculos.', '2 h'],
      ['18:00', 'Fim de tarde junto à água, na região onde você for dormir.', '1 h'],
    ], 'Com vento forte, evite as praias abertas e as barras de areia. Em maio e junho os campos estão alagados; em setembro é a colheita.'),
    d('exigente', [
      ['10:00', 'Sant Carles de la Ràpita: porto, orla e mercado de peixe por fora.', '1 h 30'],
      ['12:00', 'Baía dels Alfacs: vista sobre os viveiros de mexilhão e ostra.', '1 h'],
      ['13:30', 'Almoço de marisco.', '1 h 30'],
      ['15:30', 'Volta para casa, com uma pausa no meio do caminho.', ''],
    ], 'Se quiser dividir a viagem, pare em Tarragona para um passeio e um café.'),
  ],
  'emporda-a-mesa': [
    d('normal', [
      ['09:30', 'Saída de casa.', ''],
      ['11:30', 'Palamós: porto e bairro antigo.', '1 h 30'],
      ['13:30', 'Almoço com gamba de Palamós ou suquet.', '1 h 30'],
      ['16:00', 'Praia de La Fosca ou Camí de Ronda, um trecho curto.', '1 h 30'],
      ['18:00', 'Chegada à zona de Begur.', ''],
    ], 'Com mar agitado, troque o caminho da costa pelo centro de Palafrugell.'),
    d('normal', [
      ['09:30', 'Peratallada antes dos ônibus de excursão.', '1 h 15'],
      ['11:15', 'Pals e o mirante sobre os arrozais.', '1 h 15'],
      ['13:00', 'Almoço de arroz de Pals.', '1 h 30'],
      ['15:30', 'L’Escala: bairro marítimo e a tradição da salga da anchova.', '2 h'],
      ['18:30', 'Volta para Begur.', ''],
    ], 'Com calor, inverta: L’Escala e praia de manhã, vilas no fim do dia.'),
    d('normal', [
      ['09:30', 'Saída para Girona.', '1 h'],
      ['10:45', 'Barri Vell, Catedral e casas do Onyar.', '2 h'],
      ['13:00', 'Almoço em Girona.', '1 h 15'],
      ['14:45', 'Xuixo e café, antes da estrada.', '30 min'],
      ['15:30', 'Volta para casa.', ''],
    ]),
  ],
  'costa-brava': [
    d('normal', [
      ['09:00', 'Saída de casa.', ''],
      ['10:30', 'Tossa de Mar: Vila Vella, muralhas e farol.', '2 h'],
      ['13:00', 'Almoço em Tossa.', '1 h 15'],
      ['14:30', 'Mergulho na Platja Gran ou em Es Codolar.', '1 h 30'],
      ['16:30', 'Estrada para Begur. A que segue a costa é bonita e muito sinuosa; pelo interior chega-se mais rápido.', '1 h 15'],
    ], 'Quem enjoa em curvas agradece a estrada do interior.'),
    d('normal', [
      ['09:00', 'Uma enseada de manhã: Sa Tuna ou Aiguablava.', '2 h 30'],
      ['12:00', 'Camí de Ronda entre Calella de Palafrugell e Llafranc.', '1 h'],
      ['13:30', 'Almoço em Llafranc ou Calella.', '1 h 30'],
      ['16:00', 'Praia, ou subida ao farol de Sant Sebastià.', '2 h'],
      ['19:00', 'Begur e o castelo, para ver a costa no fim do dia.', '1 h'],
    ], 'Duas enseadas bastam. Entre elas há curvas, escadas e estacionamentos cheios no verão. Com vento, prefira Pals e Peratallada.'),
    d('normal', [
      ['09:30', 'Peratallada.', '1 h 15'],
      ['11:15', 'Pals.', '1 h 15'],
      ['13:00', 'Almoço numa das duas vilas.', '1 h 30'],
      ['15:00', 'Volta para casa, cerca de duas horas.', ''],
    ]),
  ],
  'na-terra-de-dali': [
    d('exigente', [
      ['08:30', 'Saída de casa.', ''],
      ['10:30', 'Teatro-Museu Dalí, com ingresso comprado.', '2 h'],
      ['13:00', 'Almoço em Figueres e volta pela Rambla.', '1 h 45'],
      ['15:00', 'Estrada para Cadaqués. Os últimos quilômetros são de curvas.', '1 h'],
      ['16:30', 'Cadaqués a pé: igreja, ruas brancas e baía.', '2 h'],
    ], 'Com tramontana, é desagradável dirigir na serra. Vá mais cedo e mais devagar.'),
    d('normal', [
      ['09:30', 'A pé de Cadaqués a Portlligat.', '25 min'],
      ['10:30', 'Casa-Museu Dalí, na hora marcada. Retire o ingresso meia hora antes.', '1 h'],
      ['13:00', 'Almoço em Cadaqués.', '1 h 30'],
      ['15:30', 'Cap de Creus: farol e um percurso curto entre as rochas.', '2 h 30'],
      ['19:00', 'Volta para Cadaqués para o pôr do sol.', ''],
    ], 'Se o vento fechar o cabo ou torná-lo perigoso, fique pelas enseadas da vila.'),
    d('exigente', [
      ['09:30', 'Saída de Cadaqués.', '1 h 30'],
      ['11:15', 'Girona: Catedral, Call Jueu e um trecho de muralha.', '2 h 15'],
      ['13:45', 'Almoço em Girona.', '1 h 15'],
      ['15:30', 'Volta para casa.', ''],
    ], 'Se você já conhece Girona, saia mais tarde e volte direto.'),
  ],
  'outono-nos-vulcoes': [
    d('normal', [
      ['09:30', 'Saída de casa.', ''],
      ['11:15', 'Besalú: ponte, bairro judeu e igreja de Sant Pere.', '2 h'],
      ['13:30', 'Almoço em Besalú.', '1 h 30'],
      ['15:30', 'Estrada para Olot ou Santa Pau.', '40 min'],
      ['16:30', 'Santa Pau a pé, antes de anoitecer.', '1 h'],
    ]),
    d('exigente', [
      ['09:00', 'Fageda d’en Jordà cedo, antes de o estacionamento encher.', '1 h 30'],
      ['11:00', 'Vulcão de Santa Margarida, com a ermida no meio da cratera.', '1 h 30'],
      ['13:00', 'Almoço com feijão de Santa Pau.', '1 h 30'],
      ['15:00', 'Croscat e o corte que mostra o interior do vulcão.', '1 h'],
      ['16:30', 'Olot, para um café.', '1 h'],
    ], 'O circuito completo, a pé, ocupa quatro a cinco horas. Com chuva, faça só a Fageda e o museu em Olot.'),
    d('exigente', [
      ['09:30', 'Saída para Rupit, por estrada de montanha.', '1 h'],
      ['10:45', 'Rupit: ponte suspensa e ruas de pedra.', '1 h'],
      ['12:00', 'Caminhada até o Salt de Sallent. Mantenha-se longe da borda.', '2 h'],
      ['14:15', 'Almoço em Rupit.', '1 h 15'],
      ['16:00', 'Volta para casa por Vic, cerca de duas horas.', ''],
    ], 'Com piso molhado ou neblina, pule a cascata e pare em Vic.'),
  ],
  'romanos-e-mosteiros': [
    d('normal', [
      ['08:30', 'Saída de casa.', ''],
      ['10:00', 'Anfiteatro e circo romano de Tarragona.', '1 h 45'],
      ['12:00', 'Catedral e Part Alta.', '1 h 15'],
      ['13:30', 'Almoço na Part Alta.', '1 h 30'],
      ['15:30', 'Passeio pelas muralhas ou parada no aqueduto, na saída da cidade.', '1 h'],
      ['17:00', 'Estrada para Montblanc.', '45 min'],
    ], 'No domingo à tarde e na segunda, vários locais fecham. Confirme antes de escolher as datas.'),
    d('normal', [
      ['10:00', 'Mosteiro de Poblet.', '1 h 30'],
      ['12:00', 'L’Espluga de Francolí ou uma vinícola da Conca de Barberà.', '1 h'],
      ['13:30', 'Almoço em Montblanc.', '1 h 30'],
      ['15:30', 'Muralhas e centro medieval de Montblanc.', '2 h'],
    ], 'No inverno, a muralha pode ter horário reduzido. Veja primeiro o que abre nesse dia.'),
    d('normal', [
      ['09:30', 'Saída de Montblanc.', '40 min'],
      ['10:15', 'Mosteiro de Santes Creus: igreja, claustro e túmulos reais.', '1 h 45'],
      ['12:15', 'Volta pelo vilarejo do mosteiro.', '30 min'],
      ['13:15', 'Almoço por perto ou em Valls. No inverno, há calçots.', '1 h 30'],
      ['15:00', 'Volta para casa.', ''],
    ], 'Com só dois dias, junte Santes Creus na volta do segundo e deixe Montblanc para o fim da primeira tarde.'),
  ],
  'com-criancas': [
    d('leve', [
      ['10:00', 'Parc de la Ciutadella: barcos no lago, cascata e gramado.', '2 h'],
      ['12:15', 'Arc de Triomf, com espaço para correr.', '30 min'],
      ['13:00', 'Almoço cedo na Barceloneta.', '1 h 15'],
      ['15:00', 'Praia e parquinhos junto ao mar.', '2 h'],
    ], 'Com chuva, o aquário ou o museu da ciência resolvem a tarde. Confirme horários e ingressos.'),
    d('leve', [
      ['09:30', 'Park Güell na primeira hora, em busca do lagarto.', '1 h 30'],
      ['11:30', 'Desça até Gràcia, de ônibus se houver pernas curtas.', ''],
      ['12:30', 'Almoço numa praça onde se possa brincar.', '1 h 30'],
      ['15:00', 'Sorvete e volta para casa para descansar.', ''],
    ], 'O parque tem subidas e escadas: com carrinho de bebê, escolha a entrada com menos desnível.'),
    d('normal', [
      ['10:30', 'Subida ao Tibidabo. Confirme o acesso e os dias de abertura.', '1 h'],
      ['11:30', 'Parque de diversões: as atrações históricas primeiro.', '2 h'],
      ['13:30', 'Almoço no parque ou piquenique.', '1 h'],
      ['14:30', 'Mais atrações e mirante.', '2 h'],
      ['17:00', 'Descida, antes do horário de pico.', ''],
    ], 'Se o parque estiver fechado ou houver vento, vá a Montjuïc: jardins, castelo e teleférico.'),
  ],
  natal: [
    d('leve', [
      ['11:00', 'Fira de Santa Llúcia, junto à Catedral: figuras de presépio, Tió e caganers.', '1 h 15'],
      ['12:30', 'Bairro Gótico e o presépio da Plaça Sant Jaume, se estiver montado.', '1 h'],
      ['13:45', 'Almoço: escudella ou canelones, conforme o dia.', '1 h 30'],
      ['17:30', 'Ao anoitecer, luzes do centro e Santa Maria del Mar.', '1 h 30'],
    ]),
    d('normal', [
      ['10:30', 'Casa Batlló por dentro.', '1 h 15'],
      ['12:45', 'Almoço no Eixample.', '1 h 15'],
      ['14:45', 'Sagrada Família por dentro. Em dezembro, o sol da tarde é baixo e aquece os vitrais vermelhos.', '2 h'],
      ['17:30', 'Passeig de Gràcia iluminado.', '1 h'],
    ], 'Nos dias 25 e 26 de dezembro, a Sagrada Família fecha às 14h: nesses dias, visite-a de manhã.'),
    'montserrat',
  ],
  'agosto-em-gracia': [
    d('normal', [
      ['09:30', 'Park Güell antes do calor.', '1 h 30'],
      ['11:30', 'Ruas decoradas de Gràcia, enquanto ainda dá para ver tudo.', '1 h 30'],
      ['13:30', 'Almoço e sesta. Sério.', ''],
      ['20:00', 'Volta às ruas: jantar cedo e música nas praças.', '3 h'],
    ], 'As ruas têm percurso próprio para pedestres nas horas de maior movimento. Siga o sentido indicado.'),
    'sitges',
    d('leve', [
      ['09:00', 'Mergulho na Barceloneta antes de a praia encher.', '2 h'],
      ['12:30', 'Almoço e descanso nas horas de calor.', ''],
      ['17:30', 'Montjuïc: castelo por fora e jardins.', '1 h 30'],
      ['19:30', 'Mirador de l’Alcalde no fim da tarde.', '45 min'],
    ]),
  ],
  'cidade-e-arredores': [
    d('normal', [
      ['09:00', 'Bairro Gótico: Catedral, Plaça del Rei e Plaça Sant Jaume.', '2 h'],
      ['11:30', 'Palau de la Música, em visita guiada.', '1 h'],
      ['13:00', 'Almoço em El Born.', '1 h 30'],
      ['14:45', 'Santa Maria del Mar e o antigo mercado.', '1 h 15'],
      ['16:15', 'Parc de la Ciutadella.', '1 h'],
    ], 'Com chuva, troque o parque pelo museu da Plaça del Rei.'),
    'montserrat',
    d('normal', [
      ['09:00', 'Sagrada Família por dentro.', '2 h'],
      ['11:45', 'Passeig de Gràcia: La Pedrera e Casa Batlló, uma por dentro e a outra por fora.', '2 h'],
      ['14:00', 'Almoço no Eixample ou em Gràcia.', '1 h 15'],
      ['16:00', 'Park Güell, com hora marcada.', '1 h 30'],
    ], 'Com chuva, deixe o Park Güell para o dia 5 e faça as duas casas por dentro.'),
    'girona',
    d('normal', [
      ['10:00', 'Plaça d’Espanya e MNAC.', '2 h 30'],
      ['12:45', 'Almoço cedo, antes de subir.', '1 h'],
      ['14:15', 'Montjuïc: Anel Olímpico, jardins e Mirador de l’Alcalde.', '2 h'],
      ['17:00', 'Barceloneta para a despedida.', '1 h 30'],
    ]),
  ],
  'costa-brava-inteira': [
    d('normal', [
      ['09:00', 'Saída de casa.', ''],
      ['10:30', 'Tossa de Mar: Vila Vella e farol.', '2 h'],
      ['13:00', 'Almoço e um mergulho.', '2 h 30'],
      ['16:00', 'Estrada até a primeira base, na região de Begur.', '1 h 15'],
    ]),
    d('leve', [
      ['09:30', 'Uma enseada, com tempo: Sa Tuna, Aiguablava ou Tamariu.', '3 h'],
      ['13:00', 'Almoço junto ao mar.', '1 h 30'],
      ['16:00', 'Camí de Ronda entre Calella de Palafrugell e Llafranc, ida e volta.', '1 h 30'],
      ['19:00', 'Castelo de Begur no fim do dia.', '45 min'],
    ], 'Não tente ver todas as enseadas. Uma de manhã e um trecho de caminho à tarde fazem um dia cheio.'),
    d('normal', [
      ['09:30', 'Peratallada.', '1 h 15'],
      ['11:15', 'Pals.', '1 h'],
      ['12:45', 'Almoço em Pals.', '1 h 15'],
      ['14:30', 'Mudança de base: Begur a Cadaqués, com as malas no carro.', '1 h 30'],
      ['17:00', 'Primeira volta por Cadaqués.', '2 h'],
    ], 'Para dividir a viagem no meio, pare em L’Escala ou nas ruínas de Empúries. Confirme o horário.'),
    d('normal', [
      ['10:00', 'Portlligat e Casa-Museu Dalí, na hora marcada.', '1 h 30'],
      ['13:00', 'Almoço em Cadaqués.', '1 h 30'],
      ['15:30', 'Cap de Creus: farol, enseadas e um percurso curto.', '2 h 30'],
    ], 'Com vento forte, troque o cabo pelo mosteiro de Sant Pere de Rodes.'),
    d('exigente', [
      ['09:00', 'Saída de Cadaqués.', '1 h'],
      ['10:15', 'Teatro-Museu Dalí, com ingresso para este horário.', '2 h'],
      ['12:45', 'Almoço em Figueres.', '1 h 15'],
      ['14:30', 'Volta para casa, cerca de uma hora e quarenta sem trânsito.', ''],
    ], 'O museu costuma fechar na segunda fora do verão. Se cair nesse dia, visite-o a caminho de Cadaqués.'),
  ],
  'vulcoes-e-pirineus': [
    d('leve', [
      ['09:30', 'Saída de casa.', ''],
      ['11:15', 'Besalú: ponte e bairro judeu.', '2 h'],
      ['13:30', 'Almoço em Besalú.', '1 h 30'],
      ['15:30', 'Estrada para Olot ou Santa Pau e passeio na vila.', '2 h'],
    ]),
    d('normal', [
      ['09:00', 'Fageda d’en Jordà.', '1 h 30'],
      ['11:00', 'Santa Margarida.', '1 h 30'],
      ['13:00', 'Almoço em Santa Pau.', '1 h 30'],
      ['15:00', 'Croscat.', '1 h'],
    ], 'No verão, as crateras ao meio-dia são quentes: comece cedo e almoce à sombra.'),
    d('leve', [
      ['10:00', 'Manhã livre em Olot, com mercado ou museu, conforme o dia.', '1 h 30'],
      ['12:00', 'Estrada para Ripoll.', '45 min'],
      ['13:00', 'Almoço em Ripoll.', '1 h 15'],
      ['14:30', 'Mosteiro de Santa Maria e seu portal românico.', '1 h'],
      ['16:00', 'Chegada a Ribes de Freser.', '30 min'],
    ]),
    d('normal', [
      ['09:00', 'Trem de cremalheira para Núria.', '40 min'],
      ['10:00', 'Uma trilha sinalizada, escolhida pela previsão do dia.', '3 h'],
      ['13:30', 'Almoço junto ao lago.', '1 h'],
      ['15:00', 'Volta ao lago e santuário.', '1 h'],
      ['16:30', 'Descida para Ribes.', '40 min'],
    ], 'No verão, as tempestades se formam à tarde. Faça as trilhas altas de manhã.'),
    d('leve', [
      ['10:00', 'Saída de Ribes.', '1 h'],
      ['11:00', 'Vic: Plaça Major, templo romano e centro antigo. Se for dia de mercado, melhor.', '2 h'],
      ['13:15', 'Almoço em Vic, com llonganissa de entrada.', '1 h 30'],
      ['15:00', 'Volta para casa.', '1 h'],
    ]),
  ],
  'sant-jordi-e-primavera': [
    d('leve', [
      ['10:30', 'Bairro Gótico, com a Generalitat e o pátio do Bispe.', '2 h'],
      ['13:00', 'Almoço em El Born.', '1 h 30'],
      ['15:00', 'Parc de la Ciutadella em flor.', '1 h 30'],
    ]),
    d('exigente', [
      ['09:00', 'Sagrada Família por dentro.', '2 h'],
      ['12:00', 'Almoço entre a basílica e Gràcia.', '1 h 15'],
      ['14:30', 'Park Güell, com hora marcada.', '1 h 30'],
      ['16:30', 'Praças de Gràcia.', '1 h 30'],
    ]),
    d('normal', [
      ['09:30', 'Passeig de Gràcia cedo, para ver as bancas e a Casa Batlló decorada antes da multidão.', '1 h 30'],
      ['11:30', 'Rambla de Catalunya, livro e rosa na mão.', '1 h'],
      ['13:00', 'Almoço longe do centro.', '1 h 30'],
      ['17:00', 'Volte ao Gótico, ou fuja para casa com um livro novo.', ''],
    ], 'Com chuva, muitas bancas são recolhidas. As livrarias continuam abertas e cheias.'),
    d('normal', [
      ['07:30', 'Trem R14 de Sants para Montblanc. Em dezembro de 2026, o último trecho era de ônibus substituto: confira o horário antes.', ''],
      ['10:00', 'Plaça Major, igreja de Santa Maria e ruas do centro murado.', '1 h 30'],
      ['11:45', 'Muralhas por fora e atividades da Setmana Medieval, conforme o programa.', '1 h 30'],
      ['13:30', 'Almoço em Montblanc, com reserva.', '1 h 30'],
      ['15:15', 'Mais programa na vila, ou um passeio em volta das muralhas.', '2 h'],
      ['18:00', 'Volta para casa. Não deixe para o último transporte do dia.', ''],
    ], 'Se o programa da Setmana Medieval não cair nesta data, a vila murada vale o dia de qualquer forma.'),
    'girona',
  ],
  'setembro-em-festa': [
    d('leve', [
      ['11:00', 'Barceloneta: praia, com a água ainda boa.', '2 h'],
      ['13:30', 'Almoço no bairro.', '1 h 30'],
      ['17:00', 'El Born ao fim da tarde.', '1 h 30'],
    ]),
    d('exigente', [
      ['09:00', 'Trem para Tarragona.', ''],
      ['10:30', 'Anfiteatro, circo e Part Alta.', '2 h 30'],
      ['13:30', 'Almoço, com mesa reservada.', '1 h 30'],
      ['17:00', 'Seguici Popular: gigantes, bestas e castells, conforme o programa do dia.', '3 h'],
      ['Noite', 'Volta para casa de trem. Guarde o horário do último antes de sair da estação.', ''],
    ], 'Se quiser ficar até tarde, durma em Tarragona.'),
    d('normal', [
      ['10:30', 'Gegants e castells na região da Plaça Sant Jaume. Chegue cedo ou veja de uma rua lateral.', '2 h 30'],
      ['13:30', 'Almoço fora do Gótico.', '1 h 30'],
      ['16:00', 'Descanso.', ''],
      ['20:00', 'Correfoc. Há normalmente uma versão infantil, mais calma, antes da principal.', '1 h 30'],
    ]),
    d('leve', [
      ['10:00', 'Sagrada Família por dentro.', '2 h'],
      ['13:00', 'Almoço e tarde de descanso.', ''],
      ['17:00', 'Park Güell com a luz mais baixa.', '1 h 30'],
    ]),
    'sitges',
  ],
  'uma-semana-sem-carro': [
    d('normal', [
      ['09:30', 'Bairro Gótico.', '1 h 45'],
      ['11:30', 'La Rambla e Boqueria.', '45 min'],
      ['13:00', 'Almoço em El Born.', '1 h 30'],
      ['15:00', 'Santa Maria del Mar e Carrer Montcada.', '1 h 30'],
    ], 'Com chuva, o Museu Picasso fica na mesma rua. Reserve o horário.'),
    d('normal', [
      ['09:00', 'Sagrada Família por dentro.', '2 h'],
      ['11:15', 'Sant Pau, por fora ou por dentro.', '1 h'],
      ['13:00', 'Almoço perto de Sant Pau.', '1 h 15'],
      ['15:00', 'La Pedrera e passeio pelo Passeig de Gràcia.', '2 h 15'],
    ]),
    'montserrat',
    d('leve', [
      ['11:00', 'Park Güell, sem madrugar depois de Montserrat.', '1 h 30'],
      ['13:30', 'Almoço em Gràcia.', '1 h 30'],
      ['17:30', 'Bunkers del Carmel no fim da tarde. De outubro a abril o recinto fecha às 17h30: nesses meses, suba uma hora antes.', '1 h'],
    ]),
    'girona',
    d('normal', [
      ['08:30', 'Decida na véspera, pela previsão: sol, Sitges; nuvens, Tarragona.', ''],
      ['Dia', 'Siga o programa completo do passeio de um dia que você escolher.', ''],
    ], 'Há obras na linha ao sul. Se nesse dia houver interrupções, troque por Colònia Güell ou por um dia de praia em Barcelona.'),
    d('leve', [
      ['10:00', 'MNAC e a vista da escadaria.', '2 h'],
      ['12:30', 'Almoço no Poble-sec.', '1 h 15'],
      ['14:30', 'Jardins de Montjuïc.', '1 h 30'],
      ['17:00', 'Barceloneta.', '1 h 30'],
    ]),
  ],
  'volta-a-catalunha': [
    d('normal', [
      ['08:30', 'Saída de casa.', ''],
      ['10:00', 'Tarragona: anfiteatro, circo e Part Alta.', '3 h'],
      ['13:30', 'Almoço em Tarragona.', '1 h 30'],
      ['16:00', 'Aqueduto, na saída da cidade, e estrada para Montblanc.', '1 h 45'],
    ]),
    d('leve', [
      ['10:00', 'Mosteiro de Poblet.', '1 h 30'],
      ['13:00', 'Almoço em Montblanc.', '1 h 30'],
      ['15:30', 'Muralhas e centro medieval.', '2 h'],
    ]),
    d('exigente', [
      ['08:30', 'Saída para Montserrat.', '1 h 15'],
      ['10:00', 'Mosteiro, basílica e mirantes.', '3 h'],
      ['13:00', 'Almoço em Montserrat ou no pé da montanha.', '1 h'],
      ['14:30', 'Estrada para a Garrotxa, com uma pausa em Vic.', '2 h 30'],
    ], 'É o dia mais puxado. Para aliviar, pule Montserrat, que dá para fazer bem de trem em outra ocasião, e pare só em Vic.'),
    d('normal', [
      ['09:30', 'Fageda d’en Jordà.', '1 h 30'],
      ['11:30', 'Santa Margarida ou Croscat.', '1 h 30'],
      ['13:30', 'Almoço em Santa Pau.', '1 h 30'],
      ['16:00', 'Tarde livre em Olot.', ''],
    ]),
    d('exigente', [
      ['09:30', 'Besalú.', '1 h 30'],
      ['11:45', 'Teatro-Museu Dalí, em Figueres, com ingresso.', '2 h'],
      ['14:00', 'Almoço em Figueres.', '1 h 15'],
      ['16:00', 'Estrada para Cadaqués.', '1 h'],
    ], 'Duas visitas e serra no mesmo dia. Se apertar, veja Besalú só da ponte.'),
    d('leve', [
      ['10:00', 'Portlligat e Casa-Museu Dalí.', '1 h 30'],
      ['13:00', 'Almoço em Cadaqués.', '1 h 30'],
      ['16:00', 'Cap de Creus.', '2 h'],
    ]),
    d('exigente', [
      ['09:30', 'Saída de Cadaqués.', '1 h 30'],
      ['11:15', 'Girona: Catedral e Barri Vell.', '2 h'],
      ['13:30', 'Almoço em Girona.', '1 h 15'],
      ['15:15', 'Volta para casa.', ''],
    ]),
  ],
  'noite-de-sant-joan': [
    d('normal', [
      ['11:00', 'Manhã calma em Gràcia ou no Eixample.', '1 h 30'],
      ['13:30', 'Almoço e sesta. A noite é longa.', ''],
      ['18:00', 'Comprar coca de Sant Joan e cava em uma confeitaria do bairro.', '30 min'],
      ['21:00', 'Jantar em casa ou numa verbena de bairro.', '2 h'],
      ['23:00', 'Fogueiras, bombinhas e praia. Combine um ponto de encontro: a rede de celular falha.', ''],
    ], 'Para quem não gosta de barulho, ou viaja com crianças pequenas ou cães, um jantar com vista longe da praia é um plano melhor.'),
    d('leve', [
      ['Tarde', 'O dia 24 é feriado. Acorde tarde e almoce sem pressa.', ''],
      ['17:00', 'Montjuïc: jardins e Mirador de l’Alcalde.', '1 h 30'],
    ], 'Deixe a praia para outro dia: a manhã de 24 é de limpeza.'),
  ],
  'patum-e-corpus': [
    d('normal', [
      ['11:00', 'Claustro da Catedral: procure o ovo que dança no chafariz.', '1 h'],
      ['12:30', 'Outros pátios e claustros do Gótico que tenham ovo este ano. A lista sai no programa.', '1 h'],
      ['14:00', 'Almoço em El Born.', '1 h 30'],
      ['16:30', 'Ônibus ou carro para Berga e acomodação.', '2 h'],
    ]),
    d('exigente', [
      ['11:00', 'Berga: ruas do centro e passagem das comparsas durante o dia.', '2 h'],
      ['13:30', 'Almoço, com reserva.', '1 h 30'],
      ['16:00', 'Descanso e preparação da roupa: algodão, chapéu, lenço, calçado fechado.', ''],
      ['Noite', 'Patum completa na Plaça de Sant Pere. Dentro da praça é intenso; de uma rua lateral dá para ver com mais folga.', ''],
    ], 'Não leve crianças pequenas para o meio da praça à noite. Há uma Patum infantil, em outro dia.'),
    d('leve', [
      ['11:00', 'Manhã lenta em Berga e vista para a serra.', '1 h 30'],
      ['13:30', 'Almoço e volta para casa.', '1 h 45'],
    ]),
  ],
}
