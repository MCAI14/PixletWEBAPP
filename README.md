# Pixlet 🔎

Motor de pesquisa e loja do ecossistema **C_A Studios**.

- **Pesquisa Pixlet** (`index.html` + `search-results.html`): sugestões, histórico local (sem rastreio), pesquisa por voz, atalho `/`, e escolha de motor (Pixlet, Google, Bing, DuckDuckGo). Os resultados Pixlet põem o C_A OS, o C_A Launcher, a Wiki e as apps C_A primeiro.
- **Loja Pixlet** (`loja.html`): catálogo pesquisável por categoria, com detalhes de cada app — tudo grátis, botões para as páginas oficiais.
- **Publicidade C_A OS**: cartões claramente identificados como publicidade da C_A Studios, rotativos e fecháveis (ficam escondidos o resto do dia). Sem rastreio.

- **API de pesquisa grátis** (`api/pixlet-search.js` + `api/docs.html` + `API.md`): sem chave e sem conta — índice Pixlet (`api/index.json`) + Wikipedia, DuckDuckGo Instant Answers, Hacker News e Open Library, com cache local. Honesto: não existe API web geral verdadeiramente grátis e ilimitada; para web geral liga uma instância SearXNG tua.

- **Modo browser antigo** (`old-browser.js` + `lite.html`): se o browser for muito antigo (IE, Chrome <80, Firefox <75, Safari <13 ou sem fetch/CSS moderno), o Pixlet abre a **versão leve**, que funciona sem JavaScript moderno. `?modern=1` volta ao site normal, `?lite=1` força a leve.

Parte do ecossistema: [C_A OS](https://jeronymusanonymus.github.io/caoatrevido_os/) · [C_A Launcher](https://github.com/JeronymusAnonymus/C_A-Launcher) · Pixpixelgram.

- **IA na pesquisa** (`api/pixlet-ai.js`): cartão “Resposta IA” nos resultados com fontes citadas — **Puter por defeito** (automático com sessão Puter iniciada; sem sessão, um clique para entrar e depois fica automático), resumo local extrativo instantâneo enquanto espera/fallback (grátis, sem chave, privado) e IA do browser Gemini Nano quando existir. Dá para mudar de fornecedor ou desligar. Honesto: não há LLM grátis ilimitado sem chave/conta; ver `API.md`.
