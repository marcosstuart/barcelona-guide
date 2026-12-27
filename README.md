# Guia de Barcelona e Catalunha

Guia de Barcelona em português: 22 lugares a visitar, mapa, três dias passo a passo, roteiros de dois a sete dias, gastronomia, dicas práticas e uma segunda área com escapadas, festas e rotas na Catalunha. É um site estático (Vite, React e TypeScript) publicado no GitHub Pages.

## Rodar no computador

Precisa do Node.js 24.

```sh
npm ci            # instalar dependências (só na primeira vez)
npm run dev       # abrir o site em modo de desenvolvimento
npm run check     # verificar o conteúdo
npm run build     # gerar a versão final em dist/
npm run preview   # ver a versão final
```

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/pages`, `src/components` | Páginas e componentes |
| `src/data/attractions.ts` | As 22 fichas |
| `src/data/practical-tips.ts` | Introdução, organização das visitas e dicas |
| `src/data/itineraries.ts` | Os três dias |
| `src/data/beyond.ts`, `beyond-routes.ts` | Destinos, festas e rotas na Catalunha |
| `src/data/trips.ts` | Roteiros de dois a sete dias e zonas onde dormir |
| `src/data/food.ts`, `src/food.ts` | Gastronomia, e a ligação entre comida e lugares |
| `src/data/sights/<id>.json`, `trails.json` | Detalhes de cada item de "O que ver ou fazer" e trilhas; cada ficha carrega só os seus (`scripts/vite-fichas.ts`) |
| `src/data/stories.json` | "Por que este roteiro", história, curiosidades e links de passeios, roteiros e dias |
| `src/data/photos.json`, `photos-beyond.json`, `photos-food.json` | Fotografias e respectivos créditos |
| `public/images` | Arquivos das fotografias |
| `content` | Textos originais do guia (duas partes e gastronomia) |
| `scripts` | Verificação, pré-geração das páginas, percursos e fotografias |

## Minha viagem (planejador)

Em `/minha-viagem` o visitante monta a própria viagem com os lugares do guia: escolhe lugares ou parte de um roteiro, define datas, transporte e ritmo, e o site organiza os dias, calcula deslocamentos e avisa de horários, reservas e feriados. As viagens ficam guardadas só no aparelho de quem as cria e podem ser compartilhadas por link.

| Caminho | Conteúdo |
| --- | --- |
| `src/planner/engine.ts` | O motor: horários, deslocamentos, avisos e distribuição pelos dias |
| `src/planner/types.ts`, `store.ts` | Tipos, armazenamento local e código de partilha |
| `src/pages/MyTrips.tsx`, `MyTrip.tsx` | Página de entrada e editor da viagem |
| `src/data/planner.json` | Dados do planejador (tempos de percurso, horários estruturados, ligações de transporte, feriados de 2027) |
| `src/planner/*.test.ts`, `src/*.test.ts` | Testes: cada arquivo roda com `node <arquivo>` |

`planner.json` é gerado: não o edite à mão. Cada dado tem um estado — confirmado (com fonte), estimado (calculado), recomendação do guia ou desconhecido — e o planejador mostra esse estado em vez de preencher lacunas.

## Editar textos, preços e itinerários

- **Textos das fichas:** edite `src/data/attractions.ts`.
- **Preços:** o texto está no campo `cost` e a etiqueta curta em `priceTag`.
- **Dicas:** edite `src/data/practical-tips.ts`.
- **Itinerários:** edite `src/data/itineraries.ts`. Cada parada precisa usar um `placeId` e um `photoId` que existam. Se mudar paradas ou a ordem, rode `npm run routes` para recalcular os percursos a pé.

`npm run check` compara os dados com `content/guia-original.md`. Os originais em `content/` estão em português europeu; `content/pt-br.json` liga cada frase original à versão brasileira que aparece no site. Se alterar um texto do site de propósito, atualize também a frase correspondente nesse mapa, ou a verificação (e a publicação) falha.

**Atenção:** os scripts `import-*.py` geram de novo os dados em português europeu, sem a conversão. `scripts/import-guide.py` volta a criar `attractions.ts` e `practical-tips.ts` a partir do original e **apaga as alterações feitas à mão** nesses arquivos. Só o use se for essa a intenção.

## Mudar uma fotografia e o crédito

As escolhas estão em `scripts/photo-picks.json`, e `scripts/fetch-photos.mjs` baixa as imagens e os créditos do Wikimedia Commons.

1. Troque a fotografia em `scripts/photo-picks.json`.
2. Rode `node scripts/fetch-photos.mjs`.
3. Confirme em `src/data/photos.json` o autor, a licença, a fonte e o texto alternativo (`alt`).
4. Rode `npm run check`.

Cada fotografia tem três arquivos em `public/`: `<file>.jpg` (1600 px), `<file>-800.jpg` e `<file>-400.jpg`. Use apenas imagens cuja licença permita a utilização e mantenha o crédito correto.

## Seção «Além de Barcelona»

- **Fichas** (20 destinos e 10 festas e tradições): `src/data/beyond.ts`. O campo `glance` traz a leitura rápida (duração, época, transporte, esforço) e `links` os sites oficiais.
- **Categorias:** `regionCategories`, no mesmo arquivo. Em cada ficha, a primeira de `categories` é a principal e as outras são referências.
- **Dados verificados** (transporte, preços, horários, com a fonte) e o que falta confirmar: `src/data/verified/*.json`.
- **Calendário das festas:** `src/data/calendar.ts`.
- **Rotas:** `src/data/beyond-routes.ts`. Se mudar paradas, rode `npm run routes:beyond`.
- **Fotografias:** `src/data/photos-beyond.json` e `public/images/beyond`.

Para acrescentar um lugar, copie uma ficha existente, dê-lhe um `id` e um `n` novos, junte uma fotografia com `role: "hero"` e `place` igual ao `id`, e rode `npm run check`.

As correções factuais com fonte estão em `content/correcoes-parte-2.json`. O texto original está em `content/Barcelona_Catalunha_Parte_II_Guia.md`, comparado pela mesma verificação. `scripts/import-parte2.py` volta a criar os dois arquivos de dados e também **apaga edições feitas à mão**; os dados verificados e o calendário não são afetados.

## Roteiros

Estão em `src/data/trips.ts`. Cada dia tem `stops` (os `id` dos lugares), o texto, como circular e, quando se dorme fora, `sleep` com uma das zonas definidas em `zones`. Sem `sleep`, a noite é em casa. Indicam-se zonas, nunca hotéis. Se mudar dias marcados com `drive`, rode `npm run routes:trips` para recalcular as distâncias.

## Gastronomia

O texto original está em `content/gastronomia-catala.md`. Para o alterar, edite esse arquivo e rode `python3 scripts/import-comida.py`, que volta a criar `src/data/food.ts`. Em `src/food.ts` define-se o que aparece em «O que provar» em cada lugar e a fotografia de cada prato.

## Publicar no GitHub Pages

O site é servido a partir do branch `gh-pages`, que contém só a versão gerada. O código fica em `main`. A publicação é manual: não há automação no GitHub (o arquivo de automação pedido no início do projeto foi recusado pelo GitHub porque o login deste computador não tem a permissão `workflow`).

Depois de qualquer alteração, faça o commit em `main` e rode:

```sh
sh scripts/publicar.sh
```

O script:

1. para se houver mudança sem commit;
2. etiqueta o código e o site que estão no ar (`producao-AAAA-MM-DD-…` e `site-AAAA-MM-DD-…`), para poder voltar atrás;
3. gera o site, confere o conteúdo e roda todos os testes (`src/**/*.test.ts`); se algum falhar, não publica;
4. envia `main` e o site gerado, sem envio forçado.

A página atualiza em um ou dois minutos. Confira no ar que o arquivo `assets/index-….js` do site publicado é o de `dist/index.html`.

Antes de uma publicação grande, rode também a varredura das páginas: suba o site gerado com `BASE_PATH="/barcelona-guide/" npx vite preview --port 5232 --strictPort` e rode `node scripts/check-pages.mjs` (165 páginas em cinco tamanhos de tela) e `node scripts/check-external.mjs` (chamadas externas).

Para voltar a uma versão anterior, publique de novo a partir da etiqueta `producao-…` desejada. Nunca use envio forçado.

### Domínio próprio (passo manual)

1. No seu fornecedor de domínio, configure o DNS para o GitHub Pages (para um subdomínio, um registro `CNAME` para `<usuário>.github.io`).
2. Em **Settings → Pages → Custom domain**, indique o domínio e ative **Enforce HTTPS** quando ficar disponível.
3. Ajuste `BASE_PATH` e `SITE_URL` em `scripts/publicar.sh` para o domínio novo e rode-o de novo.

## Créditos

- Dados e mosaicos do mapa: © contribuidores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (dados sob licença ODbL).
- Mapa interativo: [Leaflet](https://leafletjs.com/).
- Percursos a pé: servidor [OSRM da FOSSGIS](https://routing.openstreetmap.de/).
- Fotografias: [Wikimedia Commons](https://commons.wikimedia.org/); autor e licença de cada uma na página `/creditos`.

## Do aeroporto a casa

A página `/chegar` usa o endereço de `src/data/home.ts`. Tem `noindex` e fica fora do sitemap, mas quem tiver o link do site consegue vê-la.

## Passeios de um dia e programas

- `src/data/day-trips.ts`: passeios de ida e volta (`/passeios`), destinos que pedem noite fora e os quatro níveis de acesso.
- `src/data/trip-plans.ts`: programa de cada dia dos roteiros. Uma string remete para um passeio de um dia.
- `src/data/access.ts`: nível de acesso de cada destino e pontos separados das fichas que juntam vários lugares.
- `src/data/practical/`: dados práticos com fonte (22 lugares da cidade e transportes), consultados em dezembro de 2026. O que não se confirmou está em `pending` e aparece no site como «Por confirmar».
