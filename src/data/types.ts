export type Block = { p?: string; list?: string[] }
export type CategoryId = 'icones' | 'centro' | 'parques' | 'montjuic' | 'outros'
export type ThemeId = 'arquitetura' | 'historia' | 'bairros' | 'parques' | 'mirantes' | 'cultura' | 'gastronomia' | 'desporto'

export type Place = {
  id: string
  name: string
  lat: number
  lng: number
  /** Preenchido quando o ponto representa uma área e não um edifício. */
  areaNote?: string
  priceTag: string
  description: string[]
  cost: Block[]
  booking: Block[]
  see: string[]
  history: string[]
  website?: string
  nearby: string[]
  /** Quando o "perto" aponta para uma ficha que junta vários lugares: qual deles fica perto. */
  nearbyNote?: Record<string, string>
}

export type Attraction = Place & { n: number; category: CategoryId; themes: ThemeId[] }

export type Photo = {
  id: string
  /** id da atração a que pertence, ou "home" */
  place: string
  /** 'sight' = foto de um item de "O que ver"; não entra na galeria da ficha. */
  role: 'hero' | 'gallery' | 'sight'
  /** caminho relativo a public/, sem extensão: existem <file>.jpg (1600px), <file>-800.jpg e <file>-400.jpg (em 'sight': 1000px e <file>-400.jpg) */
  file: string
  width: number
  height: number
  /** Ponto que não pode ficar fora do recorte (object-position), quando o centro não serve */
  focus?: string
  alt: string
  caption: string
  title: string
  author: string
  license: string
  licenseUrl: string
  source: string
}

/** Detalhe de um item de "O que ver" (src/data/sights/<ficha>.json). */
export type Sight = {
  /** índice do item em place.see */
  see: number
  name: string
  /** id em photos-sights.json */
  photo: string | null
  text: string[]
  look?: string[]
  sources: { name: string; url: string }[]
  /** Imperdíveis dentro do item (brinquedos, salas, trilhas, obras), cada um com texto e foto próprios */
  highlights?: { name: string; text: string[]; photo?: string | null }[]
}
/** O que o molde novo da ficha acrescenta (src/data/molde/<ficha>.json): o quadro do alto, as dicas, e a linha curta de cada ponto de "O que ver".
 *  Só arruma o que o guia já diz; não traz fato novo. `pontos` segue a ordem da lista da ficha (place.see e depois os extras). */
export type MoldeLinha = { o: string; v: string; ano?: string; n?: string }
export type MoldePonto = { um: string; /** grupo, para o filtro */ g?: string; /** "No passeio do guia" */ guia?: string; meta?: string; avisos?: string[]; /** horário, preço e reserva do ponto */ antes?: string; /** seção para onde o botão do ponto leva */ ir?: 'trilhas' | 'como-chegar' }
export type Molde = {
  quadro: { r: string; b: string; s?: string; para?: string }[]
  dicas?: { r: string; t: string }[]
  /** Aviso "Atenção às datas", uma linha por caso */
  datas?: string[]
  /** Explica o filtro "Passeio do guia" */
  guia?: string
  grupos?: { id: string; nome: string }[]
  pontos: MoldePonto[]
  horarios?: MoldeLinha[]
  precos?: MoldeLinha[]
  /** Nome curto de cada opção de transporte, na ordem de transport.json */
  abas?: string[]
}
/** Ponto acrescentado à ficha, fora da lista original de "O que ver": traz a própria linha de apresentação. */
export type ExtraSight = Omit<Sight, 'see'> & { line: string }
export type SightFile = { place: string; items: Sight[]; extras?: ExtraSight[] }

/** Mapa e percurso a pé de uma ficha (src/data/walks.json, gerado por scripts/build-walks.ts). */
export type WalkStation = { linha: string; estacao: string; /** A pé, da estação ao começo ou do fim à estação; fora do total do percurso */ m?: number; min?: number }
export type WalkPoint = {
  /** Índices dos itens de "O que ver" que ficam neste ponto */
  ver?: number[]
  /** Índice em `extras` do arquivo da ficha */
  extra?: number
  nome: string
  lat: number
  lng: number
  fonte: { nome: string; url: string }
  nota?: string
  /** O item da ficha trata sobretudo de outro lugar: não se abre daqui */
  semDetalhes?: true
  /** Desde o ponto anterior. `est`: linha reta, porque não há traçado a pé */
  trecho?: { m: number; min: number; est?: true; linha: [number, number][] }
}
export type Walk = {
  modo: 'a-pe' | 'carro'
  /** Uma ficha pode juntar duas vilas: um percurso em cada */
  partes: { titulo?: string; de?: WalkStation; ate?: WalkStation; m?: number; min?: number; pontos: WalkPoint[] }[]
  fora?: WalkPoint[]
  semPonto: { ver: number; nome: string; motivo: 'sem-lugar' | 'sem-coordenada' }[]
}
export type WalkFile = { criterio: string; rotas: { nome: string; calculadoEm: string }; fichas: Record<string, Walk> }

/** Trilha concreta de uma ficha (src/data/trails.json). Campo sem fonte fica null: nunca se estima. */
export type Trail = {
  id: string
  /** id da ficha */
  place: string
  nome: string
  tipo: 'linear' | 'circular' | 'ida-e-volta'
  de: string
  ate: string
  distanciaKm: number | null
  duracao: string | null
  desnivelM: number | null
  dificuldade: 'fácil' | 'moderada' | 'exigente' | null
  sinalizacao: string | null
  resumo: string
  quando: string | null
  comoChegar: string | null
  /** id em photos-sights.json */
  photo: string | null
  sources: { name: string; url: string }[]
  infoUrl: string
}

/** "Por que este roteiro", história e links de um passeio, roteiro ou dia (src/data/stories.json).
 *  Chaves: `passeio:<id>`, `roteiro:<id>`, `dias:<n>` e `rota:<n>`. */
export type Story = {
  why: string[]
  history?: string[]
  curiosities?: string[]
  /** `to`: página ou item do guia ("/catalunha/figueres#ver-teatro-museu-dali"); `href`: site oficial */
  links?: { label: string; to?: string; href?: string; note?: string }[]
  sources: { name: string; url: string }[]
}

/** Uma forma de ir de transporte público: de onde sai, que linha, onde descer. `to: null` = parada de descida não confirmada. */
export type TransitOption = {
  /** Estação ou parada de saída; vazio no transporte urbano, que sai de onde a pessoa estiver */
  from?: string
  line: string
  /** Onde descer e o que pegar nas baldeações */
  via?: string
  to: string | null
  /** Da descida até o lugar */
  lastLeg?: string
  /** De onde sai a volta */
  back?: string
  source: { from?: string; line: string; via?: string; to?: string; lastLeg?: string; back?: string }
}
