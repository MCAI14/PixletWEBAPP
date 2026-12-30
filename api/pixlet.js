/* Pixlet API — a juncao de TODAS as APIs da Pixlet numa so. v2.0.0
 *
 * Uma so tag, uma so chamada:
 *
 *   <script src="https://mcai14.github.io/PixletWEBAPP/api/pixlet.js"></script>
 *   <script>
 *     const r = await Pixlet.ask('como instalar o C_A OS');
 *     // r.results  -> resultados de TODAS as fontes, ranking unico
 *     // r.answer   -> Resposta IA com fontes citadas [n]
 *     const s = await Pixlet.search('minecraft');       // so pesquisa
 *     const g = await Pixlet.suggest('mine');           // sugestoes
 *     const c = Pixlet.chat();                          // conversa
 *     await c.ask('o que e o C_A OS?');
 *     await c.ask('e como instalo?');                   // com contexto
 *   </script>
 *
 * O que esta junto aqui dentro (tudo gratis, sem chave para a Pixlet):
 *   PESQUISA  indice Pixlet + Marginalia (web) + Wikipedia + DuckDuckGo
 *             + Hacker News + Open Library (+ SearXNG teu, opcional)
 *   IA        Puter (PREDEFINIDO, user-pays) + resumo local extrativo
 *             (sempre, privado) + Gemini Nano no browser (se existir)
 *
 * Este ficheiro carrega sozinho os modulos irmaos (pixlet-search.js e
 * pixlet-ai.js) da mesma pasta, se ainda nao estiverem na pagina — nao
 * precisas de mais nenhuma tag. Se ja os tiveres carregado, usa esses.
 * Tambem funciona em Node 18+ (require dos irmaos na mesma pasta).
 *
 * Honesto: nao existe API web/LLM verdadeiramente gratis E ilimitada sem
 * chave/conta. Cada fonte tem os seus limites (ver Pixlet.sources());
 * quando uma falha, as outras continuam e a resposta diz o que falhou.
 * Sem rastreio: os pedidos vao diretos do browser para cada fonte,
 * nunca passam por um servidor Pixlet. A Puter so recebe a pergunta +
 * resumos das fontes, na conta Puter de quem pergunta.
 */
