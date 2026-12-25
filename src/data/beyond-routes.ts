export type RouteStop = { name: string; lat: number; lng: number; note?: string; day?: number }
export type BeyondRoute = {
  n: number
  title: string
  profile?: string
  /** Texto do guia, na ordem recomendada */
  steps: string[]
  places: string[]
  duration: string
  overnight: string
  transport: string
  booking: string
  /** "escolha": os pontos são alternativas, não um percurso */
  mode: 'pe' | 'carro' | 'escolha' | 'nenhum'
  stops: RouteStop[]
}

export const beyondRoutes: BeyondRoute[] = [
  {
    "n": 1,
    "title": "Montserrat num dia",
    "profile": "Perfil: cultura, paisagem, espiritualidade e caminhada.",
    "steps": [
      "Partida de Barcelona de manhã.",
      "Chegada a Montserrat por trem e trem de cremalheira ou teleférico.",
      "Visita ao mosteiro, basílica e La Moreneta.",
      "Almoço.",
      "Escolher um percurso pedestre ou funicular/mirante, de acordo com a condição física.",
      "Volta ao final da tarde."
    ],
    "places": [
      "montserrat"
    ],
    "duration": "Um dia",
    "overnight": "Não é necessária",
    "transport": "Trem, com trem de cremalheira ou teleférico",
    "booking": "Compre a passagem combinada de transporte com antecedência em épocas de muita procura. Confirme museu, Escolania e acesso à imagem.",
    "mode": "nenhum",
    "stops": [
      {
        "name": "Mosteiro de Montserrat",
        "lat": 41.5934,
        "lng": 1.8375
      },
      {
        "name": "Santa Cova",
        "lat": 41.5924,
        "lng": 1.8394,
        "note": "opcional"
      }
    ]
  },
  {
    "n": 2,
    "title": "Girona num dia",
    "profile": "Perfil: história, arquitetura e gastronomia.",
    "steps": [
      "Trem saindo de Barcelona.",
      "Catedral e Barri Vell.",
      "Call Jueu e Museu d'Història dels Jueus.",
      "Muralhas e jardins.",
      "Casas do Onyar e pontes.",
      "Almoço e passeio pela Rambla de la Llibertat."
    ],
    "places": [
      "girona"
    ],
    "duration": "Um dia",
    "overnight": "Não é necessária",
    "transport": "Trem; na cidade, a pé",
    "booking": "Reserve monumentos e visitas guiadas em datas de grande procura, sobretudo no Temps de Flors.",
    "mode": "pe",
    "stops": [
      {
        "name": "Estação de Girona",
        "lat": 41.9795,
        "lng": 2.8168
      },
      {
        "name": "Catedral",
        "lat": 41.9875,
        "lng": 2.8263
      },
      {
        "name": "Call Jueu e Museu d'Història dels Jueus",
        "lat": 41.986,
        "lng": 2.8254
      },
      {
        "name": "Muralhas",
        "lat": 41.9868,
        "lng": 2.8281
      },
      {
        "name": "Casas do Onyar e pontes",
        "lat": 41.9845,
        "lng": 2.8239
      },
      {
        "name": "Rambla de la Llibertat",
        "lat": 41.984,
        "lng": 2.8242
      }
    ]
  },
  {
    "n": 3,
    "title": "Figueres e Dalí",
    "profile": "Perfil: arte, surrealismo e história.",
    "steps": [
      "Trem para Figueres.",
      "Teatro-Museu Dalí com ingresso reservado.",
      "Centro histórico e Rambla.",
      "Castell de Sant Ferran se o tempo e o transporte permitirem.",
      "Para uma rota mais extensa, pernoitar e seguir para Cadaqués/Portlligat em outro dia."
    ],
    "places": [
      "figueres",
      "cadaques"
    ],
    "duration": "Um dia; mais uma noite para seguir até Cadaqués",
    "overnight": "Só se você continuar para Cadaqués",
    "transport": "Trem; na cidade, a pé",
    "booking": "Reserve o Teatro-Museu Dalí antes de comprar a passagem de trem.",
    "mode": "pe",
    "stops": [
      {
        "name": "Estação de Figueres",
        "lat": 42.2651,
        "lng": 2.9688
      },
      {
        "name": "Teatro-Museu Dalí",
        "lat": 42.268,
        "lng": 2.9597
      },
      {
        "name": "Centro histórico e Rambla",
        "lat": 42.2664,
        "lng": 2.9621
      },
      {
        "name": "Castell de Sant Ferran",
        "lat": 42.274,
        "lng": 2.9461,
        "note": "opcional"
      }
    ]
  },
  {
    "n": 4,
    "title": "Tarragona romana",
    "profile": "Perfil: arqueologia, história romana e mar.",
    "steps": [
      "Trem para Tarragona.",
      "Anfiteatro, circo e muralhas.",
      "Catedral e Part Alta.",
      "Rambla Nova e Balcó del Mediterrani.",
      "Aqueduto Pont del Diable se houver transporte adequado."
    ],
    "places": [
      "tarragona"
    ],
    "duration": "Um dia",
    "overnight": "Não é necessária",
    "transport": "Trem; na cidade, a pé. Para o aqueduto, transporte local",
    "booking": "Em fins de semana e na alta temporada, convém reservar visitas guiadas e ingressos conjuntos.",
    "mode": "pe",
    "stops": [
      {
        "name": "Estação de Tarragona",
        "lat": 41.1114,
        "lng": 1.2531
      },
      {
        "name": "Anfiteatro",
        "lat": 41.1144,
        "lng": 1.2588
      },
      {
        "name": "Circo romano",
        "lat": 41.1161,
        "lng": 1.2571
      },
      {
        "name": "Muralhas",
        "lat": 41.1204,
        "lng": 1.2579
      },
      {
        "name": "Catedral e Part Alta",
        "lat": 41.1194,
        "lng": 1.2581
      },
      {
        "name": "Rambla Nova e Balcó del Mediterrani",
        "lat": 41.1138,
        "lng": 1.2565
      },
      {
        "name": "Pont del Diable",
        "lat": 41.1459,
        "lng": 1.2439,
        "note": "opcional"
      }
    ]
  },
  {
    "n": 5,
    "title": "Costa Brava medieval e costeira (2 dias ou mais)",
    "profile": "Perfil: praias, vilarejos, gastronomia e caminhadas.",
    "steps": [
      "Dia 1: Begur, Sa Tuna ou Aiguablava e Peratallada.",
      "Dia 2: Calella de Palafrugell, Llafranc e Pals.",
      "Alternativa: Tossa de Mar como percurso separado, mais a sul.",
      "Recomendação: carro facilita muito a logística; não tentar cobrir toda a Costa Brava num só dia."
    ],
    "places": [
      "begur",
      "peratallada-pals",
      "tossa-de-mar"
    ],
    "duration": "Dois dias ou mais",
    "overnight": "Recomendada: uma noite na região de Begur ou Palafrugell",
    "transport": "Carro fortemente recomendado",
    "booking": "Reserve hospedagem com antecedência na alta temporada e confirme as regras de estacionamento.",
    "mode": "carro",
    "stops": [
      {
        "name": "Begur",
        "lat": 41.9542,
        "lng": 3.2088,
        "day": 1
      },
      {
        "name": "Sa Tuna",
        "lat": 41.9603,
        "lng": 3.2292,
        "day": 1
      },
      {
        "name": "Aiguablava",
        "lat": 41.9335,
        "lng": 3.2174,
        "note": "alternativa",
        "day": 1
      },
      {
        "name": "Peratallada",
        "lat": 41.9778,
        "lng": 3.0899,
        "day": 1
      },
      {
        "name": "Calella de Palafrugell",
        "lat": 41.8897,
        "lng": 3.1806,
        "day": 2
      },
      {
        "name": "Llafranc",
        "lat": 41.8971,
        "lng": 3.1938,
        "day": 2
      },
      {
        "name": "Pals",
        "lat": 41.971,
        "lng": 3.146,
        "day": 2
      },
      {
        "name": "Tossa de Mar",
        "lat": 41.7168,
        "lng": 2.934,
        "note": "alternativa"
      }
    ]
  },
  {
    "n": 6,
    "title": "Cadaqués e Cap de Creus (idealmente 2 dias)",
    "profile": "Perfil: arte, paisagem, costa e natureza.",
    "steps": [
      "Dia 1: Figueres e Teatro-Museu Dalí, depois deslocamento para Cadaqués.",
      "Dia 2: Cadaqués, Portlligat e Cap de Creus.",
      "Reservar a Casa-Museu Dalí e hospedagem.",
      "Atenção: estradas sinuosas, estacionamento limitado e condições de vento."
    ],
    "places": [
      "cadaques",
      "figueres",
      "cap-de-creus-aiguamolls"
    ],
    "duration": "Dois dias",
    "overnight": "Recomendada: uma noite em Cadaqués",
    "transport": "Carro recomendado",
    "booking": "Reserve a Casa-Museu Dalí de Portlligat, o Teatro-Museu e a hospedagem.",
    "mode": "carro",
    "stops": [
      {
        "name": "Figueres e Teatro-Museu Dalí",
        "lat": 42.268,
        "lng": 2.9597,
        "day": 1
      },
      {
        "name": "Cadaqués",
        "lat": 42.2893,
        "lng": 3.2752,
        "day": 1
      },
      {
        "name": "Portlligat",
        "lat": 42.294,
        "lng": 3.2864,
        "day": 2
      },
      {
        "name": "Cap de Creus",
        "lat": 42.3189,
        "lng": 3.3159,
        "day": 2
      }
    ]
  },
  {
    "n": 7,
    "title": "Besalú, Santa Pau e Garrotxa",
    "profile": "Perfil: patrimônio medieval e natureza.",
    "steps": [
      "Besalú de manhã.",
      "Santa Pau e almoço.",
      "Fageda d'en Jordà e/ou vulcão Croscat à tarde.",
      "Carro recomendado para combinar os pontos com flexibilidade."
    ],
    "places": [
      "besalu",
      "garrotxa"
    ],
    "duration": "Um dia",
    "overnight": "Opcional",
    "transport": "Carro recomendado",
    "booking": "Consulte os acessos e estacionamentos oficiais do parque natural.",
    "mode": "carro",
    "stops": [
      {
        "name": "Besalú",
        "lat": 42.1993,
        "lng": 2.7012
      },
      {
        "name": "Santa Pau",
        "lat": 42.1538,
        "lng": 2.5832
      },
      {
        "name": "Vulcão Croscat",
        "lat": 42.154,
        "lng": 2.5361
      },
      {
        "name": "Fageda d'en Jordà",
        "lat": 42.1506,
        "lng": 2.5109
      }
    ]
  },
  {
    "n": 8,
    "title": "Neve nos Pireneus",
    "steps": [
      "Escolher La Molina/Masella para esqui e variedade de pistas.",
      "Escolher Vall de Núria para uma experiência de montanha com chegada por trem de cremalheira e atividades para não esquiadores.",
      "Vallter e Port del Comte como alternativas.",
      "Verificar neve, abertura, meteorologia e estradas antes de sair.",
      "Para uma visita relaxada, considerar um pernoite em vez de fazer tudo num único dia."
    ],
    "places": [
      "vall-de-nuria",
      "la-molina-masella",
      "vallter-port-del-comte"
    ],
    "duration": "Um dia ou fim de semana",
    "overnight": "Aconselhada para uma visita relaxada",
    "transport": "Trem e trem de cremalheira para Vall de Núria; carro recomendado para as restantes",
    "booking": "Convém comprar antes o forfait, o aluguel e as aulas. Verifique neve, abertura e estradas.",
    "mode": "escolha",
    "stops": [
      {
        "name": "La Molina",
        "lat": 42.3445,
        "lng": 1.9558
      },
      {
        "name": "Masella",
        "lat": 42.3511,
        "lng": 1.9012
      },
      {
        "name": "Vall de Núria",
        "lat": 42.3972,
        "lng": 2.1534
      },
      {
        "name": "Vallter 2000",
        "lat": 42.4246,
        "lng": 2.2561,
        "note": "alternativa"
      },
      {
        "name": "Port del Comte",
        "lat": 42.1694,
        "lng": 1.5696,
        "note": "alternativa"
      }
    ]
  },
  {
    "n": 9,
    "title": "Mosteiros e história medieval",
    "profile": "Perfil: arquitetura, história religiosa e paisagem.",
    "steps": [
      "Poblet e Montblanc num dia, se a logística permitir.",
      "Santes Creus pode ser acrescentado numa rota mais longa.",
      "Sant Pere de Rodes deve ser combinado com o Alt Empordà, Cap de Creus ou Cadaqués."
    ],
    "places": [
      "mosteiros",
      "montblanc",
      "cap-de-creus-aiguamolls"
    ],
    "duration": "Um dia para Poblet e Montblanc",
    "overnight": "Só para juntar Santes Creus com calma ou Sant Pere de Rodes",
    "transport": "Carro recomendado",
    "booking": "Confirme horários e ingressos de cada mosteiro nos sites oficiais.",
    "mode": "carro",
    "stops": [
      {
        "name": "Poblet",
        "lat": 41.3811,
        "lng": 1.0825
      },
      {
        "name": "Montblanc",
        "lat": 41.3762,
        "lng": 1.1621
      },
      {
        "name": "Santes Creus",
        "lat": 41.3463,
        "lng": 1.3641,
        "note": "opcional"
      },
      {
        "name": "Sant Pere de Rodes",
        "lat": 42.3233,
        "lng": 3.1663,
        "note": "outra viagem"
      }
    ]
  }
]
