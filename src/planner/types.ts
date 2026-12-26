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
}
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
}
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
  out: { p: string; why: string; min?: number; at?: string; fora?: boolean }[]
  /** Acompanhamento: chave da parada → estado */
  done: Record<string, 'feito' | 'pulado'>
  /** Roteiro publicado de onde partiu, se houver */
  src?: string
  /** Data da última edição (ms) */
  edited: number
}

export type PPlace = {
  id: string; nome: string; lat: number; lng: number; bcn: boolean; dest: string; tipo: string; area: boolean
  /** Página do guia com a ficha (caminho interno) */
  url: string
  /** id para heroOf() em src/lib.ts, ou null */
  foto: string | null
  vis: { min: number; max: number } | { periodo: 'meio-dia' | 'dia' | 'fim-de-semana' } | null
  visEst: State
  ab: { est: State; livre?: boolean; regras?: any[]; excecoes?: any[]; fechaNosDias?: number[]; fonte?: string }
  res: { tipo: 'obrigatoria' | 'recomendada' | 'disponivel' | 'nao'; detalhe?: string } | null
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
  preco: { adulto: number | null; gratis: boolean; texto: string | null; fonte: string | null; est: 'confirmado' | 'desconhecido' }
}
/** Ingressos por pessoa: soma dos preços conhecidos e quantos ingressos pagos não têm preço no guia */
export type Cost = { eur: number; unknown: number }
export type PBase = { id: string; nome: string; lat: number; lng: number }
export type PRoute = { id: string; tipo: 'roteiro' | 'passeio'; nome: string; carro: string; dias: { dorme: string; escolha?: boolean; sugestoes?: string[]; paradas: { p: string; min: number | null; hora: string }[] }[] }

export type Warn = {
  /** fechado | fecha-cedo | abre-depois | horario-desconhecido | reserva | hora-marcada | feriado | feriado-local | transporte | ultima-volta | trecho-desconhecido | dia-longo | conducao | vigencia | sazonal | sem-duracao | vazio */
  kind: string
  level: 'atencao' | 'info'
  text: string
  /** Chave da parada a que se refere, se houver */
  stop?: string
}
export type Row =
  | { type: 'leg'; start: string; end: string; min: number; how: 'a-pe' | 'carro' | 'transporte' | 'desconhecido'; state: State; from: string; to: string; text: string; detail?: string; km?: number; alt?: string; opcoes?: import('../data/types').TransitOption[] }
  | { type: 'visit'; start: string; end: string; min: number; state: State; why: string; stop: Stop; place: PPlace; open: { state: State; text: string }; booking?: string; fixed?: boolean; status?: 'feito' | 'pulado'; fora?: boolean; cost: { eur: number | null; state: State; text: string } }
  | { type: 'lunch'; start: string; end: string; min: number; state: 'recomendacao'; text: string }
  | { type: 'free'; start: string; end: string; min: number; text: string }
export type PlanDay = {
  /** Índice do dia (0…) */
  i: number
  date: string
  /** "sábado, 6 de março" */
  label: string
  from: { id: string; nome: string; lat: number; lng: number }
  to: { id: string; nome: string; lat: number; lng: number }
  rows: Row[]
  start: string
  end: string
  warns: Warn[]
  driveMin: number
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
export type NewTrip = { name?: string; date: string; days: number; from: string; to: string; mode: Mode; pace: Pace; places: string[]; start?: string; lunch?: boolean; fora?: string[] }
