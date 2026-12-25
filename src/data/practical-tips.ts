import type { Block } from './types'

type Group = { title: string; blocks: Block[] }

export const intro: string[] = [
  "Barcelona é uma cidade com mais de dois mil anos de história. Foi uma pequena colônia romana, um importante centro comercial medieval, uma cidade industrial durante a Revolução Industrial e um dos grandes centros culturais e arquitetônicos da Europa.",
  "A cidade que vemos hoje é o resultado de todas essas épocas: muralhas romanas, igrejas góticas, palácios modernistas, bairros de pescadores, grandes avenidas e espaços urbanos transformados pelos Jogos Olímpicos de 1992.",
  "Este guia reúne 22 lugares que vale a pena conhecer. Para cada um, você encontrará informação prática, os principais pontos a não perder e a história que está por trás do lugar."
]

export const organiseIntro: string[] = [
  "Barcelona é uma cidade relativamente fácil de explorar, mas algumas atrações ficam em zonas diferentes e exigem mais tempo de deslocação.",
  "Uma boa estratégia é agrupar as visitas por região."
]

export const areas: Group[] = [
  {
    "title": "Centro histórico",
    "blocks": [
      {
        "list": [
          "Bairro Gótico.",
          "Catedral de Barcelona.",
          "Plaça del Rei.",
          "Plaça Sant Jaume.",
          "La Rambla.",
          "Mercat de la Boqueria.",
          "El Born.",
          "Santa Maria del Mar.",
          "Palau de la Música Catalana."
        ]
      }
    ]
  },
  {
    "title": "Eixample e Modernismo",
    "blocks": [
      {
        "list": [
          "Passeig de Gràcia.",
          "Casa Batlló.",
          "Casa Amatller.",
          "Casa Lleó Morera.",
          "La Pedrera.",
          "Sagrada Família.",
          "Recinte Modernista de Sant Pau."
        ]
      }
    ]
  },
  {
    "title": "Zona do Arc de Triomf e Gràcia",
    "blocks": [
      {
        "list": [
          "Arc de Triomf.",
          "Parc de la Ciutadella.",
          "Passeig de Sant Joan.",
          "Gràcia."
        ]
      }
    ]
  },
  {
    "title": "Montjuïc",
    "blocks": [
      {
        "list": [
          "Plaça d'Espanya.",
          "MNAC.",
          "Poble Espanyol.",
          "Anel Olímpico.",
          "Castelo de Montjuïc.",
          "Mirador de l'Alcalde.",
          "Fundação Joan Miró."
        ]
      }
    ]
  },
  {
    "title": "Montanhas e vistas",
    "blocks": [
      {
        "list": [
          "Park Güell.",
          "Bunkers del Carmel.",
          "Tibidabo."
        ]
      }
    ]
  },
  {
    "title": "Zona marítima",
    "blocks": [
      {
        "list": [
          "Barceloneta.",
          "Port Vell.",
          "Calçadão à beira-mar.",
          "Porto Olímpico."
        ]
      }
    ]
  }
]

export const tips: Group[] = [
  {
    "title": "Reservar antecipadamente",
    "blocks": [
      {
        "p": "As atrações para as quais recomendo comprar ingresso antes são:"
      },
      {
        "list": [
          "Sagrada Família.",
          "Park Güell.",
          "Casa Batlló.",
          "La Pedrera.",
          "Palau de la Música Catalana.",
          "Museu Picasso.",
          "Recinte Modernista de Sant Pau."
        ]
      }
    ]
  },
  {
    "title": "Transporte",
    "blocks": [
      {
        "p": "Barcelona tem uma boa rede de metrô e ônibus. Para a maioria das atrações, é fácil combinar transporte público com caminhadas."
      },
      {
        "p": "Para Tibidabo e Montjuïc, convém verificar os meios de transporte e horários específicos, uma vez que algumas conexões são sazonais ou podem ter alterações."
      }
    ]
  },
  {
    "title": "Segurança",
    "blocks": [
      {
        "p": "Nas zonas mais turísticas, especialmente na Rambla, no metrô, nos mercados e nas praias, convém ficar atento aos pertences. Evite deixar celulares e carteiras em cima das mesas ao ar livre."
      }
    ]
  },
  {
    "title": "Gastronomia",
    "blocks": [
      {
        "p": "Não deixe de experimentar:"
      },
      {
        "list": [
          "Pa amb tomàquet (pão com tomate e azeite).",
          "Patatas bravas.",
          "Croquetes.",
          "Jamón ibérico.",
          "Calçots, quando estão na época.",
          "Crema catalana.",
          "Tapas e pratos de peixe e frutos do mar."
        ]
      }
    ]
  },
  {
    "title": "Uma última recomendação",
    "blocks": [
      {
        "p": "Não tente transformar a visita numa corrida entre monumentos. Barcelona é uma cidade para caminhar, descobrir pequenas praças, parar num bar com mesas ao ar livre, comer umas tapas e observar a vida nas ruas."
      },
      {
        "p": "Os monumentos contam a história da cidade, mas são também os seus bairros, mercados, cafés e espaços públicos que fazem de Barcelona um lugar tão especial."
      }
    ]
  }
]
