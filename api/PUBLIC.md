# Pixlet Search API — pública, para outros motores e sites 🔎

Qualquer motor de pesquisa, site ou app pode usar a API Pixlet:
**sem chave, sem conta, sem pagar, com CORS aberto.**

## Endpoints HTTP (JSON)

```text
GET https://pixlet.netlify.app/api/v1/search?q=minecraft&lang=pt&limit=20
GET https://pixlet.netlify.app/api/v1/search?q=lisbon&lang=en&sources=pixlet,marginalia,wikipedia
GET https://pixlet.netlify.app/api/v1/suggest?q=mine&lang=pt
GET https://pixlet.netlify.app/api/v1/suggest?q=mine&format=opensearch
GET https://pixlet.netlify.app/api/index.json          (índice Pixlet)
GET https://pixlet.netlify.app/opensearch.xml          (descriptor OpenSearch)
GET https://pixlet.netlify.app/.well-known/pixlet-api.json  (descoberta)
GET https://pixlet.netlify.app/api/openapi.json        (OpenAPI 3)
```

Resposta de `/search`: `{api, version, query, lang, results:[{title,url,
snippet,source,category,score}], sources:{...}, tookMs, attribution}`.
Parâmetros: `q` (obrigatório, máx. 200 caracteres), `lang` (`pt`|`en`),
`limit` (1–50), `sources` (subconjunto de `pixlet,marginalia,wikipedia,
duckduckgo,hackernews,openlibrary`).

```bash
curl "https://pixlet.netlify.app/api/v1/search?q=C_A%20OS&lang=pt&limit=5"
```

```js
const r = await fetch('https://pixlet.netlify.app/api/v1/search?q=minecraft').then(x => x.json());
console.log(r.results);
```

## Biblioteca JS unificada (corre no browser de quem pesquisa)

`api/pixlet.js` junta pesquisa + IA numa só API (`Pixlet.search/ask/chat`);
`api/pixlet-search.js` é só pesquisa. Ver `API.md`.

```html
<script src="https://pixlet.netlify.app/api/pixlet-search.js"></script>
<script>
  const r = await PixletSearch.search('minecraft', { lang: 'pt', limit: 20 });
</script>
```

## Widget incorporável (caixa de pesquisa pronta)

```html
<div data-pixlet-search data-lang="pt"></div>
<script src="https://pixlet.netlify.app/api/embed.js" async></script>
```

## Adicionar a Pixlet como motor no browser

O `opensearch.xml` permite ao Firefox/Chrome oferecer “Adicionar Pixlet”
como motor de pesquisa (a página inicial liga-o com
`<link rel="search" type="application/opensearchdescription+xml">`).

## Termos de uso justo (honestos)

- **Atribuição**: mostra “Powered by Pixlet” com link para
  https://pixlet.netlify.app onde mostrares resultados.
- **Uso justo**: cacheia resultados (a API já manda `Cache-Control`),
  não faças flood nem scraping em massa; as fontes podem limitar pedidos
  abusivos e a API pode limitar/desligar uso abusivo sem aviso.
- **Sem garantia**: serviço gratuito, “como está”; fontes podem falhar
  (a resposta diz em `sources` quais falharam, nunca inventa resultados).
- **Licenças das fontes**: resultados Marginalia são CC-BY-NC-SA 4.0
  (**uso não comercial**); Wikipedia CC BY-SA; os restantes são das
  respetivas fontes. A Pixlet não pode dar direitos que não tem — uso
  comercial precisa das licenças das fontes.
- **Privacidade**: o endpoint HTTP recebe a pesquisa no servidor Netlify
  da Pixlet (necessário para juntar as fontes); a biblioteca JS fala
  direto do browser para cada fonte, sem servidor Pixlet. Nenhum dos
  dois pede conta nem vende dados.
- Não é Google/Bing: é o índice Pixlet + fontes públicas sem chave,
  fundidos num ranking único. Para web geral ilimitada, liga uma
  instância SearXNG tua na biblioteca JS.

Exemplo completo para outro motor: `examples/other-engine.html`.
