# Pixlet Search API 🔎 — grátis, sem chave

API de pesquisa da Pixlet para qualquer site/app usar: **sem chave, sem conta,
sem pagar**. Junta o índice próprio Pixlet (ecossistema C_A) com APIs
públicas que não pedem chave.

## A verdade sobre "free unlimited"

Não existe uma API de pesquisa web geral (tipo Google/Bing/Brave)
verdadeiramente grátis **e** ilimitada — essas pedem chave, têm quota mensal
ou são pagas. Quem prometer isso está a esconder um limite.

O que esta API faz, honestamente:

| Fonte | Chave? | O que dá |
|---|---|---|
| **Índice Pixlet** (`api/index.json`) | Não | Ecossistema C_A, servido como ficheiro estático (CDN do GitHub Pages) |
| **Wikipedia** (PT/EN) | Não | Artigos com resumo |
| **DuckDuckGo Instant Answers** | Não | Resposta direta + tópicos relacionados (não é pesquisa web completa) |
| **Hacker News** (Algolia) | Não | Notícias/tech |
| **Open Library** | Não | Livros |
| **SearXNG teu** (opcional) | Não | Pesquisa web geral a sério, se alojares a tua instância |

Os fornecedores podem aplicar *rate-limit* a uso abusivo — por isso a
biblioteca tem cache local (10 min) e timeouts. Os pedidos vão **diretos do
browser de quem pesquisa** para cada fonte; nada passa por um servidor Pixlet
(sem rastreio).

## Uso rápido (browser)

```html
<script src="https://mcai14.github.io/PixletWEBAPP/api/pixlet-search.js"></script>
<script>
  const r = await PixletSearch.search('minecraft', { lang: 'pt', limit: 20 });
  console.log(r.results); // [{title, url, snippet, source, category, score}]
  const s = await PixletSearch.suggest('mine'); // sugestões Wikipedia
</script>
```

Opções de `search(query, opts)`: `lang` (`'pt'`/`'en'`), `limit` (1–50),
`sources` (subconjunto de `pixlet, wikipedia, duckduckgo, hackernews,
openlibrary, searxng`).

## Pesquisa web geral (SearXNG próprio)

```js
PixletSearch.configure({ searxng: 'https://a-tua-instancia-searxng' });
```

A instância precisa de `search.formats: [html, json]` e CORS aberto. Não
apontes para instâncias públicas de terceiros sem autorização — muitas
bloqueiam JSON e é abuso do servidor dos outros.

## Índice próprio como JSON

`GET https://mcai14.github.io/PixletWEBAPP/api/index.json` — o índice Pixlet
em JSON, para qualquer app consumir.

## Node

```js
const PixletSearch = require('./api/pixlet-search.js');
const r = await PixletSearch.search('C_A OS');
```

Documentação com demo ao vivo: `api/docs.html`.

## Ranking unificado (v1.1.0)

Os resultados internos (índice Pixlet) e os da API/web vêm **fundidos numa lista única**, ordenados por relevância do texto (título > resumo, frase exata e cobertura das palavras contam) com um pequeno empurrão por fonte (Pixlet > DuckDuckGo > Wikipedia/SearXNG > Hacker News > Open Library). Um resultado web muito relevante pode passar à frente de um interno fraco — não há blocos separados. `PixletSearch.rank(results, query)` expõe o mesmo ranking para fundires os teus próprios resultados com os da API.
