# Pixlet API 🔎✨ — todas as APIs juntas, grátis, sem chave

**A junção de todas as APIs da Pixlet cria a API Pixlet (v2.0.0):** uma só
tag, uma só chamada, e tens pesquisa em todas as fontes + Resposta IA.

```html
<script src="https://mcai14.github.io/PixletWEBAPP/api/pixlet.js"></script>
<script>
  const r = await Pixlet.ask('como instalar o C_A OS');
  // r.results  -> todas as fontes, ranking único
  // r.answer   -> Resposta IA (Puter por defeito) com fontes citadas [n]
  const s = await Pixlet.search('minecraft');   // só pesquisa
  const g = await Pixlet.suggest('mine');       // sugestões
  const c = Pixlet.chat();                      // continuar a conversa
  await c.ask('o que é o C_A OS?');
  await c.ask('e como instalo?');               // com contexto
</script>
```

`pixlet.js` carrega sozinho os módulos irmãos (`pixlet-search.js` +
`pixlet-ai.js`) da mesma pasta — não precisas de mais nenhuma tag.
Opções de `Pixlet.ask(query, opts)`: `lang` (`'pt'`/`'en'`; por defeito
segue a língua da página/browser), `limit`, `sources`, `provider`
(`'puter'` predefinido | `'local'` | `'nano'` | `'off'`), `signIn`
(só a partir de um clique — sem sessão Puter e sem clique, nunca abre
popup: devolve o resumo local com `needsSignIn: true`), `history`,
`onLocal(answer)` (resumo instantâneo enquanto a Puter pensa) e
`onProgress`. Se o fornecedor falhar, cai para o resumo local e diz
porquê em `r.fallback`; o estado de cada fonte vem em `r.sourceStatus`.
`Pixlet.configure({provider, lang, searxng, marginaliaKey})`,
`Pixlet.sources()` e `Pixlet.describe()` completam a API; descrição
legível por máquinas em `api/pixlet.json`. Em Node 18+, põe os três
ficheiros na mesma pasta e `require('./pixlet.js')` (Puter/Nano são de
browser; em Node a resposta IA é o resumo local).

O que está junto: **pesquisa** — índice Pixlet + Marginalia (web) +
Wikipedia + DuckDuckGo + Hacker News + Open Library (+ SearXNG teu);
**IA** — Puter por defeito + resumo local privado + Gemini Nano.
Sem chave, sem conta Pixlet, sem pagar à Pixlet. Os módulos separados
(`PixletSearch`, `PixletAI`) continuam a funcionar como antes, abaixo.

## A verdade sobre "free unlimited"

Não existe uma API de pesquisa web geral (tipo Google/Bing/Brave)
verdadeiramente grátis **e** ilimitada — essas pedem chave, têm quota mensal
ou são pagas. Quem prometer isso está a esconder um limite.

O que esta API faz, honestamente:

| Fonte | Chave? | O que dá |
|---|---|---|
| **Índice Pixlet** (`api/index.json`) | Não | Ecossistema C_A, servido como ficheiro estático (CDN do GitHub Pages) |
| **Marginalia Search** | Não | **Pesquisa web a sério**: índice independente (sites pessoais, texto, documentação), API pública sem chave/conta, CORS aberto. Limite partilhado da chave pública (pode dar 503/lento); resultados CC-BY-NC-SA 4.0, uso não comercial |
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
`sources` (subconjunto de `pixlet, marginalia, wikipedia, duckduckgo, hackernews,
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

## Ranking unificado (v1.2.0)

Os resultados internos (índice Pixlet) e os da API/web vêm **fundidos numa lista única**, ordenados por relevância do texto (título > resumo, frase exata e cobertura das palavras contam) com um pequeno empurrão por fonte (Pixlet > Marginalia > DuckDuckGo > Wikipedia/SearXNG > Hacker News > Open Library). Um resultado web muito relevante pode passar à frente de um interno fraco — não há blocos separados. `PixletSearch.rank(results, query)` expõe o mesmo ranking para fundires os teus próprios resultados com os da API.

## IA na pesquisa (PixletAI v1.2.0) ✨

A página de resultados tem um cartão **“Resposta IA”** com fontes citadas
`[n]`, perguntas seguintes, conversa com contexto e botão para desligar.
**A Puter é o fornecedor predefinido**: com sessão Puter iniciada, a resposta
é pedida automaticamente (uma só chamada, depois de juntar as fontes da web;
o resumo local aparece logo enquanto espera). Sem sessão Puter, nunca abre
popup sozinha — mostra o resumo local e um botão de um clique para entrar, e
a partir daí fica automático. Dá para mudar o fornecedor (local/Nano) ou
desligar; a escolha fica guardada no aparelho. Três camadas, honestas —
**não existe API LLM verdadeiramente grátis e ilimitada sem chave/conta**:

| Camada | Custo/chave | Privacidade | Limites |
|---|---|---|---|
| **Resumo IA local** (`PixletAI.answerLocal`) | Grátis, sem chave | Nada sai do aparelho | Extrativo: escolhe/ordena frases reais dos resultados (não é um LLM, não inventa) |
| **IA do browser** (Gemini Nano, Prompt API) | Grátis, sem chave | Corre no aparelho | Só Chrome desktop recente c/ hardware capaz; 1ª vez pode descarregar o modelo — só com clique |
| **IA Puter** (`PixletAI.askPuter`, **predefinido**) | Grátis p/ a Pixlet, sem chave | Pergunta + resumos das fontes vão para a Puter | Modelo *user-pays*: conta Puter de quem pergunta e os limites dela; automático com sessão iniciada, um clique para entrar na primeira vez |

```html
<script src="https://mcai14.github.io/PixletWEBAPP/api/pixlet-ai.js"></script>
<script>
  const r = await PixletSearch.search('como instalar o C_A OS');
  const a = PixletAI.answerLocal('como instalar o C_A OS', r.results);
  // a.text com citações [n], a.sources, a.followUps, a.intent
  // predefinido (automatico so com sessao Puter; sem sessao, erro
  // code 'puter-sign-in' e nenhum popup):
  const p = await PixletAI.askPuter(q, r.results, {requireSignedIn:true});
  // a partir de um clique: {signIn:true}; conversa: {history, signIn:true}
  // alternativa: await PixletAI.askNano(q, r.results)
</script>
```

A IA pode enganar-se — a UI diz isso e mostra sempre as fontes.


## API pública para outros motores 🌍

Disponível para todos: endpoint HTTP JSON sem chave e com CORS aberto,
descriptor OpenSearch, OpenAPI, widget incorporável e descoberta
`.well-known`. Guia completo e termos de uso justo: [`api/PUBLIC.md`](api/PUBLIC.md).

```text
GET https://pixlet.netlify.app/api/v1/search?q=minecraft&lang=pt&limit=20
GET https://pixlet.netlify.app/api/v1/suggest?q=mine&lang=pt
GET https://pixlet.netlify.app/opensearch.xml
GET https://pixlet.netlify.app/api/openapi.json
```

```html
<div data-pixlet-search data-lang="pt"></div>
<script src="https://pixlet.netlify.app/api/embed.js" async></script>
```

Atribuição “Powered by Pixlet” obrigatória; resultados Marginalia
CC-BY-NC-SA 4.0 (uso não comercial). Exemplo para outro motor:
`examples/other-engine.html`.