(function (global) {
  'use strict';
  var VERSION = '2.0.0';

  var SOURCES = [
    { id: 'pixlet',      kind: 'search', name: 'Pixlet index',        key: false, note: 'C_A ecosystem, own static index (api/index.json)' },
    { id: 'marginalia',  kind: 'search', name: 'Marginalia Search',   key: false, note: 'Real web search, independent index; shared public limit, CC-BY-NC-SA, non-commercial' },
    { id: 'wikipedia',   kind: 'search', name: 'Wikipedia PT/EN',     key: false, note: 'Articles with summaries; also powers suggest()' },
    { id: 'duckduckgo',  kind: 'search', name: 'DuckDuckGo',          key: false, note: 'Instant answers + related topics (not full web search)' },
    { id: 'hackernews',  kind: 'search', name: 'Hacker News',         key: false, note: 'Tech news (Algolia)' },
    { id: 'openlibrary', kind: 'search', name: 'Open Library',        key: false, note: 'Books' },
    { id: 'searxng',     kind: 'search', name: 'SearXNG (yours)',     key: false, note: 'Optional: your own self-hosted instance for general web search' },
    { id: 'puter',       kind: 'ai',     name: 'Puter AI (default)',  key: false, note: 'Cloud LLM, user-pays: the asker\u2019s Puter account and its limits; automatic once signed in' },
    { id: 'local',       kind: 'ai',     name: 'Local summary',       key: false, note: 'Extractive, on-device, private; real sentences from results, always available' },
    { id: 'nano',        kind: 'ai',     name: 'Gemini Nano',         key: false, note: 'On-device LLM in capable desktop Chrome; model download only on click' }
  ];

  var config = { provider: 'puter', lang: null, search: {} };

  /* --- carregar os modulos irmaos (search + ai) --- */
  var base = '';
  try {
    var cs = (typeof document !== 'undefined') && document.currentScript;
    if (cs && cs.src) base = cs.src.replace(/[^/]*$/, '');
  } catch (e) { /* sem currentScript: caminhos relativos a pagina */ }
  if (global.PIXLET_API_BASE) base = String(global.PIXLET_API_BASE).replace(/\/?$/, '/');

  var readyPromise = null;
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Pixlet API: nao consegui carregar ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ready() {
    if (global.PixletSearch && global.PixletAI) return Promise.resolve(api);
    if (readyPromise) return readyPromise;
    if (typeof module !== 'undefined' && typeof require === 'function' &&
        typeof document === 'undefined') {
      try {
        global.PixletSearch = global.PixletSearch || require('./pixlet-search.js');
        global.PixletAI = global.PixletAI || require('./pixlet-ai.js');
        readyPromise = Promise.resolve(api);
        return readyPromise;
      } catch (e) {
        readyPromise = Promise.reject(new Error(
          'Pixlet API (Node): poe pixlet-search.js e pixlet-ai.js na mesma pasta que pixlet.js.'));
        return readyPromise;
      }
    }
    var jobs = [];
    if (!global.PixletSearch) jobs.push(loadScript(base + 'pixlet-search.js'));
    if (!global.PixletAI) jobs.push(loadScript(base + 'pixlet-ai.js'));
    readyPromise = Promise.all(jobs).then(function () {
      if (!global.PixletSearch || !global.PixletAI) {
        throw new Error('Pixlet API: modulos de pesquisa/IA nao carregaram.');
      }
      applyConfig();
      return api;
    }, function (err) { readyPromise = null; throw err; });
    return readyPromise;
  }
  function applyConfig() {
    if (global.PixletSearch && Object.keys(config.search).length) {
      global.PixletSearch.configure(config.search);
    }
  }
  function langOf(opts) {
    return (opts && opts.lang) || config.lang ||
      (global.PIXLET_LANG === 'en' ? 'en' : (global.PIXLET_LANG === 'pt' ? 'pt' : null)) ||
      ((typeof navigator !== 'undefined' && /^pt/i.test(navigator.language || '')) ? 'pt' : 'en');
  }

  /* --- configuracao unica --- */
  function configure(opts) {
    opts = opts || {};
    if (opts.provider) config.provider = opts.provider;
    if (opts.lang) config.lang = opts.lang;
    ['searxng', 'marginaliaKey', 'timeoutMs', 'cacheTtlMs'].forEach(function (k) {
      if (opts[k] !== undefined) config.search[k] = opts[k];
    });
    applyConfig();
    return api;
  }

  /* --- pesquisa (todas as fontes, ranking unico) --- */
  function search(query, opts) {
    opts = opts || {};
    return ready().then(function () {
      return global.PixletSearch.search(query, {
        lang: langOf(opts), limit: opts.limit, sources: opts.sources
      });
    });
  }
  function suggest(query, opts) {
    return ready().then(function () {
      return global.PixletSearch.suggest(query, langOf(opts || {}));
    });
  }
  function rank(results, query) {
    return ready().then(function () { return global.PixletSearch.rank(results, query); });
  }

  /* --- IA --- */
  function answerLocal(query, results) {
    return ready().then(function () { return global.PixletAI.answerLocal(query, results); });
  }

  /* A chamada unica: pesquisa em tudo + Resposta IA.
   * opts: {lang, limit, sources, provider:'puter'|'local'|'nano'|'off',
   *        signIn (so a partir de um clique), history, onLocal(answer),
   *        onProgress(pct)}
   * Sem sessao Puter e sem signIn: nunca abre popup — devolve o resumo
   * local com needsSignIn:true, para a pagina mostrar o botao de entrar.
   * Se o fornecedor falhar, cai para o resumo local e diz porque. */
  function ask(query, opts) {
    opts = opts || {};
    var t0 = Date.now();
    var provider = opts.provider || config.provider || 'puter';
    return search(query, opts).then(function (r) {
      var local = global.PixletAI.answerLocal(query, r.results);
      if (opts.onLocal) { try { opts.onLocal(local); } catch (e) {} }
      function done(answer, extra) {
        var out = {
          api: 'Pixlet', version: VERSION, query: r.query,
          results: r.results, sourceStatus: r.sources, cached: !!r.cached,
          answer: answer, provider: provider,
          needsSignIn: false, tookMs: Date.now() - t0
        };
        if (extra) Object.assign(out, extra);
        return out;
      }
      if (provider === 'off') return done(null);
      if (provider === 'local' || !r.results.length) return done(local);
      if (typeof document === 'undefined') {
        return done(local, { fallback: 'Puter/Gemini Nano precisam de browser; em Node a resposta e o resumo local.' });
      }
      var attempt = provider === 'nano'
        ? global.PixletAI.askNano(query, r.results, opts.onProgress, opts.history)
        : global.PixletAI.askPuter(query, r.results, {
            history: opts.history,
            signIn: !!opts.signIn,
            requireSignedIn: !opts.signIn
          });
      return attempt.then(function (a) { return done(a); }, function (err) {
        return done(local, {
          needsSignIn: !!(err && err.code === 'puter-sign-in'),
          fallback: String(err && err.message || err)
        });
      });
    });
  }

  /* Conversa continua: cada pergunta pesquisa de novo e responde com o
   * contexto das anteriores (Puter por defeito). */
  function chat(opts) {
    var history = [];
    return {
      history: function () { return history.slice(); },
      reset: function () { history = []; },
      ask: function (query, askOpts) {
        var o = Object.assign({}, opts || {}, askOpts || {}, { history: history.slice() });
        return ask(query, o).then(function (r) {
          if (r.answer && r.answer.text) {
            history.push({ role: 'user', text: String(query || '') });
            history.push({ role: 'assistant', text: r.answer.text });
            history = history.slice(-20);
          }
          r.history = history.slice();
          return r;
        });
      }
    };
  }

  function sources() { return SOURCES.map(function (s) { return Object.assign({}, s); }); }
  function describe() {
    return {
      api: 'Pixlet', version: VERSION,
      searchVersion: global.PixletSearch ? global.PixletSearch.version : null,
      aiVersion: global.PixletAI ? global.PixletAI.version : null,
      defaultProvider: config.provider,
      methods: ['ask', 'chat', 'search', 'suggest', 'rank', 'answerLocal', 'configure', 'sources', 'describe', 'ready'],
      sources: sources()
    };
  }

  var api = {
    version: VERSION,
    ready: ready,
    configure: configure,
    search: search,
    suggest: suggest,
    rank: rank,
    answerLocal: answerLocal,
    ask: ask,
    chat: chat,
    sources: sources,
    describe: describe,
    get searchEngine() { return global.PixletSearch || null; },
    get ai() { return global.PixletAI || null; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.Pixlet = api;
  global.PixletAPI = api;
})(typeof window !== 'undefined' ? window : globalThis);
