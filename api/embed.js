/* Pixlet embed widget — caixa de pesquisa para qualquer site/motor.
 * <div data-pixlet-search data-lang="pt"></div>
 * <script src="https://pixlet.netlify.app/api/embed.js" async></script>
 * Sem chave. Mostra "Powered by Pixlet". Texto sempre via textContent. */
(function () {
  'use strict';
  var API = 'https://pixlet.netlify.app/api/v1/search';
  function mount(el) {
    if (el.getAttribute('data-pixlet-mounted')) return;
    el.setAttribute('data-pixlet-mounted', '1');
    var lang = el.getAttribute('data-lang') === 'en' ? 'en' : 'pt';
    var form = document.createElement('form');
    form.setAttribute('role', 'search');
    var input = document.createElement('input');
    input.type = 'search'; input.name = 'q';
    input.placeholder = lang === 'en' ? 'Search with Pixlet…' : 'Pesquisar com a Pixlet…';
    input.setAttribute('aria-label', input.placeholder);
    var btn = document.createElement('button');
    btn.type = 'submit'; btn.textContent = lang === 'en' ? 'Search' : 'Pesquisar';
    var list = document.createElement('div');
    var credit = document.createElement('small');
    var a = document.createElement('a');
    a.href = 'https://pixlet.netlify.app/'; a.textContent = 'Powered by Pixlet';
    credit.appendChild(a);
    form.appendChild(input); form.appendChild(btn);
    el.appendChild(form); el.appendChild(list); el.appendChild(credit);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = input.value.trim(); if (!q) return;
      list.textContent = lang === 'en' ? 'Searching…' : 'A pesquisar…';
      fetch(API + '?q=' + encodeURIComponent(q) + '&lang=' + lang + '&limit=10')
        .then(function (r) { return r.json(); })
        .then(function (j) {
          list.textContent = '';
          (j.results || []).forEach(function (r) {
            var div = document.createElement('div');
            var link = document.createElement('a');
            link.href = r.url; link.textContent = r.title;
            var sn = document.createElement('div'); sn.textContent = r.snippet || '';
            var src = document.createElement('small'); src.textContent = r.source || '';
            div.appendChild(link); div.appendChild(sn); div.appendChild(src);
            list.appendChild(div);
          });
          if (!(j.results || []).length) list.textContent = lang === 'en' ? 'No results.' : 'Sem resultados.';
        })
        .catch(function () { list.textContent = lang === 'en' ? 'Search failed. Try again.' : 'A pesquisa falhou. Tenta outra vez.'; });
    });
  }
  function init() { document.querySelectorAll('[data-pixlet-search]').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
