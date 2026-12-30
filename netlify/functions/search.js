/* Pixlet Public Search API v1 — endpoint HTTP JSON para outros motores/sites.
 * GET /api/v1/search?q=minecraft&lang=pt&limit=20&sources=pixlet,marginalia,wikipedia
 * GET /api/v1/suggest?q=mine&lang=pt[&format=opensearch]
 * Sem chave, sem conta, CORS aberto. Junta fontes publicas sem chave +
 * indice Pixlet. Honesto: nao e Google/Bing; Marginalia tem limite
 * partilhado e resultados CC-BY-NC-SA (uso nao comercial). Uso justo:
 * cacheia resultados, nao facas flood; ver api/PUBLIC.md.
 */
'use strict';
const INDEX = [
  { title: 'C_A OS — o sistema operativo', url: 'https://jeronymusanonymus.github.io/caoatrevido_os/', snippet: 'Rapido e bonito, baseado em Debian, com Minecraft integrado, modo Como o Windows e atualizacoes graficas.', category: 'OS' },
  { title: 'Descarregar o C_A OS (ISO Secure Boot)', url: 'https://github.com/JeronymusAnonymus/caoatrevido_os/releases/download/iso-latest/cao-os-0.1-amd64.iso', snippet: 'ISO oficial para Secure Boot. Grava numa pen ou experimenta em maquina virtual.', category: 'OS' },
  { title: 'Wiki do C_A OS — videos e guias', url: 'https://jeronymusanonymus.github.io/caoatrevido_os/wiki.html', snippet: 'Tutoriais em video, guias e artigos por modelo de PC.', category: 'Ajuda' },
  { title: 'C_A Launcher — Minecraft', url: 'https://github.com/JeronymusAnonymus/C_A-Launcher/releases', snippet: 'Turbo FPS, Hub de portais, HUD, datapacks e Pontos C_A.', category: 'Minecraft' },
  { title: 'Pixlet — pesquisa', url: 'https://pixlet.netlify.app/', snippet: 'Motor de pesquisa do ecossistema C_A, gratis e sem rastreio.', category: 'Apps' },
  { title: 'Loja Pixlet', url: 'https://pixlet.netlify.app/loja.html', snippet: 'Apps e jogos do ecossistema C_A, gratis.', category: 'Loja' },
  { title: 'Pixpixelgram', url: 'https://pixpixelgram.netlify.app', snippet: 'A rede social de fotos da C_A Studios: feed, stories e mensagens.', category: 'Social' },
  { title: 'Pixlet Search API — documentacao publica', url: 'https://pixlet.netlify.app/api/docs.html', snippet: 'API de pesquisa gratis e sem chave para outros motores e sites.', category: 'Apps' },
  { title: 'Pixlet-Go — o browser', url: 'https://github.com/MCAI14/Pixlet-Go', snippet: 'O navegador criado pelo Miguel, integrado no C_A OS.', category: 'Apps' }
];
const PRIOR = { Pixlet: 12, Marginalia: 7, DuckDuckGo: 6, Wikipedia: 5, 'Hacker News': 2, 'Open Library': 1 };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
async function fetchJson(url, ms) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms || 6000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'PixletSearchAPI/1.0 (+https://pixlet.netlify.app/api/docs.html)' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
function rank(results, q) {
  const ws = norm(q).split(/\s+/).filter(Boolean), phrase = norm(q).trim();
  return results.map((r, i) => {
    const t = norm(r.title), b = norm(r.snippet); let rel = 0, hits = 0;
    ws.forEach(w => { if (t.includes(w)) { rel += 6; hits++; } else if (b.includes(w)) { rel += 2; hits++; } });
    if (phrase && ws.length > 1) { if (t.includes(phrase)) rel += 8; else if (b.includes(phrase)) rel += 4; }
    if (ws.length) rel += Math.round(8 * hits / ws.length);
    return { ...r, score: Math.round((rel + (PRIOR[r.source] || 0) - i * 0.05) * 10) / 10 };
  }).sort((a, b) => b.score - a.score);
}
const SOURCES = {
  pixlet: async q => {
    const ws = norm(q).split(/\s+/).filter(Boolean);
    return INDEX.filter(d => ws.some(w => norm(d.title + ' ' + d.snippet).includes(w)))
      .map(d => ({ ...d, source: 'Pixlet' }));
  },
  marginalia: async (q, o) => {
    const j = await fetchJson('https://api.marginalia.nu/public/search/' + encodeURIComponent(q) + '?count=' + Math.min(o.limit, 10), 4000);
    return (j.results || []).filter(r => r.url && r.title).map(r => ({
      title: String(r.title), url: String(r.url),
      snippet: String(r.description || r.snippet || ''), source: 'Marginalia', category: 'Web' }));
  },
  wikipedia: async (q, o) => {
    const wiki = (o.lang === 'en' ? 'en' : 'pt') + '.wikipedia.org';
    const j = await fetchJson('https://' + wiki + '/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(q) + '&gsrlimit=' + Math.min(o.limit, 8) + '&prop=extracts&exintro=1&explaintext=1&exsentences=2&format=json');
    const pages = (j.query && j.query.pages) || {};
    return Object.values(pages).sort((a, b) => (a.index || 99) - (b.index || 99)).map(p => ({
      title: p.title, url: 'https://' + wiki + '/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')),
      snippet: String(p.extract || '').slice(0, 280), source: 'Wikipedia', category: 'Web' }));
  },
  duckduckgo: async q => {
    const j = await fetchJson('https://api.duckduckgo.com/?q=' + encodeURIComponent(q) + '&format=json&no_html=1&skip_disambig=1');
    const out = [];
    if (j.AbstractText && j.AbstractURL) out.push({ title: j.Heading || q, url: j.AbstractURL, snippet: j.AbstractText, source: 'DuckDuckGo', category: 'Web' });
    (j.RelatedTopics || []).forEach(t => { if (t.FirstURL && t.Text) out.push({ title: t.Text.split(' - ')[0], url: t.FirstURL, snippet: t.Text, source: 'DuckDuckGo', category: 'Web' }); });
    return out.slice(0, 6);
  },
  hackernews: async (q, o) => {
    const j = await fetchJson('https://hn.algolia.com/api/v1/search?query=' + encodeURIComponent(q) + '&hitsPerPage=' + Math.min(o.limit, 8) + '&tags=story');
    return (j.hits || []).filter(h => h.url).map(h => ({ title: h.title || h.url, url: h.url, snippet: (h.points || 0) + ' pontos no Hacker News', source: 'Hacker News', category: 'Noticias' }));
  },
  openlibrary: async (q, o) => {
    const j = await fetchJson('https://openlibrary.org/search.json?q=' + encodeURIComponent(q) + '&limit=' + Math.min(o.limit, 6) + '&fields=title,author_name,first_publish_year,key');
    return (j.docs || []).map(d => ({ title: d.title, url: 'https://openlibrary.org' + d.key,
      snippet: [(d.author_name || []).join(', '), d.first_publish_year].filter(Boolean).join(' · '), source: 'Open Library', category: 'Livros' }));
  }
};
const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'public, max-age=300, s-maxage=600',
  'X-Pixlet-API-Version': '1'
};
const reply = (code, obj) => ({ statusCode: code, headers: HEADERS, body: JSON.stringify(obj) });
exports.handler = async event => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: HEADERS, body: '' };
  if (event.httpMethod !== 'GET') return reply(405, { error: 'method_not_allowed', message: 'Use GET.' });
  const p = event.queryStringParameters || {};
  const path = event.path || '';
  const q = String(p.q || '').trim().slice(0, 200);
  const lang = p.lang === 'en' ? 'en' : 'pt';
  if (!q) return reply(400, { error: 'missing_q', message: 'Parametro q obrigatorio. Ex.: /api/v1/search?q=minecraft', docs: 'https://pixlet.netlify.app/api/docs.html' });
  try {
    if (path.includes('suggest')) {
      const wiki = (lang === 'en' ? 'en' : 'pt') + '.wikipedia.org';
      let s = [];
      try { const j = await fetchJson('https://' + wiki + '/w/api.php?action=opensearch&search=' + encodeURIComponent(q) + '&limit=8&format=json', 4000); s = j[1] || []; } catch (e) { /* vazio */ }
      if (p.format === 'opensearch') return reply(200, [q, s]);
      return reply(200, { query: q, suggestions: s });
    }
    const limit = Math.max(1, Math.min(parseInt(p.limit, 10) || 20, 50));
    let names = p.sources ? p.sources.split(',').map(s => s.trim().toLowerCase()).filter(n => SOURCES[n]) : Object.keys(SOURCES);
    if (!names.length) names = Object.keys(SOURCES);
    const t0 = Date.now();
    const parts = await Promise.all(names.map(async n => {
      try { return { name: n, ok: true, results: await SOURCES[n](q, { lang, limit }) }; }
      catch (e) { return { name: n, ok: false, error: String(e && e.message || e), results: [] }; }
    }));
    const seen = new Set(), all = [], status = {};
    parts.forEach(part => {
      status[part.name] = part.ok ? part.results.length : ('erro: ' + part.error);
      part.results.forEach(r => { const k = norm(r.url).replace(/\/$/, ''); if (!seen.has(k)) { seen.add(k); all.push(r); } });
    });
    return reply(200, {
      api: 'Pixlet Search API', version: '1', query: q, lang,
      results: rank(all, q).slice(0, limit), sources: status,
      tookMs: Date.now() - t0,
      attribution: 'Powered by Pixlet (pixlet.netlify.app). Marginalia results CC-BY-NC-SA 4.0, non-commercial.',
      docs: 'https://pixlet.netlify.app/api/docs.html'
    });
  } catch (e) {
    return reply(502, { error: 'upstream', message: String(e && e.message || e) });
  }
};
