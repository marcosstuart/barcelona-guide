/** Minha viagem: tipos partilhados pelo motor e pela interface. */
export type Pace = 'rapido' | 'equilibrado' | 'tranquilo'
export type Mode = 'carro' | 'tp'
/** confirmado: fonte verificável. estimado: calculado. recomendacao: orientação do guia. ajustado: escolhido por quem viaja. */
export type State = 'confirmado' | 'estimado' | 'recomendacao' | 'desconhecido' | 'ajustado'

export type Stop = {
  /** Chave única da parada dentro da viagem */
  k: string
  /** id do lugar (planner.json → lugares) */
  p: string
  /** Duração escolhida à mão, em minutos. Tem prioridade sobre tudo. */
  min?: number
  /** Hora marcada (ingresso, reserva), "HH:MM". Compromisso real: o motor não a move. */
  at?: string
  /** Bloqueada: reorganizar não a muda de dia. */
  lock?: boolean
  /** Duração que o roteiro de origem dava a esta parada */
  rmin?: number
  /** Ver só por fora (vale para lugares com modo "ambos") */
  fora?: boolean
  /** Hora que o roteiro de origem publica para esta parada: o plano não chega antes. Some quando a parada é mudada de lugar. */
  rat?: string
  /** A mesma hora, guardada enquanto o planejador tiver a parada fora do lugar dela */
  rat0?: string
  /** Passo do roteiro de origem de onde a parada veio, "dia.passo" */
  rs?: string
  /** Dia de onde foi adiada (índice) */
  de?: number
}
/** Passo do roteiro de origem que não é uma visita a uma ficha: pausa, atividade ou deslocamento. O texto fica no roteiro. */
export type Act = { d: number; n: number }
export type Day = {
  /** Onde se dorme no fim do dia: id de base ("barcelona", "girona", "begur"…). No último dia é o destino final. */
  sleep: string
  stops: Stop[]
  /** Dia bloqueado: reorganizar não lhe toca. */
  lock?: boolean
  /** A base de dormida foi escolhida à mão: reorganizar não a muda. */
  ms?: true
  /** Dia deixado "à escolha" pelo roteiro de origem: lugares sugeridos */
  choice?: string[]
  /** Atividades de texto do roteiro de origem, neste dia */
  acts?: Act[]
  /** O dia segue as horas publicadas pelo roteiro, incluindo a de saída */
  prog?: true
  /** A pessoa parou para almoçar: antes de chegar à parada `k` ou, com `em`, nela, depois da visita. O almoço do dia fica aí, a qualquer hora. */
  alm?: { k: string; em?: true }
  /** Ponto de partida e de chegada do dia, quando não são a casa nem a base: id de um lugar do guia. Um lugar de Barcelona só vale num dia que começa (ou acaba) em Barcelona. */
  de?: string
  ate?: string
  /** Transporte só deste dia. Ausente: o da viagem. */
  modo?: Mode
  /** A pessoa pediu para manter a ordem dela neste dia: o planejador não a muda sozinho */
  fixa?: true
  /** A pessoa pediu outra ordem para este dia, numa viagem em que o planejador não a mudaria sozinho */
  pedida?: true
}
/** Como o planejador trata a ordem das paradas, na viagem inteira. minha (padrão): nunca muda; os dias são trechos seguidos da lista. rota: muda se isso poupar deslocamento de verdade, sem criar conflito, e cada trecho vai pelo meio mais rápido. conflito: muda só para evitar um conflito real, pela menor troca. */
export type OrderMode = 'conflito' | 'minha' | 'rota'
export type Trip = {
  v: 1
  id: string
  name: string
  /** Primeiro dia, "AAAA-MM-DD" */
  date: string
  /** Base de partida e base final (ids de base) */
  from: string
  to: string
  mode: Mode
  pace: Pace
  /** Hora de saída de cada manhã, "HH:MM" */
  start: string
  /** Reservar pausa de almoço */
  lunch: boolean
  /** Prefere caminhar em Barcelona mesmo quando há metrô ou ônibus pesquisado */
  walk?: boolean
  days: Day[]
  /** O que ficou de fora e por quê */
  out: { p: string; why: string; min?: number; at?: string; rmin?: number; fora?: boolean; lock?: boolean; rat?: string; rs?: string; /** De onde saiu: índice do dia e posição */ d?: number; j?: number }[]
  /** Acompanhamento: chave da parada → estado */
  done: Record<string, 'feito' | 'pulado'>
  /** Roteiro publicado de onde partiu, se houver */
  src?: string
  /** Preferência de ordem. Ausente: "minha" (ou "conflito", numa viagem nascida de um roteiro do guia) */
  ordem?: OrderMode
  /** A sequência que a pessoa escolheu, dia a dia (chaves das paradas). Só existe enquanto o planejador a tiver mudado; as frases que explicam a mudança são calculadas a partir dela. */
  minha?: string[][]
  /** Quantos adultos pagam ingresso; 1 quando ausente */
  people?: number
  /** Quantas crianças vão; 0 quando ausente. O guia não tem preço de criança: elas ficam fora do total dos ingressos pagos, e a conta diz isso. */
  kids?: number
  /** Limite de minutos ao volante por dia, para o aviso. 0: sem aviso. Ausente: o aviso do guia (a partir de 4 h). É só aviso: não muda a distribuição. */
  volante?: number
  /** Ponto de partida do primeiro dia e de chegada do último, quando não são a casa nem a base: id de um lugar do guia. O dia pode ter o seu próprio (Day.de, Day.ate). */
  de?: string
  ate?: string
  /** Data da última edição (ms) */
  edited: number
  /** A viagem como era antes de ser atualizada para a versão corrigida do roteiro: serve para voltar atrás */
  antes?: Trip
  /** A pessoa não quis (ou desfez) a atualização: não se oferece de novo no alto da página */
  semrev?: true
}

