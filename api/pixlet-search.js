/* Pixlet Search API — grátis, sem chave, sem conta.
 *
 * Honesto: NÃO existe uma API de pesquisa web geral (tipo Google/Bing)
 * verdadeiramente grátis e ilimitada — essas pedem chave, quota ou pagamento.
 * O que esta API faz é juntar, no browser de quem pesquisa:
 *   1. o índice próprio Pixlet (ecossistema C_A);
 * Todos os resultados são fundidos numa lista única com ranking unificado
 * (relevância do texto primeiro, confiança da fonte como desempate — um
 * resultado web muito relevante pode passar à frente de um interno fraco).
 *   2. APIs públicas que NÃO pedem chave: Marginalia Search (índice web
 *      independente, resultados web a sério), Wikipedia, DuckDuckGo Instant
 *      Answers, Hacker News (Algolia) e Open Library — todas com CORS aberto;
 *   3. opcionalmente, uma instância SearXNG TUA (self-hosted) para pesquisa
 *      web geral a sério: PixletSearch.configure({searxng:'https://a-tua-instancia'})
 * Os fornecedores podem limitar pedidos abusivos (rate-limit); por isso há
 * cache local e timeouts. Sem rastreio: os pedidos vão diretos do browser
 * para cada fonte, nunca passam por um servidor Pixlet.
 *
 * Uso:
 *   <script src="api/pixlet-search.js"></script>
 *   const r = await PixletSearch.search('minecraft', {lang:'pt', limit:20});
 *   // r.results = [{title,url,snippet,source,category,score}, ...]
 *   const s = await PixletSearch.suggest('mine');
 * Também funciona em Node 18+ (module.exports).
 */
