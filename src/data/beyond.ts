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
  // Expansão de 2027: início
  {
    "n": 31,
    "id": "aiguestortes",
    "name": "Parque Nacional d'Aigüestortes i Estany de Sant Maurici",
    "categories": [
      "parques",
      "natureza"
    ],
    "region": "Pallars Sobirà e Alta Ribagorça",
    "lat": 42.5821,
    "lng": 1.0028,
    "areaNote": "Ponto representativo: Estany de Sant Maurici, no lado de Espot",
    "priceTag": "Acesso a pé · táxi 4x4 pago",
    "glance": {
      "stay": "Fim de semana; um dia para cada lado",
      "transport": "Carro muito recomendado",
      "season": "Verão e outono para caminhar",
      "effort": "De passarelas planas a travessias de alta montanha."
    },
    "km": 261,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "vall-de-boi",
      "val-d-aran",
      "neve-pirineus-de-lleida"
    ],
    "links": [
      {
        "label": "Parque Nacional (site oficial)",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/aiguestortes/inici/"
      },
      {
        "label": "Táxis de Espot",
        "url": "https://www.taxisespot.com/"
      }
    ],
    "description": [
      "É o parque nacional da Catalunha, no alto dos Pirineus de Lleida: mais de 200 lagos, picos de granito e florestas, com altitudes entre 1.200 e 3.029 metros.",
      "Há dois acessos principais em lados opostos: Espot, para o Estany de Sant Maurici, e Boí, para o planalto de Aigüestortes. Não conte em ir de um ao outro de carro por dentro do parque: escolha um lado por dia."
    ],
    "cost": [
      {
        "list": [
          "Carro particular não entra no parque; estacione no acesso e siga a pé ou de táxi 4x4.",
          "Táxi de Espot a Sant Maurici: 7,50 € o trecho e 15 € ida e volta por adulto.",
          "Táxi de Boí ao Planell d'Aigüestortes: 7,50 € o trecho e 15 € ida e volta por adulto.",
          "As páginas consultadas não informam cobrança de ingresso; confirme com o parque."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O táxi de Boí não pede reserva: paga-se na Plaça del Treio; o horário muda conforme a época.",
          "Em Prat de Pierró há 185 vagas e o acesso fecha quando lota; o estacionamento fecha de 1º de dezembro até a Semana Santa.",
          "Veículos com mais de 2 metros de largura não entram nas estradas de acesso.",
          "De fim de novembro a começo de maio quase todo o parque fica sob neve: só com equipamento e conhecimento de avalanches."
        ]
      }
    ],
    "see": [
      "Estany de Sant Maurici, o acesso por Espot.",
      "Els Encantats, o perfil símbolo do parque.",
      "Cascata e mirante de Ratera e os lagos de Amitges.",
      "Vales de Monestero e de Peguera, os lados menos movimentados.",
      "Planell d'Aigüestortes, o acesso por Boí.",
      "Estany Llong, Estany Redó e o Portarró d'Espot.",
      "Carros de Foc, a volta pelos refúgios."
    ],
    "history": [
      "O miolo do parque é uma grande massa de granito de uns 300 milhões de anos, cercada de ardósias e calcários que foram dobrados e transformados. Bem mais tarde, as geleiras esculpiram a paisagem de hoje: picos pontiagudos, circos e centenas de lagos cavados na rocha.",
      "O parque foi criado por decreto em 21 de outubro de 1955, um mês depois de uma visita de Franco à região para inaugurar hidrelétricas. Tinha então 9.851 hectares. Hoje soma 14.119 hectares de parque estrito e 26.733 de zona periférica, e nenhum povoado fica dentro dos limites."
    ]
  },
  {
    "n": 32,
    "id": "vall-de-boi",
    "name": "Vall de Boí",
    "categories": [
      "vilas",
      "natureza",
      "mosteiros",
      "inverno"
    ],
    "region": "Alta Ribagorça",
    "lat": 42.5248,
    "lng": 0.8255,
    "areaNote": "Ponto representativo: Erill la Vall, sede do Centre del Romànic",
    "priceTag": "Igrejas: de grátis a 5 €",
    "glance": {
      "stay": "Fim de semana",
      "transport": "Carro muito recomendado",
      "season": "Todo o ano; conferir horários das igrejas",
      "effort": "Povoados fáceis; trilhas de montanha à parte."
    },
    "km": 291,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "aiguestortes",
      "val-d-aran",
      "neve-pirineus-de-lleida"
    ],
    "links": [
      {
        "label": "Turismo da Vall de Boí",
        "url": "https://www.vallboi.cat/"
      },
      {
        "label": "Centre del Romànic",
        "url": "https://www.centreromanic.com/visita/"
      }
    ],
    "description": [
      "Vale dos Pirineus de Lleida com oito igrejas e uma ermida românicas, declaradas Patrimônio Mundial pela UNESCO, espalhadas por povoados de pedra, madeira e ardósia.",
      "É também a porta oeste do Parque Nacional d'Aigüestortes, por Boí e por Cavallers. Dá para combinar um dia de arte medieval com um dia de montanha. Fica a cerca de 280 km de Barcelona."
    ],
    "cost": [
      {
        "list": [
          "Santa Maria de Taüll tem entrada gratuita.",
          "Sant Climent de Taüll custa 5 € a entrada individual.",
          "Santa Eulàlia, Sant Joan, Sant Feliu, Durro, Cardet e Cóll custam 3 € cada.",
          "Visita guiada: 3 € por pessoa mais a entrada, cerca de 45 minutos."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Sant Climent de Taüll está fechada para obras no telhado desde 30 de novembro de 2026, com previsão até o fim da primavera de 2027.",
          "O Centre del Romànic tem lugares limitados e pede reserva de dia e hora.",
          "Horários das igrejas mudam a cada mês: confira antes de sair.",
          "Em Cavallers não passam veículos com mais de 2 metros de largura."
        ]
      }
    ],
    "see": [
      "Sant Climent de Taüll e o mapeamento do Pantocrator.",
      "Santa Maria de Taüll, no alto do povoado.",
      "Santa Eulàlia d'Erill la Vall e o Centre del Romànic.",
      "Sant Joan de Boí e suas pinturas.",
      "Mirantes sobre o vale.",
      "Represa de Cavallers e o refúgio Ventosa i Calvell.",
      "Caldes de Boí, as águas termais."
    ],
    "history": [
      "As igrejas foram erguidas nos séculos XI e XII no estilo românico lombardo, vindo do norte da Itália: pedra bem trabalhada, torres altas e arcos cegos. Os promotores foram os senhores de Erill e o bispado de Roda. As torres também serviam para comunicação e vigilância entre os povoados.",
      "O isolamento do vale ajudou a conservar o conjunto. Entre 1919 e 1923, boa parte das pinturas murais foi arrancada e levada para Barcelona, onde está no Museu Nacional d'Art de Catalunya; nas igrejas há cópias e projeções. A UNESCO inscreveu o conjunto em 2000."
    ]
  },
  {
    "n": 33,
    "id": "val-d-aran",
    "name": "Val d'Aran, Vielha, Arties, Bossòst e cachoeiras do Joeu",
    "categories": [
      "natureza",
      "vilas",
      "parques"
    ],
    "region": "Val d'Aran, Pirineus de Lleida",
    "lat": 42.7019,
    "lng": 0.7954,
    "areaNote": "Ponto representativo: Vielha, capital do vale, na confluência do Garona e do Nere, a 974 m de altitude",
    "priceTag": "museu 3 euros, trem da Artiga 4 euros",
    "glance": {
      "stay": "fim de semana",
      "transport": "ônibus a Vielha, carro na zona",
      "season": "ano todo, acessos regulados no verão",
      "effort": "leve a moderado"
    },
    "km": 313,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "neve-pirineus-de-lleida",
      "geoparc-origens",
      "cadi-moixero"
    ],
    "links": [
      {
        "label": "Turismo oficial Val d'Aran, como chegar",
        "url": "https://www.visitvaldaran.com/descubre-la-val-daran/como-llegar/"
      },
      {
        "label": "Turismo oficial, Artiga de Lin e Uelhs deth Joeu",
        "url": "https://www.visitvaldaran.com/item/artiga-lin-uelhs-deth-joeu/"
      },
      {
        "label": "Turismo oficial, Sauth deth Pish",
        "url": "https://www.visitvaldaran.com/en/item/sauth-deth-pish/"
      },
      {
        "label": "Conselh Generau, regulação de acessos verão 2026",
        "url": "https://www.conselharan.org/es/el-conselh-generau-daran-pone-en-marcha-el-dispositivo-de-regulacion-de-los-accesos-al-medio-natural-para-el-verano-de-2026/"
      },
      {
        "label": "Alsa, ônibus regionais na Catalunha",
        "url": "https://www.alsa.es/regionales/cataluna"
      }
    ],
    "description": [
      "A Val d'Aran é um vale dos Pirineus centrais voltado para o Atlântico. O rio Garona atravessa o vale e segue para a França, e a língua própria é o aranês, variante gascã do occitano. São 33 vilarejos de pedra e telhado de ardósia, com igrejas românicas e góticas, pontes pequenas e rios por todo lado.",
      "Para quem está em Barcelona, não é bate-volta. A Alsa tem linhas regulares diárias de Barcelona e de Lleida até o vale, com parada em Vielha, mas as cachoeiras ficam em vales laterais, por estradas estreitas. O plano que funciona é dormir em Vielha ou numa vila do eixo principal e usar carro, táxi ou o trem turístico de verão para a Artiga de Lin."
    ],
    "cost": [
      {
        "list": [
          "Museu dera Val d'Aran, em Vielha: entrada geral de 3 euros, reduzida de 2 euros e gratuita para menores de 10 anos, segundo a agenda oficial de novembro de 2026.",
          "Trem turístico da Artiga de Lin no verão de 2026: 4 euros para maiores de 12 anos, 2 euros de 3 a 12 anos e gratuito de 0 a 2 anos.",
          "Igrejas de Sant Miquèu de Vielha e Era Purificacion de Bossòst abertas todos os dias das 10h às 19h na agenda oficial de novembro de 2026, sem preço indicado.",
          "Preço e duração do ônibus Barcelona a Vielha não confirmados nesta consulta, confira na Alsa para a data."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Compre o ônibus Barcelona a Vielha com antecedência e confira horário de ida e de volta na Alsa, sem confiar em horário antigo.",
          "No verão, confira a regulação de acessos da Artiga de Lin e da Ribera de Varradòs, que em 2026 foi de 10 de julho a 2 de setembro.",
          "Confirme o horário do museu de Vielha, fechado na segunda, antes de montar o dia.",
          "Piscinas termais de Arties: funcionamento e preço atuais não confirmados, confirme no turismo oficial antes de contar com o banho."
        ]
      }
    ],
    "see": [
      "Vielha, capital do vale, com a igreja de Sant Miquèu e o Cristo de Mijaran.",
      "Arties, vila sob o Montardo, com Santa Maria e casas renascentistas.",
      "Bossòst, com a igreja românica da Purificacion e o passeio Eth Grauèr.",
      "Saut deth Pish, cachoeira na Val de Varradòs, por estrada asfaltada estreita.",
      "Artiga de Lin, prados de pasto entre bosques de faia e abeto.",
      "Uelhs deth Joeu, onde a água do glaciar do Aneto volta à superfície."
    ],
    "history": [
      "A geografia explica muito do vale. Voltada para o Atlântico e cercada de montanhas, a Val d'Aran ficou isolada do resto da Espanha até o século XX, sem estradas fáceis para Aragão e para a Catalunha. O Garona desce para a França, e por ele subiram a língua e a cultura occitanas. O aranês de hoje é a variante gascã desse occitano.",
      "Em 1313, Jaime II de Aragão concedeu Era Querimònia, privilégio que compilou por escrito os usos e costumes araneses e deu franquias aos moradores em troca do tributo chamado Galin Reiau. As igrejas românicas dos séculos XII e XIII, como Santa Maria de Arties e Era Purificacion de Bossòst, mostram a outra marca do vale, a arte que veio com mestres lombardos e da Vall de Boí."
    ]
  },
  {
    "n": 34,
    "id": "neve-pirineus-de-lleida",
    "name": "Neve nos Pirineus de Lleida",
    "categories": [
      "inverno",
      "natureza"
    ],
    "region": "Pirineus de Lleida",
    "lat": 42.6992,
    "lng": 0.9467,
    "areaNote": "Ponto representativo: Baqueira Beret, na Val d'Aran. A ficha junta quatro estações em comarcas diferentes: Baqueira Beret, Boí Taüll na Alta Ribagorça e Espot Esquí e Port Ainé no Pallars Sobirà",
    "priceTag": "€€€",
    "glance": {
      "stay": "Fim de semana ou mais. Bate-volta de Barcelona não é promessa nesta ficha.",
      "transport": "Carro é o caminho simples. Sem carro, ônibus por Lleida ou Vielha e ligação local de temporada, com planejamento.",
      "season": "Temporada de inverno. Boí Taüll, Espot e Port Ainé foram anunciadas de 4 de dezembro de 2026 a 4 de abril de 2027. A data de abertura de Baqueira não foi confirmada.",
      "effort": "Esqui e snowboard pedem preparo físico e roupa de neve. Fora de pista e esqui de montanha não são passeio em família."
    },
    "km": 292,
    "stays": [
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "val-d-aran",
      "pedraforca",
      "cadi-moixero",
      "esqui-nordico-cerdanya"
    ],
    "links": [
      {
        "label": "Baqueira Beret: abertura da temporada",
        "url": "https://www.baqueira.es/es/noticia/inauguramos-la-temporada-abriendo-las-tres-principales-areas-el-proximo-fin-de-semana"
      },
      {
        "label": "Baqueira Beret: como chegar",
        "url": "https://www.baqueira.es/es/como-llegar"
      },
      {
        "label": "Pirineu365: temporada 2026-2027",
        "url": "https://pirineu365.cat/noticia/pirineu365-presenta-la-temporada-dhivern-2026-2027-amb-el-nou-dia-de-lesquiador-i-una-botiga-digital-unificada/"
      },
      {
        "label": "Boí Taüll: a estação",
        "url": "https://pirineu365.cat/boitaull/estacio/"
      },
      {
        "label": "Espot Esquí: tarifas",
        "url": "https://pirineu365.cat/espotesqui/estacio/tarifes/"
      },
      {
        "label": "Port Ainé: a estação",
        "url": "https://pirineu365.cat/portaine/estacio/"
      }
    ],
    "description": [
      "Esta ficha ajuda a escolher entre quatro estações de esqui dos Pirineus de Lleida. Baqueira Beret é a maior e fica entre a Val d'Aran e as Valls d'Àneu. Boí Taüll fica na Alta Ribagorça, com cota máxima de 2.751 m e mais de 45 km de pistas. Espot Esquí e Port Ainé ficam no Pallars Sobirà e compartilham o forfait de temporada Pallars, segundo a Pirineu365.",
      "Não trate as quatro como um passeio só. Cada uma pede base, transporte e forfait próprios, e a neve aberta muda com o tempo. Para quem sai de Barcelona sem carro, o ponto decisivo é a ligação local de temporada, em geral de fim de semana e feriado, e não só o ônibus até Lleida ou Vielha."
    ],
    "cost": [
      {
        "list": [
          "O preço do forfait de dia de Baqueira Beret não foi confirmado. Confira no site oficial antes de ir.",
          "Nas tarifas oficiais consultadas, Boí Taüll anunciava 49 € o dia de adulto online e Espot Esquí anunciava 39 € o dia de adulto online. Reconferir a tabela antes de comprar.",
          "O preço do dia de adulto de Port Ainé não foi confirmado na página aberta nesta pesquisa e fica como pendência. Não use preço de site não oficial.",
          "Nas estações da Pirineu365, comprar online pode ter desconto em relação à bilheteria e o seguro de esqui não está incluído no forfait, segundo as páginas de tarifas consultadas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Compre o forfait nos canais oficiais da estação e confira se o produto vale para a data e para a estação escolhida. O forfait Pallars de temporada vale para Espot e Port Ainé.",
          "Às quartas, a Pirineu365 anunciou o Dia do Esquiador, com forfaits a metade do preço para usuários do FlexiPass nas suas estações. Confira as condições antes de contar com o desconto.",
          "Abertura de pistas e remontes depende de neve e segurança. Confira o parte de neve da manhã antes de sair e não conte com neve como promessa.",
          "Fora de pista, freeride e esqui de montanha pedem preparo, equipamento de segurança e, para quem não conhece a zona, guia. Não são programa de família."
        ]
      }
    ],
    "see": [
      "Esquie em Baqueira Beret, a maior das quatro, entre Baqueira, Beret e Bonaigua, com preço do forfait de dia a confirmar no site oficial.",
      "Conheça Boí Taüll, na Alta Ribagorça, com mais de 45 km de pistas, cota máxima de 2.751 m e pista exclusiva para trenós.",
      "Esquie em Espot Esquí, no Pallars Sobirà, estação menor e ligada ao forfait Pallars junto com Port Ainé.",
      "Esquie em Port Ainé, no maciço do Orri, com 25 pistas e 26,7 km esquiáveis e a pista verde Bellavista de mais de 3 km.",
      "Compare o custo por dia antes de escolher, porque o forfait de adulto vai de 39 € em Espot a 49 € em Boí Taüll nos preços confirmados, sem contar Baqueira e Port Ainé.",
      "Planeje o transporte sem carro com antecedência, porque as ligações locais de neve são de temporada e nem sempre diárias."
    ],
    "history": [
      "Baqueira Beret nasceu por iniciativa de autoridades locais da Val d'Aran, em Naut Aran, por causa das boas condições de neve, segundo a síntese histórica consultada. A estação se espalha hoje entre a Val d'Aran e as Valls d'Àneu, em setores como Baqueira, Beret e Bonaigua. Datas de fundação e abertura não foram confirmadas em fonte oficial aberta nesta ficha.",
      "Port Ainé foi inaugurada na temporada 1986-87, segundo a página oficial da estação, no maciço do Orri e cercada pelo Parque Natural do Alt Pirineu. Espot Esquí e Boí Taüll também são estações pirenaicas de décadas, hoje geridas no grupo Pirineu365 da FGC junto com Port Ainé, com temporada anunciada em conjunto."
    ]
  },
  {
    "n": 35,
    "id": "pedraforca",
    "name": "Pedraforca",
    "categories": [
      "natureza",
      "parques"
    ],
    "region": "Berguedà",
    "lat": 42.2475,
    "lng": 1.723,
    "areaNote": "Ponto representativo: estacionamento do Mirador de Gresolet, acesso principal à trilha clássica pelo refúgio Lluís Estasen",
    "priceTag": "Acesso gratuito",
    "glance": {
      "effort": "Mirante fácil; trilhas exigentes e cume não familiar",
      "season": "Primavera, verão e outono para a ascensão clássica",
      "stay": "Meio dia para o mirante; dia inteiro para trilhas",
      "transport": "Carro muito recomendado; transporte público até o início não confirmado"
    },
    "km": 138,
    "stays": [
      "meio-dia",
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "cadi-moixero",
      "fonts-del-llobregat",
      "esqui-nordico-cerdanya"
    ],
    "links": [
      {
        "label": "Parque Natural do Cadí-Moixeró",
        "url": "https://parcsnaturals.gencat.cat/"
      },
      {
        "label": "Mirador del Pedraforca",
        "url": "https://parcsnaturals.gencat.cat/es/detalls/Article/mirador_del_pedraforca"
      },
      {
        "label": "Trilhas oficiais do Pedraforca",
        "url": "https://parcsnaturals.gencat.cat/es/xarxa-de-parcs/pedraforca/gaudeix-del-paratge/equipaments-i-itineraris/itineraris/senders-de-la-feec/senders-de-petit-recorregut-pr/index.html"
      },
      {
        "label": "Ascensão ao Pollegó Superior",
        "url": "https://parcsnaturals.gencat.cat/web/.content/Xarxa-de-parcs/Cadi/gaudeix_del_parc/equipaments-i-itineraris/itinerari/a-peu/22.PNCM-PEDRAFORCA-PEL-REFUGI-LLUIS-ESTASEN-cast.pdf"
      },
      {
        "label": "Refugi Lluís Estasen, FEEC",
        "url": "https://www.feec.cat/fem-muntanya/refugis/refugi/refugi-lluis-estasen-pedraforca/"
      },
      {
        "label": "Geologia e litologia",
        "url": "https://parcsnaturals.gencat.cat/es/xarxa-de-parcs/pedraforca/el-paratge/patrimoni-natural-i-cultural/geologia-i-litologia/"
      }
    ],
    "description": [
      "O Pedraforca é uma das montanhas mais reconhecíveis da Catalunha. Seu perfil tem dois grandes cumes separados pela Enforcadura, formando a silhueta que explica o nome da montanha. O maciço fica entre Saldes e Gósol, no Berguedà, e integra o espaço natural protegido do Cadí-Moixeró.",
      "A visita pode ser simples ou bastante exigente. O Mirador de Gresolet oferece uma vista marcante e tem acesso adaptado. O refúgio Lluís Estasen é uma base tradicional para caminhadas e ascensões. A volta ao maciço e a subida ao Pollegó Superior exigem preparo físico, atenção ao terreno e condições adequadas. O cume não é um passeio para famílias sem experiência de montanha."
    ],
    "cost": [
      {
        "list": [
          "O acesso ao mirante e às trilhas descritas é gratuito. O estacionamento do Mirador de Gresolet indicado na ficha oficial da ascensão é gratuito e tem 25 vagas.",
          "O refúgio Lluís Estasen oferece serviços de alimentação e pernoite, mas os preços atuais não foram confirmados nesta pesquisa."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A visita ao mirante não exige reserva geral. Para pernoitar ou utilizar os serviços do refúgio, consulte a disponibilidade e reserve diretamente.",
          "A ascensão ao Pollegó Superior envolve trepadas na canal do Verdet e progressão com as mãos em alguns trechos. Não é uma caminhada familiar nem indicada para pessoas sem experiência em terreno de montanha.",
          "A ficha oficial indica a primavera, o verão e o outono como épocas para a ascensão clássica. No inverno, neve e gelo alteram substancialmente as condições."
        ]
      }
    ],
    "see": [
      "Observe o perfil do Pedraforca e o vale a partir do Mirador de Gresolet.",
      "Visite o refúgio Lluís Estasen, ponto tradicional de partida para a ascensão.",
      "Conheça Saldes, vila situada aos pés do maciço.",
      "Visite Gósol e use a localidade como outro ponto de partida para trilhas.",
      "Faça a volta circular Pedraforca 360°, que contorna o maciço.",
      "Considere a ascensão ao Pollegó Superior apenas com preparo e experiência de montanha."
    ],
    "history": [
      "O Pedraforca tem uma estrutura geológica complexa, formada pela sobreposição de diferentes unidades de rochas associadas à formação dos Pirineus durante a orogenia alpina. O maciço reúne materiais de diferentes períodos geológicos, incluindo rochas do Triássico, Jurássico e Cretáceo.",
      "A silhueta característica foi modelada pela erosão diferencial de camadas de calcário e margas, materiais com resistência distinta. O espaço foi declarado Paraje Natural de Interés Nacional em 1982 e integra o conjunto protegido do Parque Natural do Cadí-Moixeró."
    ]
  },
  {
    "n": 36,
    "id": "cadi-moixero",
    "name": "Parc Natural del Cadí-Moixeró",
    "categories": [
      "natureza",
      "parques",
      "vilas",
      "inverno"
    ],
    "region": "Berguedà, Alt Urgell e Cerdanya",
    "lat": 42.2547,
    "lng": 1.8636,
    "areaNote": "Ponto representativo: Bagà, porta sul do parque e sede do Centro do Parque. O parque é grande e tem outros acessos",
    "priceTag": "custo não confirmado",
    "glance": {
      "stay": "dia ou fim de semana",
      "transport": "ônibus não confirmado, carro recomendado",
      "season": "primavera a outono, inverno exige checagem",
      "effort": "vila leve, trilhas de montanha"
    },
    "km": 122,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "pedraforca",
      "fonts-del-llobregat",
      "esqui-nordico-cerdanya"
    ],
    "links": [
      {
        "label": "Plano guia oficial do parque",
        "url": "https://parcsnaturals.gencat.cat/web/.content/Xarxa-de-parcs/Cadi/el-parc/mapa_parc/AAFF_PLANOL_GUIA_CADI_GEN_26_MOB_ACCESSIBLE_CA_PDFA.pdf"
      },
      {
        "label": "Horários dos centros, primavera 2025",
        "url": "https://parcsnaturals.gencat.cat/ca/detalls/Noticia/250426-Horaris-centres-Primavera"
      },
      {
        "label": "Bagà, turismo oficial da Catalunha",
        "url": "https://www.catalunya.com/en/continguts/territori/baga-2-1-80168"
      },
      {
        "label": "GR-107, rota completa",
        "url": "https://www.camidelsbonshomes.com/es/el-cami/el-cami-a-peu/etapes-a-peu/camino-de-los-buenos-hombres-la-ruta-entera-a-pie"
      },
      {
        "label": "ALSA, serviços universitários Catalunha",
        "url": "https://www.alsa.es/universitarios/cataluna"
      }
    ],
    "description": [
      "O Parc Natural del Cadí-Moixeró foi declarado em 1983 e tem 41.060 hectares entre Alt Urgell, Berguedà e Cerdanya. Reúne as serras do Cadí e do Moixeró, o Pedraforca e boa parte da Tosa e do Puigllançada, com altitudes de 800 m nos fundos de vale a 2.648 m no ponto mais alto.",
      "Para uma primeira visita, Bagà funciona como base simples: vila medieval, Centro do Parque e começo de caminhos históricos. O coll de Pal e as grandes travessias pedem carro, tempo e leitura do clima, pois são alta montanha e não um mirante de beira de estrada garantido."
    ],
    "cost": [
      {
        "list": [
          "Preço de entrada do parque não confirmado nas fontes abertas consultadas.",
          "Ônibus direto de Barcelona a Bagà, com horário e preço, não confirmado nesta consulta.",
          "Horário do Centro do Parque citado é da primavera de 2025 e pode ter mudado.",
          "Estacionamento gratuito ou pago em Bagà e no coll de Pal não confirmado."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Para caminhar, siga caminhos sinalizados e leve equipamento para mau tempo, como pede o plano guia.",
          "Acampamento só é permitido em áreas expressamente indicadas e autorizadas.",
          "Refúgios e etapas do GR-107 pedem reserva prévia, segundo a fonte da rota.",
          "Confirme como chegar, a estrada do coll de Pal e a neve antes de sair de Barcelona."
        ]
      }
    ],
    "see": [
      "Bagà guarda o núcleo medieval, a praça com arcadas e o Palau dels Pinós.",
      "O Centro do Parque em Bagà fica na rua de la Vinya, número 1.",
      "O coll de Pal fica a 2.106 m e a 19 km de Bagà pela BV-4024.",
      "O Prat de Cadí mostra a parede norte da serra a partir de Estana.",
      "O GR-107, Camí dels Bons Homes, passa por Bagà em travessia de vários dias.",
      "O GR-150 contorna o parque e passa pelo coll de Pal rumo a Bagà."
    ],
    "history": [
      "A ideia de proteger a serra do Cadí já aparecia em planos da Generalitat em 1932. Em 1966 foi criada a Reserva Nacional de Caça del Cadí e, em 1982, o espaço natural de interesse nacional do Pedraforca. O parque natural foi declarado em 1983 e, em 2003, entrou na rede Natura 2000 na região alpina.",
      "Bagà tem origem ligada à carta de povoamento concedida por Galceran IV de Pinós em 1233. A vila foi centro das posses dos Pinós e capital do Alt Berguedà. Séculos depois, os caminhos de montanha também guardam a memória dos cátaros que fugiam da perseguição entre os séculos XIII e XIV, hoje lembrada no GR-107."
    ]
  },
  {
    "n": 37,
    "id": "fonts-del-llobregat",
    "name": "Fonts del Llobregat, Castellar de n'Hug e Jardins Artigas",
    "categories": [
      "natureza",
      "vilas",
      "parques"
    ],
    "region": "Berguedà",
    "lat": 42.2823,
    "lng": 2.0129,
    "areaNote": "Ponto representativo: as Fonts del Llobregat, abaixo de Castellar de n'Hug, onde nasce o rio Llobregat",
    "priceTag": "Fonts sem ingresso citado",
    "glance": {
      "effort": "Caminhada curta com escadas nas Fonts e nos Jardins Artigas",
      "season": "Fonts o ano todo segundo o turismo oficial; Tren del Ciment com calendário próprio",
      "stay": "Um dia inteiro, com 240 a 480 minutos no conjunto",
      "transport": "Carro muito recomendado; ônibus regional existe, com poucos dados oficiais de frequência"
    },
    "km": 137,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "nearby": [
      "cadi-moixero",
      "pedraforca"
    ],
    "links": [
      {
        "label": "Fonts del Llobregat, Prefeitura de Castellar de n'Hug",
        "url": "https://www.ajcastellardenhug.cat/turisme/llocs-dinteres/fonts-del-llobregat.html"
      },
      {
        "label": "Fonts del Llobregat, Turismo do Berguedà",
        "url": "https://www.elbergueda.cat/ca/pl156/descobreix/natura/gaudeix-de-l-aigua/id1667/les-fonts-del-llobregat.htm"
      },
      {
        "label": "Jardins Artigas, Turismo de La Pobla de Lillet",
        "url": "https://turismelillet.cat/tour-item/jardins-artigas/"
      },
      {
        "label": "Tren del Ciment, Turistren FGC",
        "url": "https://turistren.cat/es/trenes/tren-del-ciment/"
      },
      {
        "label": "Transporte público no Berguedà, T-mobilitat",
        "url": "https://t-mobilitat.cat/web/t-mobilitat/corona7"
      }
    ],
    "description": [
      "Este é um passeio de montanha que junta natureza e história industrial no alto Berguedà. Em Castellar de n'Hug, a água sai da rocha nas Fonts del Llobregat e forma o começo de um dos rios mais importantes da Catalunha. Perto dali, em La Pobla de Lillet, ficam os Jardins Artigas, ligados a Antoni Gaudí, e a estação do Tren del Ciment.",
      "O conjunto pede planejamento. As Fonts ficam a 1 km de Castellar de n'Hug por caminho sinalizado, com cerca de 20 minutos de descida por trecho. Já o Tren del Ciment percorre 3,5 km em 20 minutos entre La Pobla de Lillet e o Museu del Ciment, parando nos Jardins Artigas, mas só circula em dias marcados no calendário da temporada."
    ],
    "cost": [
      {
        "list": [
          "Nas páginas oficiais consultadas não aparece preço de ingresso para as Fonts del Llobregat nem para passear por Castellar de n'Hug.",
          "Os Jardins Artigas custam 5,50 euros na entrada geral, com entrada infantil de 6 a 13 anos a 2,80 euros e gratuidade de 0 a 5 anos.",
          "No Tren del Ciment, os preços publicados até 1 de novembro de 2026 mostram dois valores para o ingresso combinado de trem, Jardins Artigas e Museu del Ciment para maiores de 16 anos: 15,50 e 20,50 euros.",
          "O site da FGC também mostra tabelas divergentes para o trem sozinho. Confirme o valor na loja oficial antes de comprar; o preço de 2027 não foi confirmado."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Para o Tren del Ciment, a FGC recomenda comprar pela loja oficial e entrar com o ingresso no celular.",
          "Nos Jardins Artigas, a entrada é comprada na bilheteria do local, sem venda antecipada, e a bilheteria fecha 30 minutos antes do jardim.",
          "Os horários dos Jardins Artigas mudam por temporada e a visita recomendada dura 40 minutos, segundo o turismo local.",
          "A vazão das Fonts varia com chuva e degelo, por isso a força da cascata não é promessa em nenhuma época."
        ]
      }
    ],
    "see": [
      "Fonts del Llobregat, onde a água brota da rocha e nasce o rio Llobregat.",
      "Castellar de n'Hug, vila de pedra e madeira ligada ao Parque Natural do Cadí-Moixeró.",
      "Jardins Artigas, jardim de Gaudí junto ao rio em La Pobla de Lillet.",
      "Tren del Ciment, trem turístico de 3,5 km entre La Pobla de Lillet e o Museu del Ciment.",
      "Museu del Ciment, na antiga fábrica Asland do Clot del Moro, em Castellar de n'Hug.",
      "Mosteiro de Santa Maria de Lillet, conjunto românico a cerca de 2 km de La Pobla de Lillet."
    ],
    "history": [
      "Castellar de n'Hug aparece ligado a um antigo castelo e à igreja de Santa Maria, em uma estrutura de vila medieval. O turismo oficial situa o nome Castellar já documentado no século IX e conta que o núcleo cresceu ao redor do castelo e da igreja. Na mesma paisagem, o Mosteiro de Santa Maria de Lillet é citado em documento de 819 e teve a igreja primitiva consagrada em 833, o que mostra a antiguidade do povoamento do vale.",
      "No começo do século XX, Eusebi Güell impulsionou a fábrica de cimento Asland no Clot del Moro, que funcionou de 1904 a 1975 segundo o museu. Para as minas de carvão do Catllaràs, Güell encomendou a Gaudí o Xalet del Catllaràs. Durante a estadia no vale, Gaudí ficou na casa da família Artigas e, em agradecimento pela hospitalidade, presenteou a família com o desenho dos Jardins Artigas, segundo o turismo de La Pobla de Lillet. O Tren del Ciment reaproveita parte da antiga ferrovia que ligava a fábrica a Guardiola de Berguedà."
    ]
  },
  {
    "n": 38,
    "id": "esqui-nordico-cerdanya",
    "name": "Esqui nórdico na Cerdanya e no Alt Urgell",
    "categories": [
      "inverno",
      "natureza"
    ],
    "region": "Cerdanya e Alt Urgell, Pirineus catalães",
    "lat": 42.5,
    "lng": 1.8,
    "areaNote": "Ponto representativo: Guils Fontanera, com coordenadas aproximadas da estação. As 5 estações ficam espalhadas e cada uma tem ponto próprio nesta ficha",
    "priceTag": "Forfait de dia a 17,50 € em Lles",
    "glance": {
      "effort": "Do passeio curto ao treino longo, conforme o circuito escolhido.",
      "season": "Inverno, só com neve e abertura oficial de cada estação.",
      "stay": "Um dia por estação, ou fim de semana para juntar Lles e Aransa.",
      "transport": "Carro recomendado. Sem carro, R3 até Puigcerdà ou La Molina e trecho final por confirmar."
    },
    "km": 166,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "cadi-moixero",
      "pedraforca",
      "neve-pirineus-de-lleida"
    ],
    "links": [
      {
        "label": "Tot Nòrdic, dossiê da temporada 2026/2027",
        "url": "https://www.totnordic.com/wp-content/uploads/2026/12/DOSSIER_DE_PREMSA_TOT-NORDIC-26-27.pdf"
      },
      {
        "label": "Lles, guia e preços oficiais",
        "url": "https://lles.net/esqui-nordic-cerdanya/"
      },
      {
        "label": "Sant Joan de l'Erm, estação e refúgio",
        "url": "https://santjoandelerm.org/"
      },
      {
        "label": "Tuixent-La Vansa no turismo oficial da Catalunha",
        "url": "https://www.catalunya.com/es/continguts/propostes/practica-esqui-de-fondo-o-disfruta-de-excursiones-con-raquetas-de-nieve-en-la-estacion-de-esqui-nordico-de-tuixent-la-vansa-1-4-664405"
      },
      {
        "label": "Rodalies, horários da R3",
        "url": "http://rodalies.gencat.cat/web/.content/01_Actualitat/2026/02_02_PAT_R3/R3-Horaris-tren-fins-La-Tor-de-Querol-a-partir-06.07_V7.pdf"
      }
    ],
    "description": [
      "São 5 estações de esqui de fundo, também chamado esqui nórdico, ligadas pela marca Tot Nòrdic. Guils Fontanera, Lles e Aransa ficam na Cerdanya. Tuixent-La Vansa e Sant Joan de l'Erm ficam no Alt Urgell, já fora do vale da Cerdanya.",
      "Não há teleféricos para descer pistas. Você desliza em circuitos preparados na neve, no estilo clássico, com os esquis em trilhos marcados, ou no estilo patinador. A abertura de cada estação depende da neve e do comunicado oficial do dia, por isso neve nunca é promessa nesta ficha."
    ],
    "cost": [
      {
        "list": [
          "Em Lles, o forfait adulto custa 17,50 € por dia e o reduzido, para crianças de 6 a 12 anos e maiores de 65 anos, custa 9 € por dia.",
          "Em Lles, o acesso para raquetes custa 7,50 € por dia e o seguro de acidentes custa 2,50 €.",
          "O aluguel clássico em Lles custa 19 € por dia, com esquis, botas e bastões, e o de raquetes com bastões custa 13 € por dia.",
          "Preços de Guils Fontanera, Aransa e Tuixent-La Vansa não foram confirmados em página oficial aberta para esta ficha."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Antes de sair, confira o comunicado de neve e a abertura oficial da estação escolhida. Sem essa confirmação, não trate a viagem como garantida.",
          "Em Lles, o aluguel de material abre das 9h às 17h nos dias de funcionamento indicados no comunicado de neve.",
          "Em Sant Joan de l'Erm, aulas e saídas guiadas de raquetes pedem reserva com pelo menos 2 dias de antecedência, segundo a página da estação.",
          "Horários de Guils Fontanera, Aransa e Tuixent-La Vansa ficam como não confirmados nesta ficha."
        ]
      }
    ],
    "see": [
      "Guils Fontanera tem 34 km de pistas de esqui e 13,7 km de itinerários de raquetes, entre 1.905 m e 2.080 m, segundo o Tot Nòrdic.",
      "Lles tem até 25 km de pistas de esqui nórdico e até 25 km de trilhas de raquetes a 1.960 m, em Cap del Rec.",
      "Aransa tem 30,5 km de pistas de esqui e 18,5 km de itinerários de raquetes, segundo o Tot Nòrdic.",
      "Tuixent-La Vansa tem 21 km de pistas de esqui e 11,5 km de itinerários de raquetes, segundo o Tot Nòrdic.",
      "Sant Joan de l'Erm tem 42 km de pistas de esqui e 18,5 km de raquetes, segundo o Tot Nòrdic."
    ],
    "history": [
      "O esqui de fundo chegou cedo a estas montanhas. Sant Joan de l'Erm e Lles abriram em 1970, Tuixent-La Vansa em 1978, Aransa em 1986 e Guils Fontanera em 1993, segundo as páginas históricas consultadas. Em Sant Joan de l'Erm, o santuário novo foi inaugurado em 1959, perto do Pla de la Basseta, onde hoje fica a base da estação.",
      "Hoje as estações trabalham juntas na Mancomunitat de Municípios para a Promoção do Esqui Nórdico, sob a marca Tot Nòrdic. O forfait de temporada vale nas estações da rede, o que ajuda quem volta várias vezes no inverno. Para quem vem de Barcelona uma vez, o passe de dia costuma bastar, mas compare sempre na página oficial da estação."
    ]
  },
  {
    "n": 39,
    "id": "via-verda-carrilet",
    "name": "Via Verda del Carrilet: Olot a Girona",
    "categories": [
      "natureza",
      "vilas"
    ],
    "region": "Garrotxa, Selva e Gironès",
    "lat": 42.1807,
    "lng": 2.4915,
    "areaNote": "Ponto representativo: saída em Olot",
    "priceTag": "Grátis · bicicleta à parte",
    "glance": {
      "stay": "De meio dia a dois dias",
      "transport": "Dá para ir de ônibus",
      "season": "Primavera e outono",
      "effort": "Descida suave no geral, com uma subida curta no começo e cerca de 55 km no total."
    },
    "km": 110,
    "stays": [
      "meio-dia",
      "dia",
      "fim-de-semana"
    ],
    "nearby": [
      "garrotxa",
      "girona",
      "besalu"
    ],
    "links": [
      {
        "label": "Ecovies de Girona: Carrilet I",
        "url": "https://www.ecoviesdegirona.cat/en/greenways/carrilet-i-greenway"
      },
      {
        "label": "TEISA: linha Girona–Olot por Amer",
        "url": "https://www.teisa-bus.com/pdf/pdf_linies13.pdf"
      },
      {
        "label": "Garrotxa amb Bici: preços",
        "url": "https://garrotxambici.com/tarifes-lloguer-bicicletes-a-la-garrotxa/"
      }
    ],
    "description": [
      "A Via Verda del Carrilet I reaproveita o leito do pequeno trem que ligava Olot a Girona. São cerca de 55 km para pedalar ou caminhar, passando por vulcões adormecidos, o vale d'en Bas, os rios Brugent e Ter e uma sequência de vilas.",
      "Não é preciso fazer tudo. Como há ônibus entre as vilas e as duas pontas, dá para escolher uma etapa de meio dia, fazer a descida inteira num dia ou dividir em dois."
    ],
    "cost": [
      {
        "list": [
          "Usar a via verde é grátis.",
          "Na Garrotxa amb Bici, de Olot, bicicleta de cicloturismo ou BTT custa de 33 a 39 € por dia; elétrica, 70 €.",
          "O traslado de Girona a Olot pela mesma empresa custa 91 € em dia útil e 96 € em fim de semana, até 4 pessoas, sem o aluguel."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A Garrotxa amb Bici (Avinguda Estació, 10, Olot) pede reserva com ao menos 15 dias de antecedência, documento e, nas elétricas, caução.",
          "A empresa fecha de 23 de dezembro a 7 de janeiro.",
          "Nos ônibus interurbanos da TEISA a bicicleta vai limpa no bagageiro, sem taxa, uma por pessoa e no máximo duas nos veículos com mais de 45 lugares.",
          "Há um serviço Bici-Bus com reboque para 20 bicicletas aos sábados, domingos e feriados; reserva recomendada."
        ]
      }
    ],
    "see": [
      "De Olot a Sant Esteve d'en Bas, começo plano.",
      "Passo do Coll d'en Bas e descida a Sant Feliu de Pallerols.",
      "De Les Planes a Amer pelo vale do Brugent.",
      "De Amer a Anglès, já no vale do Ter.",
      "Chegada por Bescanó e Salt até Girona."
    ],
    "history": [
      "Os projetos de um trem até Olot surgiram em meados do século XIX, mas a linha só abriu em 1911, depois de uma construção demorada. A Guerra Civil derrubou pontes, as enchentes de 1940 levaram trilhos e, apesar do bom número de passageiros, a situação econômica levou ao fechamento em julho de 1969.",
      "A partir dos anos 1990 o leito foi recuperado como via verde, com 12 pontes e um túnel ao longo do trajeto. Várias estações ganharam novos usos: centro de informação em Les Preses, bares em Sant Feliu, Amer e Bescanó."
    ]
  },
  {
    "n": 40,
    "id": "alta-garrotxa",
    "name": "Alta Garrotxa: Sadernes e Sant Aniol",
    "categories": [
      "natureza",
      "parques"
    ],
    "region": "Garrotxa",
    "lat": 42.2705,
    "lng": 2.5956,
    "areaNote": "Ponto representativo: Sadernes",
    "priceTag": "Grátis · estacionamento 6 €",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Carro indispensável",
      "season": "Primavera e outono",
      "effort": "Caminhada longa e exigente até Sant Aniol; dá para fazer só um trecho e voltar."
    },
    "km": 149,
    "stays": [
      "dia"
    ],
    "overnight": true,
    "nearby": [
      "garrotxa",
      "besalu",
      "rupit"
    ],
    "links": [
      {
        "label": "Consorci de l'Alta Garrotxa: reserva do estacionamento",
        "url": "https://altagarrotxa.org/reserva-previa-aparcament/"
      },
      {
        "label": "Normas do espaço natural",
        "url": "https://altagarrotxa.org/normatives/normes-i-recomanacions/"
      },
      {
        "label": "Rede de trilhas Itinerànnia",
        "url": "https://www.itinerannia.net/"
      }
    ],
    "description": [
      "A Alta Garrotxa é uma área de montanha calcária, bem mais bruta que a zona dos vulcões, com paredões, bosques fechados e vales profundos. O passeio mais conhecido sai de Sadernes e sobe a riera de Sant Aniol, entre gargantas e poças, até uma igreja românica isolada.",
      "É um dia de natureza que pede preparo: o acesso é regulado, não há sinal no vale e o volume da água muda com as chuvas. Para achar outros caminhos sinalizados, use a rede Itinerànnia, que cobre o Ripollès, a Garrotxa e o Alt Empordà."
    ],
    "cost": [
      {
        "list": [
          "Caminhar é grátis.",
          "O estacionamento de Sadernes ou do Pont del Llierca, com reserva, custa 6 € por veículo.",
          "A reserva não pode ser alterada nem reembolsada: confira placa, data e e-mail antes de pagar."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Da Semana Santa a 12 de outubro, reserve o estacionamento nas datas marcadas no calendário do Consorci; a pé ou de bicicleta não há reserva de vaga.",
          "De 1º de março a 15 de dezembro, veículos não autorizados não entram na pista além do estacionamento de Sadernes.",
          "O QR chega por e-mail e deve ser baixado antes; quem sai do estacionamento não pode reentrar.",
          "É proibido pernoitar, acampar, fazer fogo e deixar lixo; cães ficam na guia."
        ]
      }
    ],
    "see": [
      "Sadernes e a ermida de Santa Cecília.",
      "Pont d'en Valentí sobre a riera.",
      "Gargantas da riera até a represa do Gomarell.",
      "Ermida de Sant Aniol d'Aguja.",
      "Salt del Brull, um desvio a partir da ermida.",
      "Salt de la Núvia e a vista do vale de Sant Aniol."
    ],
    "history": [
      "O relevo é de calcário e margas, rochas que a água escava. Daí vêm as grutas, os sumidouros, os trechos em que a riera corre por baixo do leito e os paredões que fecham os vales. O espaço natural protegido tem 32.865 hectares e entrou no plano catalão de áreas de interesse natural em 1992.",
      "Há vestígios pré-históricos e romanos na região, monges beneditinos se instalaram em Sant Aniol e, por séculos, muita gente viveu da produção de carvão vegetal. Com a chegada do gás de botijão essa economia acabou e, a partir dos anos 1960, o território se esvaziou. Desde 2000 é gerido por um consórcio com sede na reitoria de Sadernes."
    ]
  },
  {
    "n": 41,
    "id": "serra-albera",
    "name": "Serra de l'Albera: dólmens, Requesens e tartarugas",
    "categories": [
      "natureza",
      "parques",
      "mosteiros"
    ],
    "region": "Alt Empordà",
    "lat": 42.3893,
    "lng": 2.9994,
    "areaNote": "Ponto representativo: Espolla",
    "priceTag": "Serra grátis · castelo pago",
    "glance": {
      "stay": "Um ou dois dias",
      "transport": "Carro praticamente indispensável",
      "season": "Primavera e outono",
      "effort": "Passeios curtos até dólmens e trilhas oficiais de nível médio."
    },
    "km": 154,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "cap-de-creus-aiguamolls",
      "mosteiros",
      "figueres"
    ],
    "links": [
      {
        "label": "Parcs Naturals: áreas de interesse da Albera",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/albera/gaudeix-del-paratge/guia-de-visita/arees-dinteres/index.html"
      },
      {
        "label": "Centro de tartarugas: horários",
        "url": "https://www.tortugues.cat/horari-timetable/"
      },
      {
        "label": "Castelo de Requesens (turismo do Empordà)",
        "url": "https://empordaturisme.com/en/?p=26697"
      }
    ],
    "description": [
      "A serra de l'Albera é a ponta oriental dos Pireneus, onde a montanha chega ao Mediterrâneo na fronteira com a França. De um lado há hayedos e castanheiros, do outro sobreiros, vinhas e oliveiras.",
      "Num mesmo passeio cabem dólmens pré-históricos, um castelo reconstruído no meio da floresta, o mosteiro de Sant Quirze de Colera e a tartaruga mediterrânea. As distâncias são curtas no mapa, mas as estradas são lentas: escolha um lado por dia."
    ],
    "cost": [
      {
        "list": [
          "Os dólmens e as trilhas são gratuitos.",
          "O castelo de Requesens custa 10 € por adulto e 5 € de 8 a 12 anos, com visita guiada.",
          "O centro de tartarugas é gratuito para famílias, segundo o turismo do Empordà; confirme."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve a visita ao castelo antes de ir; o telefone de reservas atende das 9h às 13h: +34 627 501 595.",
          "O centro de tartarugas fecha de 1º de novembro a 20 de março e, fora de julho e agosto, às segundas.",
          "Circule só pelas pistas autorizadas, não faça fogo, não acampe e não toque nas tartarugas."
        ]
      }
    ],
    "see": [
      "Dólmens de Espolla.",
      "Centro de Reprodução de Tartarugas, em Garriguella.",
      "Castelo de Requesens.",
      "Mosteiro de Sant Quirze de Colera.",
      "Caminho de romaria de Cantallops a Santa Maria de Requesens.",
      "Faig de la Pedra, na floresta de Requesens."
    ],
    "history": [
      "A Albera tem os passos mais baixos de todos os Pireneus e por isso sempre foi lugar de travessia. Os primeiros construtores deixaram dólmens e menhires na vertente sul; romanos e peregrinos cruzaram o Pertús e, na Idade Média, surgiram castelos, igrejas e o mosteiro de Sant Quirze.",
      "A natureza também é de fronteira: espécies do norte convivem com as mediterrâneas. O Paratge Natural foi criado por lei em 1986, em boa parte para proteger os hayedos do alto Orlina e a tartaruga do vale de Sant Quirze. Quase todo o terreno é privado, com gado criado solto."
    ]
  },
  {
    "n": 42,
    "id": "monells-ullastret",
    "name": "Monells e Ullastret",
    "categories": [
      "vilas"
    ],
    "region": "Baix Empordà, Girona",
    "lat": 41.9753,
    "lng": 2.9983,
    "areaNote": "Ponto representativo: Monells. Ullastret e o sítio ibérico ficam em pontos separados, listados em pontosSeparados",
    "priceTag": "7 euros no sítio ibérico",
    "glance": {
      "effort": "Ruas de pedra e subida de colina",
      "season": "Ano todo, museu fecha segunda",
      "stay": "Um dia inteiro",
      "transport": "Carro muito recomendado"
    },
    "km": 128,
    "stays": [
      "dia"
    ],
    "nearby": [
      "calas-de-palamos",
      "cami-de-ronda",
      "illes-medes"
    ],
    "links": [
      {
        "label": "MAC Ullastret, planejar a visita",
        "url": "https://www.mac.cat/ca/Visita-ns-Portada/Ullastret-Portada-Seu/Planifica-la-visita-Ullastret"
      },
      {
        "label": "Prefeitura de Cruïlles, Monells e Sant Sadurní",
        "url": "https://www.cmss.cat/ca/visit-cmss/els-nostres-pobles/monells/"
      },
      {
        "label": "Prefeitura de Ullastret, história",
        "url": "https://ullastret.cat/coneix/historia/"
      },
      {
        "label": "Patrimônio da Generalitat, cidade ibérica",
        "url": "https://patrimoni.gencat.cat/ca/coleccio/ciutat-iberica-dullastret"
      }
    ],
    "description": [
      "Monells e Ullastret juntam duas vilas medievais de pedra e a maior cidade ibérica descoberta até hoje na Catalunha, segundo o Museu de Arqueologia da Catalunha. Em Monells, o centro é a praça Jaume I, com arcadas em três lados. Em Ullastret, as ruas estreitas ficam dentro de muralhas medievais bem conservadas.",
      "O sítio ibérico fica no Puig de Sant Andreu, a cerca de 2 km da vila de Ullastret, segundo a prefeitura local. A visita recomendada pelo museu dura cerca de 1 hora e 30 minutos e sobe a colina até o museu no topo. Sem carro, o passeio exige muito planejamento, porque os ônibus locais citados nas fontes são de dias úteis e têm poucas saídas."
    ],
    "cost": [
      {
        "list": [
          "Passear pelas ruas de Monells e da vila de Ullastret não tem ingresso citado nas fontes oficiais consultadas.",
          "A entrada geral do sítio ibérico e do museu custa 7 euros e a reduzida custa 5 euros para quem tem direito, segundo o patrimônio da Generalitat.",
          "Menores de 16 anos têm entrada gratuita no MAC Ullastret, segundo a página de planejamento do museu.",
          "O museu avisa que um trecho da muralha desabou, que há um percurso provisório e que as tarifas terão redução, mas o valor reduzido atual não estava confirmado na página aberta."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A entrada do MAC Ullastret pode ser comprada pela internet ou na bilheteria, segundo o museu.",
          "Para visita individual livre, a página de perguntas do museu diz que não é preciso reservar com antecedência.",
          "Grupos de mais de 10 pessoas, grupos educativos, agências e visitas guiadas precisam de reserva prévia, segundo o museu.",
          "O museu fecha às segundas, exceto a segunda de Páscoa, e também em 1 e 6 de janeiro e em 25 e 26 de dezembro."
        ]
      }
    ],
    "see": [
      "A praça Jaume I de Monells tem planta irregular e arcadas de pedra em três dos quatro lados.",
      "A plaça de l'Oli e o carrer dels Arcs mostram o lado gótico de Monells citado pela prefeitura.",
      "A igreja de Sant Genís de Monells fica no bairro da Riera e é citada em documento de 1019.",
      "A vila de Ullastret conserva muralhas medievais, ruas estreitas e uma llotja gótica coberta.",
      "A cidade ibérica de Ullastret conserva muralha, casas, rua de pedra, cisternas e restos de templos.",
      "O museu do MAC Ullastret fica no topo da colina e ajuda a entender a cidade ibérica."
    ],
    "history": [
      "A cidade ibérica de Ullastret foi capital dos indigetes entre os séculos VI e II antes de Cristo, segundo o MAC. O conjunto tinha dois povoados, Puig de Sant Andreu e Illa d'en Reixac, além de uma necrópole. Só o Puig de Sant Andreu pode ser visitado hoje. Com a chegada dos romanos, no contexto da Segunda Guerra Púnica, o lugar foi abandonado no fim do século III ou no início do século II antes de Cristo.",
      "Monells cresceu ao redor de um castelo antigo, do qual restam muralhas e torres, segundo a prefeitura. A praça Jaume I foi cenário de um mercado medieval muito importante. A prefeitura também conta que, em 1234, a mitgera de Monells, medida de grãos, passou a ser base para medir grãos e definir preço em todo o bispado de Girona, junto com a de Girona. Ullastret medieval manteve estrutura de vila fechada, com muralhas ao redor de ruas estreitas e inclinadas."
    ]
  },
  {
    "n": 43,
    "id": "calas-de-palamos",
    "name": "Calas de Palamós: Castell, s'Alguer, Estreta e El Crit",
    "categories": [
      "costa",
      "natureza"
    ],
    "region": "Baix Empordà, Costa Brava",
    "lat": 41.8629,
    "lng": 3.1563,
    "areaNote": "Ponto representativo: a Platja de Castell, em Palamós. As outras calas ficam a pé pelo camí de ronda, para o sul em s'Alguer e para o norte em Estreta e El Crit, esta já em Mont-ras",
    "priceTag": "Grátis, com estacionamento pago na temporada",
    "glance": {
      "stay": "Um dia para Castell e s'Alguer com calma. Somar Estreta e El Crit pede dia inteiro e caminhada longa.",
      "transport": "Ônibus regular da Moventis Sarfa liga a Costa Brava a Barcelona, mas horários e preço não foram confirmados em página oficial aberta. Da cidade até as calas o trecho final é a pé.",
      "season": "A paisagem pode ser visitada o ano todo. Serviços de praia e salva-vidas em Castell são da temporada de banho, e o acesso de carro ao espaço natural é regulado na primavera e no verão.",
      "effort": "Castell é a mais simples das quatro. s'Alguer tem escadas e não é adaptada, e Estreta e El Crit só se alcançam a pé, sem serviços."
    },
    "km": 119,
    "stays": [
      "dia"
    ],
    "nearby": [
      "cami-de-ronda",
      "illes-medes",
      "monells-ullastret"
    ],
    "links": [
      {
        "label": "Visit Palamós: Platja de Castell",
        "url": "https://visitpalamos.cat/platja-de-castell/"
      },
      {
        "label": "Visit Palamós: camí de ronda da Fosca a Castell",
        "url": "https://visitpalamos.cat/cami-de-ronda-de-la-fosca-a-castell/"
      },
      {
        "label": "Generalitat: espaço natural Castell-Cap Roig",
        "url": "https://mediambient.gencat.cat/ca/05_ambits_dactuacio/patrimoni_natural/senp_catalunya/espais_sistema/girona/ctc/"
      },
      {
        "label": "Ajuntament de Palamós: regulação de acesso e estacionamento",
        "url": "https://infopalamos.cat/sinicia-la-regulacio-dacces-amb-vehicle-motoritzat-a-lespai-dinteres-natural-castell-cap-roig-3/"
      },
      {
        "label": "Moventis Sarfa: linhas da Costa Brava",
        "url": "https://www.moventis.es/es/Marcas/moventis-sarfa"
      }
    ],
    "description": [
      "Quatro praias bem diferentes dividem o mesmo trecho protegido da Costa Brava, entre Palamós e Mont-ras. Castell é a grande faixa de areia sem urbanização, s'Alguer é a calinha das casinhas de pescadores, e Estreta e El Crit são as mais isoladas, cercadas de pinheiros e falésias e sem serviços.",
      "O fio que liga tudo é o camí de ronda, o caminho costeiro que sai da Platja Gran de Palamós, passa pela Fosca e segue rumo a Cap Roig. Quem vem de Barcelona sem carro precisa planejar bem, porque o ônibus deixa na cidade e o resto é caminhada, e as calas do norte ficam longe do centro."
    ],
    "cost": [
      {
        "list": [
          "Entrar nas praias não teve preço confirmado nas fontes oficiais consultadas.",
          "O estacionamento de Castell cobra tarifa de 1 de maio até o fim do verão, todos os dias, segundo a prefeitura de Palamós. O valor da tarifa não foi confirmado.",
          "Fora desse período, a página oficial consultada não confirma se o estacionamento fica grátis para visitantes. Confira antes de ir.",
          "O preço e os horários do ônibus entre Barcelona e Palamós não foram confirmados em página oficial da operadora aberta nesta pesquisa."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não foi encontrada reserva para entrar nas praias nas fontes oficiais consultadas.",
          "O estacionamento de Castell tem até 600 vagas e um painel na estrada C-31 avisa quando lota, segundo a prefeitura.",
          "Na temporada, veículos sem autorização não passam do estacionamento para dentro do espaço natural. A pé e de bicicleta o acesso segue aberto.",
          "Para o ônibus da Moventis Sarfa, confirme horário de ida e de volta no mesmo dia antes de sair de Barcelona."
        ]
      }
    ],
    "see": [
      "A Platja de Castell, faixa larga de areia fina com mais de 300 m, pinheiros e campos atrás, sem prédios na beira do mar.",
      "A Cala s'Alguer, calinha de pedras com casinhas brancas de pescadores de portas e janelas coloridas.",
      "A Cala Estreta, faixa estreita entre falésias e pinheiros, só com acesso a pé e sem serviços.",
      "A Cala El Crit, em Mont-ras, com areia grossa, pedras e antigas barracas de pescadores, também só a pé.",
      "O povoado ibérico de Castell, ruínas numa pequena península numa ponta da praia de Castell.",
      "O camí de ronda entre a Fosca, Castell e Cap Roig, com vistas do mar, das falésias e das ilhas Formigues."
    ],
    "history": [
      "A presença humana antiga aparece no povoado ibérico de Castell, também chamado de Sa Cobertera, numa pequena península junto à praia. Segundo a Generalitat, o assentamento vai do século VI a.C. até a época romana, com auge nos séculos IV e III a.C., ligado às rotas comerciais em volta da cidade grega de Empúries. Muito depois, s'Alguer virou um bairro de barracas de pescadores, que o Visit Palamós remonta ao século XV, e o conjunto foi declarado bem cultural de interesse nacional.",
      "A paisagem atual também é resultado de uma decisão recente. O Visit Empordà conta que, depois de forte mobilização popular, a prefeitura de Palamós fez um referendo em 1994 e a maioria votou pela proteção de Castell, evitando a urbanização. Parte das terras passou à Generalitat a partir de 2000. Hoje o espaço natural Castell-Cap Roig soma 1.105,63 ha entre Palamós, Palafrugell e Mont-ras, com 427,95 ha em terra e 677,68 ha no mar."
    ]
  },
  {
    "n": 44,
    "id": "cami-de-ronda",
    "name": "Camí de Ronda da Costa Brava",
    "categories": [
      "costa",
      "natureza"
    ],
    "region": "Costa Brava, Girona, Catalunha",
    "lat": 41.888,
    "lng": 3.1866,
    "areaNote": "Ponto representativo: Calella de Palafrugell, um trecho central. A ficha cobre trechos separados entre Blanes e Begur, não um início único",
    "priceTag": "Grátis para caminhar",
    "glance": {
      "stay": "Meio dia a 1 dia por trecho, sem tentar ligar tudo de uma vez.",
      "transport": "Trem até Blanes para o sul. Ônibus para S'Agaró, Palamós, Palafrugell e Begur, a confirmar.",
      "season": "Primavera e outono são as épocas mais equilibradas. Dá para caminhar o ano todo.",
      "effort": "Vários trechos têm subidas, descidas e escadas. Dificuldade oficial só onde a ficha indica fonte."
    },
    "km": 125,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "calas-de-palamos",
      "monells-ullastret",
      "illes-medes"
    ],
    "links": [
      {
        "label": "Spain.info, rota Sant Feliu a Begur",
        "url": "https://www.spain.info/es/rutas-senderismo/cami-ronda-costa-brava/"
      },
      {
        "label": "Catalunya Turisme, Camí de Ronda",
        "url": "https://catalunyaturisme.cat/es/camino-de-ronda/"
      },
      {
        "label": "Lloret de Mar oficial, caminho de ronda",
        "url": "https://lloretdemar.org/es/que-hacer-en-lloret/lloret-de-mar-de-dia/camino-de-ronda/"
      },
      {
        "label": "Visit Palafrugell, rotas",
        "url": "http://visitpalafrugell.cat/es/rutas/"
      },
      {
        "label": "Rodalies, trem e ônibus para Blanes e Lloret",
        "url": "https://rodalies.gencat.cat/es/nou-bitllets-combinats/tren-bus-blanes---lloret---tossa-de-mar"
      }
    ],
    "description": [
      "O Camí de Ronda não é uma trilha única para fazer de uma vez a partir de Barcelona. É uma rede de caminhos costeiros da Costa Brava, de Blanes a Portbou segundo a Catalunya Turisme, e esta ficha ajuda a escolher 1 trecho por dia entre Blanes e Lloret, S'Agaró, Palamós, Calella de Palafrugell a Begur, Sa Riera e Sa Tuna a Aiguafreda.",
      "A rota longa oficial entre Sant Feliu de Guíxols e Begur tem 43 km e é pensada para 2 dias, ou 3 para quem caminha pouco, segundo a Spain.info. Para um bate-volta, o melhor é escolher uma base com transporte claro, caminhar um trecho e voltar pelo mesmo ponto ou por outra base já confirmada."
    ],
    "cost": [
      {
        "list": [
          "Caminhar pelo caminho público não tem ingresso nas fontes oficiais consultadas.",
          "O custo principal é o transporte desde Barcelona, com preço atual não confirmado nesta ficha.",
          "Atrações no caminho, como jardins ou museus, podem ter cobrança própria não confirmada aqui."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "As fontes consultadas tratam os trechos como caminhos a pé, sem reserva para caminhar.",
          "Confira antes os horários atuais de trem e ônibus e a volta no mesmo dia.",
          "Confira também cortes e desvios, porque há trechos que podem estar fechados ou desviados."
        ]
      }
    ],
    "see": [
      "Blanes a Lloret pelo GR 92, com a praia de Santa Cristina no caminho.",
      "S'Agaró entre Sant Pol e Sa Conca, em caminho construído sobre a rocha.",
      "Palamós até la Fosca, s'Alguer e a praia de Castell, no trecho mais selvagem da rota longa.",
      "Calella de Palafrugell a Llafranc e Sant Sebastià, com escadas e marcas do GR 92.",
      "Sa Riera, a maior praia de areia de Begur, com ligação para Illa Roja e o Racó.",
      "Sa Tuna, antigo bairro de pescadores ao sul de Aiguafreda, para caminhar junto ao mar."
    ],
    "history": [
      "Os caminhos de ronda ligavam praias e localidades e serviam à vigilância da costa. A Catalunya Turisme explica que marinheiros podiam voltar por eles se um barco naufragasse e que também eram rota de vigilância do mercado negro marítimo nos séculos XIX e XX. O nome viria de fazer a ronda.",
      "A Spain.info liga a ronda ao Real Corpo de Carabineros de Costas e Fronteiras, que vigiava a zona contra contrabandistas. Nem todo trecho atual é antigo do mesmo jeito. O caminho de S'Agaró, por exemplo, foi construído entre 1949 e 1954 sobre a rocha, entre o mar e a urbanização."
    ]
  },
  {
    "n": 45,
    "id": "illes-medes",
    "name": "Illes Medes e L'Estartit",
    "categories": [
      "costa",
      "natureza",
      "parques"
    ],
    "region": "Baix Empordà",
    "lat": 42.05,
    "lng": 3.2208,
    "areaNote": "Ponto representativo: centro do arquipélago das Illes Medes, em frente a L'Estartit. O embarque e os serviços ficam no porto da vila",
    "priceTag": "Espai Medes 6 €, barco e mergulho à parte",
    "glance": {
      "effort": "Leve no barco, técnico no mergulho",
      "season": "Ano todo na vila, mar por temporada",
      "stay": "Um dia, com fim de semana se mergulhar",
      "transport": "Trem até Girona ou Flaçà e ônibus AMPSA"
    },
    "km": 142,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "monells-ullastret",
      "calas-de-palamos",
      "cami-de-ronda"
    ],
    "links": [
      {
        "label": "Parque natural, dados oficiais",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/illes-medes/el-parc/dades-dinteres/"
      },
      {
        "label": "Turismo de L'Estartit, Illes Medes",
        "url": "https://visitestartit.com/es/descubre/islas-medas/"
      },
      {
        "label": "Catalunya.com, parque natural",
        "url": "https://www.catalunya.com/ca/continguts/patrimoni-natural/parc-natural-del-montgri-les-illes-medes-i-el-baix-ter-17-17001-573549"
      },
      {
        "label": "Parque, mergulho responsável",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/illes-medes/gaudeix-del-parc/consells/consells/busseig-responsable"
      },
      {
        "label": "Espai Medes",
        "url": "http://www.espaimedes.cat/"
      },
      {
        "label": "AMPSA, carta de serviços",
        "url": "https://ampsa.org/files/pdf/Carta_de_serveis.pdf"
      }
    ],
    "description": [
      "As Illes Medes são sete ilhéus em frente a L'Estartit, dentro do Parc Natural del Montgrí, les Illes Medes i el Baix Ter. Em terra, são reserva natural integral e não recebem visita. No mar, formam uma das reservas marinhas mais conhecidas do Mediterrâneo ocidental, com posidônia, coralígeno, grutas e túneis submarinos.",
      "O programa realista saindo de Barcelona é um dia em L'Estartit: barco com visão submarina ou snorkel guiado, Espai Medes no porto e praia ou Pletera no fim do dia. Mergulho com cilindro pede centro autorizado, guia e condições do mar no dia. Nada disso é promessa de operação, e preço de barco e de mergulho não foi fechado nesta ficha."
    ],
    "cost": [
      {
        "list": [
          "O Espai Medes custava 6 euros na visita comentada da programação de verão de 2026 do parque, com reduzida de 4 euros e menores de 12 anos grátis naquela atividade.",
          "Barco com visão submarina, snorkel e mergulho são pagos à parte, por empresa. Preço, idade mínima e temporada de cada saída não foram confirmados nesta ficha.",
          "Ver as ilhas da praia e do passeio marítimo não tem ingresso nas fontes consultadas. Estacionamento grátis em L'Estartit não foi confirmado em fonte oficial.",
          "Em L'Estartit há zona azul regulada no verão. O regulamento municipal consultado indica serviço de 15 de junho a 30 de setembro, das 9 às 21 horas, com limite de 120 minutos na zona azul."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve barco, snorkel ou mergulho direto com empresa autorizada e confirme ponto de encontro no porto, idade mínima, equipamento incluído e regra de cancelamento por mar ruim.",
          "O parque recomenda mergulho com guia instrutor credenciado. Não tocar nem alimentar animais e não tocar no coralígeno fazem parte das regras publicadas pelo parque.",
          "Sem carro, monte a volta antes de sair de Barcelona. Trem até Girona ou Flaçà e ônibus AMPSA até L'Estartit exigem conferir horário do dia, sem inventar conexão.",
          "Vento, corrente e visibilidade podem mudar a saída. Água calma, visibilidade boa e operação da empresa nunca são promessa nesta ficha.",
          "Volta da Gola do Ter tem 8,7 km e é fácil. Cala Pedrosa tem 300 m de desnível e é moderada."
        ]
      }
    ],
    "see": [
      "Arquipélago de sete ilhéus a cerca de um quilômetro de L'Estartit, sem desembarque para o visitante.",
      "Barco com visão submarina ao redor das Medes, sem entrar na água.",
      "Snorkel e mergulho guiados na reserva marinha parcial, com empresas autorizadas.",
      "Espai Medes no porto de L'Estartit, centro de interpretação marinha do parque.",
      "Praia de L'Estartit e lagoas da Pletera, com vista para as ilhas.",
      "Costa do Montgrí e Cala Pedrosa, falésias e enseadas ao norte do porto."
    ],
    "history": [
      "As Medes já foram fortificação, refúgio de piratas, prisão e guarnição militar, segundo o turismo oficial catalão. A fortificação na Meda Gran começou no século 15 com os cavaleiros do Santo Sepulcro, foi abandonada décadas depois e os restos foram usados como prisão no século 18, com guarnição até 1890. Os últimos habitantes saíram em 1934 e o arquipélago ficou desabitado.",
      "A proteção moderna começou com a ordem de 25 de novembro de 1983, que proibiu pesca e extração de recursos marinhos vivos no litoral das Medes. A lei de 1990 ampliou a conservação do fundo marinho e, em 2010, a Lei 15/2010 criou o parque natural que une Montgrí, Medes e Baix Ter, com a parte emersa como reserva integral e o mar ao redor como reserva parcial."
    ]
  },
  {
    "n": 46,
    "id": "montseny",
    "name": "Parque Natural do Montseny",
    "categories": [
      "parques",
      "natureza"
    ],
    "region": "Vallès Oriental, Osona e Selva",
    "lat": 41.773,
    "lng": 2.4635,
    "areaNote": "Ponto representativo: Santa Fe del Montseny",
    "priceTag": "Acesso gratuito · ônibus do parque pago",
    "glance": {
      "stay": "Um dia",
      "transport": "Trem e Bus Parc em fins de semana e feriados; carro ajuda",
      "season": "Todo o ano; outono é o mais procurado",
      "effort": "De passeio de 17 minutos a subidas de 5 horas"
    },
    "km": 74,
    "stays": [
      "dia"
    ],
    "nearby": [
      "sant-llorenc-del-munt",
      "sau-guilleries",
      "girona"
    ],
    "links": [
      {
        "label": "Parque Natural do Montseny",
        "url": "https://parcs.diba.cat/web/montseny"
      },
      {
        "label": "Transporte público do parque",
        "url": "https://parcs.diba.cat/ca/web/montseny/transport-public-integrat"
      }
    ],
    "description": [
      "O Montseny é o maciço mais alto perto de Barcelona, dividido entre o Vallès Oriental, Osona e a Selva. É parque natural e reserva da biosfera, com matas que mudam conforme a altitude: azinheiras embaixo, faias e abetos no alto e prados nos cumes.",
      "Vale por permitir dois programas diferentes: um passeio curto na floresta de Santa Fe ou uma subida de montanha ao Matagalls e ao Turó de l'Home. Decida qual antes de sair, porque os pontos de partida são distantes entre si."
    ],
    "cost": [
      {
        "list": [
          "A entrada no parque e as trilhas são livres.",
          "A passagem especial do Bus Parc custa 2,65 € e vale o dia todo, com subidas e descidas à vontade.",
          "Crianças de até 12 anos não pagam o Bus Parc.",
          "O pagamento nos ônibus é só em dinheiro. O trem é pago à parte, salvo se usar tarifa integrada."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O guia não encontrou exigência de reserva para visitar o parque ou usar o Bus Parc.",
          "No outono de 2025 houve controle de acesso em Fogars de Montclús e El Brull, e gente ficou sem lugar no ônibus para Santa Fe.",
          "Estacione só nas vagas marcadas; há fiscalização.",
          "Consulte a previsão do tempo antes de subir aos cumes e leve agasalho. Em emergência, ligue 112."
        ]
      }
    ],
    "see": [
      "Santa Fe del Montseny e a floresta de faias.",
      "Caminhada curta e acessível até a Font del Frare.",
      "Turó de l'Home e les Agudes, o teto do maciço.",
      "Matagalls, o cume da cruz.",
      "Sant Marçal, ponto de partida pelo lado norte.",
      "O povoado de Montseny, no pé do maciço."
    ],
    "history": [
      "As rochas contam duas épocas. A base do maciço é de rochas ígneas e metamórficas com 300 a 550 milhões de anos, entre elas as ardósias escuras que afloram perto dos cumes. Por cima há camadas sedimentares formadas a partir de cerca de 300 milhões de anos atrás.",
      "A mata de Santa Fe forneceu lenha, quase sempre transformada em carvão para pesar menos no lombo das mulas, até a estrada chegar no começo do século XX. O Montseny virou reserva da biosfera em 1978 e recebeu o nome de parque natural em 1987. No Turó de l'Home, o observatório meteorológico funciona desde 1932."
    ]
  },
  {
    "n": 47,
    "id": "sant-llorenc-del-munt",
    "name": "Sant Llorenç del Munt i l'Obac",
    "categories": [
      "parques",
      "natureza"
    ],
    "region": "Vallès Occidental, Bages e Moianès",
    "lat": 41.6411,
    "lng": 2.0177,
    "areaNote": "Ponto representativo: La Mola",
    "priceTag": "Acesso gratuito · transporte pago",
    "glance": {
      "stay": "Um dia",
      "transport": "FGC até Terrassa e ônibus em fins de semana",
      "season": "Todo o ano; no verão, saia cedo",
      "effort": "Subida a pé de 2 horas ou mais até La Mola"
    },
    "km": 40,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "montserrat",
      "montseny"
    ],
    "links": [
      {
        "label": "Parque Natural de Sant Llorenç del Munt i l'Obac",
        "url": "https://parcs.diba.cat/web/santllorenc"
      },
      {
        "label": "Transporte público do parque",
        "url": "https://parcs.diba.cat/web/santllorenc/transport-public-integrat"
      }
    ],
    "description": [
      "Um parque natural de montanhas de conglomerado a poucos quilômetros de Terrassa, entre o Vallès e o Bages. O símbolo é La Mola, um cume plano com um mosteiro românico no alto, visível de longe.",
      "É a subida clássica para quem está em Barcelona e quer caminhar um dia com vista, sem ir aos Pireneus. Nas encostas ficam Mura e Talamanca, povoados de pedra que servem de passeio sem subida."
    ],
    "cost": [
      {
        "list": [
          "As trilhas e o parque têm acesso livre.",
          "Ônibus M11: 2,40 € até o Coll d'Estenalles e 4,50 € até Mura ou Talamanca.",
          "A passagem combinada de FGC e ônibus a partir de Barcelona custa 11,65 €.",
          "Crianças de até 12 anos não pagam o M11."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O guia não encontrou exigência de reserva para subir à Mola.",
          "A linha M12, da serra de l'Obac, precisa ser pedida nos fins de semana com até uma hora de antecedência.",
          "Suba só a pé e não saia do caminho principal, para não agravar a erosão.",
          "Não há restaurante no cume: leve água e comida e traga o lixo de volta."
        ]
      }
    ],
    "see": [
      "La Mola, o cume de 1.103 metros.",
      "Mosteiro românico no alto da Mola.",
      "Coll d'Estenalles, a porta de entrada das trilhas.",
      "Serra de l'Obac, o lado mais sossegado do parque.",
      "Mura, vila de pedra com igreja românica.",
      "Talamanca e seu castelo."
    ],
    "history": [
      "O maciço é feito principalmente de conglomerado, arenito e argilito do começo do Eoceno. A erosão recortou essas camadas em paredões, agulhas arredondadas e cavidades, e deu às rochas o tom avermelhado que se vê perto de Mura.",
      "No cume, as primeiras menções a igrejas são de 947. A nova igreja do mosteiro foi consagrada em 1064, quando havia 14 monges, e a comunidade foi encolhendo até desaparecer. O conjunto é Bem Cultural de Interesse Nacional desde 1931. A proteção do maciço começou em 1972 e o parque natural foi declarado em 1987; hoje tem 13.694 hectares."
    ]
  },
  {
    "n": 48,
    "id": "sau-guilleries",
    "name": "Pantà de Sau e Guilleries-Savassona",
    "categories": [
      "natureza",
      "mosteiros",
      "vilas"
    ],
    "region": "Osona",
    "lat": 41.9728,
    "lng": 2.3929,
    "areaNote": "Ponto representativo: igreja de Sant Romà, no pantà de Sau",
    "priceTag": "Acesso gratuito · mosteiro pago",
    "glance": {
      "stay": "Um dia",
      "transport": "Carro muito recomendado",
      "season": "Todo o ano; mosteiro fecha em janeiro",
      "effort": "Caminhadas curtas, de 30 minutos a 1 h 30"
    },
    "km": 101,
    "stays": [
      "dia"
    ],
    "nearby": [
      "rupit",
      "montseny"
    ],
    "links": [
      {
        "label": "Vilanova de Sau: pantà de Sau",
        "url": "https://www.vilanovadesau.cat/turisme/llocs-dinteres/panta-de-sau.html"
      },
      {
        "label": "Mosteiro de Sant Pere de Casserres",
        "url": "https://santperedecasserres.cat/"
      },
      {
        "label": "Folheto do espaço natural (PDF)",
        "url": "https://parcs.diba.cat/documents/185992/229367783/DesplegableGuilleries_2020_CAT.pdf"
      }
    ],
    "description": [
      "Em Osona, o rio Ter vira uma represa comprida cercada por falésias avermelhadas e bosques. É o espaço natural das Guilleries-Savassona, onde ficam a torre da igreja alagada de Sant Romà, o mosteiro de Casserres e as ermidas de Savassona.",
      "Vale um dia de carro a partir de Barcelona: paisagem de água e rocha, patrimônio românico e trilhas curtas, sem subida de montanha. Combina bem com Rupit, do outro lado das falésias."
    ],
    "cost": [
      {
        "list": [
          "A represa, os mirantes e as trilhas têm acesso livre.",
          "O mosteiro de Casserres cobra 5 €, com entrada reduzida de 3 €.",
          "Menores de 7 anos não pagam no mosteiro.",
          "Passeios náuticos são de empresas da região: consulte o operador."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O guia não encontrou exigência de reserva para a represa ou as trilhas.",
          "A visita guiada mensal a Casserres, no terceiro domingo, deve ser combinada antes.",
          "O ônibus 488 entre Vic e Vilanova de Sau só roda com reserva prévia.",
          "Já houve controle de carros no vale de Sau no verão: confira antes de ir."
        ]
      }
    ],
    "see": [
      "Pantà de Sau entre paredões e bosques.",
      "Torre da igreja submersa de Sant Romà de Sau.",
      "Mosteiro de Sant Pere de Casserres num meandro do Ter.",
      "Savassona: ermidas românicas e pedras gravadas.",
      "Tavèrnoles e Vilanova de Sau, as portas do vale.",
      "Morro de l'Abella, mirante fechado segundo a prefeitura."
    ],
    "history": [
      "A paisagem é de transição entre o clima mediterrâneo e o centro-europeu, com matas diversas e paredões de rocha nua onde vivem abutres. O espaço natural tem 8.376 hectares e é cuidado por um consórcio criado em 1998.",
      "As águas do Ter cobriram nos anos 1960 cerca de 18 km de vale e o povoado de Sant Romà de Sau. O campanário virou o medidor popular da seca na Catalunha. Um estudo de 2021 apontou a igreja, de 1061, como a mais antiga do mundo ainda de pé dentro da água."
    ]
  },
  {
    "n": 49,
    "id": "praias-do-garraf",
    "name": "Praias do Garraf",
    "categories": [
      "costa",
      "natureza"
    ],
    "region": "Garraf",
    "lat": 41.2541,
    "lng": 1.904,
    "areaNote": "Ponto representativo: praia de Garraf",
    "priceTag": "Praias gratuitas · trem pago",
    "glance": {
      "stay": "Meio dia ou um dia",
      "transport": "Trem R2 Sud até Garraf ou Sitges",
      "season": "Banho no verão; passeio o ano todo",
      "effort": "De praia na porta do trem a trilha íngreme"
    },
    "km": 29,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "sitges",
      "praias-do-maresme"
    ],
    "links": [
      {
        "label": "Turismo de Sitges: guia de praias (PDF)",
        "url": "https://www.sitgesanytime.com/wp-content/uploads/2026/10/05_Platges_i_Mar_CAT.pdf"
      },
      {
        "label": "Praia de Garraf",
        "url": "https://www.sitgesanytime.com/en/beaches/garraf-beach/"
      }
    ],
    "description": [
      "Entre Castelldefels e o centro de Sitges, a serra calcária do Garraf cai direto no mar e deixa pequenas enseadas entre falésias, uma praia de povoado com casinhas sobre a areia e calas onde o naturismo é aceito.",
      "Serve para quem quer mar perto de Barcelona sem a multidão das praias urbanas. A praia de Garraf é a única com trem praticamente na areia; as calas pedem caminhada. O passeio pela cidade de Sitges está na ficha dela."
    ],
    "cost": [
      {
        "list": [
          "O acesso às praias é livre.",
          "O trem é pago; o guia não tem o preço.",
          "Na Cala Morisca o estacionamento do restaurante é pago.",
          "Espreguiçadeiras, guarda-sol e bares são à parte, na temporada."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O guia não encontrou exigência de reserva para as praias.",
          "Em Garraf o estacionamento é de zona azul, com restrições.",
          "Nas calas não há trem na porta: conte a caminhada de ida e volta.",
          "Fora do verão, não espere salva-vidas nem bares. Em emergência, ligue 112."
        ]
      }
    ],
    "see": [
      "Praia de Garraf, com a estação ao lado.",
      "Casinhas sobre a areia e a adega modernista Güell.",
      "Cala Morisca, naturista entre penhascos.",
      "Praia de l'Home Mort, naturista e só a pé.",
      "Balmins, três pequenas calas junto ao centro de Sitges.",
      "Praia de Vallcarca, onde cachorros entram."
    ],
    "history": [
      "O maciço do Garraf é quase todo de calcário, cheio de cavidades e grutas verticais, com picos que mal passam dos 600 metros. Por isso a costa é recortada, e o palmito-anão, ou margalló, é uma das plantas típicas.",
      "Em Garraf, as casetes nasceram como abrigos de verão de ferroviários e se multiplicaram: em poucos anos depois de 1931, já eram 33, erguidas sobre estacas seguindo regras sobre distância entre elas. A Platja de l'Home Mort se apresenta como pioneira entre as praias gays, desde 1930."
    ]
  },
  {
    "n": 50,
    "id": "praias-do-maresme",
    "name": "Praias do Maresme",
    "categories": [
      "costa",
      "vilas"
    ],
    "region": "Maresme",
    "lat": 41.603,
    "lng": 2.6238,
    "areaNote": "Ponto representativo: Sant Pol de Mar",
    "priceTag": "Praias gratuitas · trem pago",
    "glance": {
      "stay": "Meio dia ou um dia",
      "transport": "Trem R1, direto de Barcelona",
      "season": "Banho no verão; passeio o ano todo",
      "effort": "Leve: praia junto à linha do trem"
    },
    "km": 51,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "praias-do-garraf",
      "montseny",
      "girona"
    ],
    "links": [
      {
        "label": "Praias de Sant Pol de Mar",
        "url": "https://www.santpol.cat/platges-de-sant-pol/serveis"
      },
      {
        "label": "Turismo de Canet de Mar",
        "url": "https://www.canetdemar.cat/platges"
      },
      {
        "label": "Linha R1 da Rodalies",
        "url": "https://rodalies.gencat.cat/en/sobre-rodalies/linies-i-estacions/servei_rodalia_barcelona/r1/index.html"
      }
    ],
    "description": [
      "O Maresme é a costa ao norte de Barcelona, em que o trem da linha R1 corre ao lado do mar e para em uma vila atrás da outra. Este roteiro reúne quatro delas: Vilassar de Mar, Canet de Mar, Sant Pol de Mar e Calella.",
      "É a saída de praia mais simples sem carro: embarque no centro de Barcelona e desça a poucos passos da areia. Escolha uma vila, ou duas vizinhas, em vez de tentar todas no mesmo dia."
    ],
    "cost": [
      {
        "list": [
          "O acesso às praias é livre.",
          "O trem é pago à parte; o guia não tem o preço.",
          "Espreguiçadeiras, sombra e bares são cobrados na temporada.",
          "Confirme o preço dos museus antes de ir."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "O guia não encontrou exigência de reserva para as praias.",
          "Confira a R1 no site da Rodalies antes de sair: temporais já interromperam trechos.",
          "Consulte a bandeira antes de entrar na água e atravesse a linha só pelas passagens.",
          "Fora da temporada não há salva-vidas. Em emergência, ligue 112."
        ]
      }
    ],
    "see": [
      "Vilassar de Mar, praias e casas de indianos.",
      "Praia de Canet, com a estação em frente.",
      "Casa Domènech i Montaner, o modernismo de Canet.",
      "Praias de Sant Pol, da central à mais natural.",
      "Praia grande de Calella e calas junto ao cabo.",
      "Farol de Calella no alto do cabo Capaspre."
    ],
    "history": [
      "A estrada de ferro entre Barcelona e Mataró, inaugurada em 28 de outubro de 1848, foi a primeira da Península Ibérica e é a origem da linha que hoje leva à praia. A costa é feita de areia grossa, vinda das rochas graníticas do interior.",
      "As vilas nasceram da pesca. Vilassar mandou gente à América e vive também das flores, com um grande mercado atacadista. Sant Pol cresceu em torno de um mosteiro, e Calella tomou o nome de uma pequena cala junto ao cabo Capaspre."
    ]
  },
  {
    "n": 51,
    "id": "mont-rebei",
    "name": "Congost de Mont-rebei",
    "categories": [
      "natureza",
      "parques"
    ],
    "region": "Pallars Jussà e Ribagorza",
    "lat": 42.0789,
    "lng": 0.6815,
    "areaNote": "Ponto representativo: o trecho estreito do congost, entre La Masieta, do lado catalão, e Montfalcó, do lado aragonês",
    "priceTag": "Trilha grátis, estacionamento pago em La Masieta",
    "glance": {
      "effort": "Trilha exposta, sem grade do lado do vazio",
      "season": "Primavera e outono, com verão bem cedo",
      "stay": "Um dia inteiro ou um fim de semana",
      "transport": "Carro quase indispensável no trecho final"
    },
    "km": 189,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "montsec",
      "geoparc-origens",
      "noguera-pallaresa"
    ],
    "links": [
      {
        "label": "Fundació Catalunya La Pedrera, Congost de Mont-rebei",
        "url": "https://www.fundaciocatalunya-lapedrera.com/ca/espais-natura/congost-mont-rebei"
      },
      {
        "label": "Reserva do estacionamento de La Masieta",
        "url": "https://fundaciocatalunya-lapedrera.com/ca/espais-natura/congost-mont-rebei/reserva-aparcament"
      },
      {
        "label": "Itinerários da Fundació Catalunya La Pedrera",
        "url": "https://www.fundaciocatalunya-lapedrera.com/es/espacios-naturaleza/desfiladero-mont-rebei/itinerarios"
      },
      {
        "label": "Turismo de Aragón, Congosto de Mont Rebei",
        "url": "https://www.turismodearagon.com/ficha/congosto-de-mont-rebei/"
      },
      {
        "label": "Turismo oficial da Catalunha, reserva de Mont-rebei",
        "url": "https://www.catalunya.com/ca/continguts/patrimoni-natural/reserva-natural-parcial-del-congost-de-mont-rebei-17-17004-9"
      }
    ],
    "description": [
      "O Congost de Mont-rebei é o corte que o rio Noguera Ribagorçana abre na serra do Montsec, na divisa entre a Catalunha e Aragão. Do lado catalão fica Sant Esteve de la Sarga, no Pallars Jussà, com o acesso de La Masieta. Do lado aragonês fica Montfalcó, em Viacamp i Lliterà, com as passarelas e escadas presas na parede. São dois acessos bem diferentes e não devem ser confundidos na hora de montar o dia.",
      "A caminhada clássica sai de La Masieta e segue pela margem esquerda do rio por um caminho escavado na rocha, sem grade do lado do vazio. A Fundació Catalunya La Pedrera, que gere o espaço catalão, avisa que o caminho não tem grades e tem trechos com desnível alto. Não é passeio para família sem experiência, nem para quem tem vertigem. Em 1 de janeiro de 2027, as passarelas de Montfalcó estavam fechadas e o estacionamento de La Masieta estava fechado até 6 de fevereiro de 2027, embora o caminho a pé seguisse aberto todos os dias."
    ],
    "cost": [
      {
        "list": [
          "Caminhar pelo congost não tem ingresso cobrado pela Fundació Catalunya La Pedrera nas páginas consultadas.",
          "O estacionamento de La Masieta custa 8 € com compra online e 10 € na bilheteria, para carro ou moto.",
          "Em Montfalcó, do lado aragonês, o estacionamento é gratuito, segundo o Turismo de Aragón e o albergue local.",
          "Caiaque existe como atividade de operador local, mas preço, idade mínima e temporada atuais ficaram como pendência, sem promessa de operação."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve a vaga de La Masieta com antecedência, até as 23:59 do dia anterior, e baixe a confirmação antes de sair, porque a cobertura na zona é baixa.",
          "A reserva vale para um veículo e um dia, não é reembolsável e veículos com mais de 2,30 metros de altura não entram no estacionamento.",
          "O estacionamento e o ponto de informação de La Masieta só abrem nos dias do calendário oficial e estavam fechados até 6 de fevereiro de 2027. O acesso a pé ao caminho do congost permanece aberto todos os dias.",
          "As passarelas de Montfalcó estão fechadas ao público até novo aviso desde o aviso de 7 de agosto de 2026, por queda de rochas. Não tente passar e confira o aviso oficial antes de ir."
        ]
      }
    ],
    "see": [
      "O caminho escavado na rocha, alto sobre o rio e sem grade do lado do vazio.",
      "La Masieta, o ponto de informação e o estacionamento do acesso catalão, em Sant Esteve de la Sarga.",
      "A ponte suspensa do barranco de Sant Jaume, no caminho de La Masieta para o congost.",
      "A ponte suspensa do congost do Seguer, que liga Aragão e Catalunha a 35 metros de altura.",
      "As passarelas e escadas de Montfalcó, do lado aragonês, fechadas até novo aviso desde agosto de 2026.",
      "As aves de rapina dos paredões e a cova Colomera, no meio do percurso do congost."
    ],
    "history": [
      "O Geoparc Orígens descreve paredes de calcário de 500 metros e paisagens que representam mais de 80 milhões de anos de história, com relevos que começaram a se formar debaixo do mar. O rio Noguera Ribagorçana atravessa a serra do Montsec e faz a fronteira natural entre o lado catalão e o lado aragonês. Nenhuma estrada, ferrovia ou linha elétrica atravessa o congost, segundo o turismo oficial da Catalunha.",
      "Um primeiro caminho foi aberto entre 1914 e 1924, com cerca de 4 km e largura entre 1 e 1,5 metros, para ligar os dois lados do Montsec. Nos anos 1960, o reservatório de Canelles submergiu parte desse traçado. Um caminho novo e mais alto foi construído nos anos 1980, depois de pressão de moradores e entidades da zona. A Fundació Catalunya La Pedrera adquiriu o espaço catalão em 1999, com 598,71 hectares em Sant Esteve de la Sarga."
    ]
  },
  {
    "n": 52,
    "id": "montsec",
    "name": "Serra del Montsec e Àger",
    "categories": [
      "natureza",
      "vilas",
      "parques"
    ],
    "region": "La Noguera e Pallars Jussà",
    "lat": 41.9998,
    "lng": 0.7627,
    "areaNote": "Ponto representativo: vila de Àger, ao pé do Montsec d'Ares. O Parc Astronòmic fica a 3,5 km do núcleo urbano e a serra se estende por mais de 40 km",
    "priceTag": "Parc Astronòmic a partir de 10 €",
    "glance": {
      "effort": "Leve na vila, forte nas trilhas de cume",
      "season": "Ano todo, com sessões por calendário",
      "stay": "Fim de semana com pernoite",
      "transport": "Carro muito recomendado"
    },
    "km": 176,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "mont-rebei",
      "geoparc-origens",
      "noguera-pallaresa",
      "val-d-aran"
    ],
    "links": [
      {
        "label": "Parc Astronòmic del Montsec, tarifas",
        "url": "https://parcastronomic.cat/es/prepara-tu-visita/tarifas/"
      },
      {
        "label": "Parc Astronòmic, perguntas frequentes",
        "url": "https://parcastronomic.cat/es/prepara-tu-visita/preguntas-frecuentes/"
      },
      {
        "label": "Turisme Vall d'Àger, pontos de interesse",
        "url": "https://turismeager.cat/punts-interes/"
      },
      {
        "label": "Àger no turismo oficial da Catalunha",
        "url": "https://www.catalunya.com/en/continguts/territori/ager-2-1-250024"
      },
      {
        "label": "FGC, linha Lleida a La Pobla de Segur",
        "url": "https://www.fgc.cat/en/tickets/lleida-la-pobla-tickets/"
      },
      {
        "label": "Àger Parapent, voo Experiència",
        "url": "https://ager-parapent.com/ca/vol-experiencia/"
      }
    ],
    "description": [
      "O Montsec é uma parede calcária de mais de 40 km no Pré-Pirenéu de Lleida, entre La Noguera e o Pallars Jussà, com ponto mais alto de 1.676 m. Ao pé da face sul fica Àger, vila antiga com o conjunto de Sant Pere, e a 3,5 km dela o Centre d'Observació de l'Univers, a parte visitável do Parc Astronòmic del Montsec.",
      "É um destino de céu escuro, pedra e voo livre. A visita que manda no roteiro é a sessão noturna do parque, de 2 horas, e ela pede pernoite na zona, porque o próprio parque informa que não há transporte público até o centro e a estação de trem de Àger fica a 9 km da vila."
    ],
    "cost": [
      {
        "list": [
          "No Parc Astronòmic, a entrada diurna geral custa 10 € e a noturna 2D geral custa 18 €, com menores de 5 anos grátis nas duas.",
          "A sessão noturna 3D geral custa 20 € e as experiências especiais ficam entre 20,50 € e 28,75 €, segundo a página de tarifas do parque.",
          "O voo de parapente Experiència da Àger Parapent custa 89 €, dura cerca de 10 minutos e aceita menores a partir de 7 anos com autorização.",
          "Passear pela vila e pelas trilhas sinalizadas não tem ingresso confirmado nesta ficha. Estacionamento grátis ou pago não foi confirmado, então não conte com um valor fechado."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve a sessão do Parc Astronòmic pela web com antecedência, porque a visita é guiada e por horário, não é passeio livre pelo centro.",
          "A observação com telescópio depende das condições do tempo na noite. Céu limpo, água nas fontes das trilhas e operação de qualquer atividade nunca são promessa.",
          "Para parapente, confirme dia e hora direto com o operador. O voo Experiència sai de manhã, entre 8h30 e 10h, do primeiro fim de semana de fevereiro ao primeiro fim de semana de novembro.",
          "Sem carro, monte a volta antes de ir. A sessão noturna termina tarde para depender de ônibus ou trem local, e o parque só aceita veículo particular ou ônibus contratado."
        ]
      }
    ],
    "see": [
      "Sessão noturna do Parc Astronòmic, com planetário e telescópios por 2 horas.",
      "Planetário Ull del Montsec e parque de telescópios na visita diurna.",
      "Vila de Àger e conjunto monumental de Sant Pere, do século 11.",
      "Parede sul da serra e cume Sant Alís, de 1.676 m, só para quem trilha forte.",
      "Parapente biplace sobre a Vall d'Àger, com operador local publicado.",
      "Congostos de Terradets e de Mont-rebei, onde os rios cortam a serra."
    ],
    "history": [
      "A serra é calcária e o guia de rotas da Vall d'Àger resume a leitura da paisagem como uma história natural que começa há 200 milhões de anos. Os rios Noguera Pallaresa e Noguera Ribagorçana cortaram a parede e abriram os congostos de Terradets e de Mont-rebei, dividindo o Montsec em setores como o d'Ares, ao norte de Àger.",
      "Àger foi enclave de fronteira. O turismo oficial da Catalunha registra povoamento antigo, romanização intensa e domínio sarraceno entre os séculos 7 e 10, até Arnau Mir de Tost retomar o vale em 1042. No século 11 ele promoveu o conjunto de Sant Pere sobre restos de castelo romano e depois muçulmano, e a vila cresceu ao redor dele."
    ]
  },
  {
    "n": 53,
    "id": "geoparc-origens",
    "name": "Geoparc Orígens, dinossauros de Isona, Tremp e Gerri de la Sal",
    "categories": [
      "natureza",
      "vilas",
      "parques"
    ],
    "region": "Pallars Jussà e Pallars Sobirà",
    "lat": 42.1167,
    "lng": 1.0442,
    "areaNote": "Ponto representativo: Isona, base do museu e da rota dos últimos dinossauros da Europa",
    "priceTag": "Gerri: 4 a 10 euros",
    "glance": {
      "stay": "fim de semana",
      "transport": "carro muito recomendado",
      "season": "ano todo, museus por horário",
      "effort": "leve a moderado"
    },
    "km": 166,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "noguera-pallaresa",
      "montsec",
      "neve-pirineus-de-lleida"
    ],
    "links": [
      {
        "label": "Geoparc Orígens oficial",
        "url": "https://www.geoparcorigens.cat/"
      },
      {
        "label": "Museu de la Conca Dellà, horários e preços",
        "url": "https://www.parc-cretaci.com/horari-museu"
      },
      {
        "label": "Epicentre de Tremp",
        "url": "https://www.pallarsjussa.net/ca/epicentre"
      },
      {
        "label": "Museu de Gerri de la Sal",
        "url": "https://museudegerri.cat/entrades-museu-de-gerri-de-la-sal/"
      }
    ],
    "description": [
      "O Geoparc Orígens é um território grande do sul dos Pirineus, reconhecido como geoparque mundial da UNESCO em 2018, com 19 municípios de quatro comarcas. Para quem está em Barcelona, a parte mais clara para uma primeira visita é o eixo Isona, Tremp e Gerri de la Sal, com museus, pegadas de dinossauros, lagoas, uma igreja românica e antigas salinas.",
      "Não é um bate-volta leve. A rota dos dinossauros a partir de Isona combina trechos de veículo com pequenas caminhadas, e os museus têm horários curtos fora do verão. O plano que funciona melhor é dormir na zona e montar um dia em Isona e Tremp e outro, se der, em Gerri de la Sal."
    ],
    "cost": [
      {
        "list": [
          "Museu de la Conca Dellà em Isona: preço da entrada não confirmado, consulte o museu antes de ir.",
          "Epicentre de Tremp: preço da entrada não confirmado.",
          "Gerri de la Sal: visita livre de 4 euros, guiada de 6 euros e combinada de museu e salinas de 10 euros.",
          "Preço de ônibus ou trem desde Barcelona não confirmado nesta consulta, confira na Alsa e na FGC para a data."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve a visita combinada de museu e salinas de Gerri de la Sal, porque a abertura é por temporada.",
          "Confirme no museu de Isona as visitas guiadas a Orcau, Basturs e Covet antes de fechar o dia.",
          "Os dias e horários do museu de Isona não foram confirmados, então consulte o museu antes de montar o roteiro.",
          "Compre o transporte com antecedência e confira o último retorno, sem confiar em horário antigo."
        ]
      }
    ],
    "see": [
      "Museu de la Conca Dellà, em Isona, com dinossauros e a cidade romana de Aeso.",
      "Pegadas de titanossauro de Orcau, em caminho antigo, com visita livre ou guiada.",
      "Lagoas de Basturs, espaço natural de origem cárstica perto de Isona.",
      "Epicentre, em Tremp, centro de visitantes e informação turística do Pallars Jussà.",
      "Santa Maria de Covet, igreja românica do século XII com portal esculpido.",
      "Museu de Gerri de la Sal e antigas salinas, com visita guiada combinada."
    ],
    "history": [
      "Há cerca de 66 milhões de anos, o que hoje é montanha no Pallars era uma zona costeira tropical. Ali viveram os últimos dinossauros da Europa, e ficaram ossos, ovos e pegadas fossilizadas. A existência de restos na Conca de Tremp foi notada em 1916, durante as obras da represa de Sant Antoni, e os primeiros restos foram divulgados em 1954 a partir de escavações no barranco de Orcau.",
      "Muito depois, Isona foi a cidade romana de Aeso, uma das importantes na romanização do interior da Catalunha, e a zona ganhou castelos medievais e igrejas românicas como Santa Maria de Covet, do século XII. Em Gerri de la Sal, a história é outra: a água salgada sustentou salinas e um comércio de sal de montanha que o museu atual explica na antiga casa da sal."
    ]
  },
  {
    "n": 54,
    "id": "noguera-pallaresa",
    "name": "Noguera Pallaresa: Sort, Rialp e Llavorsí",
    "categories": [
      "natureza",
      "vilas"
    ],
    "region": "Pallars Sobirà",
    "lat": 42.4101,
    "lng": 1.1287,
    "areaNote": "Ponto representativo: Sort, capital do Pallars Sobirà, no vale do rio Noguera Pallaresa. Rialp e Llavorsí ficam rio acima, no mesmo eixo de estrada",
    "priceTag": "rafting desde 50 €",
    "glance": {
      "effort": "vilas a pé e rafting guiado de 18 km, com idade mínima conforme o operador",
      "season": "rafting de 15 de março a 12 de outubro em um operador de Sort, conforme a vazão",
      "stay": "fim de semana, com 2 dias",
      "transport": "ônibus direto de Barcelona a Sort, carro recomendado para ligar as vilas"
    },
    "km": 224,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "geoparc-origens",
      "val-d-aran",
      "neve-pirineus-de-lleida",
      "montsec"
    ],
    "links": [
      {
        "label": "Turisme Pallars Sobirà, vilas",
        "url": "https://turisme.pallarssobira.cat/que-fer/cultura-i-patrimoni/pobles-amb-encant/"
      },
      {
        "label": "Turisme Sort",
        "url": "https://turisme.sort.cat/fitxes/sort/"
      },
      {
        "label": "Ajuntament de Rialp, cultura",
        "url": "https://www.rialp.cat/el-municipi/el-municipi-de-rialp/rialp-cultural"
      },
      {
        "label": "La Rafting Company, Llavorsí a Sort",
        "url": "https://laraftingcompany.com/actividad/rafting-mananas-18km-llavorsi-sort-27766"
      },
      {
        "label": "Rubber River, Llavorsí a Sort",
        "url": "https://www.rubber-river.com/actividad/rafting-llavorsi-sort/"
      },
      {
        "label": "Alsa, estação Barcelona Nord",
        "url": "https://www.alsa.com/en/bus-stations/barcelona-nord-station"
      }
    ],
    "description": [
      "O Noguera Pallaresa organiza esta parte do Pallars Sobirà. Sort, a 692 m de altitude segundo o turismo local, é a capital da comarca e cresceu aos pés do castelo dos condes de Pallars. Rialp fica a 5 km ao norte de Sort pela estrada C-13, e Llavorsí está na confluência do Noguera Pallaresa com o Noguera de Cardós.",
      "A visita mistura vilas de pedra e um rio de águas bravas. O trecho clássico de rafting entre Llavorsí e Sort tem 18 km e rápidos de classe III-IV segundo a La Rafting Company. A atividade depende da temporada e da vazão, por isso não deve ser tratada como garantida em qualquer data."
    ],
    "cost": [
      {
        "list": [
          "Na La Rafting Company, o rafting Llavorsí a Sort custa desde 50 € por pessoa, com material, guias, seguros e transporte até Llavorsí incluídos na página do operador.",
          "A Presó-Museu Camí de la Llibertat custa 3 € para maiores de 12 anos, 2 € de 8 a 12 anos e é gratuita de 0 a 8 anos.",
          "O preço do ônibus Barcelona a Sort não foi confirmado em página oficial da Alsa nesta consulta, por isso fica como não confirmado."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve o rafting antes e confirme data, idade mínima e vazão com o operador, porque a idade mínima pode variar na primavera com vazão forte.",
          "Na Rubber River, a temporada de atividades publicada vai de 15 de março a 12 de outubro e a reserva prévia é obrigatória.",
          "Para a Presó-Museu fora do horário regular, o turismo de Sort indica visita sob demanda com reserva prévia."
        ]
      }
    ],
    "see": [
      "Rafting guiado de 18 km entre Llavorsí e Sort, com rápidos de classe III-IV segundo a La Rafting Company.",
      "Centro antigo de Sort, com Carrer Major, praça Major, igreja de Sant Feliu e o castelo dos condes de Pallars acima da vila.",
      "Presó-Museu Camí de la Llibertat em Sort, sobre as travessias dos Pirineus durante a Segunda Guerra Mundial.",
      "Rialp e o Carrer del Mig, com arcadas, restos do castelo, Torre d'en Virós e igreja de Valldeflors.",
      "Llavorsí na confluência do Noguera Pallaresa com o Noguera de Cardós, com ruas de pedra no centro antigo.",
      "Congost de Collegats, garganta do rio ao sul de Sort, para ver a paisagem sem prometer trilha ou banho."
    ],
    "history": [
      "Sort tem origem medieval e cresceu aos pés do castelo dos condes de Pallars, segundo o turismo local. O castelo não aparece documentado até o século XIII, embora a vila já estivesse ligada aos condes desde o século X, e no fim do século XV o condado foi vendido ao conde de Cardona.",
      "No século XX, Sort também ficou ligada às rotas de fuga pelos Pirineus. Entre 1939 e 1944, milhares de pessoas cruzaram a montanha em direção à Espanha fugindo do nazismo ou para se juntar aos aliados, e uma dessas rotas passava por Sort. Hoje a antiga prisão da vila funciona como museu dessa memória."
    ]
  },
  {
    "n": 55,
    "id": "montsant",
    "name": "Montsant, Escaladei e La Morera",
    "categories": [
      "vilas",
      "natureza",
      "mosteiros",
      "parques"
    ],
    "region": "Priorat",
    "lat": 41.265,
    "lng": 0.8417,
    "areaNote": "Ponto representativo: La Morera de Montsant, sede do parque natural ao pé da Serra Major",
    "priceTag": "Cartuxa a 7 euros",
    "glance": {
      "stay": "Um dia inteiro, melhor com pernoite na região",
      "transport": "Carro muito recomendado desde Barcelona",
      "season": "Ano todo, com cuidado no calor e na chuva",
      "effort": "Vilas e cartuxa leves, trilhas conforme a rota"
    },
    "km": 144,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "siurana",
      "prades",
      "terra-alta"
    ],
    "links": [
      {
        "label": "Parque Natural de Montsant, itinerários",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/serra-montsant/gaudeix-del-parc/equipaments-i-itineraris/itineraris/"
      },
      {
        "label": "Cartoixa d'Escaladei, Patrimoni Cultural",
        "url": "https://patrimoni.gencat.cat/ca/monuments/monuments/cartoixa-d-escaladei"
      },
      {
        "label": "Turisme Priorat, transportes",
        "url": "https://www.turismepriorat.org/ca/transports"
      },
      {
        "label": "Turisme Priorat, La Morera de Montsant",
        "url": "https://www.turismepriorat.org/ca/comarca/municipis/morera-de-montsant-la"
      }
    ],
    "description": [
      "Montsant é uma serra rochosa do Priorat protegida como parque natural, com vilas pequenas ao pé de grandes paredes de conglomerado. O roteiro mais claro para quem vem de Barcelona junta La Morera de Montsant, a Cartoixa d'Escaladei e, se houver tempo e carro, Albarca.",
      "Não é um passeio urbano nem um bate e volta simples de transporte público. A visita funciona melhor como dia inteiro planejado ou fim de semana, com uma trilha curta escolhida na tabela oficial e horário da cartuxa conferido antes."
    ],
    "cost": [
      {
        "list": [
          "A entrada geral da Cartoixa d'Escaladei custa 7 euros e a reduzida custa 5 euros.",
          "A visita guiada com entrada aparece a 11 euros nas páginas oficiais consultadas, com reserva prévia.",
          "Menores de 16 anos têm gratuidade na cartuxa nas condições oficiais publicadas.",
          "Estacionamento grátis ou pago em La Morera, Escaladei e Albarca não foi confirmado em fonte oficial."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A cartuxa fecha às segundas não feriado e em 25 e 26 de dezembro e 1 e 6 de janeiro.",
          "De terça a sábado abre das 10h às 17h30 de outubro a abril e das 10h às 19h de maio a setembro.",
          "Aos domingos e feriados abre das 10h às 15h o ano todo, e a bilheteria fecha 30 minutos antes.",
          "Visita guiada pede reserva prévia pelos canais oficiais do monumento."
        ]
      }
    ],
    "see": [
      "A Cartoixa d'Escaladei, fundada em 1194 e primeira cartuxa da Península Ibérica.",
      "La Morera de Montsant, vila de pedra ao pé da Serra Major e sede do parque natural.",
      "Escaladei e seus vinhedos, a 5 km de La Morera de Montsant.",
      "Albarca, povoado quase desabitado entre Montsant e as montanhas de Prades.",
      "A parede rochosa da Serra Major vista das vilas, com a Roca Corbatera a 1.163 m.",
      "As trilhas curtas do parque, como La Pietat em Escaladei, de 2,3 km."
    ],
    "history": [
      "A Cartoixa d'Escaladei foi fundada em 1194, graças a uma concessão de Afonso, o Casto, para fixar povoamento em terras recém-conquistadas. Doações e compras posteriores fizeram dela um grande senhor feudal, com território amplo que coincide com o Priorat histórico.",
      "Escaladei foi a primeira cartuxa da Península e viveu esplendor entre os séculos XVI e XVII, com remodelação arquitetônica importante. Na primeira metade do século XIX, a desamortização de terras da Igreja e saques em revoltas populares marcaram abandono e degradação, até as restaurações recentes mostrarem parte da área de vida comunitária."
    ]
  },
  {
    "n": 56,
    "id": "siurana",
    "name": "Siurana",
    "categories": [
      "vilas",
      "natureza"
    ],
    "region": "Priorat",
    "lat": 41.2578,
    "lng": 0.9319,
    "areaNote": "Ponto representativo: a vila de Siurana, núcleo de Cornudella de Montsant, entre a Serra de Montsant e as Montanhas de Prades",
    "priceTag": "€",
    "glance": {
      "effort": "Ruas de pedra e terreno irregular na vila. Mirantes e trilhas ficam junto a penhascos, com trechos expostos.",
      "season": "A vila pode ser visitada o ano todo. Caiaque na represa tem temporada publicada, em geral da primavera ao começo do outono, e as datas de 2027 não foram confirmadas.",
      "stay": "Meio dia para a vila; um dia se somar trilha ou pantano.",
      "transport": "Carro é o caminho simples. Sem carro, ônibus até Cornudella de Montsant e depois 4,82 km a pé pelo PR-C 7 até Siurana."
    },
    "km": 144,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "overnight": true,
    "nearby": [
      "prades",
      "montsant"
    ],
    "links": [
      {
        "label": "Turisme Priorat: Siurana",
        "url": "https://www.turismepriorat.org/ca/comarca/municipis/siurana"
      },
      {
        "label": "Turisme de Siurana: a vila",
        "url": "https://www.turismesiurana.org/ca/siurana"
      },
      {
        "label": "Turisme Priorat: escalada em Siurana",
        "url": "https://www.turismepriorat.org/ca/escalada-siurana"
      },
      {
        "label": "Turisme Priorat: transportes",
        "url": "https://www.turismepriorat.org/ca/transports"
      },
      {
        "label": "Turisme de Siurana: visitas guiadas",
        "url": "https://www.turismesiurana.org/ca/visites-guiades-siurana"
      },
      {
        "label": "FEEC: PR-C 7",
        "url": "https://senders.feec.cat/etapa/pr-c-7/"
      },
      {
        "label": "Turisme de Siurana: caiaque na represa",
        "url": "https://www.turismesiurana.org/es/descubierta-del-pantano"
      }
    ],
    "description": [
      "Siurana é uma vila pequena de casas e ruas de pedra sobre um penhasco, no vale do rio Siurana, entre a Serra de Montsant, a oeste, e as Montanhas de Prades, a leste. Da vila se ve a represa aos seus pés e a serra da Gritella. O lugar junta história medieval, mirantes e paredes de calcário muito procuradas por escaladores.",
      "É um passeio de ritmo lento e de subida. Quem vai só pela vila vê o castelo, a igreja românica e os mirantes em meio dia. Quem quer caminhar pelo caminho antigo desde Cornudella, remar na represa ou olhar os setores de escalada deve reservar o dia todo e conferir antes horários, temporada e estado dos caminhos."
    ],
    "cost": [
      {
        "list": [
          "Estacionar em Siurana custa 3 € por dia no estacionamento autorizado, segundo o Turisme Priorat e o Turisme de Siurana.",
          "A visita guiada ao conjunto histórico custa 12 € para adulto, 5 € para crianças de 8 a 12 anos e é gratuita para menores de 8 anos.",
          "Alugar caiaque ou canoa na represa custava 16 € por pessoa por 1 h na temporada de 2026 publicada pelo Turisme de Siurana.",
          "Não foi confirmado preço de entrada para passear pela vila, pelo castelo ou pela igreja."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "A visita guiada regular sai no segundo sábado de cada mês às 12 h, dura cerca de 1 h 30 e parte da Pla dels Portals, na entrada da vila.",
          "Grupos podem combinar outro dia com a Còdol Educació, pelos contatos publicados pelo Turisme Priorat e pelo Turisme de Siurana.",
          "Para caiaque e canoa, a página da temporada de 2026 diz que o aluguel não aceita reserva e que dias úteis de abril a outubro pedem reserva prévia.",
          "Confirme horários de ônibus, visita guiada e caiaque antes de sair, porque as datas de 2027 não foram confirmadas nesta ficha."
        ]
      }
    ],
    "see": [
      "Passeie pelas ruas de pedra da vila e pare nos mirantes para o Montsant, a Gritella e as Montanhas de Prades.",
      "Veja as ruínas do castelo árabe na entrada da vila, com o perímetro e torres de defesa ainda legíveis.",
      "Olhe a igreja românica de Santa Maria, dos séculos XII e XIII, e o portal com tímpano esculpido.",
      "Chegue com cuidado ao Salt de la Reina Mora e às vistas de La Trona, junto ao penhasco.",
      "Desça aa represa de Siurana para ver a água entre Montsant e Prades e, na temporada, remar de caiaque ou canoa.",
      "Observe os setores de escalada em calcário, como Can Piqui Pugui, Grau dels Masets, L'Olla e Siuranella, sem entrar nas vias."
    ],
    "history": [
      "O castelo de Siurana foi um hisn, uma fortificação militar muçulmana erguida por volta do século IX como centro de controle de um território amplo. A posição fechava a passagem para a vila e defendia uma fronteira que, segundo o Turisme de Siurana, ia do Coll de Balaguer a Tamarit de Gaià. Siurana foi o último reduto muçulmano da Catalunha e caiu em 1153 ou 1154, depois de Lleida e Tortosa, nas mãos das tropas de Ramon Berenguer IV.",
      "Depois da conquista, o castelo passou por senhores locais e serviu também como dote de rainhas catalãs, garantia de pactos e empréstimos e até prisão de pessoas de certa categoria, segundo o Turisme Priorat. A igreja de Santa Maria foi construída entre os séculos XII e XIII. A lenda local conta que Abdelazia, filha do vali de Siurana, preferiu saltar do penhasco a cavalo a cair em mãos cristãs, e que a ferradura do cavalo ficou marcada na rocha do Salt de la Reina Mora."
    ]
  },
  {
    "n": 57,
    "id": "prades",
    "name": "Prades e Muntanyes de Prades",
    "categories": [
      "vilas",
      "natureza",
      "parques"
    ],
    "region": "Baix Camp, Tarragona, Catalunha",
    "lat": 41.3095,
    "lng": 0.9877,
    "areaNote": "Vila a cerca de 950 m de altitude, no centro das Muntanyes de Prades e a 50 km de Tarragona segundo a prefeitura",
    "priceTag": "baixo custo",
    "glance": {
      "stay": "1 a 2 dias",
      "transport": "difícil sem carro",
      "season": "ano todo, com frio de montanha",
      "effort": "leve na vila, médio em trilha longa"
    },
    "km": 144,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "siurana",
      "montsant",
      "els-ports"
    ],
    "links": [
      {
        "label": "Turismo de Prades, prefeitura",
        "url": "https://prades.cat/turisme/"
      },
      {
        "label": "Locais de interesse, prefeitura",
        "url": "https://prades.cat/turisme/llocs-dinteres/"
      },
      {
        "label": "Rotas, prefeitura",
        "url": "https://prades.cat/turisme/rutes/"
      },
      {
        "label": "Posto de turismo, prefeitura",
        "url": "https://prades.cat/turisme/oficina-de-turisme/"
      },
      {
        "label": "Prades, Muntanyes de la Costa Daurada",
        "url": "https://www.muntanyescostadaurada.cat/ca/prades"
      },
      {
        "label": "Rodalies, linhas regionais",
        "url": "https://rodalies.gencat.cat/ca/sobre-rodalies/linies-i-estacions/servei_regionals/"
      },
      {
        "label": "Empresa Plana, linhas e horários",
        "url": "https://empresaplana.cat/ca/descarregues"
      }
    ],
    "description": [
      "Prades é a Vila Vermella, vila medieval de pedra avermelhada a cerca de 950 m, com praça porticada, fonte renascentista em forma de globo e igreja de Santa Maria la Major. Ao redor, as Muntanyes de Prades têm a ermita de l'Abellera numa cova da rocha, a Roca Foradada e o topo do Tossal de la Baltasana."
    ],
    "cost": [
      {
        "list": [
          "Sem ingresso confirmado para vila, ruas e trilhas descritas",
          "Chave do recinto da Abellera gratuita, com caução reembolsável de 20 euros em dinheiro",
          "Preço de visita guiada não confirmado nas páginas oficiais abertas",
          "Preço de trem e ônibus não confirmado"
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Chave da Abellera no posto de turismo, rua Muralla, 3, telefone 977 868 302",
          "Posto de turismo com horário publicado pela prefeitura, a confirmar antes de ir",
          "Visitas guiadas anunciadas pela prefeitura, sem preço e horário confirmados nesta ficha",
          "Ônibus de volta deve ser confirmado antes de planejar bate-volta"
        ]
      }
    ],
    "see": [
      "Plaça Major e fonte renascentista.",
      "Igreja de Santa Maria la Major.",
      "Portal, muralhas e restos do castelo.",
      "Ermita de l'Abellera.",
      "Roca Foradada e lago.",
      "Tossal de la Baltasana."
    ],
    "history": [
      "Segundo o turismo comarcal, um castelo fortificado árabe teria caído para os condes catalães antes de 1153 e, em 1159, Ramon Berenguer IV deu carta de povoamento a Prades. Em 1324, Jaume II fez do filho Ramon Berenguer conde e senhor das terras e montanhas de Prades, senhorio que depois passou aos Cardona e, a partir de 1663, aos Medinaceli."
    ]
  },
  {
    "n": 58,
    "id": "els-ports",
    "name": "Parc Natural dels Ports, Mont Caro e Roques de Benet",
    "categories": [
      "parques",
      "natureza"
    ],
    "region": "Terres de l'Ebre, Baix Ebre, Montsià e Terra Alta, Tarragona",
    "lat": 40.8204,
    "lng": 0.503,
    "areaNote": "Ponto representativo: Roquetes, onde fica um centro de visitantes do parque",
    "priceTag": "baixo a médio",
    "glance": {
      "stay": "2 a 3 dias",
      "transport": "trem até Tortosa, carro dentro do parque",
      "season": "ano todo, com clima conferido antes",
      "effort": "médio, com opções leves"
    },
    "km": 180,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "terra-alta",
      "estrets-arnes",
      "prades",
      "siurana"
    ],
    "links": [
      {
        "label": "Parque Natural dels Ports, site oficial",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/inici/index.html"
      },
      {
        "label": "Áreas de interesse do parque",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/gaudeix-del-parc/guia-de-visita/arees-interes/index.html"
      },
      {
        "label": "Centros de visitantes e pontos de informação",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/gaudeix-del-parc/equipaments-i-itineraris/equipaments/centres-de-visitants"
      },
      {
        "label": "Conselhos e regras do parque",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/gaudeix-del-parc/consells/pautes-i-consells"
      },
      {
        "label": "Rodalies, linhas e estações",
        "url": "https://rodalies.gencat.cat/ca/linies_estacions_i_trens"
      },
      {
        "label": "HIFE, ônibus urbanos de Tortosa",
        "url": "https://www.hife.es/servicios-urbanos/tortosa"
      }
    ],
    "description": [
      "Els Ports é uma montanha calcária grande e pouco povoada no sul da Catalunha, com barrancos profundos, paredes de rocha, bosques e pastagens de altitude. O ponto mais alto é o Caro, com 1.441 m, e a imagem mais conhecida do setor norte são as Roques de Benet.",
      "Não é um parque de um mirante só. São vários setores, cada um com uma vila de entrada, áreas de lazer e trilhas sinalizadas. Para quem vem de Barcelona, o plano que funciona é dormir em Tortosa, Roquetes, Horta de Sant Joan ou Arnes e escolher um setor por dia."
    ],
    "cost": [
      {
        "list": [
          "Exposições dos centros de visitantes de Roquetes, La Sénia e Prat de Comte têm entrada gratuita segundo o parque, com visita de cerca de 40 minutos.",
          "Ônibus L1 de Tortosa a Roquetes, ingresso simples de 1,90 euro na página da HIFE consultada, com tarifas sujeitas a variação.",
          "Alguns estacionamentos de áreas de banho e de descida de barrancos são pagos e regulados pelas prefeituras, segundo o parque. Valor não confirmado.",
          "Preço do trem Barcelona a Tortosa não confirmado nesta ficha. Confira na Rodalies ou na Renfe antes de ir."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Horário dos centros de visitantes muda por época. Na página consultada, Roquetes e Prat de Comte estavam fechados a partir de 21 de dezembro até novo aviso.",
          "O parque divulga atividades gratuitas de descoberta da natureza com inscrição pela agenda oficial.",
          "Grupos com mais de 40 pessoas, mais de 4 veículos ou mais de 7 motos ou quadriciclos precisam de permissão.",
          "Escalada, barranquismo e espeleologia têm regulação própria. Banho só é permitido no Toll Blau, no rio dels Estrets, e no Toll del Vidre, no rio Algars."
        ]
      }
    ],
    "see": [
      "Mirador do Mont Caro, o teto do maciço.",
      "Roques de Benet, as paredes de conglomerado da Terra Alta.",
      "La Franqueta e o rio dels Estrets.",
      "Barranc de la Fou e o Faig Pare, no setor de La Sénia.",
      "Área de la Vall e o Racó dels Capellans.",
      "Paüls e a área de Sant Roc."
    ],
    "history": [
      "O maciço foi humanizado desde tempos pré-históricos, segundo o parque, e a parte catalã foi declarada Parque Natural em 2001, com 35.050 hectares. Hoje faz parte da rede Natura 2000 e da zona núcleo da Reserva da Biosfera das Terres de l'Ebre.",
      "A paisagem guarda masos, construções de pedra seca, fornos de cal e carvoarias de quem viveu e trabalhou na montanha. Nas Roques de Benet, o nome original Bene é árabe e já aparece na carta de povoamento cristão do século XII, e as rochas inspiraram Pablo Picasso."
    ]
  },
  {
    "n": 59,
    "id": "estrets-arnes",
    "name": "Estrets d'Arnes e rio Algars",
    "categories": [
      "natureza",
      "parques"
    ],
    "region": "Terra Alta, Terres de l'Ebre",
    "lat": 40.8982,
    "lng": 0.2933,
    "areaNote": "Ponto representativo: coordenadas publicadas para Els Estrets d'Arnes, em Arnes. Os acessos principais são Biarnets, Lliberós e a área da Franqueta, e o Toll del Vidre fica em outro trecho, no rio Algars",
    "priceTag": "Estacionamento pago na temporada",
    "glance": {
      "effort": "Trilha baixa, 10,4 km ida e volta",
      "season": "Confira regulação e caudal",
      "stay": "Um dia, sem pressa",
      "transport": "Carro recomendado"
    },
    "km": 210,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "nearby": [
      "terra-alta",
      "els-ports"
    ],
    "links": [
      {
        "label": "Parc Natural dels Ports, regulação e banho",
        "url": "https://parcsnaturals.gencat.cat/ca/detalls/Article/Regulacio-dactivitats"
      },
      {
        "label": "Parc Natural dels Ports, La Franqueta e trilhas",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/gaudeix-del-parc/equipaments-i-itineraris/itineraris-arees-lleure/franqueta-horta-sant-joan/"
      },
      {
        "label": "Parc Natural dels Ports, áreas de interesse",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/ports/gaudeix-del-parc/guia-de-visita/arees-interes/"
      },
      {
        "label": "Terres de l'Ebre, Els Estrets d'Arnes",
        "url": "https://terresdelebre.travel/que-fer/espais-naturals/parc-natural-dels-ports/els-estrets-darnes"
      }
    ],
    "description": [
      "Os Estrets d'Arnes são um desfiladeiro do rio Estrets, no extremo oeste do Parc Natural dels Ports. O turismo oficial das Terres de l'Ebre descreve mais de 450 hectares de paredões e barrancos entre pinheiros, arbustos e prados, com o rio passando de poça em poça entre formações rochosas. A trilha principal segue o rio e liga a área de lazer da Franqueta ao estacionamento dos Estrets.",
      "O banho é o ponto que exige mais atenção. Segundo o parque, no rio Estrets só é permitido no Toll Blau e, no rio Algars, só no Toll del Vidre. São os dois únicos lugares de banho permitido em todo o parque. Nas outras poças, a visita é para olhar, caminhar e fotografar sem entrar na água, e quem passou protetor solar ou hidratante deve evitar o banho para não prejudicar a vida do rio."
    ],
    "cost": [
      {
        "list": [
          "O custo confirmado é o do estacionamento regulado na temporada, mas o valor atual não foi confirmado nas páginas oficiais consultadas.",
          "Em Arnes, a regulação vale na Semana Santa e no verão, com pagamento para estacionar nos acessos aos Estrets por Biarnets e ao Toll del Vidre.",
          "Na parte de Horta de Sant Joan, Lliberós é estacionamento pago, com pagamento prévio online e antecedência máxima de 7 dias.",
          "Não estacione nos caminhos de acesso, pois o parque informa que isso é proibido."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Para Lliberós, pague antes pela internet, com no máximo 7 dias de antecedência, segundo a regulação do parque.",
          "Em Horta de Sant Joan, a regulação de veículos vai de 1 de março a 31 de outubro e não permite estacionar entre 22h e 6h nesse período.",
          "Em Arnes, uma parte da regulação citada pelo parque vai de 24 de junho a 30 de setembro, além da Semana Santa e do verão em outra referência da mesma página.",
          "Confira a página de regulação no dia da saída, porque acesso, caudal e risco de incêndio podem mudar o plano."
        ]
      }
    ],
    "see": [
      "O desfiladeiro dos Estrets, com paredões e poças ao longo do rio Estrets.",
      "O Toll Blau, único ponto de banho permitido no rio Estrets segundo o parque.",
      "O Toll del Vidre, único ponto de banho permitido no rio Algars segundo o parque.",
      "A área de lazer da Franqueta, junto ao rio Estrets e ponto de saída de trilhas.",
      "Santa Madrona e a Palanca, área recreativa junto ao rio Algars perto de Arnes.",
      "A vila de Arnes, com a fachada renascentista da prefeitura e o Molí de l'Oli."
    ],
    "history": [
      "A zona da Franqueta guarda vestígios de uso humano antigo, como masias, currais, fornos de cal e carvoarias, citados pelo parque. O rio Estrets é descrito como um curso mediterrâneo contínuo num maciço onde a água na superfície costuma ser passageira, com espécies como a lontra, a madrilleta roja e o lagostim de rio autóctone. Por isso, o parque trata o ecossistema como frágil e pede esforço para conservá-lo.",
      "Os Estrets d'Arnes, junto com a Gronsa e as Roques de Benet, foram catalogados como zona de interesse geológico da Catalunha e declarados refúgio de fauna selvagem pela Generalitat, por iniciativa da Fundació Catalunya-La Pedrera, dona da propriedade. A regulação do banho nos rios Estrets e Algars foi acordada para o verão de 2018 pelo parque, pelas prefeituras de Horta de Sant Joan e Arnes e pela fundação, limitando o banho ao Toll Blau e ao Toll del Vidre."
    ]
  },
  {
    "n": 60,
    "id": "terra-alta",
    "name": "Terra Alta: Via Verda, Horta e Fontcalda",
    "categories": [
      "natureza",
      "vilas",
      "parques"
    ],
    "region": "Terra Alta, Terres de l'Ebre",
    "lat": 40.9556,
    "lng": 0.3151,
    "areaNote": "Ponto representativo: Horta de Sant Joan. A Via Verda e a Fontcalda ficam a leste, em direção a Bot, Prat de Comte e Pinell de Brai",
    "priceTag": "Via Verda sem ingresso citado",
    "glance": {
      "stay": "Fim de semana rende mais",
      "transport": "Ônibus até Gandesa e troca local",
      "season": "Ano todo, com luz nos túneis",
      "effort": "Pedal leve, distância a escolher"
    },
    "km": 193,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "estrets-arnes",
      "els-ports",
      "montsant"
    ],
    "links": [
      {
        "label": "Via Verda em Horta de Sant Joan",
        "url": "https://turismehortadesantjoan.cat/es/via-verde"
      },
      {
        "label": "Guia oficial da Via Verda",
        "url": "https://terresdelebre.travel/sites/terres/files/via_verde_es.pdf"
      },
      {
        "label": "Centre Picasso",
        "url": "http://www.centrepicasso.cat/"
      },
      {
        "label": "Fontcalda em Gandesa",
        "url": "https://centreinterpretacio.gandesa.cat/plafo3/"
      },
      {
        "label": "Aluguel de bicicleta Montsport",
        "url": "https://www.montsport.es/en/rent-bikes/"
      }
    ],
    "description": [
      "A Terra Alta junta uma antiga linha de trem, vilas de pedra e o rio Canaletes. O trecho recuperado da Via Verda na comarca tem 23,6 km, do rio Algars por Horta de Sant Joan, Bot e Prat de Comte até Pinell de Brai, com túneis e viadutos pelo caminho.",
      "Horta guarda a ligação com Picasso e um centro histórico protegido. Perto de Bot, o desvio para a Fontcalda leva ao santuário e às fontes Els Xorros, de água a 28 graus. O banho nas poças não está confirmado como liberado, por isso trate a Fontcalda como visita de paisagem até haver aviso oficial atual."
    ],
    "cost": [
      {
        "list": [
          "Não há ingresso citado para pedalar ou caminhar na Via Verda nas fontes oficiais consultadas.",
          "A Montsport, em Horta de Sant Joan, publica aluguel de bicicleta a 15 euros por dia. Transfer de volta e outros modelos precisam de confirmação ao reservar.",
          "O preço do Centre d'Interpretació da Fontcalda não foi confirmado.",
          "Preço atual do Centre Picasso e da passagem Barcelona Gandesa não confirmado nas páginas oficiais abertas."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Reserve a bicicleta antes de sair de Barcelona e confirme onde ela é entregue e recolhida. A estação de Horta fica a 2 km da vila.",
          "O Centre Picasso publica horário de sábado e domingo. Confirme abertura e preço antes de montar o dia em volta dele.",
          "Para a Fontcalda, confirme com Gandesa se o acesso às poças e o banho estão liberados. Não conte com banho sem esse aviso.",
          "Ônibus locais da Terra Alta são poucos e alguns serviços são a demanda. Confira o dia exato na Hife antes de fechar hospedagem."
        ]
      }
    ],
    "see": [
      "Via Verda entre Horta de Sant Joan e Bot, com túneis e viadutos sobre o Canaletes.",
      "Centro histórico de Horta de Sant Joan, declarado bem cultural de interesse nacional.",
      "Centre Picasso, no antigo hospital, com reproduções das obras ligadas a Horta.",
      "Bot, única estação da Via Verda dentro da vila, e a ermita de Sant Josep na colina.",
      "Fontcalda, santuário e fontes Els Xorros junto ao rio Canaletes, sem promessa de banho.",
      "Pinell de Brai, fim do trecho da Terra Alta, com o Celler Cooperatiu modernista na vila."
    ],
    "history": [
      "A Via Verda usa o traçado do antigo trem do Val de Zafán, pensado para ligar La Puebla de Híjar a Tortosa. As obras começaram em 1882, a linha só foi inaugurada em 1942, funcionou por 31 anos e fechou em 17 de setembro de 1973, sem nunca ficar completa. Um túnel desabado perto da Fontcalda virou parte dessa história e hoje é contornado por uma pista externa.",
      "Em Horta, Picasso fez a primeira estadia em 1898 e 1899 e voltou no verão de 1909, já na fase cubista. O Centre Picasso reúne reproduções das obras criadas em Horta ou pensando em Horta. Na Fontcalda, as águas termais são citadas desde a época romana no material oficial de Gandesa, e o lugar virou espaço de peregrinação a partir do século XVI."
    ]
  },
  {
    "n": 61,
    "id": "delta-de-lebre",
    "name": "Delta do Ebro",
    "categories": [
      "parques",
      "natureza",
      "costa"
    ],
    "region": "Baix Ebre e Montsià",
    "lat": 40.7204,
    "lng": 0.7243,
    "areaNote": "Ponto representativo: Deltebre",
    "priceTag": "Acesso gratuito",
    "glance": {
      "stay": "Fim de semana",
      "transport": "Carro muito recomendado",
      "season": "Todo o ano; paisagem muda com o arroz",
      "effort": "Terreno plano, com sol, vento e pouca sombra"
    },
    "km": 169,
    "stays": [
      "dia",
      "fim-de-semana"
    ],
    "overnight": true,
    "nearby": [
      "els-ports",
      "terra-alta",
      "tarragona"
    ],
    "links": [
      {
        "label": "Parc Natural del Delta de l'Ebre",
        "url": "https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/delta-ebre/inici/"
      },
      {
        "label": "Turisme La Ràpita: Trabucador",
        "url": "https://turismelarapita.cat/en/trabucador/"
      }
    ],
    "description": [
      "No extremo sul da Catalunha, o rio Ebro avança mar adentro e forma uma planície de arrozais, lagoas, dunas e praias longas, protegida como parque natural.",
      "É o lugar para ver flamingos e garças, pedalar em terreno plano, caminhar até um farol no meio da areia e comer arroz. As distâncias entre os pontos são grandes: escolha dois ou três por dia."
    ],
    "cost": [
      {
        "list": [
          "Entrar no delta, caminhar e pedalar não tem cobrança.",
          "No Trabucador, o turismo de La Ràpita informa acesso e estacionamento gratuitos.",
          "Na praia de la Marquesa, o estacionamento é pago de 1/07 a 15/09; o valor não foi confirmado.",
          "Passeio de barco até a foz: 12,50 € adulto e 10,50 € de 5 a 10 anos no operador consultado."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não há reserva para caminhar, pedalar ou ir às praias.",
          "De abril a agosto há zonas de nidificação cercadas no Fangar e em outras praias.",
          "Temporais podem alagar e cortar o Trabucador: consulte antes de sair.",
          "Acampar na área natural é proibido; leve repelente nos meses quentes."
        ]
      }
    ],
    "see": [
      "Arrozais, que mudam de cor ao longo do ano.",
      "Lagoa da Encanyissada e observação de aves na Casa de Fusta.",
      "Foz do Ebro, lagoa do Garxal e mirante do Zigurat.",
      "Punta e farol do Fangar, a pé entre as dunas.",
      "Praia do Trabucador, uma faixa de areia entre o mar e a baía.",
      "Punta de la Banya e as salinas, no extremo sul."
    ],
    "history": [
      "O delta é feito de sedimentos que o rio depositou na foz. Entre os séculos VI e X, um braço ao sul chegou a avançar cerca de 25 km mar adentro. Depois de abandonado, o mar remodelou o que sobrou em uma ponta e uma barra de areia: a Banya e o Trabucador. O mesmo processo desenhou o Fangar nos séculos XVIII e XIX, criando as duas baías.",
      "A paisagem agrícola que se vê hoje começou a ser montada no século XIX, com arrozais e hortas alimentados por canais. No século XX, cerca de 200 represas construídas na bacia passaram a reter quase todo o sedimento do rio, e a costa recua: no cabo de Tortosa foram uns 1.500 m entre 1957 e 1989."
    ]
  },
  {
    "n": 62,
    "id": "bosc-de-la-marquesa",
    "name": "Bosc de la Marquesa e Cala Fonda",
    "categories": [
      "costa",
      "natureza",
      "parques"
    ],
    "region": "Tarragona, Tarragonès, Costa Daurada",
    "lat": 41.1301,
    "lng": 1.334,
    "areaNote": "Ponto representativo: centro aproximado do Bosc de la Marquesa, entre Platja Llarga e Punta de la Móra. Não é uma entrada nem estacionamento",
    "priceTag": "Grátis",
    "glance": {
      "stay": "Dia inteiro",
      "transport": "Trem, ônibus e caminhada",
      "season": "Verão para banho",
      "effort": "Caminhada longa pela costa"
    },
    "km": 85,
    "stays": [
      "meio-dia",
      "dia"
    ],
    "nearby": [
      "siurana",
      "prades",
      "montsant"
    ],
    "links": [
      {
        "label": "Prefeitura de Tarragona, Cala Fonda",
        "url": "https://www.tarragona.cat/neteja-i-medi-ambient/platges-tarragona/platges/platja-cala-fonda"
      },
      {
        "label": "Tarragona Turisme, Cala Fonda",
        "url": "https://www.tarragonaturisme.cat/ca/platja/platja-de-larbocar-cala-fonda-o-waikiki"
      },
      {
        "label": "Prefeitura de Tarragona, itinerário do bosque",
        "url": "https://www.tarragona.cat/neteja-i-medi-ambient/espais-verds-i-camins/itineraris-1/platja-llarga-bosc-de-la-marquesa"
      },
      {
        "label": "Rodalies, horários R16 e R17",
        "url": "https://rodalies.gencat.cat/web/.content/pdf/horaris/R16-R17.pdf"
      },
      {
        "label": "Normas das praias de Tarragona",
        "url": "https://www.tarragona.cat/neteja-i-medi-ambient/platges-tarragona/normativa"
      }
    ],
    "description": [
      "O Bosc de la Marquesa fica na costa de Tarragona, entre Platja Llarga e Punta de la Móra, dentro do espaço protegido Tamarit e Punta de la Móra. No meio do bosque fica Cala Fonda, também chamada Platja de l'Arboçar ou Waikiki, uma praia nudista de 200 metros por 25 metros, com areia fina, segundo a prefeitura e o turismo de Tarragona.",
      "Não há acesso de carro até Cala Fonda nem até Platja de Becs, a outra cala nudista do bosque. As duas não têm duchas, banheiros nem serviço de salvamento. Platja Llarga e Platja de la Móra, nas pontas do percurso, têm mais serviços e servem como base para começar e terminar a caminhada."
    ],
    "cost": [
      {
        "list": [
          "O acesso a pé ao bosque e às calas não tem ingresso nas fontes oficiais consultadas.",
          "O gasto principal é o trem de Barcelona a Tarragona e o ônibus local da EMT, com preços não confirmados nesta ficha.",
          "Cala Fonda e Platja de Becs não têm bar, duchas nem banheiros, por isso leve água e comida compradas antes."
        ]
      }
    ],
    "booking": [
      {
        "list": [
          "Não há reserva para entrar no bosque nem para usar Cala Fonda nas fontes oficiais consultadas.",
          "Confira os horários do trem e do ônibus no dia da visita, porque eles mudam por dia da semana e temporada.",
          "Não conte com salva-vidas em Cala Fonda e Platja de Becs, pois a prefeitura diz que esse serviço não existe nessas praias.",
          "Cães são proibidos nas praias de 1 de abril a 15 de outubro, exceto cães-guia."
        ]
      }
    ],
    "see": [
      "Cala Fonda é a praia nudista de areia fina no meio do Bosc de la Marquesa.",
      "O bosque protegido guarda pinheiros, falésias de calcário e o caminho costeiro entre as praias.",
      "Platja de Becs, ou Roca Plana, é a segunda cala nudista, a 4 quilômetros de Platja Llarga.",
      "A Torre de la Móra é uma torre de defesa circular sobre um promontório junto ao mar.",
      "Platja de la Móra tem 520 metros, bandeira azul e serviços de praia urbana.",
      "Platja Llarga tem 3 quilômetros de areia fina, dunas protegidas e acesso por transporte público."
    ],
    "history": [
      "O nome do bosque vem de Caridad Barraqué de Borràs. Nos anos sessenta, em época de forte especulação imobiliária, ela recusou vender a área, e isso permitiu conservar o espaço natural, segundo a página do Bosc de la Marquesa e a Wikipédia em catalão.",
      "A Torre de la Móra lembra outro período da costa. O inventário de patrimônio da Generalitat a descreve como torre circular de defesa, com mais de 10 metros de altura, base inclinada e restos de matacão, protegida como bem cultural de interesse nacional. A data de construção e a visita ao interior não foram confirmadas na ficha oficial aberta."
    ]
  },
  // Expansão de 2027: fim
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
