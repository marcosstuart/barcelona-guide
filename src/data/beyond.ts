import type { Place } from './types'

/** Lugares e festas fora do guia dos 22 (Parte II). Cada um precisa de uma fotografia "hero" em photos-beyond.json. */
export type RegionCategory = 'cidades' | 'costa' | 'vilas' | 'inverno' | 'natureza' | 'mosteiros' | 'parques' | 'festas'
export type Stay = 'meio-dia' | 'dia' | 'fim-de-semana'
export type BeyondPlace = Place & {
  n: number
  /** A primeira é a categoria principal; as outras são referências. Há uma só ficha por destino. */
  categories: RegionCategory[]
  region: string
  /** Leitura rápida: orientação editorial, não horários. */
  glance: { stay?: string; transport?: string; season?: string; effort?: string }
  /** Distância por estrada desde Barcelona até ao ponto do mapa, arredondada (OpenStreetMap/OSRM). */
  km?: number
  stays?: Stay[]
  overnight?: boolean
  links: { label: string; url: string }[]
  /** Quando a lista "O que ver" está dividida por localidade; `see` contém os mesmos pontos seguidos. */
  seeGroups?: { title: string; items: string[] }[]
}

export const regionCategories: { id: RegionCategory; title: string; colour: string; cover: string }[] = [
  { id: 'cidades', title: 'Cidades e destinos culturais', colour: '#a83f24', cover: 'girona' },
  { id: 'costa', title: 'Costa Brava e praias', colour: '#174a63', cover: 'tossa-de-mar' },
  { id: 'vilas', title: 'Vilas medievais', colour: '#6a5c4c', cover: 'besalu' },
  { id: 'inverno', title: 'Inverno e neve', colour: '#3a6e8c', cover: 'la-molina-masella' },
  { id: 'natureza', title: 'Aventura e natureza', colour: '#47683a', cover: 'garrotxa' },
  { id: 'mosteiros', title: 'Mosteiros e patrimônio', colour: '#634a72', cover: 'mosteiros' },
  { id: 'parques', title: 'Parques temáticos', colour: '#8c3560', cover: 'portaventura' },
  { id: 'festas', title: 'Festas e tradições', colour: '#8f5600', cover: 'la-merce' },
]

export const festivalsIntro: string[] = [
  'As festas populares catalãs são uma parte central da identidade cultural da região. Muitas combinam elementos religiosos, comunitários, musicais, pirotécnicos e performativos que atravessaram séculos.',
  'Atenção às datas: muitas festas têm datas fixas, mas outras dependem da Páscoa, do Corpus Christi ou do calendário anual. Confirme sempre o programa oficial da edição em questão.',
]