(function (global) {
  'use strict';
  var VERSION = '1.2.0';
  var config = { searxng: null, marginaliaKey: null, timeoutMs: 7000, cacheTtlMs: 10 * 60 * 1000 };

  /* Índice próprio Pixlet — também publicado como api/index.json */
  var INDEX = [
    { title: 'C_A OS — o sistema operativo', url: 'https://jeronymusanonymus.github.io/caoatrevido_os/', snippet: 'Rápido e bonito, baseado em Debian, com Minecraft integrado, modo Como o Windows e atualizações gráficas.', category: 'OS' },
    { title: 'Descarregar o C_A OS (ISO Secure Boot)', url: 'https://github.com/JeronymusAnonymus/caoatrevido_os/releases/download/iso-latest/cao-os-0.1-amd64.iso', snippet: 'ISO oficial assinada para Secure Boot. Grava numa pen ou experimenta em máquina virtual.', category: 'OS' },
    { title: 'Wiki do C_A OS — vídeos e guias', url: 'https://jeronymusanonymus.github.io/caoatrevido_os/wiki.html', snippet: 'Tutoriais em vídeo, guias e artigos por modelo de PC, com pesquisa e histórico.', category: 'Ajuda' },
    { title: 'C_A Launcher — Minecraft', url: 'https://github.com/JeronymusAnonymus/C_A-Launcher/releases', snippet: 'Turbo FPS, Hub de portais, HUD, datapacks, Pontos C_A e mods que se arranjam sozinhos. Windows, Linux e Mac.', category: 'Minecraft' },
    { title: 'Loja Pixlet', url: 'https://mcai14.github.io/PixletWEBAPP/loja.html', snippet: 'Apps e jogos do ecossistema C_A, grátis: C_A OS, Launcher, Pixpixelgram e mais.', category: 'Loja' },
    { title: 'Pixpixelgram', url: 'https://pixpixelgram.netlify.app', snippet: 'A rede social de fotos da C_A Studios: feed, stories e mensagens.', category: 'Social' },
    { title: 'C_A OS no GitHub', url: 'https://github.com/JeronymusAnonymus/caoatrevido_os', snippet: 'Código, versões, ISO e registo de todas as atualizações do C_A OS.', category: 'OS' },
    { title: 'Pixlet-Go — o browser', url: 'https://github.com/MCAI14/Pixlet-Go', snippet: 'O navegador criado pelo Miguel, integrado no C_A OS.', category: 'Apps' },
    { title: 'Pixlet Search API — documentação', url: 'https://mcai14.github.io/PixletWEBAPP/api/docs.html', snippet: 'API de pesquisa grátis e sem chave: índice Pixlet + Marginalia (web) + Wikipedia + DuckDuckGo + Hacker News + Open Library.', category: 'Apps' },
    { title: 'Minecraft', url: 'https://www.minecraft.net', snippet: 'O jogo oficial. Joga melhor com o C_A Launcher e o HUD C_A.', category: 'Minecraft' }
  ];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function words(q) { return norm(q).split(/\s+/).filter(Boolean); }
  function scoreText(q, title, body) {
    var ws = words(q), t = norm(title), b = norm(body), s = 0;
    ws.forEach(function (w) { if (t.indexOf(w) >= 0) s += 3; else if (b.indexOf(w) >= 0) s += 1; });
    return s;
  }

  /* Ranking unificado: internos (Pixlet) + API/web na mesma lista.
   * Relevância manda; a fonte é só um empurrão pequeno (Pixlet > DDG >
   * Wikipedia/SearXNG > HN > Open Library), por isso os resultados
   * misturam-se em vez de ficarem em blocos separados. */
  var SOURCE_PRIOR = { 'Pixlet': 12, 'Marginalia': 7, 'DuckDuckGo': 6, 'Wikipedia': 5, 'SearXNG': 5, 'Hacker News': 2, 'Open Library': 1 };
  function rankResults(results, q) {
    var ws = words(q), phrase = norm(q).trim();
    return (results || []).map(function (r, i) {
      var t = norm(r.title), b = norm(r.snippet), rel = 0, hits = 0;
      ws.forEach(function (w) {
        if (t.indexOf(w) >= 0) { rel += 6; hits++; }
        else if (b.indexOf(w) >= 0) { rel += 2; hits++; }
      });
      if (phrase && ws.length > 1) {
        if (t.indexOf(phrase) >= 0) rel += 8;
        else if (b.indexOf(phrase) >= 0) rel += 4;
      }
      if (ws.length) rel += Math.round(8 * hits / ws.length);
      var prior = SOURCE_PRIOR[r.source] || 0;
      var out = Object.assign({}, r);
      out.score = Math.round((rel + prior - i * 0.05) * 10) / 10;
      return out;
    }).sort(function (a, b) { return b.score - a.score; });
  }

  var memCache = {};
  function cacheGet(k) {
    try {
      var raw = (typeof localStorage !== 'undefined') ? localStorage.getItem('pixlet-api:' + k) : memCache[k];
      if (!raw) return null;
      var e = JSON.parse(raw);
      if (Date.now() - e.at > config.cacheTtlMs) return null;
      return e.data;
    } catch (err) { return null; }
  }
  function cacheSet(k, data) {
    try {
      var raw = JSON.stringify({ at: Date.now(), data: data });
      if (typeof localStorage !== 'undefined') localStorage.setItem('pixlet-api:' + k, raw);
      else memCache[k] = raw;
    } catch (err) { /* cache cheia: ignorar */ }
  }

  function fetchJson(url, timeoutMs, headers) {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || config.timeoutMs) : null;
    var init = {};
    if (ctrl) init.signal = ctrl.signal;
    if (headers) init.headers = headers;
    return fetch(url, init)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  /* --- Fontes (todas sem chave) --- */
  function fromIndex(q) {
    return Promise.resolve(INDEX.map(function (d) {
      return { title: d.title, url: d.url, snippet: d.snippet, source: 'Pixlet', category: d.category, score: 100 + scoreText(q, d.title, d.snippet) };
    }).filter(function (d) { return !q || d.score > 100; }));
  }

  /* Marginalia Search — índice web independente (sites pessoais, texto,
   * documentação), API pública sem chave nem conta, CORS aberto.
   * Limite partilhado por todos os utilizadores da chave pública: pode
   * responder 503/lento quando esgotado — as outras fontes continuam.
   * Resultados licenciados CC-BY-NC-SA 4.0 (uso não comercial). */
  function fromMarginalia(q, limit) {
    /* Chave própria (grátis, não comercial, por email à Marginalia) via
     * PixletSearch.configure({marginaliaKey:'...'}) — guardada só no
     * browser de quem a põe, nunca embutida no código público. Sem chave,
     * endpoint público partilhado com timeout curto (4s) para uma fonte
     * lenta nunca travar a pesquisa toda. */
    var key = config.marginaliaKey;
    var url = key
      ? 'https://api2.marginalia-search.com/search?query=' + encodeURIComponent(q) + '&count=' + Math.min(limit, 10)
      : 'https://api.marginalia.nu/public/search/' + encodeURIComponent(q) + '?count=' + Math.min(limit, 10);
    return fetchJson(url, key ? config.timeoutMs : 4000, key ? { 'API-Key': key } : null).then(function (j) {
      return (j.results || []).filter(function (r) { return r.url && r.title; })
        .map(function (r, i) {
          return { title: r.title, url: r.url, snippet: r.description || '',
                   source: 'Marginalia', category: 'Web', score: 70 - i };
        });
    });
  }
  function fromWikipedia(q, lang, limit) {
    var wiki = (lang === 'en' ? 'en' : 'pt') + '.wikipedia.org';
    var url = 'https://' + wiki + '/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(q) + '&gsrlimit=' + Math.min(limit, 10) +
      '&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exchars=220&format=json&origin=*';
    return fetchJson(url).then(function (j) {
      var pages = (j.query && j.query.pages) || {};
      return Object.keys(pages).map(function (k) { return pages[k]; })
        .sort(function (a, b) { return (a.index || 99) - (b.index || 99); })
        .map(function (p) {
          return { title: p.title, url: p.fullurl, snippet: p.extract || '', source: 'Wikipedia', category: 'Web', score: 60 - (p.index || 0) };
        });
    });
  }
  function fromDuckDuckGo(q) {
    var url = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(q) + '&format=json&no_html=1&skip_disambig=1';
    return fetchJson(url).then(function (j) {
      var out = [];
      if (j.AbstractText && j.AbstractURL) {
        out.push({ title: j.Heading || q, url: j.AbstractURL, snippet: j.AbstractText, source: 'DuckDuckGo', category: 'Web', score: 80 });
      }
      (j.RelatedTopics || []).forEach(function (t) {
        if (t.FirstURL && t.Text) out.push({ title: t.Text.split(' - ')[0], url: t.FirstURL, snippet: t.Text, source: 'DuckDuckGo', category: 'Web', score: 40 });
      });
      return out.slice(0, 6);
    });
  }
  function fromHackerNews(q, limit) {
    var url = 'https://hn.algolia.com/api/v1/search?query=' + encodeURIComponent(q) + '&hitsPerPage=' + Math.min(limit, 8) + '&tags=story';
    return fetchJson(url).then(function (j) {
      return (j.hits || []).filter(function (h) { return h.url; }).map(function (h, i) {
        return { title: h.title, url: h.url, snippet: 'Hacker News · ' + (h.points || 0) + ' pontos · ' + (h.num_comments || 0) + ' comentários', source: 'Hacker News', category: 'Web', score: 30 - i };
      });
    });
  }
  function fromOpenLibrary(q, limit) {
    var url = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(q) + '&limit=' + Math.min(limit, 6) + '&fields=title,author_name,first_publish_year,key';
    return fetchJson(url).then(function (j) {
      return (j.docs || []).map(function (d, i) {
        return { title: d.title, url: 'https://openlibrary.org' + d.key, snippet: 'Livro' + (d.author_name ? ' de ' + d.author_name.join(', ') : '') + (d.first_publish_year ? ' (' + d.first_publish_year + ')' : ''), source: 'Open Library', category: 'Livros', score: 25 - i };
      });
    });
  }
  function fromSearxng(q, limit) {
    if (!config.searxng) return Promise.resolve([]);
    var base = String(config.searxng).replace(/\/+$/, '');
    return fetchJson(base + '/search?q=' + encodeURIComponent(q) + '&format=json').then(function (j) {
      return (j.results || []).slice(0, limit).map(function (r, i) {
        return { title: r.title, url: r.url, snippet: r.content || '', source: 'SearXNG', category: 'Web', score: 90 - i };
      });
    });
  }

  var SOURCES = {
    pixlet: function (q, o) { return fromIndex(q); },
    marginalia: function (q, o) { return fromMarginalia(q, o.limit); },
    wikipedia: function (q, o) { return fromWikipedia(q, o.lang, o.limit); },
    duckduckgo: function (q) { return fromDuckDuckGo(q); },
    hackernews: function (q, o) { return fromHackerNews(q, o.limit); },
    openlibrary: function (q, o) { return fromOpenLibrary(q, o.limit); },
    searxng: function (q, o) { return fromSearxng(q, o.limit); }
  };

  function search(query, opts) {
    opts = opts || {};
    var q = String(query || '').trim();
    var o = { lang: opts.lang || 'pt', limit: Math.max(1, Math.min(opts.limit || 20, 50)) };
    var names = (opts.sources || Object.keys(SOURCES)).filter(function (n) { return SOURCES[n]; });
    if (!q) return Promise.resolve({ query: q, results: [], sources: {}, tookMs: 0 });
    var key = 'v' + VERSION + '|' + q + '|' + o.lang + '|' + names.join(',');
    var hit = cacheGet(key);
    if (hit) { hit.cached = true; return Promise.resolve(hit); }
    var t0 = Date.now();
    return Promise.all(names.map(function (n) {
      return SOURCES[n](q, o).then(
        function (r) { return { name: n, ok: true, results: r }; },
        function (e) { return { name: n, ok: false, error: String(e && e.message || e), results: [] }; });
    })).then(function (parts) {
      var seen = {}, all = [], status = {};
      parts.forEach(function (p) {
        status[p.name] = p.ok ? p.results.length : ('erro: ' + p.error);
        p.results.forEach(function (r) {
          var k = norm(r.url).replace(/\/$/, '');
          if (seen[k]) return; seen[k] = 1; all.push(r);
        });
      });
      all = rankResults(all, q);
      var out = { query: q, results: all.slice(0, o.limit), sources: status, tookMs: Date.now() - t0, cached: false };
      cacheSet(key, out);
      return out;
    });
  }

  function suggest(query, lang) {
    var q = String(query || '').trim();
    if (!q) return Promise.resolve([]);
    var wiki = (lang === 'en' ? 'en' : 'pt') + '.wikipedia.org';
    return fetchJson('https://' + wiki + '/w/api.php?action=opensearch&search=' + encodeURIComponent(q) + '&limit=8&format=json&origin=*')
      .then(function (j) { return j[1] || []; })
      .catch(function () { return []; });
  }

  var api = {
    version: VERSION,
    index: INDEX,
    sources: Object.keys(SOURCES),
    configure: function (opts) { Object.assign(config, opts || {}); return api; },
    search: search,
    suggest: suggest,
    rank: rankResults
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PixletSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