export type PPlace = {
  id: string; nome: string; lat: number; lng: number; bcn: boolean; dest: string; tipo: string; area: boolean
  /** Página do guia com a ficha (caminho interno) */
  url: string
  /** id para heroOf() em src/lib.ts, ou null */
  foto: string | null
  vis: { min: number; max: number } | { periodo: 'meio-dia' | 'dia' | 'fim-de-semana' } | null
  visEst: State
  ab: Hours & { livre?: boolean }
  res: { tipo: 'obrigatoria' | 'recomendada' | 'condicional' | 'disponivel' | 'nao'; detalhe?: string } | null
  /** Atrações com porta dentro de um lugar de passeio livre */
  dentro?: Inside[]
  /** Estações perto, para trajetos na cidade */
  est?: { l: string; em: string }[]
  via?: string
  mun?: string
  /** 1 (fácil sem carro) a 4 (só de carro); null = desconhecido */
  acesso: number | null
  pernoite: boolean | null
  combina: string[]
  /** ambos: dá para entrar ou só ver por fora; so-entrar: só faz sentido entrando; livre: sem ingresso */
  modo: 'ambos' | 'so-entrar' | 'livre'
  fora: { min: number; nota: string } | null
  /** Preço de adulto mais baixo citado no guia; adulto null = o guia não tem número */
  preco: { adulto: number | null; porData?: { de: string; ate?: string; adulto: number }[]; gratis: boolean; texto: string | null; fonte: string | null; est: 'confirmado' | 'estimado' | 'desconhecido' }
  /** Museu da página Museus (id em museums.json) e o metrô que ela indica */
  museu?: string; metro?: string
}
export type HoursRule = { parte?: string; de?: string; ate?: string; datas?: string[]; dias?: number[]; abre?: string; fecha?: string | null; ultimaEntrada?: string; ultimaEntradaMinAntes?: number }
/** `principal`: é por ela que se vai ao lugar. `chave`: palavra que a identifica no texto de um roteiro. */
export type Inside = { nome: string; curto: string; chave: string; principal?: true; horario: Omit<Hours, 'est'>; res?: { tipo: 'obrigatoria' | 'recomendada'; detalhe: string }; texto?: string }
export type Hours = {
  est: State; regras?: HoursRule[]; excecoes?: { parte?: string; datas: string[]; fechado?: boolean; abre?: string; fecha?: string; nota?: string }[]
  fechaNosDias?: (number | { parte?: string; dias: number[]; excetoFeriados?: boolean })[]
  /** Épocas do ano em que não abre, "MM-DD" */
  fechado?: { de: string; ate: string }[]; fonte?: string
  /** Fecha em todos os feriados */
  fechaFeriados?: true
  /** Feriados seguem o horário de domingo: tudo, ou só as partes listadas */
  feriadosComoDomingo?: true | string[]; feriadosReligiosos?: true | string[]
  /** Período em que o horário foi publicado ("AAAA-MM-DD"). Fora dele, vale só como referência. */
  validade?: { de: string; ate: string }; nota?: string
}
/** Por adulto: soma dos ingressos com preço, quantos ingressos não têm preço e quantas atrações pagas opcionais ficam fora da soma */
export type Cost = { eur: number; unknown: number; options: number }
export type CostDetail = { included: { nome: string; eur: number }[]; unknown: string[]; options: { nome: string; eur: number | null; onde: string }[] }
/** Atração paga dentro de um lugar de acesso livre. `aberto`: o que o guia sabe do horário nessa data. */
export type PaidOption = { nome: string; lugar?: string; eur: number | null; texto?: string; fonte?: string; aberto?: string; fechado?: true }
/** Passo publicado: hora, momento do dia quando o texto não dá hora, tipo (visita, pausa, deslocamento), duração e texto. */
export type RouteStep = { h: string; q?: string; t: 'v' | 'p' | 'd'; min: number | null; x: string }
export type PBase = { id: string; nome: string; lat: number; lng: number }
export type PRoute = {
  id: string; tipo: 'roteiro' | 'passeio'; nome: string; carro: string
  /** Estações do ano para que foi pensado; "quando ir" do roteiro; janela da festa ou temporada de que depende ("MM-DD" ou "AAAA-MM-DD") */
  epoca?: string[]; /** Hora de sair de casa, se o passeio a disser */ saida?: string; quando?: string; janela?: { de: string; ate: string }
  dias: { dorme: string; escolha?: boolean; sugestoes?: string[]; /** Conselho publicado para o dia */ conselho?: string; paradas: { p: string; min: number | null; hora: string; n: number; fora?: true; /** O roteiro propõe almoçar aqui: o texto da pausa */ almoco?: string; /** A programação visita a atração principal paga deste lugar livre: entra na conta */ entra?: true }[]; passos?: RouteStep[] }[]
}

