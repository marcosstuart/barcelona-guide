/**
 * Roteiros para quem fica alojado em casa, em Barcelona.
 * Sem "sleep", o dia acaba em casa. Quando há noite fora, indica-se só a zona, nunca um hotel.
 * Como chegar a cada destino vem dos dados verificados (src/data/verified).
 */
export type ZoneId = 'berga' | 'delta' | 'girona' | 'ribes' | 'begur' | 'cadaques' | 'olot' | 'montblanc' | 'daurada' | 'vic' | 'ager' | 'cornudella' | 'horta' | 'vielha'
export const zones: Record<ZoneId, { name: string; lat: number; lng: number; why: string }> = {
  berga: { name: 'Berga e arredores', lat: 42.1043, lng: 1.8462, why: 'Durante a Patum, ficar por perto evita dirigir de madrugada. Esgota com meses de antecedência; amplie a busca aos vilarejos do Berguedà.' },
  delta: { name: 'Deltebre ou Sant Carles de la Ràpita', lat: 40.7196, lng: 0.7085, why: 'Deltebre fica no meio dos arrozais; Sant Carles tem porto e as baías das ostras e dos mexilhões.' },
  girona: { name: 'Girona, junto ao Barri Vell', lat: 41.985, lng: 2.824, why: 'Dá para ir a pé ao centro histórico e à estação, e as muralhas no fim da tarde são quase só para quem dorme na cidade.' },
  ribes: { name: 'Ribes de Freser', lat: 42.3056, lng: 2.1683, why: 'É daqui que parte o trem de cremalheira para Núria, e a mesma linha de trem serve La Molina. Se esgotar, procure no vale, em direção a Queralbs ou Ripoll.' },
  begur: { name: 'Begur ou Palafrugell', lat: 41.9545, lng: 3.2075, why: 'Ficam no meio das enseadas e das vilas medievais. Begur tem mais encanto; Palafrugell é mais prática para ônibus e compras.' },
  cadaques: { name: 'Cadaqués', lat: 42.2887, lng: 3.2776, why: 'No fim do dia, quando os visitantes vão embora, a vila muda por completo. Se esgotar, Roses fica do outro lado da serra.' },
  olot: { name: 'Olot ou Santa Pau', lat: 42.1822, lng: 2.489, why: 'Olot tem mais serviços e transportes; Santa Pau é uma vila medieval pequena, bem perto dos vulcões.' },
  montblanc: { name: 'Montblanc, dentro ou perto das muralhas', lat: 41.3762, lng: 1.1621, why: 'Está entre os mosteiros e tem estação de trem. À noite, a vila murada fica muito tranquila.' },
  // Expansão de 2027, zonas: início
  "vic": {"name": "Vic", "lat": 41.9304, "lng": 2.2546, "why": "Fica entre o vale de Sau e a estrada de Rupit, com trem para Barcelona e o ponto de partida do ônibus sob reserva para Vilanova de Sau."},
  "ager": {"name": "Àger e arredores", "lat": 41.9998, "lng": 0.7627, "why": "A vila fica ao pé do Montsec, perto do Parc Astronòmic. Dormir aqui evita a estrada depois da sessão noturna."},
  "cornudella": {"name": "Cornudella de Montsant", "lat": 41.2646, "lng": 0.9056, "why": "Fica entre Siurana e o Montsant, é ponto de parada de ônibus e de onde sai a trilha para Siurana."},
  "horta": {"name": "Horta de Sant Joan ou Arnes", "lat": 40.9556, "lng": 0.3151, "why": "Deixa por perto a Via Verda, o centro histórico de Horta e os acessos dos Estrets."},
  "vielha": {"name": "Vielha ou uma vila do vale", "lat": 42.7019, "lng": 0.7954, "why": "Vielha é a capital do vale e a parada do ônibus de Barcelona. As cachoeiras ficam em vales laterais, a partir do eixo principal."},
  // Expansão de 2027, zonas: fim
  daurada: { name: 'Tarragona ou Salou', lat: 41.1144, lng: 1.2588, why: 'Tarragona junta a cidade romana, o mar e a estação; Salou fica mais perto do parque.' },
}

export const lengths = [
  { id: 'fim-de-semana', title: 'Fim de semana', days: 2 },
  { id: '3-dias', title: '3 dias', days: 3 },
  { id: '5-dias', title: '5 dias', days: 5 },
  { id: '7-dias', title: '7 dias', days: 7 },
] as const
export const seasons = { primavera: 'Primavera', verao: 'Verão', outono: 'Outono', inverno: 'Inverno' } as const
export const kinds = { cidade: 'Barcelona', comida: 'À mesa', cultura: 'Arte e história', mar: 'Mar', natureza: 'Montanha e natureza', familia: 'Com crianças', festas: 'Festas', regional: 'Pela Catalunha' } as const
export type SeasonId = keyof typeof seasons
export type KindId = keyof typeof kinds

/** `place`: ficha que fala desta parada, quando a ficha junta vários lugares */
export type Spot = { name: string; lat: number; lng: number; place?: string; rail?: true }

const poblet: Spot = { name: 'Mosteiro de Poblet', lat: 41.3811, lng: 1.0825, place: 'mosteiros' }
const santesCreus: Spot = { name: 'Mosteiro de Santes Creus', lat: 41.3463, lng: 1.3641, place: 'mosteiros' }
const capDeCreus: Spot = { name: 'Cap de Creus', lat: 42.3189, lng: 3.3159, place: 'cap-de-creus-aiguamolls' }

export type TripDay = {
  title: string
  /** ids das fichas, por ordem */
  stops: string[]
  /** Fichas deste dia que o texto dá como alternativas: escolhe-se uma */
  pick?: string[]
  /** Terras sem ficha própria no guia */
  spots?: Spot[]
  text: string
  /** Como circular neste dia */
  move: string
  sleep?: ZoneId
  /** Dia de carro: a distância por estrada é calculada (npm run routes:trips) */
  drive?: boolean
}
export type Trip = {
  id: string
  title: string
  /** Lugar ou fotografia que ilustra o roteiro */
  cover: string
  summary: string
  kinds: KindId[]
  /** Vazio: todo o ano */
  seasons: SeasonId[]
  when: string
  car: 'não' | 'recomendado' | 'sim'
  days: TripDay[]
  book: string[]
  care?: string
}

const pe = 'A pé, com metrô entre bairros.'