export const beyond: BeyondPlace[] = [
  {
    "n": 1,
    "id": "sitges",
    "name": "Sitges",
    "categories": [
      "cidades",
      "costa"
    ],
    "region": "Garraf",
    "lat": 41.2354,
    "lng": 1.8114,
    "areaNote": "Ponto representativo: centro da vila",
    "priceTag": "Grátis · museus pagos",
    "glance": {
      "stay": "Meio dia ou dia inteiro",
      "transport": "Trem prático",
      "season": "Todo o ano"
    },
    "km": 39,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "carnaval-sitges",
      "tarragona",
      "montserrat"
    ],
    "links": [
      {
        "label": "Turismo de Sitges",
        "url": "https://www.sitgesanytime.com/"
      }
    ],
    "description": [
      "Sitges é uma vila costeira a sudoeste de Barcelona, conhecida pela combinação de praias urbanas, centro histórico, arquitetura modernista, museus, vida cultural e ambiente cosmopolita. É uma das escapadas mais simples a partir de Barcelona, especialmente de trem, e funciona tanto como visita de meio dia como passeio de dia inteiro."
    ],
    "cost": [
      {
        "list": [
          "Passear pelo centro histórico, calçadão à beira-mar e praias é gratuito.",
          "Museus, casas históricas e algumas exposições têm ingresso pago.",
          "Restaurantes e mesas ao ar livre variam bastante de preço conforme a localização, sobretudo junto ao mar.",
          "O transporte de trem é normalmente a opção mais econômica e prática."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para passear pela vila ou frequentar as praias.",
          "Reservar antecipadamente visitas a museus, eventos especiais e restaurantes concorridos.",
          "Durante o Carnaval, Festa Major, Corpus Christi e o Festival de Cinema, hospedagem e restaurantes podem lotar."
        ]
      }
    ],
    "see": [
      "Igreja de Sant Bartomeu i Santa Tecla, o grande cartão-postal de Sitges, situada sobre o mar.",
      "Plaça del Baluard e os mirantes junto à igreja.",
      "Ruas estreitas do núcleo antigo, com casas brancas, fachadas históricas e pequenas lojas.",
      "Passeig Marítim, ideal para caminhar junto ao mar.",
      "Praias urbanas, incluindo Platja de Sant Sebastià e Platja de la Fragata.",
      "Museu del Cau Ferrat, antiga casa-ateliê de Santiago Rusiñol, com arte e objetos de coleção.",
      "Museu de Maricel, com coleções de arte e vistas sobre o Mediterrâneo.",
      "Palau de Maricel e seus espaços arquitetônicos, conforme o regime de visita.",
      "Fundació Stämpfli, dedicada à arte contemporânea.",
      "Mercat Municipal e ruas comerciais.",
      "Provar a cozinha local, incluindo pratos de peixe e arroz, sem transformar a visita numa lista de restaurantes.",
      "Se a visita coincidir com o calendário, assistir ao Carnaval, Corpus Christi, Festa Major ou Festival Internacional de Cinema Fantástico."
    ],
    "history": [
      "Sitges se desenvolveu historicamente como povoado marítimo e agrícola, ligado à pesca, aos vinhedos e ao comércio costeiro. Durante séculos, a vila manteve uma escala relativamente pequena, marcada pela relação direta com o mar. A partir do século XIX, a atividade comercial e a emigração — incluindo moradores que fizeram fortuna nas Américas e voltaram — contribuíram para a transformação urbana. As casas de indianos, também chamadas casas de americanos, lembram essa circulação atlântica de pessoas e riqueza.",
      "No final do século XIX, Sitges se tornou um centro importante do modernismo e da vida artística catalã. Santiago Rusiñol, pintor, escritor e figura central do modernismo, instalou ali sua casa-ateliê, o Cau Ferrat, que se tornou ponto de encontro de artistas e intelectuais. A vila passou a se associar à experimentação artística, à vida cultural e a uma imagem de abertura cosmopolita. A igreja de Sant Bartomeu i Santa Tecla, situada sobre a linha costeira, se tornou o símbolo visual da localidade. A identidade de Sitges continua combinando patrimônio marítimo, cultura, festas populares e turismo."
    ]
  },
  {
    "n": 2,
    "id": "montserrat",
    "name": "Montserrat",
    "categories": [
      "mosteiros",
      "natureza"
    ],
    "region": "Bages",
    "lat": 41.5934,
    "lng": 1.8375,
    "areaNote": "Ponto representativo: mosteiro",
    "priceTag": "Recinto gratuito · transportes pagos",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem, com trem de cremalheira ou teleférico",
      "season": "Todo o ano",
      "effort": "Trilhas de esforço variável. Confirme o estado dos caminhos e a previsão do tempo."
    },
    "km": 60,
    "stays": [
      "dia"
    ],
    "nearby": [
      "sitges",
      "mosteiros",
      "la-patum"
    ],
    "links": [
      {
        "label": "Montserrat",
        "url": "https://www.montserratvisita.com/"
      }
    ],
    "description": [
      "Montserrat é um maciço montanhoso de formas rochosas muito particulares, situado a cerca de uma hora de Barcelona. É ao mesmo tempo um espaço natural protegido, um dos centros espirituais mais importantes da Catalunha e um destino de caminhadas e mirantes. O mosteiro beneditino e a imagem da Mare de Déu de Montserrat, conhecida como La Moreneta, são o centro da visita."
    ],
    "cost": [
      {
        "list": [
          "A paisagem e vários percursos a pé são gratuitos.",
          "O acesso ao recinto do santuário pode ser feito sem pagar um ingresso geral, mas museu, experiências audiovisuais, visitas guiadas e alguns espaços têm ingresso.",
          "Trem, trem de cremalheira ou teleférico são pagos; existem passagens combinadas vendidas pelos operadores.",
          "Restaurantes, hospedagem e serviços no recinto têm custos próprios."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Confirmar antecipadamente horários religiosos, acesso à imagem de La Moreneta, Escolania e museu.",
          "Comprar com antecedência as passagens de transporte combinado em períodos de grande demanda.",
          "Para trilhas, verificar previsão do tempo, estado dos caminhos e funcionamento dos funiculares.",
          "A visita à Escolania depende do calendário escolar e litúrgico."
        ]
      }
    ],
    "see": [
      "Basílica de Montserrat e imagem de La Moreneta.",
      "Mosteiro beneditino e espaços do santuário.",
      "Museu de Montserrat, com coleções de arte e arqueologia.",
      "Plaça de Santa Maria e os espaços exteriores do conjunto monástico.",
      "Santa Cova, ligada à tradição da descoberta da imagem da Virgem.",
      "Funicular de Sant Joan e mirantes da parte alta.",
      "Funicular de la Santa Cova, quando em funcionamento.",
      "Percursos a pé até Sant Jeroni, um dos pontos panorâmicos mais conhecidos do maciço.",
      "Trilhas curtas para apreciar as formações rochosas e a vegetação mediterrânea.",
      "Escolania de Montserrat, quando há apresentação pública.",
      "Trem de cremalheira ou Aeri de Montserrat, que fazem parte da experiência de chegada e oferecem vistas muito diferentes.",
      "Observar a geologia singular das agulhas e monólitos de conglomerado."
    ],
    "history": [
      "A montanha de Montserrat tem uma presença simbólica profunda na história e na identidade catalãs. A tradição religiosa associa a descoberta da imagem da Virgem a uma gruta da montanha, a Santa Cova. O culto à Mare de Déu de Montserrat se consolidou ao longo da Idade Média e transformou o local num destino de peregrinação. A imagem românica, escura, ficou popularmente conhecida como La Moreneta e é venerada como padroeira da Catalunha.",
      "A comunidade beneditina se estabeleceu no local há muitos séculos e o mosteiro se tornou um centro religioso, cultural e intelectual. A basílica atual resulta de várias fases de construção e reconstrução. O conjunto sofreu destruição durante as guerras napoleônicas no início do século XIX, sendo posteriormente reconstruído. Montserrat também teve um papel relevante na preservação da língua e cultura catalãs, sobretudo em períodos de repressão política. A paisagem, formada por conglomerados erodidos em agulhas e formas arredondadas, se tornou tão emblemática quanto o próprio mosteiro. A visita combina, portanto, geologia, espiritualidade, música, arte e história."
    ]
  },
  {
    "n": 3,
    "id": "girona",
    "name": "Girona",
    "categories": [
      "cidades"
    ],
    "region": "Gironès",
    "lat": 41.9875,
    "lng": 2.8263,
    "areaNote": "Ponto representativo: Catedral de Girona",
    "priceTag": "Centro gratuito · monumentos pagos",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem prático",
      "season": "Todo o ano"
    },
    "km": 102,
    "stays": [
      "dia"
    ],
    "nearby": [
      "besalu",
      "figueres",
      "garrotxa"
    ],
    "links": [
      {
        "label": "Ajuntament de Girona",
        "url": "https://web.girona.cat/"
      }
    ],
    "description": [
      "Girona é uma das cidades históricas mais interessantes da Catalunha. Seu centro antigo, construído em torno do rio Onyar e de uma colina dominada pela catedral, conserva vestígios romanos, medievais, judaicos, românicos, góticos e barrocos. É uma excelente excursão de um dia a partir de Barcelona e pode ser combinada com outros destinos da província de Girona."
    ],
    "cost": [
      {
        "list": [
          "Caminhar pelo centro histórico, pontes e muralhas é gratuito.",
          "Catedral, museus, banhos árabes e alguns monumentos têm ingresso pago.",
          "Preços nos sites oficiais em dezembro de 2026: Catedral com a Basílica de Sant Feliu, 7,50 € (reduzido 5 €); Museu de História dos Judeus, 6 € (reduzido 3 €; grátis no primeiro domingo do mês); Banhos Árabes, 3 € (reduzido 1 €).",
          "O trem de alta velocidade reduz significativamente o tempo de viagem, mas o preço depende da antecedência e do serviço.",
          "Visitas guiadas e experiências temáticas são pagas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar ingressos para monumentos e visitas guiadas em datas de grande demanda.",
          "Verificar horários da Catedral, Museu de História dos Judeus e Banhos Árabes.",
          "Para visitar durante Temps de Flors, reservar hospedagem e planejar percursos com antecedência: a cidade recebe muitos visitantes."
        ]
      }
    ],
    "see": [
      "Catedral de Girona e sua grande escadaria.",
      "Nave gótica da catedral, uma das mais largas da arquitetura gótica.",
      "Call Jueu, antigo bairro judaico, com ruas estreitas e pátios medievais.",
      "Museu d'Història dels Jueus e o legado da comunidade judaica medieval.",
      "Passeio pelas muralhas, com vista para os telhados e a cidade.",
      "Casas coloridas junto ao rio Onyar.",
      "Pont de les Peixateries Velles, ponte metálica associada a Gustave Eiffel.",
      "Basílica de Sant Feliu.",
      "Monestir de Sant Pere de Galligants.",
      "Banys Àrabs, conjunto medieval inspirado na arquitetura dos banhos islâmicos.",
      "Rambla de la Llibertat e Plaça de la Independència.",
      "Pujada de Sant Domènec e ruas do Barri Vell.",
      "Parque de la Devesa, um dos grandes espaços verdes urbanos.",
      "Locais associados às filmagens de séries e filmes, sem reduzir a cidade a esse fenômeno.",
      "Temps de Flors, se a visita coincidir com a exposição floral anual."
    ],
    "history": [
      "Girona ocupa uma posição estratégica no nordeste da Península Ibérica, perto da passagem natural para a França e da confluência de rios. A cidade tem raízes antigas, associadas ao povoado romano de Gerunda, que integrava a rede viária da Via Augusta. Sua localização a tornou importante como ponto defensivo e comercial ao longo de muitos séculos.",
      "Na Idade Média, Girona desenvolveu um núcleo urbano murado e uma comunidade judaica de grande relevância intelectual. O Call Jueu é hoje um dos conjuntos judaicos medievais mais conhecidos da Europa, embora a história da comunidade tenha terminado de forma abrupta com a expulsão dos judeus dos reinos hispânicos em 1492. A catedral revela a evolução arquitetônica da cidade: conserva elementos românicos, um corpo gótico monumental e uma fachada barroca. Girona foi também palco de cercos militares, incluindo os ataques durante as guerras napoleônicas, que marcaram a memória local. Atualmente, a cidade combina patrimônio monumental com vida universitária, gastronomia e eventos culturais."
    ]
  },
  {
    "n": 4,
    "id": "figueres",
    "name": "Figueres e o universo de Dalí",
    "categories": [
      "cidades"
    ],
    "region": "Alt Empordà",
    "lat": 42.268,
    "lng": 2.9597,
    "areaNote": "Ponto representativo: Teatro-Museu Dalí",
    "priceTag": "Centro gratuito · museus pagos",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem prático",
      "season": "Todo o ano"
    },
    "km": 139,
    "stays": [
      "dia"
    ],
    "nearby": [
      "cadaques",
      "cap-de-creus-aiguamolls",
      "besalu"
    ],
    "nearbyNote": { "cap-de-creus-aiguamolls": "Aiguamolls de l’Empordà" },
    "links": [
      {
        "label": "Visit Figueres",
        "url": "https://visitfigueres.cat/"
      },
      {
        "label": "Museus Dalí",
        "url": "https://www.salvador-dali.org/"
      }
    ],
    "description": [
      "Figueres é a cidade natal de Salvador Dalí e a principal porta de entrada para o universo surrealista do artista. O Teatro-Museu Dalí é a atração central, mas a cidade tem também um centro histórico, arquitetura modernista, mercados e o enorme Castell de Sant Ferran. Figueres pode ser visitada num dia e combinada com Cadaqués, Portlligat ou outros pontos do Empordà numa viagem mais longa."
    ],
    "cost": [
      {
        "list": [
          "Passear pelo centro e pela Rambla é gratuito.",
          "O Teatro-Museu Dalí e outros museus têm ingresso pago.",
          "Teatro-Museu Dalí: a partir de 18,50 € (reduzido a partir de 15 €), com as salas de joias incluídas. Fora de julho e agosto costuma fechar às segundas; nesses dois meses abre todos os dias, das 9h às 20h (site oficial, 2026).",
          "O Castell de Sant Ferran tem modalidades de visita e atividades com preços próprios.",
          "O custo de transporte depende do trem escolhido e da antecedência."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar antecipadamente o Teatro-Museu Dalí, sobretudo em fins de semana, feriados e alta temporada.",
          "Confirmar as modalidades de visita e eventuais fechamentos do museu.",
          "Para o Castell de Sant Ferran, verificar visitas guiadas e experiências especiais.",
          "Se combinar Figueres com Portlligat, reservar a Casa-Museu Salvador Dalí separadamente e planejar o transporte até Cadaqués."
        ]
      }
    ],
    "see": [
      "Teatro-Museu Dalí, concebido pelo próprio artista.",
      "Torre Galatea e exterior do conjunto museológico.",
      "Local de nascimento de Salvador Dalí, quando visitável.",
      "Museu del Joguet de Catalunya.",
      "Museu de l'Empordà.",
      "Castell de Sant Ferran, fortaleza militar de dimensões extraordinárias.",
      "La Rambla e centro histórico.",
      "Igreja de Sant Pere.",
      "Edifícios modernistas e neoclássicos do centro.",
      "Mercados semanais, se coincidir com os dias de realização.",
      "Rota Dalí: Figueres, Casa-Museu de Portlligat e Castell Gala Dalí em Púbol."
    ],
    "history": [
      "Figueres cresceu como centro comercial e administrativo do Empordà, beneficiando-se de sua posição entre o interior catalão, os Pireneus e a fronteira francesa. A cidade conservou vestígios do recinto medieval, mas sua expansão urbana ganhou força nos séculos XIX e XX, quando a Rambla se tornou o eixo cívico e comercial.",
      "A ligação com Salvador Dalí transformou profundamente a projeção internacional de Figueres. Dalí nasceu na cidade em 1904 e escolheu o antigo teatro municipal, parcialmente destruído, para criar seu Teatro-Museu. O artista participou diretamente da concepção do edifício, transformando-o numa obra total, com elementos arquitetônicos, cenográficos e artísticos que fazem parte da experiência. O museu foi inaugurado em 1974 e Dalí está sepultado na cripta do próprio edifício. A poucos passos, a cidade conserva uma história mais ampla: o Castell de Sant Ferran, construído no século XVIII, testemunha a importância militar da fronteira e é uma das maiores fortalezas abaluartadas da Europa."
    ]
  },
  {
    "n": 5,
    "id": "tarragona",
    "name": "Tarragona — a grande cidade romana",
    "categories": [
      "cidades"
    ],
    "region": "Tarragonès",
    "lat": 41.1144,
    "lng": 1.2588,
    "areaNote": "Ponto representativo: anfiteatro romano",
    "priceTag": "Passeio gratuito · monumentos pagos",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem prático",
      "season": "Todo o ano"
    },
    "km": 96,
    "stays": [
      "dia"
    ],
    "nearby": [
      "santa-tecla",
      "portaventura",
      "mosteiros"
    ],
    "nearbyNote": { "mosteiros": "Poblet e Santes Creus" },
    "links": [
      {
        "label": "Tarragona Turisme",
        "url": "https://www.tarragonaturisme.cat/"
      }
    ],
    "description": [
      "Tarragona, a antiga Tarraco romana, é um dos destinos históricos mais importantes da Catalunha. O conjunto arqueológico romano, reconhecido como Patrimônio Mundial da UNESCO, integra anfiteatro, circo, muralhas, fórum e outros vestígios que permitem compreender a dimensão da cidade na Hispânia romana. A cidade também tem uma catedral medieval, ruas históricas e praias próximas."
    ],
    "cost": [
      {
        "list": [
          "Passear pelo centro histórico, Rambla Nova e zonas costeiras é gratuito.",
          "Monumentos romanos, museus e visitas guiadas têm ingresso pago.",
          "Existem ingressos combinados para vários espaços patrimoniais; confirmar a oferta vigente.",
          "O trem regional é uma opção prática; a estação de alta velocidade Camp de Tarragona fica fora do centro e exige conexão adicional."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar visitas guiadas e ingressos combinados em fins de semana e alta temporada.",
          "Confirmar horários do anfiteatro, circo, muralhas e Museu Nacional Arqueològic.",
          "Se visitar durante Tarraco Viva, consultar o programa e reservar atividades com vagas limitadas."
        ]
      }
    ],
    "see": [
      "Anfiteatro romano junto ao mar.",
      "Circo romano e vestígios do Pretório.",
      "Muralhas romanas e Passeig Arqueològic.",
      "Fórum Provincial e vestígios do Fórum da Colônia.",
      "Catedral de Tarragona e claustro.",
      "Museu Nacional Arqueològic, conforme sua localização e funcionamento na data da visita.",
      "Balcó del Mediterrani, mirante sobre o mar.",
      "Rambla Nova.",
      "Part Alta, o núcleo histórico.",
      "Necrópole Paleocristã.",
      "Pont del Diable, aqueduto romano nos arredores.",
      "Praias e enseadas próximas, como a Platja del Miracle e a região de Tamarit.",
      "Tarraco Viva, festival de reconstituição histórica romana."
    ],
    "history": [
      "Tarraco foi uma das principais cidades romanas da Península Ibérica e desempenhou um papel central na organização administrativa e militar da Hispânia. Sua importância cresceu durante a expansão romana e a cidade se tornou capital da província Hispania Citerior, mais tarde Tarraconensis. A presença romana é visível na escala dos monumentos e na forma como o tecido urbano moderno incorpora estruturas antigas.",
      "O anfiteatro, construído junto ao mar, recebia espetáculos públicos e testemunha a dimensão cívica da cidade romana. O circo era dedicado às corridas de carros e tinha uma capacidade muito superior à de um simples espaço de entretenimento local. Ao longo dos séculos, Tarragona foi transformada por diferentes culturas e poderes, incluindo a época visigótica, islâmica e medieval cristã. A catedral foi construída sobre estruturas religiosas anteriores, ilustrando a continuidade e transformação dos espaços urbanos. O conjunto arqueológico de Tarraco foi inscrito na lista do Patrimônio Mundial em 2000."
    ]
  },
  {
    "n": 6,
    "id": "portaventura",
    "name": "PortAventura World e Ferrari Land",
    "categories": [
      "parques"
    ],
    "region": "Tarragonès",
    "lat": 41.087,
    "lng": 1.1586,
    "priceTag": "Ingresso pago",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Transporte público possível; confirme a conexão",
      "season": "Calendário próprio; parque aquático sazonal"
    },
    "km": 107,
    "stays": [
      "dia"
    ],
    "nearby": [
      "tarragona",
      "montblanc",
      "sitges"
    ],
    "links": [
      {
        "label": "PortAventura World",
        "url": "https://www.portaventuraworld.com/"
      }
    ],
    "description": [
      "PortAventura World, em Salou e Vila-seca, é um grande complexo de entretenimento que inclui PortAventura Park, Ferrari Land e Caribe Aquatic Park. É uma opção de dia inteiro, especialmente para famílias e visitantes que buscam montanhas-russas, espetáculos e atrações temáticas. Ferrari Land é o parque dedicado à marca italiana Ferrari — não deve ser confundido com Ferrari World, que fica em Abu Dhabi."
    ],
    "cost": [
      {
        "list": [
          "Ingresso pago; o preço varia conforme parque, data, duração, idade e modalidade de ingresso.",
          "Existem ingressos para um parque, vários parques e estadias com hotel.",
          "Estacionamento, refeições, passes express e algumas experiências podem ter custos adicionais.",
          "O parque aquático tem funcionamento sazonal."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Comprar ingressos no site oficial e confirmar o calendário de abertura.",
          "Verificar quais parques estão abertos no dia escolhido: os horários variam ao longo do ano.",
          "Em dias de grande movimento, avaliar se um passe de acesso rápido compensa.",
          "Para estadias, reservar hotel e ingressos em conjunto pode ser conveniente."
        ]
      }
    ],
    "see": [
      "PortAventura Park e suas áreas temáticas.",
      "Montanhas-russas emblemáticas, incluindo atrações de grande intensidade.",
      "Espetáculos e desfiles, cujo programa varia por temporada.",
      "Ferrari Land e as atrações dedicadas à velocidade e à marca Ferrari.",
      "Caribe Aquatic Park durante a temporada de funcionamento.",
      "Áreas familiares e atrações para crianças.",
      "Restaurantes e lojas temáticas.",
      "Eventos sazonais, incluindo Halloween e Natal, quando programados.",
      "Hotéis temáticos do complexo, se a visita justificar pernoite."
    ],
    "history": [
      "PortAventura abriu em 1995 e se tornou um dos grandes parques temáticos do sul da Europa. Sua localização na Costa Daurada foi escolhida para combinar turismo balneário, acessibilidade e uma oferta de entretenimento capaz de prolongar a estadia dos visitantes. Ao longo dos anos, o complexo se expandiu com novas áreas temáticas, hotéis, parque aquático e atrações de maior dimensão.",
      "Ferrari Land abriu em 2017, trazendo para a Europa um parque temático centrado na marca italiana e na sua associação à velocidade, engenharia e competição automobilística. O complexo é uma experiência comercial e de entretenimento contemporânea, diferente dos destinos históricos e naturais do guia. A visita deve ser planejada em função dos horários e da abertura efetiva de cada parque, que não é igual durante todo o ano."
    ]
  },
  {
    "n": 7,
    "id": "costa-brava",
    "name": "Costa Brava — introdução regional",
    "categories": [
      "costa"
    ],
    "region": "Costa Brava",
    "lat": 41.8495,
    "lng": 3.1279,
    "areaNote": "Ponto representativo da região: Palamós",
    "priceTag": "Praias gratuitas",
    "glance": {
      "stay": "Dois ou mais dias, por zonas",
      "transport": "Carro fortemente recomendado",
      "season": "Todo o ano; praias e barcos no verão",
      "effort": "Caminhos de costa de esforço variável. Verifique o trecho, o vento e o calor."
    },
    "km": 115,
    "stays": [
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "tossa-de-mar",
      "begur",
      "cadaques"
    ],
    "links": [
      {
        "label": "Costa Brava Girona",
        "url": "https://costabrava.org/"
      },
      {
        "label": "Turismo da Espanha: Costa Brava",
        "url": "https://www.spain.info/en/region/costa-brava/"
      }
    ],
    "description": [
      "A Costa Brava se estende ao longo da costa da província de Girona, aproximadamente entre Blanes e Portbou. O nome evoca uma linha costeira marcada por falésias, enseadas, praias, pinhais, antigas vilas de pescadores, portos e núcleos medievais. Não é um destino único: vale mais a pena explorar diferentes zonas, escolhendo uma base ou construindo um percurso de dois ou mais dias."
    ],
    "cost": [
      {
        "list": [
          "Praias e muitos caminhos costeiros são gratuitos.",
          "Estacionamento pode ser pago e limitado, especialmente no verão.",
          "Passeios de barco, caiaque, mergulho e visitas a museus têm custos próprios.",
          "Hospedagem e alimentação sobem significativamente na alta temporada."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "No verão, reservar hospedagem e atividades náuticas com antecedência.",
          "Confirmar restrições de acesso, estacionamento e eventuais reservas em enseadas ou espaços naturais.",
          "Verificar o estado dos trechos do Camí de Ronda antes de caminhar.",
          "Para mergulho e passeios de barco, reservar diretamente com operadores licenciados."
        ]
      }
    ],
    "see": [
      "Tossa de Mar e sua Vila Vella fortificada.",
      "Cadaqués e a ligação com o universo de Dalí.",
      "Cap de Creus e seus percursos costeiros.",
      "Begur e as enseadas de Aiguablava, Sa Tuna e Sa Riera.",
      "Calella de Palafrugell e as praias de Port Bo e Canadell.",
      "Llafranc e o caminho até o Far de Sant Sebastià.",
      "Tamariu e sua enseada.",
      "Pals e Peratallada, no interior próximo da costa.",
      "Palamós, porto, Museu de la Pesca e praias.",
      "L'Escala e as ruínas greco-romanas d'Empúries.",
      "Ilhas Medes e atividades de observação marinha.",
      "Camí de Ronda, escolhendo trechos adequados à condição física.",
      "Caiaque, snorkeling, mergulho, vela e passeios de barco."
    ],
    "history": [
      "A Costa Brava foi durante muito tempo uma região de pequenas comunidades pesqueiras e agrícolas. A geografia recortada, com enseadas e falésias, favoreceu portos naturais de pequena escala e uma vida ligada ao mar. A costa conserva vestígios de povoamento antigo, incluindo a presença grega e romana em Empúries, bem como torres de vigia, castelos e núcleos medievais que testemunham períodos de comércio e de defesa contra ataques marítimos.",
      "No século XX, a Costa Brava se tornou um destino de artistas, escritores e viajantes, antes de se consolidar como uma das grandes regiões turísticas mediterrâneas. A paisagem inspirou artistas como Salvador Dalí e atraiu comunidades internacionais. Apesar do desenvolvimento turístico, vários espaços naturais mantêm proteção ambiental, incluindo Cap de Creus, Aiguamolls de l'Empordà e Montgrí, Illes Medes i el Baix Ter. A melhor experiência resulta de equilibrar praias e enseadas com caminhadas, patrimônio, gastronomia e respeito pelos ecossistemas costeiros."
    ]
  },
  {
    "n": 8,
    "id": "tossa-de-mar",
    "name": "Tossa de Mar",
    "categories": [
      "costa",
      "vilas"
    ],
    "region": "Costa Brava sul",
    "lat": 41.7168,
    "lng": 2.934,
    "areaNote": "Ponto representativo: Vila Vella",
    "priceTag": "Grátis · museu pago",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Ônibus ou carro; não há trem",
      "season": "Todo o ano; praia no verão"
    },
    "km": 87,
    "stays": [
      "dia"
    ],
    "nearby": [
      "costa-brava",
      "begur",
      "girona"
    ],
    "links": [
      {
        "label": "Costa Brava Girona",
        "url": "https://costabrava.org/"
      }
    ],
    "description": [
      "Tossa de Mar é uma das localidades costeiras mais emblemáticas da Costa Brava. Sua imagem mais conhecida é a Vila Vella, núcleo medieval fortificado que se ergue sobre a praia e o mar. A combinação de muralhas, ruas estreitas, praias e enseadas a torna uma excelente primeira introdução à Costa Brava."
    ],
    "cost": [
      {
        "list": [
          "Centro histórico, muralhas e praias podem ser explorados gratuitamente.",
          "Museus, passeios de barco e atividades aquáticas são pagos.",
          "O centro de interpretação no farol, dentro da Vila Vella, custa 3 € (reduzido 1,50 €). O Museu Municipal estava fechado para obras no fim de 2026.",
          "Estacionamento pode ser caro ou difícil no verão."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para visitar a Vila Vella.",
          "Reservar hospedagem, estacionamento quando aplicável e atividades marítimas na alta temporada.",
          "Confirmar horários do Museu Municipal e de eventuais visitas guiadas."
        ]
      }
    ],
    "see": [
      "Vila Vella e as muralhas medievais.",
      "Torres defensivas e mirantes sobre a baía.",
      "Far de Tossa, instalado na zona alta do recinto.",
      "Platja Gran, a praia principal.",
      "Platja d'es Codolar, pequena enseada junto às muralhas.",
      "Platja Mar Menuda.",
      "Caminhadas costeiras e trechos do Camí de Ronda.",
      "Museu Municipal e vestígios arqueológicos.",
      "Passeios de barco para observar a costa e pequenas enseadas.",
      "Ruas comerciais e casas do centro histórico."
    ],
    "history": [
      "A Vila Vella é um dos conjuntos fortificados costeiros mais conhecidos da Catalunha. As muralhas e torres foram construídas para proteger o povoado e seus habitantes num período em que os ataques marítimos e a pirataria eram ameaças reais. O núcleo medieval conserva a estrutura de ruas estreitas e uma relação muito direta com o relevo e o mar.",
      "Tossa também ganhou notoriedade cultural no século XX. A paisagem atraiu artistas e visitantes estrangeiros, e a localidade ficou associada à atriz Ava Gardner após a filmagem de Pandora and the Flying Dutchman, em 1950. A escultura dedicada à atriz se tornou uma curiosidade local. Hoje, Tossa combina a herança medieval com turismo balneário e atividades de natureza."
    ]
  },
  {
    "n": 9,
    "id": "cadaques",
    "name": "Cadaqués, Portlligat e Cap de Creus",
    "categories": [
      "costa",
      "cidades"
    ],
    "region": "Alt Empordà",
    "lat": 42.2893,
    "lng": 3.2752,
    "areaNote": "Ponto representativo: centro de Cadaqués",
    "priceTag": "Passeio gratuito · Casa Dalí paga",
    "glance": {
      "stay": "Uma a duas noites",
      "transport": "Carro recomendado",
      "season": "Todo o ano; acessos condicionados na alta temporada",
      "effort": "Percursos expostos ao vento e ao sol no Cap de Creus."
    },
    "km": 170,
    "stays": ["fim-de-semana"],
    "overnight": true,
    "nearby": [
      "cap-de-creus-aiguamolls",
      "figueres",
      "mosteiros"
    ],
    "nearbyNote": { "cap-de-creus-aiguamolls": "Cap de Creus", "mosteiros": "Sant Pere de Rodes" },
    "links": [
      {
        "label": "Visit Cadaqués",
        "url": "https://www.visitcadaques.org/"
      },
      {
        "label": "Museus Dalí",
        "url": "https://www.salvador-dali.org/"
      }
    ],
    "description": [
      "Cadaqués é uma vila costeira de casas brancas, ruas estreitas e pequenas enseadas, situada numa área de geografia acidentada no extremo nordeste da Catalunha. Sua ligação com Salvador Dalí, a proximidade de Portlligat e a paisagem quase lunar do Cap de Creus fazem deste conjunto uma das experiências mais singulares da região. Pela distância e pelo acesso, vale a pena dedicar um dia inteiro ou, melhor ainda, passar uma noite."
    ],
    "cost": [
      {
        "list": [
          "Passear em Cadaqués e explorar muitos pontos costeiros é gratuito.",
          "A Casa-Museu Salvador Dalí em Portlligat exige ingresso.",
          "Casa-Museu de Portlligat: 15,50 € (reduzido 12 €); em julho e agosto, 18,50 € (reduzido 14 €). Só com reserva antecipada.",
          "Atividades no parque natural, passeios de barco e visitas guiadas podem ser pagos.",
          "Estacionamento é limitado e pode ser pago, sobretudo no verão."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar a Casa-Museu de Portlligat com bastante antecedência: a capacidade é limitada.",
          "Confirmar acessos, estacionamento e eventuais restrições sazonais no Cap de Creus.",
          "Em 2026, carros e motos não chegavam ao farol do Cap de Creus de 1/7 a 13/9 (todos os dias, das 9h30 às 21h30) nem em datas marcadas entre 28/3 e 1/11; havia traslado pago desde o Corral d'en Morell. Confira o calendário no site do parque.",
          "Reservar hospedagem na alta temporada.",
          "Verificar condições meteorológicas antes de fazer trilhas expostas ao vento."
        ]
      }
    ],
    "see": [
      "Centro histórico de Cadaqués e igreja de Santa Maria.",
      "Passeio marítimo e baía.",
      "Pequenas praias e enseadas próximas.",
      "Casa-Museu Salvador Dalí em Portlligat.",
      "Paisagem e trilhas do Parque Natural de Cap de Creus.",
      "Far de Cap de Creus e mirantes.",
      "Portlligat e a paisagem que inspirou Dalí.",
      "Passeios de barco, caiaque e atividades náuticas.",
      "Gastronomia local de peixes e frutos do mar.",
      "Caminhadas pela costa, respeitando a sinalização e as condições do tempo."
    ],
    "history": [
      "A posição relativamente isolada de Cadaqués, protegida por uma geografia montanhosa e com acessos historicamente difíceis, ajudou a preservar sua identidade de vila de pescadores. A economia local esteve ligada à pesca, aos vinhedos e ao comércio marítimo. A paisagem e a luz atraíram artistas e intelectuais, sobretudo no século XX.",
      "Salvador Dalí estabeleceu em Portlligat sua casa e ateliê, desenvolvendo ali um ambiente doméstico e criativo muito particular. A casa cresceu ao longo do tempo a partir de pequenas construções de pescadores, sendo adaptada pelo artista e por Gala. A paisagem de Cap de Creus, com rochas erodidas pelo vento e pelo mar, influenciou profundamente o imaginário surrealista de Dalí. O parque natural protege uma das paisagens geológicas mais singulares do Mediterrâneo ocidental."
    ]
  },
  {
    "n": 10,
    "id": "begur",
    "name": "Begur, Calella de Palafrugell, Llafranc e Tamariu",
    "categories": [
      "costa",
      "vilas"
    ],
    "region": "Baix Empordà",
    "lat": 41.9542,
    "lng": 3.2088,
    "areaNote": "Ponto representativo: Begur",
    "priceTag": "Grátis",
    "glance": {
      "stay": "Fim de semana",
      "transport": "Carro fortemente recomendado",
      "season": "Todo o ano; praias no verão",
      "effort": "Caminhos de ronda com desníveis e escadas."
    },
    "km": 131,
    "stays": [
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "peratallada-pals",
      "costa-brava",
      "tossa-de-mar"
    ],
    "links": [
      {
        "label": "Visit Begur",
        "url": "https://visitbegur.cat/"
      },
      {
        "label": "Palafrugell Turisme",
        "url": "https://visitpalafrugell.cat/"
      }
    ],
    "description": [
      "Essa área do Baix Empordà concentra algumas das paisagens costeiras mais características da Costa Brava: pequenas praias, enseadas entre pinheiros, antigos bairros de pescadores e núcleos históricos no interior. Begur funciona como ponto de conexão entre o patrimônio medieval e as praias; Calella de Palafrugell, Llafranc e Tamariu oferecem ambientes costeiros distintos."
    ],
    "cost": [
      {
        "list": [
          "Passeios pelos centros históricos, praias e caminhos costeiros são gratuitos.",
          "Estacionamento, atividades náuticas e passeios de barco podem ser pagos.",
          "No verão, hospedagem e alimentação têm alta demanda."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar hospedagem e atividades náuticas na alta temporada.",
          "Verificar regras de estacionamento e acesso às praias.",
          "No verão (em geral de junho a setembro), a prefeitura de Begur mantém um ônibus de praia entre o centro e Sa Riera, Sa Tuna e Aiguablava, uma alternativa ao estacionamento disputado.",
          "Confirmar condições dos caminhos costeiros antes de fazer percursos longos."
        ]
      }
    ],
    "see": [
      "Castelo de Begur e mirantes sobre a costa.",
      "Centro histórico de Begur e casas de indianos.",
      "Sa Tuna, Aiguablava e Sa Riera.",
      "Calella de Palafrugell e as antigas casas de pescadores.",
      "Port Bo e suas arcadas junto à praia.",
      "Llafranc e o passeio marítimo.",
      "Far de Sant Sebastià e seu mirante.",
      "Tamariu e a enseada.",
      "Camí de Ronda entre localidades, selecionando trechos.",
      "Passeios de barco, caiaque e snorkeling.",
      "Pals e Peratallada como complemento de interior."
    ],
    "history": [
      "O litoral dessa área foi marcado pela pesca, pela navegação de pequena escala e por comunidades que viviam entre o mar e a agricultura do interior. As antigas casas de pescadores de Calella e os pequenos portos naturais lembram uma economia marítima anterior ao turismo de massa. Begur, por sua vez, se desenvolveu em torno do castelo medieval e conserva vestígios de períodos de defesa costeira.",
      "No século XIX, muitos habitantes emigraram para as Américas e alguns voltaram com riqueza, construindo casas de inspiração colonial conhecidas como casas de indianos. Estas construções são uma das marcas arquitetônicas de Begur. A partir do século XX, as praias e enseadas se tornaram destinos de férias, mas a escala dos antigos núcleos costeiros continua sendo parte essencial do seu encanto."
    ]
  },
  {
    "n": 11,
    "id": "besalu",
    "name": "Besalú",
    "categories": [
      "vilas"
    ],
    "region": "Garrotxa",
    "lat": 42.1993,
    "lng": 2.7012,
    "areaNote": "Ponto representativo: ponte medieval",
    "priceTag": "Passeio gratuito",
    "glance": {
      "stay": "2–3 h na vila; com a viagem, um dia",
      "transport": "Há ônibus direto, com poucos horários; de carro há mais liberdade",
      "season": "Todo o ano"
    },
    "km": 132,
    "stays": ["dia"],
    "nearby": [
      "garrotxa",
      "girona",
      "figueres"
    ],
    "links": [
      {
        "label": "Ajuntament de Besalú",
        "url": "https://besalu.cat/"
      }
    ],
    "description": [
      "Besalú é uma das vilas medievais mais bem preservadas da Catalunha. A entrada pela ponte fortificada sobre o rio Fluvià é uma das imagens mais reconhecíveis do patrimônio medieval catalão. O centro histórico conserva igrejas, ruas de pedra, vestígios da comunidade judaica e um conjunto urbano que merece ser percorrido sem pressa."
    ],
    "cost": [
      {
        "list": [
          "Passear pela vila e atravessar a ponte é gratuito.",
          "Museus, visitas guiadas e espaços patrimoniais específicos podem ter entrada paga.",
          "O mikvé só se visita com guia do posto de turismo, em visita paga: cerca de 2,25 € (folheto municipal sem data; confirme preço e horário).",
          "O estacionamento pode ser pago nas zonas mais próximas do centro."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para visitar a vila.",
          "Reservar visitas guiadas se quiser compreender em profundidade o legado judaico e medieval.",
          "Confirmar horários do mikvé e dos espaços museológicos."
        ]
      }
    ],
    "see": [
      "Pont Vell, ponte medieval fortificada.",
      "Portal de entrada e torres da ponte.",
      "Plaça Major e ruas do centro histórico.",
      "Antigo bairro judaico.",
      "Mikvé, banho ritual judaico medieval, sujeito a condições de visita.",
      "Igreja de Sant Pere.",
      "Igreja de Sant Vicenç.",
      "Restos do castelo e do recinto medieval.",
      "Passeios junto ao rio Fluvià.",
      "Pequenas lojas de artesanato e produtos locais."
    ],
    "history": [
      "Besalú foi um importante centro político na Alta Idade Média e chegou a ser sede de um condado independente. Sua posição, junto ao rio e em rotas que ligavam o interior à costa e aos Pireneus, favoreceu o comércio e o desenvolvimento urbano. A ponte fortificada, cuja configuração atual é medieval, controlava a passagem sobre o Fluvià e servia ao mesmo tempo como infraestrutura e defesa.",
      "A vila abrigou uma comunidade judaica com presença documentada durante a Idade Média. O mikvé, associado ao ritual de purificação judaico, é um testemunho raro desse passado. O bairro judaico foi isolado em 1415 e, cerca de vinte anos depois, já não havia judeus na vila, antes mesmo da expulsão de 1492. Besalú conserva uma imagem urbana muito coerente, mas deve ser interpretada como um povoado vivo, com sucessivas transformações ao longo dos séculos, e não como um cenário congelado no tempo."
    ]
  },
  {
    "n": 12,
    "id": "peratallada-pals",
    "name": "Peratallada e Pals",
    "categories": [
      "vilas"
    ],
    "region": "Baix Empordà",
    "lat": 41.9778,
    "lng": 3.0899,
    "areaNote": "Ponto representativo: Peratallada",
    "priceTag": "Passeio gratuito",
    "glance": {
      "stay": "3–4 h nas duas vilas; com a viagem, um dia",
      "transport": "Carro recomendado",
      "season": "Todo o ano"
    },
    "km": 135,
    "stays": ["dia"],
    "nearby": [
      "begur",
      "costa-brava",
      "girona"
    ],
    "links": [
      {
        "label": "Visit Pals",
        "url": "https://www.visitpals.com/"
      },
      {
        "label": "Ajuntament de Forallac (Peratallada)",
        "url": "https://forallac.cat/"
      }
    ],
    "description": [
      "Peratallada e Pals são dois dos vilarejos medievais mais conhecidos do Empordà. Ficam relativamente próximos e podem ser visitados no mesmo dia, especialmente de carro. Peratallada se destaca pelas ruas escavadas na pedra, muralhas e castelo; Pals combina um núcleo histórico elevado, torres, mirantes e vistas sobre a planície."
    ],
    "cost": [
      {
        "list": [
          "Passear pelas duas localidades é gratuito.",
          "Museus, visitas guiadas e experiências gastronômicas são pagos.",
          "Estacionamento pode ser pago ou sujeito a regras sazonais."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para passear.",
          "Reservar restaurantes e hospedagem em fins de semana e alta temporada.",
          "Confirmar se existem visitas guiadas ou monumentos com horários específicos."
        ]
      }
    ],
    "see": [
      "Ruas de pedra e passagens estreitas.",
      "Plaça de les Voltes.",
      "Castelo e recinto fortificado, observando as partes acessíveis ao público.",
      "Torre de l'Homenatge.",
      "Portais, fossos e marcas de escavação na rocha.",
      "Lojas de artesanato e pequenas praças.",
      "Torre de les Hores.",
      "Recinte gòtic e ruas do núcleo antigo.",
      "Igreja de Sant Pere.",
      "Mirador Josep Pla e vistas sobre a planície do Empordà.",
      "Arcos, casas de pedra e antigas muralhas.",
      "Arrozais e paisagem agrícola ao redor, quando acessíveis."
    ],
    "seeGroups": [
      {
        "title": "Peratallada",
        "items": [
          "Ruas de pedra e passagens estreitas.",
          "Plaça de les Voltes.",
          "Castelo e recinto fortificado, observando as partes acessíveis ao público.",
          "Torre de l'Homenatge.",
          "Portais, fossos e marcas de escavação na rocha.",
          "Lojas de artesanato e pequenas praças."
        ]
      },
      {
        "title": "Pals",
        "items": [
          "Torre de les Hores.",
          "Recinte gòtic e ruas do núcleo antigo.",
          "Igreja de Sant Pere.",
          "Mirador Josep Pla e vistas sobre a planície do Empordà.",
          "Arcos, casas de pedra e antigas muralhas.",
          "Arrozais e paisagem agrícola ao redor, quando acessíveis."
        ]
      }
    ],
    "history": [
      "Peratallada deve seu nome à pedra talhada, elemento que caracteriza as ruas, fossos e estruturas defensivas do núcleo antigo. A vila cresceu em torno do castelo e do sistema de muralhas, que protegiam a população e controlavam os acessos. A arquitetura preservada permite compreender como se organizava um pequeno povoado senhorial medieval.",
      "Pals ocupa uma posição elevada sobre a planície do Empordà. Sua torre românica, conhecida como Torre de les Hores, é um dos elementos mais antigos e reconhecíveis do conjunto. A vila foi marcada por períodos de declínio e recuperação, e a conservação do centro histórico se tornou um elemento central da sua identidade contemporânea. A paisagem agrícola do entorno, incluindo os arrozais, lembra que esses vilarejos não eram apenas centros defensivos: estavam integrados numa economia rural."
    ]
  },
  {
    "n": 13,
    "id": "rupit",
    "name": "Rupit i Pruit e Salt de Sallent",
    "categories": [
      "vilas",
      "natureza"
    ],
    "region": "Osona",
    "lat": 42.0243,
    "lng": 2.4654,
    "areaNote": "Ponto representativo: Rupit",
    "priceTag": "Passeio gratuito",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Carro fortemente recomendado",
      "season": "Todo o ano",
      "effort": "Trilha até a cascata junto a escarpas. Verifique as condições e a vazão antes de sair."
    },
    "km": 106,
    "stays": [
      "dia"
    ],
    "nearby": [
      "garrotxa",
      "besalu",
      "girona"
    ],
    "links": [
      {
        "label": "Ajuntament de Rupit i Pruit",
        "url": "https://www.rupitpruit.cat/"
      }
    ],
    "description": [
      "Rupit é um pequeno povoado de pedra situado na região de Collsacabra, rodeado por florestas, escarpas e paisagens rurais. A ponte suspensa, as ruas empedradas e a proximidade da cascata Salt de Sallent fazem dele uma escapada especialmente interessante para quem gosta de vilarejos históricos e caminhadas."
    ],
    "cost": [
      {
        "list": [
          "Passear pelo centro é gratuito.",
          "Alguns estacionamentos são organizados e pagos.",
          "Trilhas podem ser gratuitas, mas exigem equipamento e preparação adequados.",
          "Visitas guiadas e atividades de aventura têm custos próprios."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Verificar estacionamento e condições de acesso, especialmente em fins de semana.",
          "Consultar a previsão do tempo e o estado das trilhas antes de caminhar até a cascata.",
          "Não se aproximar de zonas de precipício ou margens escorregadias."
        ]
      }
    ],
    "see": [
      "Ponte suspensa de Rupit.",
      "Ruas empedradas e casas de pedra.",
      "Plaça Major e igreja de Sant Miquel.",
      "Restos do castelo e mirantes.",
      "Percurso até o Salt de Sallent.",
      "Mirantes sobre o vale e as falésias de Collsacabra.",
      "Trilhas rurais e percursos circulares, de acordo com a condição física.",
      "Pruit e a paisagem rural do entorno."
    ],
    "history": [
      "Rupit se desenvolveu num território de montanha onde a agricultura, a criação de gado e a exploração florestal moldaram a vida cotidiana. O núcleo de pedra conserva uma imagem de povoado rural histórico, com ruas estreitas adaptadas ao relevo. O castelo medieval, hoje em ruínas, lembra a função defensiva e senhorial do local.",
      "A ponte suspensa se tornou um dos símbolos da vila, mas a paisagem do entorno é igualmente importante. O Collsacabra é uma região de planaltos, falésias e vales profundos, moldada por processos geológicos e pela ocupação rural. O Salt de Sallent é uma das cascatas mais conhecidas da região, especialmente impressionante após períodos de chuva. A visita deve respeitar as condições naturais, pois o terreno pode ser escorregadio e os mirantes não têm todos proteções equivalentes."
    ]
  },
  {
    "n": 14,
    "id": "montblanc",
    "name": "Montblanc e a Rota do Cister",
    "categories": [
      "vilas",
      "mosteiros"
    ],
    "region": "Conca de Barberà",
    "lat": 41.3762,
    "lng": 1.1621,
    "areaNote": "Ponto representativo: centro de Montblanc",
    "priceTag": "Passeio gratuito · monumentos pagos",
    "glance": {
      "stay": "3 h na vila; com Poblet e a viagem, um dia",
      "transport": "Carro recomendado para combinar com os mosteiros",
      "season": "Todo o ano"
    },
    "km": 114,
    "stays": ["dia"],
    "nearby": [
      "mosteiros",
      "tarragona",
      "tradicoes"
    ],
    "nearbyNote": { "mosteiros": "Poblet e Santes Creus" },
    "links": [
      {
        "label": "Montblanc Medieval",
        "url": "https://www.montblancmedieval.cat/"
      },
      {
        "label": "La Ruta del Cister",
        "url": "https://www.larutadelcister.info/"
      }
    ],
    "description": [
      "Montblanc é uma vila medieval murada na província de Tarragona, conhecida pelas muralhas, torres, portas e pela ligação com a lenda de Sant Jordi. É também uma boa base para explorar o patrimônio cisterciense da região, incluindo o Mosteiro de Poblet e, num roteiro mais amplo, Santes Creus."
    ],
    "cost": [
      {
        "list": [
          "Passear pelo centro histórico e observar as muralhas é gratuito.",
          "Visitas às muralhas, museus, visitas guiadas e mosteiros têm ingressos próprios.",
          "Transporte e hospedagem dependem da rota escolhida."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar visitas guiadas às muralhas e monumentos quando disponíveis.",
          "Confirmar horários e regras de visita dos mosteiros.",
          "Durante a Setmana Medieval de Sant Jordi, reservar hospedagem e consultar o programa."
        ]
      }
    ],
    "see": [
      "Muralhas medievais e torres.",
      "Portals históricos.",
      "Igreja de Santa Maria la Major.",
      "Plaça Major e ruas do centro.",
      "Antigo bairro judeu.",
      "Museu Comarcal de la Conca de Barberà.",
      "Ponte medieval e espaços junto ao rio Francolí.",
      "Setmana Medieval de Sant Jordi, se coincidir com a visita.",
      "Mosteiro de Poblet.",
      "Mosteiro de Santes Creus, como extensão regional."
    ],
    "history": [
      "Montblanc se consolidou na Idade Média como centro administrativo e comercial da Conca de Barberà. A construção das muralhas, sobretudo no século XIV, acompanhou a importância estratégica e econômica da vila. O recinto fortificado é um dos conjuntos medievais mais relevantes da Catalunha e conserva portas e torres que permitem imaginar a escala do povoado histórico.",
      "A localidade está associada à lenda de Sant Jordi, segundo a qual o cavaleiro teria derrotado um dragão para salvar uma princesa. A tradição se tornou parte da identidade cultural da vila e é celebrada anualmente na Setmana Medieval. A proximidade dos mosteiros cistercienses acrescenta outra dimensão histórica: a expansão da ordem cisterciense marcou profundamente a organização agrícola, espiritual e econômica desta região durante a Idade Média."
    ]
  },
  {
    "n": 15,
    "id": "la-molina-masella",
    "name": "La Molina e Masella — domínio Alp 2500",
    "categories": [
      "inverno",
      "natureza"
    ],
    "region": "Cerdanya",
    "lat": 42.3367,
    "lng": 1.9403,
    "areaNote": "Ponto representativo: base da estação de esqui de La Molina",
    "priceTag": "Passe de esqui e aluguel pagos",
    "glance": {
      "stay": "Dia inteiro ou fim de semana",
      "transport": "Carro recomendado",
      "season": "Neve no inverno; montanha no resto do ano",
      "effort": "Esporte de montanha. Verifique neve, meteorologia e estradas."
    },
    "km": 148,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "nearby": [
      "vall-de-nuria",
      "vallter-port-del-comte",
      "la-patum"
    ],
    "nearbyNote": { "vallter-port-del-comte": "Vallter" },
    "links": [
      {
        "label": "La Molina",
        "url": "https://www.lamolina.cat/"
      },
      {
        "label": "Masella",
        "url": "https://www.masella.com/"
      }
    ],
    "description": [
      "La Molina e Masella são duas estações de esqui vizinhas na Cerdanya, ligadas pelo domínio Alp 2500. La Molina é uma das estações históricas do esqui catalão e tem uma oferta diversificada para famílias e iniciantes; Masella é conhecida pela extensão da área esquiável e pela orientação de algumas pistas. A experiência não se limita ao esqui: há atividades de neve e opções de montanha em outras épocas do ano."
    ],
    "cost": [
      {
        "list": [
          "Passe de esqui (forfait), aluguel de equipamento, aulas e estacionamento são pagos.",
          "Os preços variam por data, idade, duração e compra antecipada.",
          "Atividades não relacionadas ao esqui podem ter tarifas próprias.",
          "Hospedagem e alimentação variam conforme a época."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Comprar o passe de esqui e reservar aulas e equipamento antecipadamente em fins de semana e férias escolares.",
          "Verificar quais pistas e meios de elevação estão abertos.",
          "Confirmar condições de neve e meteorologia no próprio dia.",
          "Consultar separadamente La Molina e Masella, pois são operadores diferentes."
        ]
      }
    ],
    "see": [
      "Esqui alpino e snowboard.",
      "Aulas para iniciantes e crianças.",
      "Áreas de aprendizagem e pistas fáceis.",
      "Trenós e atividades familiares, quando disponíveis.",
      "Passeios com raquetes de neve e percursos de montanha autorizados.",
      "Mirantes e paisagem da Cerdanya.",
      "Atividades de verão, como caminhadas, bicicleta e teleférico quando em funcionamento.",
      "Combinar a visita com Puigcerdà e vilarejos da Cerdanya."
    ],
    "history": [
      "La Molina é reconhecida como uma das estações pioneiras do esqui na Espanha e tem uma longa tradição de esportes de inverno. O desenvolvimento da estação acompanhou a expansão do turismo de montanha e das infraestruturas ferroviárias e rodoviárias na Cerdanya. A ligação com Masella através do domínio Alp 2500 criou uma das maiores áreas de esqui dos Pireneus orientais.",
      "A Cerdanya é um vale de altitude com uma identidade cultural e paisagística própria, marcado pela proximidade da fronteira francesa e pela presença de vilarejos agrícolas, igrejas românicas e arquitetura de montanha. No verão, a região continua sendo um destino de natureza, caminhadas e ciclismo, por isso a estação não deve ser apresentada exclusivamente como destino de neve."
    ]
  },
  {
    "n": 16,
    "id": "vall-de-nuria",
    "name": "Vall de Núria",
    "categories": [
      "inverno",
      "natureza"
    ],
    "region": "Ripollès",
    "lat": 42.3972,
    "lng": 2.1534,
    "areaNote": "Ponto representativo: santuário",
    "priceTag": "Trem de cremalheira pago",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem até Ribes de Freser e trem de cremalheira",
      "season": "Todo o ano, com atividades sazonais",
      "effort": "Alta montanha. Verifique meteorologia, abertura e equipamento."
    },
    "stays": [
      "dia"
    ],
    "nearby": [
      "la-molina-masella",
      "vallter-port-del-comte",
      "garrotxa"
    ],
    "nearbyNote": { "vallter-port-del-comte": "Vallter" },
    "links": [
      {
        "label": "Vall de Núria",
        "url": "https://www.valldenuria.cat/"
      }
    ],
    "description": [
      "Vall de Núria é um vale de alta montanha nos Pireneus orientais, conhecido pelo santuário, pelo lago e pelo acesso por trem de cremalheira a partir de Ribes de Freser. A ausência de acesso rodoviário direto ao núcleo principal torna a chegada parte central da experiência. É especialmente interessante para quem quer viver um ambiente de montanha e neve sem necessariamente esquiar."
    ],
    "cost": [
      {
        "list": [
          "O trem de cremalheira é pago.",
          "Atividades de neve, aluguel de equipamento, teleférico e experiências adicionais têm custos próprios.",
          "Algumas trilhas são gratuitas.",
          "Hospedagem no vale e refeições têm preços próprios."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Comprar passagens do trem de cremalheira antecipadamente em períodos de grande demanda.",
          "Verificar horários e conexões em Ribes de Freser.",
          "Confirmar atividades sazonais e condições meteorológicas.",
          "Para pernoitar no vale, reservar hospedagem com antecedência."
        ]
      }
    ],
    "see": [
      "Viagem no trem de cremalheira.",
      "Santuari de la Mare de Déu de Núria.",
      "Lago e paisagem ao redor.",
      "Caminhadas de diferentes níveis, conforme a estação e as condições.",
      "Atividades de neve, como trenós e raquetes, quando disponíveis.",
      "Esqui numa escala menor do que a das grandes estações.",
      "Mirantes e percursos de montanha.",
      "Centro de interpretação e espaços ligados à história do vale.",
      "Observação da paisagem e fotografia."
    ],
    "history": [
      "O vale de Núria foi durante séculos um espaço de pastoreio e circulação de montanha, associado a caminhos transpirenaicos e à vida rural de altitude. O santuário se tornou um importante centro de devoção mariana. A tradição local liga a imagem da Virgem a São Gil, que teria vivido no vale no início da Idade Média, embora a narrativa pertença ao universo da tradição religiosa.",
      "A construção da ferrovia de cremalheira, inaugurada em 1931, transformou o acesso ao vale e permitiu desenvolver o turismo de montanha sem abrir uma estrada convencional até o núcleo do santuário. A experiência atual mantém essa singularidade: a chegada é feita por uma linha ferroviária que sobe progressivamente até o vale, oferecendo vistas sobre os Pireneus. Núria é ao mesmo tempo destino espiritual, natural e recreativo."
    ]
  },
  {
    "n": 17,
    "id": "vallter-port-del-comte",
    "name": "Vallter 2000 e Port del Comte",
    "categories": [
      "inverno",
      "natureza"
    ],
    "region": "Ripollès e Solsonès",
    "lat": 42.4246,
    "lng": 2.2561,
    "areaNote": "Ponto representativo: Vallter 2000. Port del Comte fica no Solsonès, em outra zona",
    "priceTag": "Forfait pago",
    "glance": {
      "stay": "Fim de semana",
      "transport": "Carro fortemente recomendado",
      "season": "Neve no inverno, conforme as condições",
      "effort": "Esporte de montanha. Verifique neve, meteorologia e estradas."
    },
    "km": 151,
    "stays": [
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "vall-de-nuria",
      "la-molina-masella",
      "garrotxa"
    ],
    "links": [
      {
        "label": "Vallter",
        "url": "https://www.vallter.cat/"
      },
      {
        "label": "Port del Comte",
        "url": "https://portdelcomte.net/"
      }
    ],
    "description": [
      "Vallter 2000, no Ripollès, é uma estação de montanha situada num circo de origem glacial, rodeada por picos elevados. Port del Comte, no Solsonès, oferece uma alternativa de esqui no Pré-Pireneu, com perfil familiar. Ambas devem ser apresentadas como opções cuja experiência depende muito das condições de neve e do funcionamento sazonal."
    ],
    "cost": [
      {
        "list": [
          "Passe de esqui (forfait), aulas, aluguel de equipamento e serviços de neve são pagos.",
          "Preços e abertura variam com a temporada.",
          "Caminhadas fora da época de esqui podem ser gratuitas, mas exigem preparação e avaliação das condições."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar sempre os sites oficiais antes de partir.",
          "Confirmar abertura de pistas, meios de elevação, estradas e serviços.",
          "Reservar aulas e equipamento em datas de maior demanda.",
          "Não presumir que há neve ou que a estação está aberta apenas por ser inverno."
        ]
      }
    ],
    "see": [
      "Esqui e snowboard.",
      "Paisagem do circo glacial de Morens-Ulldeter.",
      "Percursos de montanha autorizados.",
      "Mirantes sobre os Pireneus orientais.",
      "Setcases e o vale de Camprodon como complemento.",
      "Esqui e snowboard.",
      "Áreas de iniciação e pistas para diferentes níveis.",
      "Atividades familiares na neve, quando disponíveis.",
      "Caminhadas e natureza no Pré-Pireneu.",
      "Visita à região de Solsona."
    ],
    "seeGroups": [
      {
        "title": "Vallter 2000",
        "items": [
          "Esqui e snowboard.",
          "Paisagem do circo glacial de Morens-Ulldeter.",
          "Percursos de montanha autorizados.",
          "Mirantes sobre os Pireneus orientais.",
          "Setcases e o vale de Camprodon como complemento."
        ]
      },
      {
        "title": "Port del Comte",
        "items": [
          "Esqui e snowboard.",
          "Áreas de iniciação e pistas para diferentes níveis.",
          "Atividades familiares na neve, quando disponíveis.",
          "Caminhadas e natureza no Pré-Pireneu.",
          "Visita à região de Solsona."
        ]
      }
    ],
    "history": [
      "As estações de esqui catalãs se desenvolveram sobretudo no século XX, acompanhando o crescimento do turismo de inverno e a melhoria das estradas e infraestruturas de montanha. Vallter ocupa uma posição geográfica singular, junto ao circo glacial de Ulldeter, numa das zonas mais orientais dos Pireneus. Port del Comte se situa numa área de transição entre o Pré-Pireneu e as montanhas interiores, com uma paisagem distinta das zonas mais altas da cordilheira.",
      "A neve e o esqui são apenas uma parte da identidade destas regiões. Os vales próximos conservam vilarejos, igrejas românicas, tradições pastoris e uma cultura de montanha que pode ser explorada também fora do inverno."
    ]
  },
  {
    "n": 18,
    "id": "garrotxa",
    "name": "Parque Natural da Zona Vulcânica da Garrotxa",
    "categories": [
      "natureza"
    ],
    "region": "Garrotxa",
    "lat": 42.1506,
    "lng": 2.5109,
    "areaNote": "Ponto representativo: Fageda d'en Jordà",
    "priceTag": "Percursos gratuitos",
    "glance": {
      "stay": "Dia inteiro ou fim de semana",
      "transport": "Carro recomendado",
      "season": "Todo o ano",
      "effort": "Percursos de esforço variável. Siga os itinerários sinalizados."
    },
    "km": 116,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "nearby": [
      "besalu",
      "rupit",
      "girona"
    ],
    "links": [
      {
        "label": "Parque Natural da Garrotxa",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/garrotxa/"
      }
    ],
    "description": [
      "A Garrotxa apresenta uma das paisagens vulcânicas mais singulares da Península Ibérica. O parque protege cones vulcânicos, antigos fluxos de lava, florestas e pequenas localidades históricas. A Fageda d'en Jordà, o vulcão Croscat e a cratera de Santa Margarida são alguns dos pontos mais conhecidos."
    ],
    "cost": [
      {
        "list": [
          "Muitas trilhas são gratuitas.",
          "Estacionamentos e centros de informação podem ter regras e tarifas específicas.",
          "Visitas guiadas, atividades de aventura e passeios de balão são pagos.",
          "Algumas zonas têm restrições de acesso para proteger os ecossistemas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar os acessos e estacionamentos oficiais antes de visitar.",
          "Reservar atividades guiadas ou passeios de balão.",
          "Verificar regras de conservação, especialmente em períodos de maior movimento.",
          "Usar calçado adequado e permanecer nos caminhos sinalizados."
        ]
      }
    ],
    "see": [
      "Fageda d'en Jordà, floresta de faias sobre terreno vulcânico.",
      "Vulcão Croscat e cortes geológicos interpretativos.",
      "Cratera de Santa Margarida e ermida no interior.",
      "Vulcão Montsacopa, junto a Olot.",
      "Trilhas entre vulcões e florestas.",
      "Olot e seu patrimônio urbano.",
      "Santa Pau, vilarejo medieval e gastronomia local.",
      "Castellfollit de la Roca, povoado sobre uma falésia basáltica.",
      "Passeios de bicicleta e atividades guiadas.",
      "Passeios de balão, com operadores certificados."
    ],
    "history": [
      "A paisagem da Garrotxa foi formada por episódios de atividade vulcânica ao longo de milhares de anos. Os cones, crateras e derrames de lava foram progressivamente cobertos por vegetação, criando uma paisagem que hoje pode parecer uma floresta comum, mas cuja origem geológica é extraordinária. A região é considerada uma das áreas vulcânicas mais importantes da Península Ibérica.",
      "A relação entre a geologia e a ocupação humana é visível em várias localidades. A pedra basáltica foi utilizada na construção e a fertilidade dos solos vulcânicos favoreceu a agricultura. A Fageda d'en Jordà é especialmente singular por crescer sobre um antigo derrame de lava, criando um ambiente florestal muito diferente do esperado numa região mediterrânea. O parque natural foi criado para proteger estes valores geológicos, ecológicos e paisagísticos."
    ]
  },
  {
    "n": 19,
    "id": "cap-de-creus-aiguamolls",
    "name": "Cap de Creus e Aiguamolls de l'Empordà",
    "categories": [
      "natureza",
      "costa"
    ],
    "region": "Alt Empordà",
    "lat": 42.3189,
    "lng": 3.3159,
    "areaNote": "Ponto representativo: farol do Cap de Creus. Os Aiguamolls ficam na baía de Roses",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "stay": "Meio dia em cada um, em dias diferentes",
      "transport": "Carro recomendado",
      "season": "Todo o ano; acessos condicionados na alta temporada",
      "effort": "Terreno exposto. Atenção ao vento, ao calor e à água."
    },
    "km": 178,
    "stays": ["fim-de-semana"],
    "nearby": [
      "cadaques",
      "figueres",
      "mosteiros"
    ],
    "links": [
      {
        "label": "Parque Natural do Cap de Creus",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/cap-creus/"
      },
      {
        "label": "Parque Natural dels Aiguamolls de l'Empordà",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/aiguamolls-emporda/"
      }
    ],
    "description": [
      "Cap de Creus e Aiguamolls de l'Empordà são dois espaços naturais distintos no Alt Empordà. Cap de Creus protege uma paisagem costeira rochosa, marcada pelo vento e pela erosão; Aiguamolls de l'Empordà é uma zona úmida de grande importância para aves migratórias e observação de fauna. Ambos podem complementar uma visita a Cadaqués, Roses ou Figueres."
    ],
    "cost": [
      {
        "list": [
          "Trilhas e mirantes são geralmente gratuitos.",
          "Centros de interpretação, visitas guiadas e passeios de barco podem ter custos próprios.",
          "Estacionamento e acessos podem estar sujeitos a restrições sazonais."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Verificar acessos, avisos de vento e restrições ambientais.",
          "Reservar visitas guiadas ou atividades de observação de aves quando necessário.",
          "Respeitar períodos de nidificação e zonas de proteção.",
          "Confirmar se determinados acessos rodoviários têm restrições na alta temporada.",
          "Em 2026, carros e motos não chegavam ao farol do Cap de Creus de 1/7 a 13/9 (todos os dias, das 9h30 às 21h30) nem em datas marcadas entre 28/3 e 1/11; havia traslado pago desde o Corral d'en Morell, em Cadaqués. Confira o calendário no site do parque."
        ]
      }
    ],
    "see": [
      "Far de Cap de Creus.",
      "Trilhas costeiras e formações rochosas.",
      "Enseadas e mirantes.",
      "Percursos a partir de Cadaqués e Portlligat.",
      "Observação da geologia e da vegetação adaptada ao vento.",
      "Trilhas e observatórios de aves.",
      "Lagoas, prados úmidos e canais.",
      "Observação de aves migratórias, incluindo espécies aquáticas.",
      "Centros de informação e itinerários interpretativos.",
      "Fotografia de natureza, com distância e respeito pela fauna."
    ],
    "seeGroups": [
      {
        "title": "Cap de Creus",
        "items": [
          "Far de Cap de Creus.",
          "Trilhas costeiras e formações rochosas.",
          "Enseadas e mirantes.",
          "Percursos a partir de Cadaqués e Portlligat.",
          "Observação da geologia e da vegetação adaptada ao vento."
        ]
      },
      {
        "title": "Aiguamolls de l'Empordà",
        "items": [
          "Trilhas e observatórios de aves.",
          "Lagoas, prados úmidos e canais.",
          "Observação de aves migratórias, incluindo espécies aquáticas.",
          "Centros de informação e itinerários interpretativos.",
          "Fotografia de natureza, com distância e respeito pela fauna."
        ]
      }
    ],
    "history": [
      "Cap de Creus é um dos extremos orientais da Península Ibérica e apresenta uma geologia muito antiga, profundamente esculpida pela erosão do mar e da tramontana, o vento forte característico da região. As rochas deformadas e as formas incomuns da costa inspiraram artistas e contribuíram para a imagem quase surreal da paisagem.",
      "Aiguamolls de l'Empordà é uma zona úmida que sobreviveu a grandes transformações agrícolas e urbanísticas. A proteção do parque foi importante para conservar habitats de aves e outros animais. A região demonstra que a Costa Brava não é apenas praia: inclui ecossistemas frágeis, paisagens abertas e uma biodiversidade que merece uma visita própria."
    ]
  },
  {
    "n": 20,
    "id": "mosteiros",
    "name": "Mosteiros: Poblet, Santes Creus e Sant Pere de Rodes",
    "categories": [
      "mosteiros"
    ],
    "region": "Rota do Cister e Alt Empordà",
    "lat": 41.3811,
    "lng": 1.0825,
    "areaNote": "Ponto representativo: Poblet. Sant Pere de Rodes fica no Alt Empordà, no extremo oposto",
    "priceTag": "Ingressos pagos",
    "glance": {
      "stay": "Dia inteiro, por zona",
      "transport": "Carro recomendado",
      "season": "Todo o ano"
    },
    "km": 122,
    "stays": [
      "dia"
    ],
    "nearby": [
      "montblanc",
      "tarragona",
      "cadaques"
    ],
    "links": [
      {
        "label": "Mosteiro de Poblet",
        "url": "https://www.poblet.cat/"
      },
      {
        "label": "La Ruta del Cister",
        "url": "https://www.larutadelcister.info/"
      },
      {
        "label": "Patrimoni Cultural",
        "url": "https://patrimoni.gencat.cat/"
      }
    ],
    "description": [
      "A Catalunha conserva importantes conjuntos monásticos medievais. Poblet e Santes Creus fazem parte da tradição cisterciense e estão ligados à expansão agrícola, espiritual e política da Idade Média. Sant Pere de Rodes, no Alt Empordà, ocupa uma localização extraordinária na serra de Verdera, com vistas sobre o Cap de Creus e o mar."
    ],
    "cost": [
      {
        "list": [
          "Os mosteiros têm ingressos e modalidades de visita.",
          "Visitas guiadas podem ter custo adicional.",
          "O acesso exterior e os percursos na paisagem do entorno podem ser gratuitos, conforme as regras locais."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Confirmar horários e comprar ingressos nos sites oficiais.",
          "Reservar visitas guiadas quando disponíveis.",
          "Verificar regras de vestimenta, fotografia e acesso a espaços religiosos.",
          "Para Sant Pere de Rodes, considerar o acesso rodoviário e as condições meteorológicas."
        ]
      }
    ],
    "see": [
      "Igreja e claustro.",
      "Dependências monásticas.",
      "Panteão real e ligação à monarquia da Coroa de Aragão.",
      "Arquitetura cisterciense e organização do mosteiro.",
      "Igreja e claustro de Santes Creus.",
      "Túmulos reais.",
      "Sala capitular e espaços monásticos.",
      "Relação com a paisagem agrícola do Alt Camp.",
      "Igreja românica.",
      "Claustro e dependências monásticas.",
      "Estruturas defensivas e ruínas ao redor.",
      "Mirantes sobre Port de la Selva e Cap de Creus.",
      "Trilhas na serra de Verdera."
    ],
    "seeGroups": [
      {
        "title": "Poblet",
        "items": [
          "Igreja e claustro.",
          "Dependências monásticas.",
          "Panteão real e ligação à monarquia da Coroa de Aragão.",
          "Arquitetura cisterciense e organização do mosteiro."
        ]
      },
      {
        "title": "Santes Creus",
        "items": [
          "Igreja e claustro de Santes Creus.",
          "Túmulos reais.",
          "Sala capitular e espaços monásticos.",
          "Relação com a paisagem agrícola do Alt Camp."
        ]
      },
      {
        "title": "Sant Pere de Rodes",
        "items": [
          "Igreja românica.",
          "Claustro e dependências monásticas.",
          "Estruturas defensivas e ruínas ao redor.",
          "Mirantes sobre Port de la Selva e Cap de Creus.",
          "Trilhas na serra de Verdera."
        ]
      }
    ],
    "history": [
      "A ordem cisterciense teve um papel decisivo na expansão monástica e agrícola da Catalunha medieval. Poblet e Santes Creus foram centros religiosos, econômicos e políticos, com extensas propriedades e ligações à nobreza e à monarquia. Poblet se tornou panteão de reis da Coroa de Aragão, o que reforça sua importância histórica.",
      "Sant Pere de Rodes representa uma tradição monástica diferente, de origem mais antiga e ligada à expansão do românico. A localização, isolada e elevada, permitia controlar visualmente uma vasta área costeira e interior. O mosteiro teve grande influência religiosa e econômica na região, mas entrou em declínio ao longo da época moderna. Hoje, os três conjuntos permitem compreender diferentes dimensões do monaquismo, da arquitetura e do poder medieval na Catalunha."
    ]
  },
  {
    "n": 21,
    "id": "la-merce",
    "name": "La Mercè — Barcelona (setembro)",
    "categories": [
      "festas"
    ],
    "region": "Barcelona",
    "lat": 41.3828,
    "lng": 2.177,
    "areaNote": "Ponto representativo: Plaça Sant Jaume",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "transport": "Transporte público",
      "season": "Setembro, em torno do dia 24"
    },
    "nearby": [
      "festa-major-gracia",
      "tradicoes",
      "santa-tecla"
    ],
    "links": [
      {
        "label": "La Mercè, programa oficial",
        "url": "https://www.barcelona.cat/lamerce/"
      }
    ],
    "description": [
      "La Mercè é a festa maior de Barcelona, celebrada em torno de 24 de setembro, dia de Nossa Senhora da Mercè, padroeira da cidade. Durante vários dias, praças e ruas recebem atividades de cultura popular, concertos, espetáculos, cortejos, castellers, gigantes, correfocs e fogos de artifício."
    ],
    "cost": [
      {
        "list": [
          "Grande parte das atividades de rua é gratuita.",
          "Alguns concertos, espetáculos ou espaços especiais podem exigir ingresso.",
          "Transportes e alimentação são custos adicionais."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A maioria das atividades públicas não exige reserva.",
          "Consultar o programa oficial anual para horários, locais e atividades com capacidade limitada.",
          "Planejar deslocamentos: várias ruas e praças ficam com acesso restrito."
        ]
      }
    ],
    "see": [
      "Seguici inaugural e cortejos de cultura popular.",
      "Gegants e capgrossos.",
      "Castellers.",
      "Correfoc, com grupos de diabos, fogo e percussão.",
      "Concertos e espetáculos gratuitos.",
      "Projeções e instalações artísticas, conforme o programa.",
      "Piromusical ou espetáculo de fogos de artifício, quando programado.",
      "Atividades familiares e cultura popular nos bairros."
    ],
    "history": [
      "A festa está ligada ao culto de Nossa Senhora da Mercè, cuja devoção se consolidou em Barcelona ao longo da época moderna. A tradição associa a Virgem à proteção da cidade, e a celebração se tornou progressivamente a grande festa cívica de Barcelona. A festa contemporânea reúne tradições antigas e programação cultural moderna, transformando o espaço público num palco coletivo.",
      "Os cortejos de gigantes e figuras populares, os castellers e os correfocs representam diferentes formas de cultura comunitária. O correfoc, em particular, combina fogo, música e participação pública, exigindo atenção às recomendações de segurança. La Mercè é uma excelente oportunidade para observar tradições que também aparecem em outras festas maiores da Catalunha."
    ]
  },
  {
    "n": 22,
    "id": "festa-major-gracia",
    "name": "Festa Major de Gràcia — Barcelona (agosto)",
    "categories": [
      "festas"
    ],
    "region": "Barcelona",
    "lat": 41.4002,
    "lng": 2.1576,
    "areaNote": "Ponto representativo: Plaça de la Vila de Gràcia",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "transport": "Transporte público",
      "season": "Agosto"
    },
    "nearby": [
      "la-merce",
      "sant-joan",
      "tradicoes"
    ],
    "links": [
      {
        "label": "Festa Major de Gràcia",
        "url": "https://festamajordegracia.cat/"
      }
    ],
    "description": [
      "A Festa Major de Gràcia transforma as ruas do bairro de Gràcia numa exposição coletiva de decoração, música e atividades populares. As associações e os moradores trabalham durante meses para decorar as ruas com temas e instalações elaboradas. É uma das festas de bairro mais conhecidas de Barcelona."
    ],
    "cost": [
      {
        "list": [
          "Passear pelas ruas decoradas é gratuito.",
          "Concertos, atividades e consumo em bancas podem ter custos variáveis.",
          "Restaurantes e bares ficam muito concorridos."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para visitar as ruas.",
          "Consultar o mapa e programa oficial para horários e atividades.",
          "Evitar chegar apenas à noite nos dias de maior movimento se quiser observar as decorações com calma."
        ]
      }
    ],
    "see": [
      "Ruas decoradas e instalações temáticas.",
      "Concurso de decoração de ruas.",
      "Concertos e música ao vivo.",
      "Cultura popular, gigantes e atividades comunitárias.",
      "Oficinas e atividades para famílias.",
      "Praças e espaços de encontro do bairro.",
      "Gastronomia e bancas populares, respeitando regras e horários."
    ],
    "history": [
      "Gràcia foi durante muito tempo um povoado separado de Barcelona, com identidade própria e vida comunitária forte. A festa maior se desenvolveu em torno das celebrações religiosas e da organização dos bairros. A tradição de decorar ruas cresceu como expressão de participação dos moradores e se tornou o elemento mais distintivo da festa.",
      "Hoje, as decorações são concebidas e construídas por associações de vizinhos, que competem num concurso e transformam as ruas em cenários temporários. A festa é, por isso, mais do que um evento turístico: é uma manifestação de identidade local, trabalho voluntário e vida de bairro. A popularidade também trouxe desafios de concentração de visitantes, de modo que é importante consultar o programa e respeitar os moradores."
    ]
  },
  {
    "n": 23,
    "id": "sant-jordi",
    "name": "Sant Jordi — 23 de abril",
    "categories": [
      "festas"
    ],
    "region": "Toda a Catalunha",
    "lat": 41.3917,
    "lng": 2.1649,
    "areaNote": "Ponto representativo: Passeig de Gràcia, Barcelona",
    "priceTag": "Grátis",
    "glance": {
      "transport": "Transporte público",
      "season": "23 de abril"
    },
    "nearby": [
      "montblanc",
      "corpus-christi",
      "la-merce"
    ],
    "links": [
      {
        "label": "Sant Jordi em Barcelona",
        "url": "https://www.barcelona.cat/santjordi"
      }
    ],
    "description": [
      "Sant Jordi é uma das celebrações culturais mais queridas da Catalunha. No dia 23 de abril, as ruas se enchem de bancas de livros e rosas, livrarias, autores e atividades culturais. É uma festa de forte identidade catalã, associada à literatura, ao amor e à lenda de Sant Jordi e do dragão."
    ],
    "cost": [
      {
        "list": [
          "Passear e visitar as bancas é gratuito.",
          "Livros e rosas são pagos, com preços variáveis.",
          "Algumas sessões de autógrafos e eventos podem exigir inscrição ou ingresso."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não é necessária reserva para passear.",
          "Consultar a programação de autores e atividades.",
          "As zonas centrais ficam muito movimentadas; planejar horários e deslocamentos."
        ]
      }
    ],
    "see": [
      "Bancas de livros e rosas.",
      "Livrarias e editoras com programação especial.",
      "Sessões de autógrafos e encontros com autores.",
      "Passear pelo Passeig de Gràcia, Rambla de Catalunya e centro histórico.",
      "Observar a decoração e atividades culturais da cidade.",
      "Visitar edifícios e espaços que organizam jornadas especiais, se houver programa."
    ],
    "history": [
      "Sant Jordi é o dia do padroeiro da Catalunha e combina uma lenda medieval com tradições literárias e comerciais. A lenda conta que Sant Jordi salvou uma princesa de um dragão e que do sangue do dragão nasceu uma roseira. A oferta de rosas se tornou um gesto simbólico, enquanto a associação ao livro ganhou força no século XX.",
      "A escolha de 23 de abril coincide com o Dia Mundial do Livro, instituído pela UNESCO, e reforçou a dimensão internacional da celebração. Em Barcelona, o dia transforma o espaço público numa grande feira literária ao ar livre. É uma das melhores ocasiões para sentir a relação entre língua, literatura, identidade e vida urbana na Catalunha."
    ]
  },
  {
    "n": 24,
    "id": "sant-joan",
    "name": "Sant Joan — noite de 23 para 24 de junho",
    "categories": [
      "festas"
    ],
    "region": "Toda a Catalunha",
    "lat": 41.3785,
    "lng": 2.1925,
    "areaNote": "Ponto representativo: praia da Barceloneta",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "transport": "Transporte público",
      "season": "Noite de 23 para 24 de junho"
    },
    "nearby": [
      "la-patum",
      "corpus-christi",
      "festa-major-gracia"
    ],
    "links": [
      {
        "label": "Cultura Popular de Barcelona",
        "url": "https://www.barcelona.cat/culturapopular/"
      }
    ],
    "description": [
      "A Revetlla de Sant Joan celebra a chegada do verão e a noite do solstício, com fogueiras, fogos de artifício, festas de rua, música e encontros junto ao mar. Na Catalunha, a celebração tem uma forte dimensão popular e familiar. A coca de Sant Joan é um dos elementos gastronômicos mais característicos."
    ],
    "cost": [
      {
        "list": [
          "Muitas festas de bairro e celebrações de rua são gratuitas.",
          "Fogos de artifício, refeições e eventos organizados podem ter custos.",
          "Praias e transportes podem ficar muito movimentados."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar restaurantes e hospedagem se a noite fizer parte de uma estadia turística.",
          "Consultar regras municipais sobre fogueiras, pirotecnia e acesso às praias.",
          "Comprar produtos tradicionais com antecedência em confeitarias concorridas."
        ]
      }
    ],
    "see": [
      "Fogueiras autorizadas e celebrações de bairro.",
      "Fogos de artifício e bombinhas, respeitando as regras de segurança.",
      "Festas nas praias e junto ao mar.",
      "Provar coca de Sant Joan.",
      "Música, dança e encontros comunitários.",
      "Conhecer a tradição da Flama del Canigó, símbolo de transmissão do fogo da festa."
    ],
    "history": [
      "Sant Joan combina tradições cristãs com celebrações muito mais antigas associadas ao solstício de verão, ao fogo e à renovação. O fogo é o elemento central: simboliza luz, purificação e passagem para uma nova estação. Ao longo do tempo, a festa integrou práticas religiosas, comunitárias e populares.",
      "A Flama del Canigó é uma tradição contemporânea de forte simbolismo catalão: uma chama é levada do Canigó e distribuída por localidades para acender fogueiras de Sant Joan. A coca, geralmente enriquecida com frutas cristalizadas ou creme, se tornou um dos símbolos gastronômicos da noite. A festa é animada, mas envolve riscos associados a fogos e bombinhas; o visitante deve seguir as instruções locais."
    ]
  },
  {
    "n": 25,
    "id": "la-patum",
    "name": "La Patum de Berga — Corpus Christi",
    "categories": [
      "festas"
    ],
    "region": "Berguedà",
    "lat": 42.1043,
    "lng": 1.8462,
    "areaNote": "Ponto representativo: Plaça de Sant Pere, Berga",
    "priceTag": "Atos de rua gratuitos",
    "glance": {
      "transport": "Ônibus direto ou carro; combine antes a volta noturna",
      "season": "Semana de Corpus Christi, maio ou junho"
    },
    "km": 102,
    "nearby": [
      "corpus-christi",
      "montserrat",
      "la-molina-masella"
    ],
    "links": [
      {
        "label": "La Patum de Berga",
        "url": "https://www.lapatum.cat/"
      }
    ],
    "description": [
      "La Patum é uma festa popular de Berga, celebrada durante a semana de Corpus Christi. Combina música, dança, figuras simbólicas, fogo e participação coletiva. É uma das manifestações mais singulares da cultura popular catalã e foi inscrita pela UNESCO como Patrimônio Cultural Imaterial da Humanidade."
    ],
    "cost": [
      {
        "list": [
          "Assistir a vários atos em espaço público pode ser gratuito, mas o acesso a alguns espaços e sessões pode ser restrito.",
          "Lugares em áreas específicas podem exigir ingresso ou controle de capacidade.",
          "Transporte e hospedagem em Berga podem exigir planejamento."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar o programa oficial de cada edição.",
          "Confirmar regras de acesso e capacidade para os atos centrais.",
          "Reservar hospedagem com antecedência.",
          "Seguir rigorosamente as recomendações de segurança nos atos com fogo."
        ]
      }
    ],
    "see": [
      "Passadas e atos de rua.",
      "Tambor, música e personagens tradicionais.",
      "Turcs i Cavallets.",
      "Maces e Guites.",
      "Àliga e Gegants.",
      "Plens, o momento de fogo mais intenso.",
      "Tirabol, ato final de participação coletiva.",
      "Atos diurnos e noturnos, que têm ambientes diferentes."
    ],
    "history": [
      "A Patum tem raízes nas representações parateatrais que acompanhavam as procissões medievais de Corpus Christi. Estas representações dramatizavam episódios religiosos e figuras simbólicas, evoluindo ao longo dos séculos para uma celebração popular com identidade própria. A festa está documentada desde o século XV e sua estrutura foi se transformando, mas manteve personagens, músicas e sequências reconhecíveis.",
      "O momento dos Plens é o mais intenso: figuras cobertas de fogo e faíscas dançam ao ritmo do tambor numa praça cheia de participantes. A Patum não é apenas um espetáculo para observar; é uma tradição comunitária transmitida entre gerações. A UNESCO a proclamou obra-prima do patrimônio imaterial em 2005 e a inscreveu na Lista Representativa em 2008. Por envolver pirotecnia e multidões, deve ser vivida com atenção às regras de segurança e às indicações dos organizadores."
    ]
  },
  {
    "n": 26,
    "id": "santa-tecla",
    "name": "Santa Tecla — Tarragona (setembro)",
    "categories": [
      "festas"
    ],
    "region": "Tarragonès",
    "lat": 41.1194,
    "lng": 1.2581,
    "areaNote": "Ponto representativo: Catedral de Tarragona",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "transport": "Trem prático",
      "season": "Setembro, em torno do dia 23"
    },
    "km": 95,
    "nearby": [
      "tarragona",
      "la-merce",
      "tradicoes"
    ],
    "links": [
      {
        "label": "Tarragona Turisme",
        "url": "https://www.tarragonaturisme.cat/"
      }
    ],
    "description": [
      "Santa Tecla é a festa maior de Tarragona, celebrada em torno de 23 de setembro. A cidade se enche de cortejos, música, castellers, gigantes, elementos de fogo e manifestações de cultura popular. É uma das melhores ocasiões para conhecer a tradição festiva de Tarragona além do seu patrimônio romano."
    ],
    "cost": [
      {
        "list": [
          "Muitos atos de rua são gratuitos.",
          "Concertos e atividades especiais podem exigir ingresso.",
          "Restaurantes e hospedagem podem ter maior demanda."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar o programa oficial anual.",
          "Reservar eventos com capacidade limitada.",
          "Planejar deslocamentos e horários, pois o centro histórico pode ter ruas com restrições."
        ]
      }
    ],
    "see": [
      "Seguici Popular e cortejos tradicionais.",
      "Castellers.",
      "Gegants e capgrossos.",
      "Balls parlats e danças tradicionais, conforme o programa.",
      "Correfoc e elementos de fogo.",
      "Concertos e atividades de rua.",
      "Gastronomia e encontros nas praças.",
      "Combinar a festa com a visita ao patrimônio romano."
    ],
    "history": [
      "A festa está ligada à devoção a Santa Tecla, padroeira de Tarragona, e se desenvolveu ao longo de séculos como celebração religiosa e cívica. Sua estrutura atual combina procissões, elementos de cultura popular e programação contemporânea. A cidade preserva uma tradição muito forte de figuras festivas, música e pirotecnia.",
      "Santa Tecla permite observar como as festas maiores catalãs articulam identidade local, memória religiosa e participação comunitária. A presença dos castellers, gigantes e grupos de fogo aproxima a celebração de outras festas da região, mas cada cidade mantém seus próprios elementos e sequências tradicionais."
    ]
  },
  {
    "n": 27,
    "id": "carnaval-sitges",
    "name": "Carnaval de Sitges",
    "categories": [
      "festas"
    ],
    "region": "Garraf",
    "lat": 41.237,
    "lng": 1.806,
    "areaNote": "Ponto representativo: centro de Sitges",
    "priceTag": "Desfiles gratuitos",
    "glance": {
      "transport": "Trem prático",
      "season": "Antes da Quaresma, fevereiro ou março"
    },
    "km": 39,
    "nearby": [
      "sitges",
      "sant-jordi",
      "tarragona"
    ],
    "links": [
      {
        "label": "Turismo de Sitges",
        "url": "https://www.sitgesanytime.com/"
      }
    ],
    "description": [
      "O Carnaval de Sitges é um dos carnavais mais conhecidos da Catalunha, marcado por desfiles de grande dimensão, fantasias elaboradas, música e ambiente festivo. A programação se concentra nos dias anteriores à Quaresma, com atos que atraem visitantes de toda a região e do exterior."
    ],
    "cost": [
      {
        "list": [
          "Assistir na rua a vários momentos dos desfiles pode ser gratuito.",
          "Arquibancadas, festas privadas e eventos específicos podem ser pagos.",
          "Hospedagem e restaurantes ficam particularmente concorridos."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reservar hospedagem com bastante antecedência.",
          "Consultar o programa oficial e os percursos dos desfiles.",
          "Verificar se há ingressos para arquibancadas ou eventos fechados.",
          "Planejar a volta a Barcelona, pois os transportes podem estar muito cheios."
        ]
      }
    ],
    "see": [
      "Rua de l'Arribo e atos inaugurais, conforme o programa.",
      "Desfiles de la Rua de la Disbauxa e la Rua de l'Extermini.",
      "Fantasias e carros alegóricos.",
      "Música e festas de rua.",
      "Eventos culturais e gastronômicos associados ao Carnaval.",
      "Encerramento simbólico e atos tradicionais da Quaresma."
    ],
    "history": [
      "O Carnaval de Sitges se desenvolveu a partir de tradições populares de inversão social, sátira e celebração antes do período de Quaresma. Ao longo do século XX, ganhou uma identidade própria e se tornou um dos grandes eventos festivos da região. A criatividade dos grupos, a elaboração dos trajes e a dimensão dos desfiles são elementos centrais.",
      "Sitges tem também uma história de abertura cultural e diversidade que se reflete na atmosfera do Carnaval. A festa deve ser entendida como um evento de grande público, com programação que muda anualmente. Para o visitante, a experiência depende de escolher bem o desfile e o horário, e de organizar antecipadamente transporte e hospedagem."
    ]
  },
  {
    "n": 28,
    "id": "corpus-christi",
    "name": "Corpus Christi e l'Ou com Balla",
    "categories": [
      "festas"
    ],
    "region": "Barcelona e Sitges",
    "lat": 41.3839,
    "lng": 2.1766,
    "areaNote": "Ponto representativo: Catedral de Barcelona",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "transport": "Transporte público",
      "season": "Data móvel, maio ou junho"
    },
    "nearby": [
      "la-patum",
      "sant-joan",
      "sant-jordi"
    ],
    "links": [
      {
        "label": "Cultura Popular de Barcelona",
        "url": "https://www.barcelona.cat/culturapopular/"
      }
    ],
    "description": [
      "Corpus Christi é uma celebração religiosa móvel, realizada na primavera, que em várias localidades catalãs combina procissões, tapetes de flores, enramadas e elementos festivos. Em Barcelona, uma das tradições mais curiosas é l'Ou com Balla: um ovo que parece dançar sobre o jato de água de fontes decoradas."
    ],
    "cost": [
      {
        "list": [
          "Observar as fontes e tapetes é geralmente gratuito.",
          "Algumas visitas a edifícios históricos podem ter condições próprias.",
          "Atividades guiadas podem ser pagas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar o calendário anual de Corpus Christi, pois a data muda.",
          "Confirmar quais pátios, claustros e fontes estão abertos ao público.",
          "Para Sitges e outras localidades, consultar o programa municipal."
        ]
      }
    ],
    "see": [
      "Ou com Balla em pátios, claustros e fontes participantes.",
      "Tapetes de flores e enramadas em localidades com essa tradição.",
      "Procissões e cortejos.",
      "Corpus Christi de Sitges.",
      "Corpus de Barcelona.",
      "Festas de Arbúcies, Sallent e outras localidades, conforme o calendário."
    ],
    "history": [
      "Corpus Christi é uma solenidade cristã dedicada à Eucaristia, cuja celebração pública se desenvolveu na Europa medieval. Na Catalunha, as procissões deram origem a um conjunto rico de manifestações populares, incluindo figuras, danças, tapetes de flores e decoração de ruas. A tradição do Ou com Balla, documentada em Barcelona desde o século XVII, consiste em colocar um ovo vazio sobre o jato de água de uma fonte, criando a ilusão de que dança sem cair.",
      "A prática se tornou uma das imagens mais singulares do calendário cultural de Barcelona. Em Sitges, os tapetes de flores são o elemento mais conhecido: os moradores desenham e montam composições coloridas nas ruas, que são depois percorridas pela procissão. A data de Corpus Christi varia de ano para ano, por isso a consulta do calendário oficial é indispensável."
    ]
  },
  {
    "n": 29,
    "id": "natal",
    "name": "Natal catalão: Fira de Santa Llúcia, Tió e Reis",
    "categories": [
      "festas"
    ],
    "region": "Barcelona",
    "lat": 41.3845,
    "lng": 2.1758,
    "areaNote": "Ponto representativo: Avinguda de la Catedral",
    "priceTag": "Mercados gratuitos",
    "glance": {
      "transport": "Transporte público",
      "season": "Dezembro até 5 de janeiro"
    },
    "nearby": [
      "la-merce",
      "sant-jordi",
      "tradicoes"
    ],
    "links": [
      {
        "label": "Natal em Barcelona",
        "url": "https://www.barcelona.cat/nadal"
      }
    ],
    "description": [
      "O Natal na Catalunha tem tradições próprias que se manifestam em mercados, presépios, figuras populares e celebrações familiares. Em Barcelona, a Fira de Santa Llúcia é um dos mercados natalinos mais tradicionais. O Tió de Nadal, o caganer e a Cavalcada de Reis são elementos especialmente característicos."
    ],
    "cost": [
      {
        "list": [
          "Mercados e cortejos podem ser visitados gratuitamente.",
          "Decorações, figuras, presentes e produtos gastronômicos são pagos.",
          "Algumas atividades e espetáculos podem exigir ingresso."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Consultar datas e horários anuais dos mercados e cortejos.",
          "Reservar restaurantes e atividades especiais na época natalina.",
          "Para a Cavalcada de Reis, verificar percursos, horários e eventuais zonas reservadas."
        ]
      }
    ],
    "see": [
      "Fira de Santa Llúcia, junto à Catedral de Barcelona.",
      "Presépios e exposições natalinas.",
      "Tió de Nadal e a tradição familiar de bater nele para receber presentes.",
      "Caganer, figura tradicional dos presépios.",
      "Cavalcada de Reis, na noite de 5 de janeiro.",
      "Mercados e iluminações de Natal.",
      "Tortell de Reis (a rosca de Reis catalã) e doces tradicionais.",
      "Atividades familiares e concertos natalinos."
    ],
    "history": [
      "As tradições natalinas catalãs misturam elementos cristãos, rurais e populares. O Tió de Nadal é um tronco decorado que, em muitas famílias, é alimentado simbolicamente durante o Advento e, na noite de Natal, é coberto com uma manta e batido pelas crianças para que “ofereça” doces e pequenos presentes. O caganer é uma figura tradicional dos presépios, representada numa posição cômica e associada, em interpretações populares, à fertilidade e à prosperidade.",
      "A Fira de Santa Llúcia, em Barcelona, tem uma longa história como mercado de produtos natalinos e figuras de presépio. A Cavalcada de Reis, em 5 de janeiro, celebra a chegada dos Reis Magos e é especialmente importante para as crianças. Estas tradições são uma forma de compreender a cultura doméstica e comunitária catalã além dos monumentos."
    ]
  },
  {
    "n": 30,
    "id": "tradicoes",
    "name": "Castells, gegants, capgrossos e correfocs — tradições transversais",
    "categories": [
      "festas"
    ],
    "region": "Toda a Catalunha",
    "lat": 41.2835,
    "lng": 1.2474,
    "areaNote": "Ponto representativo: Valls, terra de castells",
    "priceTag": "Majoritariamente gratuito",
    "glance": {
      "season": "Várias épocas, conforme a festa"
    },
    "nearby": [
      "la-merce",
      "santa-tecla",
      "la-patum"
    ],
    "links": [
      {
        "label": "Cultura Popular de Barcelona",
        "url": "https://www.barcelona.cat/culturapopular/"
      },
      {
        "label": "Turisme de Catalunya",
        "url": "https://www.catalunya.com/"
      }
    ],
    "description": [
      "Estas tradições não pertencem a uma única festa ou cidade. São expressões de cultura popular que aparecem em festas maiores e celebrações locais por toda a Catalunha. Merecem uma página própria para explicar ao visitante o que está vendo quando encontra uma apresentação ou cortejo."
    ],
    "cost": [
      {
        "list": [
          "Muitas apresentações em espaço público são gratuitas.",
          "Festas, espetáculos ou eventos organizados podem ter condições específicas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Normalmente não é necessária reserva para assistir na rua.",
          "Consultar calendários de colles castelleres e programas municipais para encontrar apresentações.",
          "Nos correfocs, seguir instruções de segurança e recomendações sobre roupa."
        ]
      }
    ],
    "see": [
      "Castells: torres humanas construídas por colles castelleres.",
      "Enxaneta: a criança ou participante que chega ao topo da torre.",
      "Pinya: base humana que sustenta a estrutura.",
      "Gegants: grandes figuras carregadas por participantes em cortejos.",
      "Capgrossos: figuras de cabeças grandes que dançam e interagem com o público.",
      "Correfocs: grupos de diabos e figuras que dançam com fogo e pirotecnia.",
      "Grallers e tabalers: músicos que acompanham os cortejos e os castells.",
      "Sardana: dança tradicional em círculo, acompanhada por cobla."
    ],
    "history": [
      "Os castells se desenvolveram sobretudo na região de Tarragona e do Penedès, a partir de tradições de danças e construções humanas que evoluíram para torres de grande complexidade. As colles castelleres são associações comunitárias que treinam durante o ano e participam de apresentações públicas. A prática foi reconhecida pela UNESCO como Patrimônio Cultural Imaterial em 2010.",
      "Os gegants e capgrossos têm raízes em procissões e festas religiosas medievais, mas se tornaram personagens centrais da cultura festiva municipal. Os correfocs evoluíram de representações de diabos e fogo associadas a cortejos populares. A sardana, por sua vez, se tornou um símbolo de identidade cultural catalã, com música própria e dança coletiva. Estas tradições ajudam a compreender a importância da participação comunitária na cultura local."
    ]
  }
]