export type Warn = {
  /** dentro-fechado | dentro-horario | dentro-info | dentro-fecha | acesso | obras | referencia | fechado | fecha-cedo | abre-depois | horario-desconhecido | horario-tarde | reserva | hora-marcada | feriado | feriado-local | transporte | ultima-volta | sem-partida | saida-antecipada | trecho-desconhecido (há transporte, sem tempo) | sem-ligacao (nenhum transporte público conhecido) | dia-longo | dia-cheio (acaba entre 20h e 21h30) | conducao | vigencia | sazonal | sem-duracao | vazio */
  kind: string
  level: 'atencao' | 'info'
  text: string
  /** Chave da parada a que se refere, se houver */
  stop?: string
  /** Parada em cuja linha o aviso aparece, quando não é dela mas do caminho ou do dia */
  para?: string
  /** A parada não dá para fazer assim: o problema e a consequência, em palavras simples */
  nofit?: string
}
export type Row =
  | { type: 'leg'; start: string; end: string; min: number; how: 'a-pe' | 'carro' | 'transporte' | 'desconhecido'; state: State; from: string; to: string; text: string; detail?: string; km?: number; alt?: string; opcoes?: import('../data/types').TransitOption[]; /** Entra ou sai de Barcelona, ou corre fora dela */ fora?: true; /** Trajeto no Google Maps */ mapa: string; /** Texto do roteiro para este deslocamento */ nota?: string }
  | { type: 'visit'; start: string; end: string; min: number; state: State; why: string; stop: Stop; place: PPlace; open: { state: State; text: string }; booking?: string; fixed?: boolean; status?: 'feito' | 'pulado'; fora?: boolean; cost: { eur: number | null; state: State; text: string; /** Atração a que o preço se refere, quando não é o lugar inteiro */ nome?: string; fonte?: string }; options?: PaidOption[]; /** O que o roteiro de origem propõe aqui */ roteiro?: string }
  | { type: 'lunch'; start: string; end: string; min: number; state: 'recomendacao'; text: string }
  | { type: 'act'; act: Act; start: string; end: string; min: number; state: 'recomendacao'; text: string; quando?: string }
  | { type: 'free'; start: string; end: string; min: number; text: string }
export type PlanDay = {
  /** Índice do dia (0…) */
  i: number
  date: string
  /** "sábado, 6 de março" */
  label: string
  from: { id: string; nome: string; lat: number; lng: number }
  to: { id: string; nome: string; lat: number; lng: number }
  /** Ponto de partida e de chegada escolhidos para o dia, quando não são a base */
  de?: { id: string; nome: string; lat: number; lng: number }
  ate?: { id: string; nome: string; lat: number; lng: number }
  rows: Row[]
  start: string
  end: string
  warns: Warn[]
  driveMin: number
  /** Transporte que vale neste dia: o do dia, se a pessoa escolheu um, ou o da viagem */
  mode: Mode
  walkMin: number
  visitMin: number
  freeMin: number
  holidays: string[]
  cost: Cost
}
export type Plan = {
  days: PlanDay[]
  /** Avisos da viagem inteira (calendário fora de 2027, viagem vazia…) */
  warns: Warn[]
  /** Quantos dados usados são desconhecidos (horários, trechos, durações) */
  unknown: number
  estimated: number
  cost: Cost
}
export type NewTrip = { name?: string; date: string; days: number; from: string; to: string; mode: Mode; pace: Pace; places: string[]; start?: string; lunch?: boolean; fora?: string[]; ordem?: OrderMode; /** Ponto de partida do primeiro dia e de chegada do último, se não forem a casa nem a base */ de?: string; ate?: string }