export const trips: Trip[] = [
  // Fim de semana
  {
    id: 'primeiro-fim-de-semana', title: 'O essencial em dois dias', cover: 'sagrada-familia', kinds: ['cidade', 'cultura'], seasons: [], car: 'não',
    summary: 'Para quem vem pela primeira vez e tem pouco tempo: a cidade antiga num dia, Gaudí no outro.',
    when: 'Todo o ano. No verão, deixe os interiores para as horas de mais calor.',
    days: [
      { title: 'Da cidade antiga ao mar', stops: ['barri-gotic', 'la-rambla-boqueria', 'el-born', 'santa-maria-del-mar', 'parc-de-la-ciutadella', 'barceloneta'], text: 'Comece cedo no Gótico, atravesse a Rambla até o mercado e deixe a tarde para El Born. O dia acaba na praia.', move: 'Todo a pé.' },
      { title: 'O dia de Gaudí', stops: ['sagrada-familia', 'passeig-de-gracia', 'casa-batllo', 'park-guell'], text: 'A Sagrada Família de manhã, o Passeig de Gràcia no meio do dia e o Park Güell no fim da tarde. Entre em um ou dois; o resto vale por fora.', move: 'Metrô ou ônibus entre os três pontos.' },
    ],
    book: ['Sagrada Família e Park Güell, com hora marcada', 'Casa Batlló, se você quiser entrar'],
  },
  {
    id: 'gaudi-e-modernismo', title: 'Gaudí e os outros', cover: 'la-pedrera', kinds: ['cidade', 'cultura'], seasons: [], car: 'não',
    summary: 'Um fim de semana só de Modernismo, com Gaudí, Domènech i Montaner e Puig i Cadafalch lado a lado.',
    when: 'Todo o ano. Bom também com chuva, porque quase tudo tem interior.',
    days: [
      { title: 'O Eixample e o Palau', stops: ['la-pedrera', 'casa-batllo', 'passeig-de-gracia', 'palau-de-la-musica'], text: 'Desça o Passeig de Gràcia comparando fachadas. Termine no Palau de la Música, numa visita ou, melhor ainda, num concerto.', move: pe },
      { title: 'Da Sagrada Família a Gràcia', stops: ['sagrada-familia', 'sant-pau', 'park-guell', 'gracia'], text: 'Uma avenida liga a Sagrada Família a Sant Pau, menos cheio e igualmente surpreendente. Depois do Park Güell, desça para jantar nas praças de Gràcia.', move: 'A pé até Sant Pau; ônibus ou metrô até o Park Güell.' },
    ],
    book: ['Sagrada Família e Park Güell, com hora marcada', 'Visita ou concerto no Palau de la Música'],
  },
  {
    id: 'cidade-e-mar', title: 'Cidade e mar', cover: 'sitges', kinds: ['cidade', 'mar'], seasons: ['primavera', 'verao', 'outono'], car: 'não',
    summary: 'Um dia em Barcelona sempre a caminho da praia e outro em Sitges, a uma viagem de trem.',
    when: 'De maio a outubro para banhos. Fora disso, continua sendo um belo passeio.',
    days: [
      { title: 'Do Born à Barceloneta', stops: ['el-born', 'parc-de-la-ciutadella', 'arc-de-triomf', 'barceloneta'], text: 'Manhã de ruas estreitas, sombra no parque e tarde de areia.', move: 'Todo a pé.' },
      { title: 'Sitges', stops: ['sitges'], text: 'Centro antigo e museus de manhã, praia à tarde. Fique para o pôr do sol junto à igreja antes de voltar.', move: 'Trem de ida e volta; em Sitges, tudo a pé.' },
    ],
    book: ['Palau de Maricel, em Sitges, se você quiser a visita guiada (aos domingos; em julho e agosto, às terças e quartas)'],
    care: 'Nas praias, não deixe os pertences sem vigilância.',
  },
  {
    id: 'sem-gastar-muito', title: 'Barcelona sem gastar muito', cover: 'bunkers-del-carmel', kinds: ['cidade', 'natureza'], seasons: [], car: 'não',
    summary: 'Ruas, parques, praia e mirantes. Só lugares onde se pode ficar sem comprar ingresso.',
    when: 'Todo o ano, de preferência com céu limpo.',
    days: [
      { title: 'Centro e parque', stops: ['barri-gotic', 'la-rambla-boqueria', 'el-born', 'arc-de-triomf', 'parc-de-la-ciutadella'], text: 'Um dia inteiro caminhando pela parte mais antiga da cidade, com lanche no parque.', move: 'Todo a pé.' },
      { title: 'Ver de cima', stops: ['placa-espanya-mnac', 'montjuic', 'mirador-de-lalcalde', 'gracia', 'bunkers-del-carmel'], text: 'Jardins e vistas em Montjuïc de manhã, praças de Gràcia à tarde e a cidade inteira aos seus pés no Carmel.', move: 'Metrô e ônibus, com alguma subida a pé.' },
    ],
    book: ['Nada. Confirme só o horário de acesso aos Bunkers del Carmel'],
  },
  {
    id: 'dias-de-chuva', title: 'Quando chove', cover: 'palau-de-la-musica', kinds: ['cidade', 'cultura'], seasons: ['outono', 'inverno', 'primavera'], car: 'não',
    summary: 'Dois dias de interiores: vitrais, abóbadas e museus. Quase não se percebe a chuva.',
    when: 'Qualquer fim de semana cinzento.',
    days: [
      { title: 'Vidro e pedra', stops: ['sagrada-familia', 'sant-pau', 'palau-de-la-musica', 'santa-maria-del-mar'], text: 'Os vitrais da Sagrada Família, os pavilhões de Sant Pau e a sala do Palau. Santa Maria del Mar fecha o dia.', move: 'Metrô entre visitas.' },
      { title: 'Museu e casas', stops: ['placa-espanya-mnac', 'la-pedrera', 'casa-batllo'], pick: ['la-pedrera', 'casa-batllo'], text: 'O MNAC enche uma manhã. À tarde, escolha uma das duas casas de Gaudí, não as duas.', move: 'Metrô.' },
    ],
    book: ['Sagrada Família, Palau de la Música e a casa de Gaudí que você escolher'],
  },
  {
    id: 'neve-fim-de-semana', title: 'Neve sem carro', cover: 'la-molina-masella', kinds: ['natureza', 'familia', 'regional'], seasons: ['inverno'], car: 'não',
    summary: 'Um dia de pistas em La Molina e outro no vale de Núria, onde só se chega de trem de cremalheira.',
    when: 'Temporada de 2026-2027: de 4 de dezembro a 4 de abril, conforme a neve.',
    days: [
      { title: 'La Molina', stops: ['la-molina-masella'], text: 'Esqui, iniciação ou só brincar na neve. No fim da tarde, desça de trem até Ribes de Freser.', move: 'Trem R3 até La Molina e ônibus até as pistas; à tarde, R3 até Ribes de Freser.', sleep: 'ribes' },
      { title: 'Vall de Núria', stops: ['vall-de-nuria'], text: 'A viagem no trem de cremalheira já é metade do passeio. Lá em cima há lago, santuário e neve para iniciantes.', move: 'Trem de cremalheira saindo de Ribes; volta para Barcelona na R3.' },
    ],
    book: ['Hospedagem em Ribes, sobretudo no Natal e em fevereiro', 'Trem de cremalheira de Núria', 'Passe de esqui e material de esqui, pela internet'],
    care: 'A linha R3 tem um trecho com ônibus substituto por causa de obras. Confirme os horários e o estado da neve na véspera.',
  },
  {
    id: 'romanos-e-montanhas-russas', title: 'Romanos e montanhas-russas', cover: 'portaventura', kinds: ['familia', 'mar', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'não',
    summary: 'O anfiteatro de Tarragona num dia, o PortAventura no outro. Bom com crianças e adolescentes.',
    when: 'Da primavera ao outono. O calendário do parque muda todos os anos.',
    days: [
      { title: 'Tarragona', stops: ['tarragona'], text: 'Anfiteatro, circo e muralhas de manhã; praia ou centro antigo à tarde.', move: 'Trem saindo de Barcelona; na cidade, a pé.', sleep: 'daurada' },
      { title: 'PortAventura', stops: ['portaventura'], text: 'Chegue na abertura. Um dia é suficiente para um parque; juntar Ferrari Land só compensa para quem adora velocidade.', move: 'Trem ou ônibus local até o parque; volta para Barcelona de trem.' },
    ],
    book: ['Ingressos do parque, pela internet', 'Hospedagem, no verão e em fins de semana prolongados'],
    care: 'Há obras na linha ao sul de Barcelona. Confirme os trens antes de sair.',
  },
  {
    id: 'vilas-de-pedra', title: 'Girona e as vilas de pedra', cover: 'besalu', kinds: ['cultura', 'regional'], seasons: ['primavera', 'outono', 'inverno'], car: 'recomendado',
    summary: 'O bairro judeu de Girona, a ponte de Besalú e os vilarejos do Empordà num fim de semana medieval.',
    when: 'Primavera e outono. Em maio, o Temps de Flors enche Girona: lindo, mas muito cheio.',
    days: [
      { title: 'Besalú e Girona', stops: ['besalu', 'girona'], text: 'Atravesse a ponte de Besalú de manhã e siga para Girona. Caminhe pelas muralhas no fim da tarde.', move: 'De carro até Besalú e Girona; no centro, a pé.', sleep: 'girona', drive: true },
      { title: 'Peratallada e Pals', stops: ['peratallada-pals'], text: 'Dois vilarejos para percorrer sem mapa. Almoce em um e passeie no outro antes de voltar.', move: 'De carro. Dá para percorrer os vilarejos a pé.', drive: true },
    ],
    book: ['Hospedagem em Girona', 'Catedral de Girona, se você quiser evitar a fila'],
  },
  {
    id: 'carnaval', title: 'Carnaval em Sitges', cover: 'carnaval-sitges', kinds: ['festas', 'mar'], seasons: ['inverno'], car: 'não',
    summary: 'Um sábado tranquilo em Barcelona e um domingo de desfile, com volta para casa para dormir.',
    when: 'Em 2027, o desfile de domingo é em 7 de fevereiro e o de terça-feira em 9.',
    days: [
      { title: 'Sábado na cidade', stops: ['barri-gotic', 'el-born', 'santa-maria-del-mar'], text: 'Dia leve, para guardar energia.', move: 'Todo a pé.' },
      { title: 'Domingo de Carnaval', stops: ['sitges', 'carnaval-sitges'], text: 'Vá de manhã, almoce cedo e passeie junto ao mar antes de as ruas encherem.', move: 'Trem. Não leve carro: estacionar é muito difícil.' },
    ],
    book: ['Mesa para almoçar em Sitges, com muita antecedência'],
    care: 'Veja na véspera o horário dos últimos trens. Na volta há muita gente.',
  },
  {
    id: 'barcelona-a-mesa', title: 'Barcelona à mesa', cover: 'la-rambla-boqueria', kinds: ['comida', 'cidade'], seasons: [], car: 'não',
    summary: 'Mercado, bomba na Barceloneta e a hora do vermute num bairro com praças.',
    when: 'Todo o ano. Guarde o domingo para o vermute, no fim da manhã.',
    days: [
      { title: 'Do mercado ao mar', stops: ['la-rambla-boqueria', 'el-born', 'barceloneta'], text: 'Comece entre as bancas da Boqueria, petisque em El Born e prove uma bomba no bairro onde ela tem história.', move: 'Todo a pé.' },
      { title: 'A hora do vermute', stops: ['passeig-de-sant-joan', 'gracia'], text: 'Suba o Passeig de Sant Joan sem pressa e chegue a Gràcia no fim da manhã. Vermute, azeitonas, conservas, e o almoço depois se vê.', move: 'A pé, sempre em direção à montanha.' },
    ],
    book: ['Mesa para o almoço de domingo'],
    care: 'Confirme os dias de abertura da Boqueria.',
  },
  {
    id: 'calcots-e-cava', title: 'Calçots e cava', cover: 'comida-calcots', kinds: ['comida', 'regional'], seasons: ['inverno'], car: 'recomendado',
    summary: 'Uma vinícola em Sant Sadurní num dia e uma calçotada em Valls no outro, com babador e mãos sujas.',
    when: 'De janeiro a março, no melhor da época dos calçots.',
    days: [
      { title: 'Cava no Penedès', stops: [], spots: [{ name: 'Sant Sadurní d’Anoia', lat: 41.4254, lng: 1.7852 }], text: 'Visite uma vinícola para entender a segunda fermentação em garrafa e prove estilos diferentes.', move: 'Melhor de trem, para todos poderem provar. Confirme linha e horários.' },
      { title: 'Calçotada em Valls', stops: [], spots: [{ name: 'Valls', lat: 41.2861, lng: 1.2499 }], text: 'Reserve a tarde inteira. Depois dos calçots ainda vêm as carnes, o feijão e a sobremesa.', move: 'De carro, com alguém que não beba.', drive: true },
    ],
    book: ['Visita à vinícola', 'Calçotada, sobretudo no fim de semana'],
    care: 'Quem dirige não prova.',
  },
  {
    id: 'delta-do-ebro', title: 'Arroz no Delta do Ebro', cover: 'comida-delta', kinds: ['comida', 'natureza', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'Arrozais até o horizonte, ostras das baías e um arroz a banda perto de onde cresceu.',
    when: 'Da primavera ao outono. Os campos mudam de cor ao longo da época.',
    days: [
      { title: 'Entre arrozais', stops: [], spots: [{ name: 'Deltebre', lat: 40.7196, lng: 0.7085 }], text: 'Percorra os caminhos planos entre os campos e prove arroz do Delta no almoço.', move: 'De carro até o Delta; lá, de carro ou de bicicleta.', sleep: 'delta', drive: true },
      { title: 'As baías', stops: [], spots: [{ name: 'Sant Carles de la Ràpita', lat: 40.6178, lng: 0.5928 }], text: 'Porto de pesca, ostras e mexilhões antes da volta.', move: 'De carro.', drive: true },
    ],
    book: ['Hospedagem em fins de semana de verão'],
    care: 'Leve repelente de mosquitos nos meses quentes.',
  },
  {
    id: 'noite-de-sant-joan', title: 'A noite de Sant Joan', cover: 'sant-joan', kinds: ['festas', 'cidade', 'mar'], seasons: ['verao'], car: 'não',
    summary: 'Fogueiras, coca e cava na noite mais curta do ano, com um dia seguinte sob medida.',
    when: 'De 23 para 24 de junho, todos os anos.',
    days: [
      { title: 'A verbena', stops: ['gracia', 'sant-joan', 'barceloneta'], text: 'O dia é para poupar energia. A festa começa ao anoitecer e dura até o sol nascer.', move: 'A pé e de metrô. Veja na véspera se o metrô funciona a noite toda.' },
      { title: 'O dia seguinte', stops: ['montjuic', 'mirador-de-lalcalde'], text: 'Ar livre e pouco mais.', move: 'Metrô e ônibus, com horário de feriado.' },
    ],
    book: ['Jantar do dia 23, com antecedência', 'Coca de Sant Joan, encomendada na véspera'],
    care: 'Há bombinhas na rua desde a tarde. Use roupa de algodão, mantenha distância das fogueiras e não deixe animais sozinhos.',
  },
  // Expansão de 2027, 2 dias: início
  {"id": "osona-rupit-sau", "title": "Água e pedra em Osona", "cover": "sau-guilleries", "kinds": ["natureza", "cultura", "regional"], "seasons": ["primavera", "verao", "outono"], "car": "sim", "summary": "A represa de Sau entre paredões num dia e a vila de Rupit com o Salt de Sallent no outro.", "when": "Primavera e outono são agradáveis. Em janeiro, o mosteiro de Casserres fecha.", "days": [{"title": "Sau e Casserres", "stops": ["sau-guilleries"], "text": "Mirantes, uma trilha curta junto à represa e o mosteiro de Casserres num meandro do Ter.", "move": "De carro entre os pontos.", "sleep": "vic", "drive": true}, {"title": "Rupit e o Salt de Sallent", "stops": ["rupit"], "text": "Ruas de pedra, ponte suspensa e caminhada até a cachoeira, antes de voltar para casa.", "move": "De carro, com volta por Vic.", "drive": true}], "book": ["Hospedagem em Vic", "Ônibus 488, se for sem carro até Vilanova de Sau", "Visita guiada mensal de Casserres, se você quiser"], "care": "O nível da represa muda e a igreja de Sant Romà pode não aparecer inteira. Já houve controle de carros no vale de Sau no verão: confira antes de ir."},
  {"id": "nuria-e-ripolles", "title": "Ripoll e Núria de trem", "cover": "vall-de-nuria", "kinds": ["natureza", "cultura", "regional"], "seasons": ["primavera", "verao", "outono"], "car": "não", "summary": "O mosteiro de Ripoll, uma noite no vale e o trem de cremalheira até Núria, sem precisar de carro.", "when": "Da primavera ao outono. No inverno, Núria muda de figura e pede roupa de neve.", "days": [{"title": "Ripoll e o vale", "stops": [], "spots": [{"name": "Ripoll", "lat": 42.2011, "lng": 2.1907}], "text": "Parada no mosteiro românico de Ripoll antes de seguir para Ribes de Freser.", "move": "Trem da linha R3.", "sleep": "ribes"}, {"title": "Vall de Núria", "stops": ["vall-de-nuria"], "text": "A subida entre desfiladeiros, uma volta no alto e o trem de volta para casa.", "move": "Trem de cremalheira e linha R3."}], "book": ["Hospedagem em Ribes de Freser", "Trem de cremalheira de Núria", "Horários da linha R3, consultados no operador"], "care": "Em alta montanha o tempo muda depressa: consulte a previsão e leve agasalho e água."},
  {"id": "montsec-e-mont-rebei", "title": "Céu do Montsec e o desfiladeiro de Mont-rebei", "cover": "mont-rebei", "kinds": ["natureza", "regional"], "seasons": ["primavera", "outono"], "car": "sim", "summary": "Uma noite com telescópios em Àger e uma caminhada no caminho escavado na rocha.", "when": "Primavera e outono. No verão, só bem cedo. O estacionamento de La Masieta abre nos dias do calendário oficial; em 1 de janeiro de 2027, estava fechado até 6 de fevereiro.", "days": [{"title": "Àger e as estrelas", "stops": ["montsec"], "text": "A vila antiga à tarde e a sessão no Parc Astronòmic à noite.", "move": "De carro.", "sleep": "ager", "drive": true}, {"title": "Mont-rebei e volta", "stops": ["mont-rebei"], "text": "Caminhada desde La Masieta até o trecho estreito e o mesmo caminho na volta.", "move": "De carro até La Masieta; depois, a pé.", "drive": true}], "book": ["Sessão noturna do Parc Astronòmic", "Vaga de La Masieta, até as 23:59 da véspera", "Hospedagem em Àger ou arredores"], "care": "O caminho não tem grades e não serve para quem tem vertigem nem para famílias sem experiência. As passarelas de Montfalcó estão fechadas até novo aviso."},
  {"id": "terra-alta-e-ports", "title": "Terra Alta e Els Ports", "cover": "terra-alta", "kinds": ["natureza", "regional"], "seasons": ["primavera", "outono"], "car": "sim", "summary": "Pedalada pela Via Verda até a Fontcalda e caminhada no desfiladeiro dos Estrets.", "when": "Primavera e outono. A Via Verda funciona o ano todo, com luz para os túneis.", "days": [{"title": "Via Verda e Horta", "stops": ["terra-alta"], "text": "De bicicleta junto ao rio Canaletes e o centro histórico de Horta no fim do dia.", "move": "De carro até Horta; depois, de bicicleta.", "sleep": "horta", "drive": true}, {"title": "Estrets e Roques de Benet", "stops": ["estrets-arnes"], "text": "O desfiladeiro pelo acesso mais curto, a vila de Arnes e as grandes paredes vistas da planície.", "move": "De carro até o estacionamento; depois, a pé.", "drive": true}], "book": ["Hospedagem em Horta de Sant Joan ou Arnes", "Aluguel de bicicleta", "Estacionamento de Lliberós, na temporada regulada"], "care": "Banho só no Toll Blau e no Toll del Vidre. Na Fontcalda, não conte com banho sem aviso oficial. Confira acesso, caudal e risco de incêndio no dia."},
  // Expansão de 2027, 2 dias: fim
  // 3 dias
  {
    id: 'patum-e-corpus', title: 'Corpus: o ovo que dança e La Patum', cover: 'la-patum', kinds: ['festas', 'cultura', 'regional'], seasons: ['primavera'], car: 'recomendado',
    summary: 'Uma tradição delicada em Barcelona e outra de fogo em Berga, na mesma semana.',
    when: 'Semana de Corpus Christi. Em 2027, a Patum é em 26, 27, 29 e 30 de maio; confirme as datas de l’Ou com Balla.',
    days: [
      { title: 'L’Ou com Balla', stops: ['corpus-christi', 'barri-gotic', 'el-born'], text: 'Manhã de claustros no Gótico e, à tarde, viagem para Berga.', move: 'A pé em Barcelona; depois, carro ou ônibus para Berga.', sleep: 'berga' },
      { title: 'La Patum', stops: ['la-patum'], text: 'Um dia inteiro para uma festa que só ganha sentido à noite.', move: 'A pé. O centro fecha para o trânsito.', sleep: 'berga' },
      { title: 'Volta', stops: [], spots: [{ name: 'Berga', lat: 42.1043, lng: 1.8462, place: 'la-patum' }], text: 'Sem pressa, depois de uma noite curta.', move: 'De carro ou de ônibus.', drive: true },
    ],
    book: ['Hospedagem, com meses de antecedência', 'Mesa para almoçar no dia da Patum'],
    care: 'Há fogo, fumaça, empurrões e muito barulho. Siga as indicações dos organizadores e proteja olhos, ouvidos e cabelo.',
  },
  {
    id: 'emporda-a-mesa', title: 'O Empordà à mesa', cover: 'peratallada-pals', kinds: ['comida', 'mar', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'Gamba de Palamós, arroz de Pals, anchovas de L’Escala e um xuixo em Girona antes de voltar.',
    when: 'Da primavera ao outono. Fora do verão, com muito menos gente.',
    days: [
      { title: 'Palamós', stops: [], spots: [{ name: 'Palamós', lat: 41.8497, lng: 3.1291 }], text: 'Vila de pescadores e terra da gamba mais famosa da costa. Siga para Begur no fim do dia.', move: 'De carro.', sleep: 'begur', drive: true },
      { title: 'Arroz e anchovas', stops: ['peratallada-pals'], spots: [{ name: 'L’Escala', lat: 42.1242, lng: 3.1313 }], text: 'Pals e seus arrozais de manhã; à tarde, L’Escala e a tradição da salga.', move: 'De carro.', sleep: 'begur', drive: true },
      { title: 'Xuixo em Girona', stops: ['girona'], text: 'Um passeio pelo centro e o doce frito, recheado de creme, que é a marca da cidade.', move: 'De carro.', drive: true },
    ],
    book: ['Hospedagem, com antecedência no verão', 'Visita a uma casa de anchovas, se houver'],
  },
  {
    id: 'costa-brava', title: 'Costa Brava com calma', cover: 'costa-brava', kinds: ['mar', 'natureza', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'Tossa, as enseadas de Begur e os vilarejos de pedra atrás delas, com duas noites no mesmo lugar.',
    when: 'Junho e setembro são o melhor equilíbrio entre mar bom e menos gente.',
    days: [
      { title: 'Tossa de Mar', stops: ['tossa-de-mar'], text: 'Passeie pela Vila Vella, dê um mergulho e continue para o norte no fim da tarde.', move: 'De carro.', sleep: 'begur', drive: true },
      { title: 'De enseada em enseada', stops: ['begur'], text: 'Escolha duas ou três: Sa Tuna, Aiguablava, Tamariu, Llafranc ou Calella. O Camí de Ronda liga várias a pé.', move: 'Carro só para chegar às praias; o resto a pé, pelo Camí de Ronda.', sleep: 'begur' },
      { title: 'Peratallada e Pals', stops: ['peratallada-pals'], text: 'Uma manhã medieval antes da volta.', move: 'De carro.', drive: true },
    ],
    book: ['Hospedagem com muita antecedência em julho e agosto'],
    care: 'No Camí de Ronda leve água e calçado fechado, e confirme se os trechos estão abertos. No verão, chegue cedo às praias para estacionar.',
  },
  {
    id: 'na-terra-de-dali', title: 'Na terra de Dalí', cover: 'cadaques', kinds: ['cultura', 'mar', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'recomendado',
    summary: 'O museu de Figueres, a casa de Portlligat e a paisagem de Cap de Creus que ele pintou.',
    when: 'De março a novembro. A casa de Portlligat costuma fechar entre janeiro e fevereiro.',
    days: [
      { title: 'Figueres e a estrada para Cadaqués', stops: ['figueres'], text: 'Museu de manhã. Depois do almoço, atravesse a serra até o mar.', move: 'De carro. Sem carro: trem até Figueres e ônibus até Cadaqués.', sleep: 'cadaques', drive: true },
      { title: 'Portlligat e Cap de Creus', stops: ['cadaques'], spots: [capDeCreus], text: 'Visite a casa na hora marcada e siga para o cabo, com vento e rochas de formas estranhas.', move: 'A pé até Portlligat; para o cabo, a pé ou no ônibus de traslado quando a estrada tem acesso restrito.', sleep: 'cadaques' },
      { title: 'Girona na volta', stops: ['girona'], text: 'Última parada: o bairro judeu e a catedral.', move: 'De carro.', drive: true },
    ],
    book: ['Casa-Museu de Portlligat, obrigatório e com antecedência', 'Teatro-Museu de Figueres', 'Hospedagem em Cadaqués'],
    care: 'O Teatro-Museu de Figueres fecha às segundas-feiras fora de julho e agosto, e a casa de Portlligat fecha às segundas de novembro a março: nessas épocas, não comece a viagem num domingo ou numa segunda. Em Cap de Creus, o vento pode ser muito forte; confirme se a estrada está aberta para carros.',
  },
  {
    id: 'outono-nos-vulcoes', title: 'Outono nos vulcões', cover: 'garrotxa', kinds: ['natureza', 'cultura', 'regional'], seasons: ['outono', 'primavera'], car: 'sim',
    summary: 'A floresta da Fageda, crateras cobertas de verde e dois vilarejos medievais.',
    when: 'Final de outubro e novembro, pelas cores. Na primavera, pelo verde.',
    days: [
      { title: 'Besalú', stops: ['besalu'], text: 'Ponte, bairro judeu e almoço sem pressa antes de subir para a Garrotxa.', move: 'De carro.', sleep: 'olot', drive: true },
      { title: 'Fageda e crateras', stops: ['garrotxa'], text: 'O percurso clássico junta a Fageda d’en Jordà, Santa Margarida e o Croscat. Faça só uma parte se preferir.', move: 'A pé, por trilhas sinalizadas.', sleep: 'olot' },
      { title: 'Rupit e o Salt de Sallent', stops: ['rupit'], text: 'Vilarejo de pedra, ponte suspensa e caminhada até a cachoeira.', move: 'De carro, com volta por Vic.', drive: true },
    ],
    book: ['Hospedagem, nos fins de semana de outono', 'Estacionamento da Fageda, se for exigido'],
    care: 'Calçado de caminhada e atenção redobrada junto às falésias do Sallent, sobretudo com o piso molhado.',
  },
  {
    id: 'romanos-e-mosteiros', title: 'Romanos, muralhas e mosteiros', cover: 'mosteiros', kinds: ['cultura', 'regional'], seasons: ['primavera', 'outono', 'inverno'], car: 'sim',
    summary: 'De Tarragona a Poblet e Santes Creus: mil e quinhentos anos de pedra em três dias.',
    when: 'Primavera, outono ou inverno. No verão, o interior é muito quente.',
    days: [
      { title: 'Tarragona', stops: ['tarragona'], text: 'A Tarraco romana de manhã, a catedral à tarde e a estrada para o interior.', move: 'De carro.', sleep: 'montblanc', drive: true },
      { title: 'Poblet e Montblanc', stops: ['montblanc'], spots: [poblet], text: 'Mosteiro de manhã, volta pelas muralhas de Montblanc no fim da tarde.', move: 'De carro; o mosteiro fica perto da vila.', sleep: 'montblanc', drive: true },
      { title: 'Santes Creus e volta', stops: [], spots: [santesCreus], text: 'O segundo grande mosteiro da Rota do Cister fica no caminho para casa.', move: 'De carro.', drive: true },
    ],
    book: ['Ingresso conjunto da Rota do Cister', 'Visita guiada de Montblanc, se você quiser'],
    care: 'Os mosteiros costumam fechar na segunda-feira. Confirme o horário de cada um.',
  },
  {
    id: 'com-criancas', title: 'Barcelona com crianças', cover: 'tibidabo', kinds: ['familia', 'cidade'], seasons: ['primavera', 'verao', 'outono'], car: 'não',
    summary: 'Um lagarto de mosaico, um parque de diversões no alto e muita praia. Uma coisa grande por dia.',
    when: 'Da primavera ao outono. O Tibidabo não abre todos os dias.',
    days: [
      { title: 'Parque e praia', stops: ['parc-de-la-ciutadella', 'arc-de-triomf', 'barceloneta'], text: 'Lago, gramado e espaço para correr; à tarde, areia.', move: 'A pé, com metrô se houver pernas cansadas.' },
      { title: 'Dragões e sorvetes', stops: ['park-guell', 'gracia'], text: 'O Park Güell logo de manhã e as praças de Gràcia para brincar à tarde.', move: 'Metrô ou ônibus.' },
      { title: 'No alto do Tibidabo', stops: ['tibidabo'], text: 'O parque de diversões e a vista valem o dia inteiro.', move: 'Transporte público até lá em cima.' },
    ],
    book: ['Park Güell, com hora marcada', 'Tibidabo: confirme os dias de abertura'],
  },
  {
    id: 'natal', title: 'Natal em Barcelona', cover: 'natal', kinds: ['festas', 'cidade', 'familia'], seasons: ['inverno'], car: 'não',
    summary: 'A feira de Santa Llúcia, luzes no Passeig de Gràcia e Montserrat no inverno.',
    when: 'Do fim de novembro a 23 de dezembro. Quem ficar até 5 de janeiro pega a Cavalgada de Reis.',
    days: [
      { title: 'A feira e o Gótico', stops: ['natal', 'barri-gotic', 'santa-maria-del-mar'], text: 'Procure o caganer e o Tió nas bancas junto à catedral e perca-se pelas ruas iluminadas.', move: 'Todo a pé.' },
      { title: 'Luzes do Eixample', stops: ['sagrada-familia', 'casa-batllo', 'passeig-de-gracia'], text: 'Interiores durante o dia; ao cair da noite, desça o Passeig de Gràcia.', move: pe },
      { title: 'Montserrat', stops: ['montserrat'], text: 'Montanha, mosteiro e ar frio. Se a Escolania cantar nesse dia, organize tudo em torno disso.', move: 'Trem e depois trem de cremalheira ou teleférico.' },
    ],
    book: ['Sagrada Família', 'Escolania de Montserrat: confirme o calendário e a reserva'],
    care: 'Em 25 e 26 de dezembro e em 1 e 6 de janeiro, muita coisa fecha ou reduz o horário.',
  },
  {
    id: 'agosto-em-gracia', title: 'Agosto em festa', cover: 'festa-major-gracia', kinds: ['festas', 'cidade', 'mar'], seasons: ['verao'], car: 'não',
    summary: 'As ruas decoradas de Gràcia à noite e o mar durante o dia.',
    when: 'Meados de agosto. Em 2026 foi de 15 a 21; as datas de 2027 ainda não saíram.',
    days: [
      { title: 'Gràcia de dia e de noite', stops: ['park-guell', 'gracia', 'festa-major-gracia'], text: 'Veja as decorações de manhã, com calma, e volte à noite para a música.', move: pe },
      { title: 'Um dia de praia', stops: ['sitges'], text: 'Sitges, para fugir do calor da cidade.', move: 'Trem de ida e volta.' },
      { title: 'Mar e mirante', stops: ['barceloneta', 'montjuic', 'mirador-de-lalcalde'], text: 'Mergulho cedo e Montjuïc no fim da tarde.', move: 'Metrô e a pé.' },
    ],
    book: ['Park Güell, com hora marcada'],
    care: 'À noite, as ruas da festa ficam muito cheias. Lembre-se de que ali vivem pessoas.',
  },
  // Expansão de 2027, 3 dias: início
  {"id": "garrotxa-natural", "title": "Garrotxa a fundo: gargantas e vulcões", "cover": "alta-garrotxa", "kinds": ["natureza", "regional"], "seasons": ["primavera", "outono"], "car": "sim", "summary": "Besalú na chegada, um dia na riera de Sant Aniol e outro entre crateras.", "when": "Primavera e outono. Da Semana Santa a 12 de outubro, o estacionamento de Sadernes pede reserva nas datas do calendário.", "days": [{"title": "Besalú na chegada", "stops": ["besalu"], "text": "A ponte vista da margem e o bairro judeu, antes de dormir junto aos vulcões.", "move": "De carro.", "sleep": "olot", "drive": true}, {"title": "Sadernes e a riera", "stops": ["alta-garrotxa"], "text": "Pont d’en Valentí, gargantas e, para quem aguentar, a ermida de Sant Aniol.", "move": "De carro até Sadernes; depois, a pé.", "sleep": "olot", "drive": true}, {"title": "Crateras e volta", "stops": ["garrotxa"], "text": "Santa Margarida, o Croscat e um fim de manhã em Santa Pau.", "move": "De carro e a pé por trilhas sinalizadas.", "drive": true}], "book": ["Hospedagem em Olot ou Santa Pau", "Estacionamento de Sadernes ou do Pont del Llierca, nas datas com reserva"], "care": "A caminhada até Sant Aniol é longa, cruza água e não tem sinal de celular no vale. Faça só um trecho se preferir e não entre com a riera cheia."},
  {"id": "alt-emporda-natural", "title": "Alt Empordà: do cabo à Albera", "cover": "cap-de-creus-aiguamolls", "kinds": ["natureza", "mar", "regional"], "seasons": ["primavera", "outono"], "car": "sim", "summary": "O Cap de Creus e Cadaqués, o mosteiro sobre o mar com as lagoas e, por fim, os dólmens da Albera.", "when": "Primavera e outono. No verão, o acesso de carro ao farol do Cap de Creus tem restrição e o calor pesa na Albera.", "days": [{"title": "Cap de Creus e Cadaqués", "stops": ["cap-de-creus-aiguamolls", "cadaques"], "text": "A volta curta pela ponta do cabo e o fim de tarde nas ruas brancas.", "move": "De carro; no cabo e na vila, a pé.", "sleep": "cadaques", "drive": true}, {"title": "Sant Pere de Rodes e Aiguamolls", "stops": ["cap-de-creus-aiguamolls"], "text": "O mosteiro na serra de manhã e a observação de aves à tarde.", "move": "De carro.", "sleep": "cadaques", "drive": true}, {"title": "Albera e volta", "stops": ["serra-albera"], "text": "Dólmens de Espolla e o centro de tartarugas em Garriguella, no caminho para casa.", "move": "De carro entre os pontos.", "drive": true}], "book": ["Hospedagem em Cadaqués", "Visita guiada ao castelo de Requesens, se for incluir", "Centro de tartarugas: fecha de novembro a março e, fora de julho e agosto, às segundas"], "care": "Com tramontana, evite a beira das falésias. Na Albera há alto risco de incêndio, propriedades privadas e gado solto: fique nos caminhos autorizados."},
  {"id": "priorat-e-montsant", "title": "Priorat, Montsant e Poblet", "cover": "siurana", "kinds": ["natureza", "cultura", "regional"], "seasons": ["primavera", "outono", "inverno"], "car": "sim", "summary": "Siurana no alto do penhasco, a cartuxa sob as paredes do Montsant e um grande mosteiro na volta.", "when": "Primavera e outono. No inverno, com tempo seco. No verão, o calor aperta nas trilhas.", "days": [{"title": "Siurana", "stops": ["siurana"], "text": "Ruínas do castelo, igreja românica e mirantes sobre a represa.", "move": "De carro, com estacionamento pago na vila.", "sleep": "cornudella", "drive": true}, {"title": "Escaladei e La Morera", "stops": ["montsant"], "text": "A primeira cartuxa da península, uma trilha curta e a vila ao pé da Serra Major.", "move": "De carro entre os pontos.", "sleep": "cornudella", "drive": true}, {"title": "Poblet e volta", "stops": [], "spots": [{"name": "Mosteiro de Poblet", "lat": 41.3811, "lng": 1.0825, "place": "mosteiros"}], "text": "Igreja e claustro de um mosteiro ainda habitado por monges, no caminho para casa.", "move": "De carro.", "drive": true}], "book": ["Hospedagem em Cornudella ou arredores", "Visita guiada da cartuxa de Escaladei, se você quiser", "Visita guiada de Siurana, no segundo sábado do mês"], "care": "A cartuxa fecha às segundas não feriado. Em Siurana e no Montsant há trechos à beira do penhasco; com chuva ou névoa, evite as trilhas."},
  {"id": "val-d-aran-pirineus", "title": "Val d'Aran: o vale atlântico", "cover": "val-d-aran", "kinds": ["natureza", "cultura", "regional"], "seasons": ["verao", "outono", "primavera"], "car": "recomendado", "summary": "Vilas de ardósia, igrejas românicas e água por todo lado, no vale que se abre para o Atlântico.", "when": "Do fim da primavera ao outono. No verão, há regulação de acesso à Artiga de Lin e à Ribera de Varradòs.", "days": [{"title": "Chegada a Vielha", "stops": ["val-d-aran"], "text": "Dia de estrada, com a igreja de Sant Miquèu no fim da tarde.", "move": "De carro ou de ônibus direto.", "sleep": "vielha", "drive": true}, {"title": "As águas do Joeu", "stops": ["val-d-aran"], "text": "Os Uelhs deth Joeu, os prados da Artiga de Lin e a cachoeira do Saut deth Pish.", "move": "De carro, táxi ou trem turístico de verão até a Artiga de Lin.", "sleep": "vielha", "drive": false}, {"title": "Arties e volta", "stops": ["val-d-aran"], "text": "A igreja de Santa Maria e as casas antigas de Arties antes da longa volta.", "move": "De carro ou de ônibus.", "drive": true}], "book": ["Hospedagem no vale", "Ônibus de Barcelona a Vielha, se for sem carro", "Regras de acesso de verão à Artiga de Lin"], "care": "As cachoeiras ficam em estradas estreitas de vales laterais, que podem estar reguladas ou fechadas pela neve. Confira antes."},
  {"id": "costa-brava-natural", "title": "Costa Brava selvagem", "cover": "calas-de-palamos", "kinds": ["mar", "natureza", "regional"], "seasons": ["primavera", "verao", "outono"], "car": "sim", "summary": "Calas sem prédios em Palamós, o caminho de ronda de Calella e as Illes Medes vistas do mar.", "when": "Primavera e outono para caminhar; verão para nadar e mergulhar.", "days": [{"title": "Castell e s’Alguer", "stops": ["calas-de-palamos"], "text": "A praia grande sem prédios, o povoado ibérico e as casinhas de pescadores.", "move": "De carro até o estacionamento de Castell; depois, a pé.", "sleep": "begur", "drive": true}, {"title": "Caminho de ronda de Calella", "stops": ["cami-de-ronda"], "text": "De Calella de Palafrugell a Llafranc, com mergulho no fim.", "move": "A pé; volta pelo mesmo caminho.", "sleep": "begur"}, {"title": "Illes Medes", "stops": ["illes-medes"], "text": "Barco ou snorkel na reserva, o Espai Medes no porto e a volta para casa.", "move": "De carro até L’Estartit; no mar, com empresa autorizada.", "drive": true}], "book": ["Hospedagem em Begur ou Palafrugell", "Barco ou snorkel nas Medes, com empresa autorizada", "Estacionamento de Castell lota na temporada: chegue cedo"], "care": "Há trechos com escadas no caminho de ronda e alguns podem estar cortados. O mar decide se os barcos saem. Estreta e El Crit não têm serviços."},
  // Expansão de 2027, 3 dias: fim
  // 5 dias
  {
    id: 'cidade-e-arredores', title: 'Barcelona e duas escapadas', cover: 'montserrat', kinds: ['cidade', 'cultura', 'regional'], seasons: [], car: 'não',
    summary: 'Os três dias clássicos na cidade, mais Montserrat e Girona de trem. Dorme-se sempre em casa.',
    when: 'Todo o ano.',
    days: [
      { title: 'O centro histórico', stops: ['barri-gotic', 'palau-de-la-musica', 'el-born', 'santa-maria-del-mar', 'parc-de-la-ciutadella'], text: 'Uma versão mais curta do primeiro dia de Barcelona em três dias.', move: 'Todo a pé.' },
      { title: 'Montserrat', stops: ['montserrat'], text: 'Uma pausa da cidade. Mosteiro, funicular e uma trilha na sua medida.', move: 'Trem e depois trem de cremalheira ou teleférico.' },
      { title: 'Gaudí', stops: ['sagrada-familia', 'la-pedrera', 'casa-batllo', 'park-guell'], text: 'Escolha dois interiores e aprecie os outros por fora.', move: pe },
      { title: 'Girona', stops: ['girona'], text: 'Catedral, bairro judeu, muralhas e casas sobre o rio.', move: 'Trem; na cidade, a pé.' },
      { title: 'Montjuïc e mar', stops: ['placa-espanya-mnac', 'montjuic', 'mirador-de-lalcalde', 'barceloneta'], text: 'Museu e jardins de manhã, praia para a despedida.', move: 'Metrô, ônibus e a pé.' },
    ],
    book: ['Sagrada Família e Park Güell', 'Trem rápido para Girona', 'Transporte combinado para Montserrat'],
    care: 'O MNAC fecha às segundas-feiras (salvo feriados): não deixe o dia de Montjuïc cair numa segunda.',
  },
  {
    id: 'costa-brava-inteira', title: 'Costa Brava de ponta a ponta', cover: 'tossa-de-mar', kinds: ['mar', 'natureza', 'cultura', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'De Tossa a Cap de Creus em cinco dias, com duas bases em vez de uma mala por noite.',
    when: 'Maio, junho e setembro. Em agosto é bonito, mas muito cheio.',
    days: [
      { title: 'Tossa de Mar', stops: ['tossa-de-mar'], text: 'Muralhas sobre a praia e estrada panorâmica para o norte.', move: 'De carro.', sleep: 'begur', drive: true },
      { title: 'As enseadas de Begur', stops: ['begur'], text: 'Dia de mar e de Camí de Ronda.', move: 'A pé pelo Camí de Ronda e pequenos trajetos de carro.', sleep: 'begur' },
      { title: 'Vilarejos e caminho para o norte', stops: ['peratallada-pals', 'cadaques'], text: 'Peratallada e Pals no frescor da manhã e, à tarde, a serra até Cadaqués.', move: 'De carro.', sleep: 'cadaques', drive: true },
      { title: 'Cadaqués e Cap de Creus', stops: ['cadaques'], spots: [capDeCreus], text: 'Portlligat, um banho de mar nas calas e o farol no fim do dia.', move: 'A pé e, para o cabo, ônibus de traslado quando a estrada está com restrições.', sleep: 'cadaques' },
      { title: 'Dalí em Figueres', stops: ['figueres'], text: 'O Teatro-Museu fecha a viagem.', move: 'De carro.', drive: true },
    ],
    book: ['As duas bases, com muita antecedência no verão', 'Casa-Museu de Portlligat, obrigatório', 'Teatro-Museu de Figueres'],
    care: 'Verifique o vento e o mar antes de caminhar no cabo ou alugar um barco.',
  },
  {
    id: 'vulcoes-e-pirineus', title: 'Vulcões e Pireneus', cover: 'vall-de-nuria', kinds: ['natureza', 'regional'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'Cinco dias de ar puro: crateras na Garrotxa, alta montanha em Núria e uma cidade antiga na volta.',
    when: 'De junho a outubro. É a melhor fuga do calor da cidade.',
    days: [
      { title: 'Besalú', stops: ['besalu'], text: 'Parada medieval a caminho da Garrotxa.', move: 'De carro.', sleep: 'olot', drive: true },
      { title: 'Entre vulcões', stops: ['garrotxa'], text: 'Fageda d’en Jordà, Santa Margarida e Croscat.', move: 'A pé.', sleep: 'olot' },
      { title: 'Para a montanha', stops: [], text: 'Manhã livre em Olot ou Santa Pau e estrada por Ripoll, com parada no mosteiro românico da vila.', spots: [{ name: 'Ripoll', lat: 42.2011, lng: 2.1907 }], move: 'De carro.', sleep: 'ribes', drive: true },
      { title: 'Vall de Núria', stops: ['vall-de-nuria'], text: 'Suba no trem de cremalheira, dê a volta no lago ou escolha uma trilha mais longa.', move: 'Trem de cremalheira. O carro fica em Ribes.', sleep: 'ribes' },
      { title: 'Vic na volta', stops: [], spots: [{ name: 'Vic', lat: 41.9304, lng: 2.2546 }], text: 'Fica no meio do caminho: praça grande, templo romano e bons embutidos.', move: 'De carro.', drive: true },
    ],
    book: ['Hospedagem em agosto e nos fins de semana', 'Trem de cremalheira de Núria'],
    care: 'Em alta montanha o tempo muda depressa: consulte a previsão, leve agasalho e água e evite as cristas em caso de tempestade.',
  },
  {
    id: 'sant-jordi-e-primavera', title: 'Livros, rosas e primavera', cover: 'sant-jordi', kinds: ['festas', 'cultura', 'cidade'], seasons: ['primavera'], car: 'não',
    summary: 'Cinco dias em torno de 23 de abril, o dia mais bonito do ano em Barcelona.',
    when: 'Em 2027, Sant Jordi cai numa sexta-feira. Chegue dois dias antes.',
    days: [
      { title: 'A cidade antiga', stops: ['barri-gotic', 'el-born', 'parc-de-la-ciutadella'], text: 'Para aquecer as pernas.', move: 'Todo a pé.' },
      { title: 'Gaudí antes da festa', stops: ['sagrada-familia', 'park-guell', 'gracia'], text: 'Os interiores ficam para hoje. Amanhã é dia de rua.', move: pe },
      { title: 'Sant Jordi', stops: ['sant-jordi', 'passeig-de-gracia', 'casa-batllo'], text: 'Bancas de livros e rosas por todo o centro. Compre uma rosa e um livro para alguém.', move: 'A pé. O centro fica fechado para o trânsito.' },
      { title: 'Montblanc', stops: ['montblanc'], text: 'A vila que reivindica a lenda do dragão celebra a Setmana Medieval por estes dias.', move: 'Trem R14 (em dezembro de 2026, com um trecho de ônibus substituto); na vila, a pé.' },
      { title: 'Girona', stops: ['girona'], text: 'Muralhas e jardins em flor.', move: 'Trem; na cidade, a pé.' },
    ],
    book: ['Sagrada Família e Park Güell', 'Casas de Gaudí no próprio dia 23: confirme se há horários especiais'],
    care: 'As datas da Setmana Medieval de 2027 ainda não foram confirmadas. No dia 23, conte com multidões no fim da tarde.',
  },
  {
    id: 'setembro-em-festa', title: 'Setembro em festa', cover: 'la-merce', kinds: ['festas', 'cidade', 'mar'], seasons: ['outono', 'verao'], car: 'não',
    summary: 'La Mercè e Santa Tecla quase ao mesmo tempo: castells, correfocs e ainda água boa para nadar.',
    when: 'Em torno de 23 e 24 de setembro. As datas de 2027 ainda não saíram.',
    days: [
      { title: 'Chegada e mar', stops: ['barceloneta', 'el-born'], text: 'Praia e um passeio no fim da tarde.', move: 'A pé.' },
      { title: 'Santa Tecla', stops: ['tarragona', 'santa-tecla', 'tradicoes'], text: 'Tarragona romana de dia, festa popular ao cair da tarde.', move: 'Trem. Confirme o último de volta.' },
      { title: 'La Mercè', stops: ['la-merce', 'barri-gotic'], text: 'Gegants e castells de dia, correfoc à noite.', move: 'A pé e de metrô.' },
      { title: 'Gaudí sem pressa', stops: ['sagrada-familia', 'park-guell'], text: 'Uma manhã de visita e uma tarde de descanso.', move: 'Metrô.' },
      { title: 'Sitges', stops: ['sitges'], text: 'Último banho do verão.', move: 'Trem de ida e volta.' },
    ],
    book: ['Sagrada Família e Park Güell', 'Shows da Mercè, se precisarem de ingresso'],
    care: 'No correfoc, use roupa de algodão, cubra a cabeça e proteja olhos e ouvidos. Ou veja de longe.',
  },
  // Expansão de 2027, 5 dias: início
  // Expansão de 2027, 5 dias: fim
  // 7 dias
  {
    id: 'uma-semana-sem-carro', title: 'Uma semana sem carro', cover: 'girona', kinds: ['cidade', 'cultura', 'mar', 'regional'], seasons: [], car: 'não',
    summary: 'Barcelona a fundo e quatro saídas de trem, sempre com a mesma cama à espera.',
    when: 'Todo o ano. Na primavera e no outono, fica perfeito.',
    days: [
      { title: 'O centro histórico', stops: ['barri-gotic', 'la-rambla-boqueria', 'el-born', 'santa-maria-del-mar'], text: 'O melhor primeiro dia: anda-se sem plano.', move: 'Todo a pé.' },
      { title: 'Gaudí', stops: ['sagrada-familia', 'sant-pau', 'passeig-de-gracia', 'la-pedrera'], text: 'Da basílica às casas do Eixample.', move: pe },
      { title: 'Montserrat', stops: ['montserrat'], text: 'Mosteiro e montanha.', move: 'Trem e depois trem de cremalheira ou teleférico.' },
      { title: 'Park Güell, Gràcia e mirante', stops: ['park-guell', 'gracia', 'bunkers-del-carmel'], text: 'Um dia mais curto no meio da semana, terminando com vista.', move: 'Ônibus, metrô e a pé.' },
      { title: 'Girona', stops: ['girona'], text: 'Para ir cedo e voltar depois das muralhas.', move: 'Trem; na cidade, a pé.' },
      { title: 'Tarragona ou Sitges', stops: ['tarragona', 'sitges'], pick: ['tarragona', 'sitges'], text: 'Ruínas romanas ou praia: escolha uma. As duas ficam ao sul, mas, juntas, deixam gosto de pouco.', move: 'Trem.' },
      { title: 'Montjuïc e despedida', stops: ['placa-espanya-mnac', 'montjuic', 'barceloneta'], text: 'Museu, jardins e o último mergulho.', move: 'Metrô e a pé.' },
    ],
    book: ['Sagrada Família e Park Güell', 'Trem rápido para Girona', 'Transporte combinado para Montserrat'],
    care: 'Há obras na linha ao sul de Barcelona. Confirme os trens para Sitges e Tarragona. O MNAC e os monumentos romanos de Tarragona fecham às segundas-feiras (salvo feriados): arrume a ordem dos dias para não cair neles.',
  },
  {
    id: 'volta-a-catalunha', title: 'Volta à Catalunha', cover: 'montblanc', kinds: ['regional', 'cultura', 'natureza', 'mar'], seasons: ['primavera', 'verao', 'outono'], car: 'sim',
    summary: 'Um círculo de sete dias: Roma, mosteiros, montanha sagrada, vulcões, Dalí e mar.',
    when: 'Maio, junho, setembro e outubro.',
    days: [
      { title: 'Tarragona', stops: ['tarragona'], text: 'Anfiteatro sobre o mar e estrada para o interior.', move: 'De carro.', sleep: 'montblanc', drive: true },
      { title: 'Rota do Cister', stops: ['montblanc'], spots: [poblet], text: 'Poblet de manhã e as muralhas de Montblanc à tarde.', move: 'De carro.', sleep: 'montblanc', drive: true },
      { title: 'Montserrat a caminho do norte', stops: ['montserrat'], text: 'Suba cedo e deixe a tarde para a estrada até a Garrotxa. É o dia mais longo ao volante.', move: 'De carro.', sleep: 'olot', drive: true },
      { title: 'Vulcões', stops: ['garrotxa'], text: 'Um dia sem carro, a pé pela Fageda e pelas crateras.', move: 'A pé.', sleep: 'olot' },
      { title: 'Besalú, Figueres e o mar', stops: ['besalu', 'figueres'], text: 'Ponte medieval, almoço, Teatro-Museu e chegada a Cadaqués no fim do dia.', move: 'De carro.', sleep: 'cadaques', drive: true },
      { title: 'Cadaqués e Cap de Creus', stops: ['cadaques'], spots: [capDeCreus], text: 'Portlligat, calas e farol.', move: 'A pé e, para o cabo, ônibus de traslado quando a estrada está com restrições.', sleep: 'cadaques' },
      { title: 'Girona e volta', stops: ['girona'], text: 'Uma última cidade antes de casa.', move: 'De carro.', drive: true },
    ],
    book: ['As três bases: Montblanc, Garrotxa e Cadaqués', 'Casa-Museu de Portlligat, obrigatório', 'Teatro-Museu de Figueres'],
    care: 'O Teatro-Museu de Figueres (fora de julho e agosto) e os monumentos romanos de Tarragona fecham às segundas-feiras: confira em que dia cai cada visita antes de escolher a data de saída. Se sete dias parecerem apertados, corte Figueres ou os mosteiros, não o descanso.',
  },
]

export const lengthOf = (t: Trip) => lengths.find(l => l.days === t.days.length)!
/** Zonas para dormir, com o número de noites em cada uma. */
export const nightsOf = (t: Trip) => {
  const n = new Map<ZoneId, number>()
  for (const d of t.days) if (d.sleep) n.set(d.sleep, (n.get(d.sleep) ?? 0) + 1)
  return [...n].map(([zone, nights]) => ({ zone, nights }))
}
