/* Pixlet i18n — English by default, Portuguese for Portuguese browsers.
 *
 * Language order (shared spec for all C_A / Pixel sites):
 *   1. saved manual choice (localStorage "pixlet-lang", set by the PT|EN toggle)
 *   2. ?lang=en|pt in the URL (persisted as the manual choice)
 *   3. browser language (navigator.languages: first pt* => PT, anything else => EN)
 *   4. EN
 * No IP geolocation and no third-party calls: these are static pages, and the
 * browser language is the privacy-friendly signal (a VPN cannot fake it).
 * Detection alone is NOT persisted, so changing the browser language is
 * respected; only the toggle and ?lang= persist.
 *
 * Load this script synchronously in <head> so <html lang> is set before paint.
 * Pages whose markup is Portuguese get translated in place when the language
 * is English (exact-match dictionary below + MutationObserver for content the
 * page builds later). Search-result snippets from the web are never rewritten
 * by the fragment rules. Use data-no-i18n on an element to opt it out, and
 * data-pixlet-i18n="detect-only" on this script tag for pages with their own
 * translation system (pixelcorp.html) that only need the detected language.
 */
(function (global) {
  'use strict';
  var KEY = 'pixlet-lang';
  var script = document.currentScript;
  var detectOnly = !!(script && script.getAttribute('data-pixlet-i18n') === 'detect-only');

  function saved() {
    try {
      var v = global.localStorage && global.localStorage.getItem(KEY);
      return (v === 'en' || v === 'pt') ? v : null;
    } catch (e) { return null; }
  }
  function persist(lang) {
    try { if (global.localStorage) global.localStorage.setItem(KEY, lang); } catch (e) {}
  }
  function fromUrl() {
    try {
      var m = /[?&]lang=(en|pt)\b/i.exec(global.location.search || '');
      return m ? m[1].toLowerCase() : null;
    } catch (e) { return null; }
  }
  function fromBrowser(languages) {
    var list = languages || (global.navigator && (global.navigator.languages ||
      [global.navigator.language])) || [];
    for (var i = 0; i < list.length; i++) {
      if (/^pt\b|^pt[-_]/i.test(String(list[i] || ''))) return 'pt';
      if (list[i]) return 'en'; /* first real language decides; non-PT => EN */
    }
    return 'en';
  }
  function detect(opts) {
    opts = opts || {};
    if (opts.saved === 'en' || opts.saved === 'pt') return opts.saved;
    if (opts.url === 'en' || opts.url === 'pt') return opts.url;
    return fromBrowser(opts.languages);
  }

  var manual = saved();
  var urlLang = manual ? null : fromUrl(); /* saved manual choice wins over ?lang= */
  var lang = detect({ saved: manual, url: urlLang });
  if (urlLang) persist(urlLang);
  global.PIXLET_LANG = lang;
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-lang', lang);

  /* ---- PT -> EN dictionary (exact visible strings from the main pages) ---- */
  var EN = {
    /* shared chrome */
    'Pesquisar': 'Search', 'Pesquisa': 'Search', 'Loja': 'Store',
    '🛍️ Loja': '🛍️ Store', '🔌 API grátis': '🔌 Free API',
    '⭐ Pontos': '⭐ Points', 'Entrar': 'Sign in', 'Abrir →': 'Open →',
    'Abrir': 'Open', 'Ver': 'View', 'Grátis': 'Free', 'Fechar': 'Close',
    'Ajuda': 'Help', 'Tudo': 'All', 'Livros': 'Books', 'Social': 'Social',
    'Conta C_A': 'C_A Account', '💻 Conta C_A': '💻 C_A Account',
    '🛍️ Loja C_A': '🛍️ C_A Store', 'Loja C_A': 'C_A Store',
    '🏢 Pixel Corporation': '🏢 Pixel Corporation',
    'Pixel Corporation — empresa-mãe e dona da C_A Studios':
      'Pixel Corporation — parent company and owner of C_A Studios',
    'Pesquisa por voz': 'Voice search', 'Fechar publicidade': 'Close advert',
    'Publicidade · C_A Studios': 'Advert · C_A Studios',
    'PUBLICIDADE · C_A STUDIOS': 'ADVERT · C_A STUDIOS',
    'Pixlet · C_A Studios': 'Pixlet · C_A Studios',
    /* homepage */
    'Pixlet — Pesquisa, Loja e C_A OS': 'Pixlet — Search, Store and C_A OS',
    'Pixlet: motor de pesquisa do ecossistema C_A, loja de apps e o C_A OS. Rápido, grátis e sem rastreio.':
      'Pixlet: search engine for the C_A ecosystem, app store and C_A OS. Fast, free and no tracking.',
    'Os teus pontos Pixlet (100 pontos = 3 dias Premium)':
      'Your Pixlet points (100 points = 3 days of Premium)',
    'Pesquisa C_A OS, Launcher, Minecraft…': 'Search C_A OS, Launcher, Minecraft…',
    'Pesquisa o ecossistema C_A e a web. Rápido, grátis, sem rastreio.':
      'Search the C_A ecosystem and the web. Fast, free, no tracking.',
    'Instalar sem pen': 'Install without a USB stick', 'Apps grátis': 'Free apps',
    'O teu PC velho, novo outra vez.': 'Your old PC, new again.',
    'C_A OS: rápido, bonito, com Minecraft integrado e modo Como o Windows.':
      'C_A OS: fast, beautiful, with Minecraft built in and a Like-Windows mode.',
    'Descobrir o C_A OS →': 'Discover C_A OS →',
    'Pesquisa Pixlet': 'Pixlet Search',
    'Resultados do C_A OS, Launcher, Wiki e apps primeiro — e a web inteira quando quiseres.':
      'Results from C_A OS, the Launcher, the Wiki and apps first — and the whole web whenever you want.',
    'Loja Pixlet': 'Pixlet Store',
    'Apps e jogos do ecossistema C_A, todos grátis, com instalação num clique.':
      'Apps and games from the C_A ecosystem, all free, with one-click install.',
    'Abrir a loja →': 'Open the store →',
    'Partilha fotos, segue amigos e descobre o que a comunidade está a criar.':
      'Share photos, follow friends and discover what the community is creating.',
    'PixelCloud e conta C_A': 'PixelCloud and C_A account',
    'Os teus ficheiros no C_A OS, com a conta C_A — separada da conta Pixlet. Liga as contas na Conta C_A e instala apps da Loja C_A à distância.':
      'Your files on C_A OS, with your C_A account — separate from your Pixlet account. Link the accounts in C_A Account and install C_A Store apps remotely.',
    'Abrir a PixelCloud →': 'Open PixelCloud →',
    'Conta C_A →': 'C_A Account →', 'Loja C_A →': 'C_A Store →',
    'Instalar no meu C_A OS →': 'Install on my C_A OS →',
    '· Pesquisa sem rastreio: o histórico fica só neste aparelho.':
      '· Search with no tracking: your history stays on this device only.',
    'Abrir a Wiki →': 'Open the Wiki →', 'Aprende tudo, em vídeo.': 'Learn everything, on video.',
    'C_A Launcher com Turbo, Hub de portais e mods que se arranjam sozinhos.':
      'C_A Launcher with Turbo, a portal Hub and mods that fix themselves.',
    'Minecraft, mas mais rápido.': 'Minecraft, but faster.',
    'Office no C_A OS': 'Office on C_A OS',
    'Voz não suportada neste browser.': 'Voice is not supported in this browser.',
    'Wiki do C_A OS: tutoriais, guias por PC e ajuda passo a passo.':
      'C_A OS Wiki: tutorials, per-PC guides and step-by-step help.',
    'instalar C_A OS sem pen': 'install C_A OS without a USB stick',
    /* search results */
    'Não encontraste?': 'Not what you were looking for?',
    'API de pesquisa grátis': 'Free search API',
    '✨ Resposta IA': '✨ AI Answer', 'Fontes:': 'Sources:',
    'Desligada.': 'Turned off.', 'Ligar IA': 'Turn AI on',
    'A pensar…': 'Thinking…', 'A perguntar…': 'Asking…',
    '🧠 IA do browser (grátis, privado)': '🧠 Browser AI (free, private)',
    '☁️ Perguntar à IA Puter (grátis, conta Puter)': '☁️ Ask Puter AI (free, Puter account)',
    '☁️ Puter (predefinido)': '☁️ Puter (default)',
    '☁️ Entrar na Puter e perguntar (predefinido)': '☁️ Sign in to Puter and ask (default)',
    '☁️ Perguntar outra vez à Puter (predefinido)': '☁️ Ask Puter again (default)',
    'A perguntar à Puter…': 'Asking Puter…',
    '🏠 Resumo local': '🏠 Local summary',
    'Desligada. Ao ligar, a Puter é o fornecedor predefinido.':
      'Turned off. When you turn it on, Puter is the default provider.',
    '☁️ A perguntar à Puter (predefinido)… fica o resumo local enquanto espera.':
      '☁️ Asking Puter (default)… the local summary stays while you wait.',
    '☁️ A Puter é o fornecedor predefinido. Entra uma vez e as próximas respostas são automáticas. A pergunta e os resumos das fontes vão para a tua conta Puter.':
      '☁️ Puter is the default provider. Sign in once and the next answers are automatic. The question and source summaries go to your Puter account.',
    '☁️ Puter predefinido: a juntar as fontes da web antes de perguntar (uma só chamada).':
      '☁️ Puter by default: gathering the web sources before asking (one call only).',
    'Voltar ao resumo local': 'Back to the local summary',
    'IA do browser (Gemini Nano, no aparelho)': 'Browser AI (Gemini Nano, on-device)',
    'IA via Puter (cloud)': 'AI via Puter (cloud)',
    'IA via Puter (predefinido)': 'AI via Puter (default)',
    'Resumo IA local (no aparelho, sem chave)': 'Local AI summary (on-device, no key)',
    'A rede social de fotos da C_A Studios: feed, stories, reels e mensagens.':
      'The C_A Studios photo social network: feed, stories, reels and messages.',
    'Apps e jogos do ecossistema C_A, grátis: C_A OS, Launcher, Pixpixelgram e mais.':
      'Apps and games from the C_A ecosystem, free: C_A OS, Launcher, Pixpixelgram and more.',
    'C_A OS no GitHub': 'C_A OS on GitHub',
    'C_A OS — o sistema operativo': 'C_A OS — the operating system',
    'Código, versões, ISO e registo de todas as atualizações do C_A OS.':
      'Code, versions, ISO and a record of every C_A OS update.',
    'Descarregar o C_A OS (ISO Secure Boot)': 'Download C_A OS (Secure Boot ISO)',
    'ISO oficial assinada para Secure Boot. Grava numa pen ou experimenta em máquina virtual.':
      'Official ISO signed for Secure Boot. Write it to a USB stick or try it in a virtual machine.',
    'Instalar o C_A OS sem pen': 'Install C_A OS without a USB stick',
    'O jogo oficial. Joga melhor com o C_A Launcher e o HUD C_A.':
      'The official game. Play better with the C_A Launcher and the C_A HUD.',
    'O navegador criado pelo Miguel, integrado no C_A OS.':
      'The browser created by Miguel, built into C_A OS.',
    'Protótipo de instalação a partir do Windows, sem Rufus e sem pen, com avisos de segurança.':
      'Prototype installer that runs from Windows, no Rufus and no USB stick, with safety warnings.',
    'Rápido e bonito, baseado em Debian, com Minecraft integrado, modo Como o Windows e atualizações gráficas.':
      'Fast and beautiful, based on Debian, with Minecraft built in, a Like-Windows mode and graphical updates.',
    'Turbo FPS, Hub de portais, HUD, datapacks, Pontos C_A e mods que se arranjam sozinhos. Windows, Linux e Mac.':
      'Turbo FPS, portal Hub, HUD, datapacks, C_A Points and mods that fix themselves. Windows, Linux and Mac.',
    'Tutoriais em vídeo, 200 guias e artigos por modelo de PC, com pesquisa e histórico.':
      'Video tutorials, 200 guides and articles per PC model, with search and history.',
    'Wiki do C_A OS — vídeos e guias': 'C_A OS Wiki — videos and guides',
    /* store */
    'Loja Pixlet — Apps C_A grátis': 'Pixlet Store — free C_A apps',
    'Loja Pixlet: apps do ecossistema C_A e instalação remota das 89 apps da Loja do C_A OS. Grátis e sem rastreio.':
      'Pixlet Store: C_A ecosystem apps and remote install of the 89 C_A OS Store apps. Free and no tracking.',
    '🔎 Pesquisa': '🔎 Search', '👤 Conta Pixlet': '👤 Pixlet account',
    'Ecossistema': 'Ecosystem', 'Pesquisar apps e jogos…': 'Search apps and games…',
    'Pesquisar na loja': 'Search the store', 'Apps em destaque': 'Featured apps',
    'O sistema operativo rápido e bonito, com Minecraft integrado, Office e Solitaire da Microsoft, e modo Como o Windows. Grátis.':
      'The fast, beautiful operating system, with Minecraft built in, Microsoft Office and Solitaire, and a Like-Windows mode. Free.',
    'Descobrir e descarregar →': 'Discover and download →',
    'Ecossistema Pixel / C_A': 'Pixel / C_A ecosystem',
    'Duas contas, com honestidade: a conta Pixlet (pontos e Premium Pixlet) é separada da conta C_A, que é a mesma no C_A OS, no Pixpixelgram e na PixelCloud. Ligar a Pixlet à conta C_A, de forma verificada, conta para o Premium do C_A: uma conta ligada (Pixlet ou USC) dá Premium Starter, as duas dão Premium.':
      'Two accounts, honestly: your Pixlet account (points and Pixlet Premium) is separate from your C_A account, which is the same one on C_A OS, Pixpixelgram and PixelCloud. Linking Pixlet to your C_A account, verified, counts towards C_A Premium: one linked account (Pixlet or USC) gives Premium Starter, both give Premium.',
    '🔗 Ligar conta Pixlet ↔ C_A': '🔗 Link Pixlet ↔ C_A account',
    '☁️ PixelCloud — a tua nuvem no C_A OS': '☁️ PixelCloud — your cloud on C_A OS',
    '🛍️ Loja do C_A OS': '🛍️ C_A OS Store',
    '💻 Conta C_A (ligar contas)': '💻 C_A Account (link accounts)',
    'Tudo grátis. Sem compras escondidas: os botões levam às páginas oficiais de cada app. Sem rastreio nesta página.':
      'Everything free. No hidden purchases: the buttons go to each app’s official page. No tracking on this page.',
    '📲 Instalar no meu C_A OS — 89 apps': '📲 Install on my C_A OS — 89 apps',
    '📲 Instalar no meu C_A OS': '📲 Install on my C_A OS',
    'Escolhe uma app da Loja do C_A OS e pede a instalação a partir daqui, com a tua':
      'Pick an app from the C_A OS Store and request its install from here, with your',
    'conta C_A': 'C_A account',
    '(a mesma do C_A OS, do Pixpixelgram e da PixelCloud — não é a conta Pixlet).':
      '(the same one as C_A OS, Pixpixelgram and PixelCloud — not your Pixlet account).',
    'Como funciona, sem truques:': 'How it works, no tricks:',
    'isto guarda um pedido': 'this saves a',
    'pendente': 'pending',
    'na tua conta C_A. Não instala já nem acorda o PC: o C_A OS instala a app quando arrancar, iniciar sessão com a mesma conta e sincronizar com internet. Se o PC estiver desligado ou sem internet, o pedido fica pendente até lá. Enquanto estiver pendente, podes cancelar aqui.':
      'request on your C_A account. It does not install right away or wake the PC: C_A OS installs the app when it starts, signs in with the same account and syncs online. If the PC is off or offline, the request stays pending until then. While it is pending, you can cancel it here.',
    'A confirmar a sessão da conta C_A…': 'Checking your C_A account session…',
    'A palavra-passe vai só para o Firebase Auth e não fica guardada nesta página. Ainda não tens conta C_A? Cria uma em':
      'Your password goes only to Firebase Auth and is not stored on this page. No C_A account yet? Create one in',
    '· C_A Studios · Sem rastreio.': '· C_A Studios · No tracking.',
    'Email da conta C_A': 'C_A account email',
    'Palavra-passe da conta C_A': 'C_A account password',
    'Pesquisar nas 89 apps (nome ou id)…': 'Search the 89 apps (name or id)…',
    'Pesquisar nas 89 apps do C_A OS': 'Search the 89 C_A OS apps',
    '89 apps da Loja do C_A OS': '89 apps from the C_A OS Store',
    'Sistema': 'System', 'Nuvem': 'Cloud', 'Descobrir': 'Discover',
    'Descarregar': 'Download', 'Aprender': 'Learn', 'No Launcher': 'In the Launcher',
    'Detalhes': 'Details', 'Cancelar pedido': 'Cancel request',
    'Entrar para instalar': 'Sign in to install',
    'Nada encontrado. Tenta outra palavra.': 'Nothing found. Try another word.',
    'O OS rápido com Minecraft, modo Windows e atualizações gráficas.':
      'The fast OS with Minecraft, Windows mode and graphical updates.',
    'Turbo FPS, Hub, HUD, datapacks e mods auto-resolvidos.':
      'Turbo FPS, Hub, HUD, datapacks and self-fixing mods.',
    'Os teus ficheiros no C_A OS, com a mesma conta C_A.':
      'Your files on C_A OS, with the same C_A account.',
    'Fotos, stories, reels e amigos, à maneira C_A.': 'Photos, stories, reels and friends, the C_A way.',
    'Pixlet Pesquisa': 'Pixlet Search',
    'Motor de pesquisa do ecossistema C_A, sem rastreio.':
      'Search engine for the C_A ecosystem, no tracking.',
    'O browser criado pelo Miguel, integrado no C_A OS.':
      'The browser created by Miguel, built into C_A OS.',
    'Vídeos, guias e artigos por PC para aprenderes tudo.':
      'Videos, guides and per-PC articles to learn everything.',
    'Datapack: totem dourado que te salva com poder extra.':
      'Datapack: a golden totem that saves you with extra power.',
    'Pontos C_A': 'C_A Points',
    'Conquistas do Minecraft viram pontos e desbloqueios.':
      'Minecraft achievements become points and unlocks.',
    '⏳ Pedido pendente — instala quando o teu C_A OS arrancar e sincronizar.':
      '⏳ Pending request — it installs when your C_A OS starts and syncs.',
    'Ainda não entraste com a conta C_A — entra para pedir instalações remotas.':
      'You are not signed in with your C_A account yet — sign in to request remote installs.',
    'Entra primeiro com a tua conta C_A para pedir a instalação.':
      'Sign in with your C_A account first to request the install.',
    'Demasiadas tentativas. Espera um pouco e tenta outra vez.':
      'Too many attempts. Wait a little and try again.',
    'Email ou palavra-passe incorretos. Confirma e tenta outra vez.':
      'Wrong email or password. Check them and try again.',
    'Não foi possível concluir. Tenta novamente.': 'That could not be completed. Try again.',
    'O servidor recusou o pedido (permissões). Confirma que entraste com a conta C_A certa.':
      'The server refused the request (permissions). Make sure you signed in with the right C_A account.',
    'Sem ligação ao servidor. Verifica a internet e tenta outra vez.':
      'No connection to the server. Check your internet and try again.',
    'Sessão C_A iniciada': 'C_A session started', 'Sessão C_A iniciada.': 'C_A session started.',
    'Terminar sessão C_A': 'Sign out of C_A',
    /* 89 C_A OS store apps (names + descriptions shown in the store) */
    'Editor de texto e código do espaço de trabalho C_A. Edita ficheiros, não executa código.':
      'Text and code editor for the C_A workspace. Edits files, does not run code.',
    'Calculadora': 'Calculator', 'Calculadora com sintaxe aritmética restrita.':
      'Calculator with restricted arithmetic syntax.',
    'Jogos': 'Games', 'Jogos offline incluídos no C_A OS.': 'Offline games included in C_A OS.',
    'Calendário': 'Calendar', 'Calendário para veres os teus dias.': 'Calendar to see your days.',
    'Tarefas': 'Tasks', 'Lista de tarefas guardada localmente.': 'Task list stored locally.',
    'Temporizador': 'Timer', 'Temporizador simples com contagem decrescente.':
      'Simple countdown timer.',
    'Cronómetro': 'Stopwatch', 'Cronómetro para medires o tempo.': 'Stopwatch to time things.',
    'Conversor': 'Converter', 'Conversor de unidades.': 'Unit converter.',
    'Cores': 'Colours', 'Paleta de cores para explorares e copiares.':
      'Colour palette to explore and copy.',
    'Estatísticas de texto': 'Text statistics',
    'Conta palavras, caracteres e linhas de um texto.': 'Counts words, characters and lines in a text.',
    'Aleatório': 'Random', 'Gera números aleatórios.': 'Generates random numbers.',
    'Informações sobre o sistema onde o C_A OS corre.':
      'Information about the system C_A OS is running on.',
    'Imagens': 'Images', 'Visualizador de imagens.': 'Image viewer.',
    'Temporizador Pomodoro para sessões de foco.': 'Pomodoro timer for focus sessions.',
    'Assistente de chat PAixel AI, aberto no navegador.': 'PAixel AI chat assistant, open in the browser.',
    'Jogo da memória': 'Memory game', 'Encontra os pares de cartas iguais.':
      'Find the matching pairs of cards.',
    'Palavras-passe': 'Passwords', 'Gera palavras-passe fortes e mede a força delas.':
      'Generates strong passwords and measures their strength.',
    'Código Morse': 'Morse code', 'Traduz texto para código Morse e vice-versa.':
      'Translates text to Morse code and back.',
    'Cobra': 'Snake', 'O clássico jogo da cobra no ambiente de trabalho.':
      'The classic snake game on the desktop.',
    'Notas rápidas': 'Quick notes', 'Notas curtas guardadas localmente.': 'Short notes stored locally.',
    'Lista de compras': 'Shopping list', 'Lista de compras guardada localmente.':
      'Shopping list stored locally.',
    'Hábitos': 'Habits', 'Regista hábitos diários e sequências.': 'Track daily habits and streaks.',
    'Diário': 'Journal', 'Diário pessoal guardado localmente.': 'Personal journal stored locally.',
    'Despesas': 'Expenses', 'Regista despesas e vê o total.': 'Track expenses and see the total.',
    'Orçamento mensal': 'Monthly budget', 'Planeia o orçamento do mês.': 'Plan the month’s budget.',
    'Conversor de moedas': 'Currency converter',
    'Converte moedas com taxas offline indicativas.': 'Converts currencies with indicative offline rates.',
    'Bases numéricas': 'Number bases', 'Converte entre binário, octal, decimal e hexadecimal.':
      'Converts between binary, octal, decimal and hexadecimal.',
    'Texto binário': 'Binary text', 'Texto para binário e vice-versa.': 'Text to binary and back.',
    'Números romanos': 'Roman numerals', 'Converte números romanos e árabes.':
      'Converts Roman and Arabic numerals.',
    'Percentagens': 'Percentages', 'Cálculos rápidos de percentagens.': 'Quick percentage calculations.',
    'Regra de três': 'Rule of three', 'Resolve regras de três simples.': 'Solves simple rules of three.',
    'Calcula o índice de massa corporal.': 'Calculates your body mass index.',
    'Idade exata': 'Exact age', 'Idade exata em anos, meses e dias.':
      'Exact age in years, months and days.',
    'Diferença de datas': 'Date difference', 'Dias entre duas datas.': 'Days between two dates.',
    'Fusos horários': 'Time zones', 'Hora em várias cidades (offsets fixos).':
      'Time in several cities (fixed offsets).',
    'Gerador UUID': 'UUID generator', 'Gera identificadores UUID v4.': 'Generates UUID v4 identifiers.',
    'Gerador de nomes': 'Name generator', 'Nomes aleatórios para personagens e projetos.':
      'Random names for characters and projects.',
    'Dados': 'Dice', 'Lança dados de vários tamanhos.': 'Roll dice of several sizes.',
    'Cara ou coroa': 'Heads or tails', 'Lança uma moeda.': 'Flip a coin.',
    'Roleta de escolhas': 'Choice wheel', 'Escolhe uma opção da tua lista.':
      'Picks an option from your list.',
    'Frase-passe': 'Passphrase', 'Gera frases-passe fáceis de memorizar.':
      'Generates easy-to-remember passphrases.',
    'JSON formatador': 'JSON formatter', 'Formata e valida JSON.': 'Formats and validates JSON.',
    'Testa expressões regulares em texto.': 'Tests regular expressions on text.',
    'Pré-visualização simples de Markdown.': 'Simple Markdown preview.',
    'Maiúsculas e minúsculas': 'Upper and lower case', 'Transforma o caso do texto.':
      'Changes the case of text.',
    'Inverter texto': 'Reverse text', 'Inverte texto e palavras.': 'Reverses text and words.',
    'Texto de exemplo em português.': 'Sample text in Portuguese.',
    'Hash de texto': 'Text hash', 'MD5, SHA-1 e SHA-256 de um texto.': 'MD5, SHA-1 and SHA-256 of a text.',
    'Codifica e descodifica Base64.': 'Encodes and decodes Base64.',
    'Código de barras': 'Barcode', 'Gera códigos de barras Code 39.': 'Generates Code 39 barcodes.',
    'Endereço IP e nome da máquina na rede local.': 'IP address and machine name on the local network.',
    'Espaço em disco': 'Disk space', 'Espaço livre e usado no disco.': 'Free and used disk space.',
    'Água por dia': 'Water per day', 'Quantidade de água recomendada por dia.':
      'Recommended amount of water per day.',
    'Tabuada': 'Times tables', 'Pratica a tabuada.': 'Practise your times tables.',
    'Cartões de estudo guardados localmente.': 'Study cards stored locally.',
    'Quiz de matemática': 'Maths quiz', 'Perguntas rápidas de matemática.': 'Quick maths questions.',
    'Capitais do mundo': 'World capitals', 'Quiz de capitais de países.': 'Country capitals quiz.',
    'Jogo da forca': 'Hangman', 'Adivinha a palavra letra a letra.': 'Guess the word letter by letter.',
    'Adivinha o número': 'Guess the number', 'Adivinha o número secreto.': 'Guess the secret number.',
    'Teste de reação': 'Reaction test', 'Mede o teu tempo de reação.': 'Measure your reaction time.',
    'Campo minado': 'Minesweeper', 'Evita as minas e limpa o campo.': 'Avoid the mines and clear the field.',
    'Junta números iguais até ao 2048.': 'Combine equal numbers up to 2048.',
    'Sudoku gerado com verificação.': 'Generated Sudoku with checking.',
    'Desenho': 'Drawing', 'Tela de desenho livre.': 'Free drawing canvas.',
    'Piano de uma oitava com som.': 'One-octave piano with sound.',
    'Metrónomo com BPM ajustável.': 'Metronome with adjustable BPM.',
    'Coordenadas Nether': 'Nether coordinates', 'Converte coordenadas Overworld e Nether.':
      'Converts Overworld and Nether coordinates.',
    'Encantamentos Minecraft': 'Minecraft enchantments', 'Guia offline de encantamentos.':
      'Offline enchantment guide.',
    'Receitas Minecraft': 'Minecraft recipes', 'Guia offline de receitas de crafting.':
      'Offline crafting recipe guide.',
    'Gorjeta e divisão': 'Tip and split', 'Calcula gorjeta e divide a conta por pessoas.':
      'Calculates the tip and splits the bill between people.',
    'Desconto': 'Discount', 'Preço final depois de um desconto.': 'Final price after a discount.',
    'Combustível': 'Fuel', 'Custo e consumo de uma viagem de carro.':
      'Cost and consumption of a car trip.',
    'Velocidade e ritmo': 'Speed and pace', 'Converte km/h, m/s e ritmo por km.':
      'Converts km/h, m/s and pace per km.',
    'Temperatura': 'Temperature', 'Converte Celsius, Fahrenheit e Kelvin.':
      'Converts Celsius, Fahrenheit and Kelvin.',
    'Geometria': 'Geometry', 'Área e perímetro de retângulo e círculo.':
      'Area and perimeter of a rectangle and a circle.',
    'Hipotenusa e catetos de um triângulo retângulo.': 'Hypotenuse and legs of a right triangle.',
    'Equação quadrática': 'Quadratic equation', 'Raízes de ax²+bx+c=0.': 'Roots of ax²+bx+c=0.',
    'Média de notas': 'Grade average', 'Média simples e ponderada de notas.':
      'Simple and weighted grade average.',
    'Números primos': 'Prime numbers', 'Testa primalidade e encontra o primo seguinte.':
      'Tests primality and finds the next prime.',
    'Fatorial e combinações de um número.': 'Factorial and combinations of a number.',
    'Máximo divisor comum e mínimo múltiplo comum.':
      'Greatest common divisor and least common multiple.',
    'Frações': 'Fractions', 'Simplifica frações e mostra o decimal.':
      'Simplifies fractions and shows the decimal.',
    'Tempo de viagem': 'Travel time', 'Tempo estimado por distância e velocidade.':
      'Estimated time from distance and speed.',
    'Calorias diárias': 'Daily calories', 'Estimativa de calorias diárias (indicativa).':
      'Daily calorie estimate (indicative).',
    'Ciclos de sono': 'Sleep cycles', 'Horas de deitar para acordar em ciclos de 90 min.':
      'Bedtimes to wake up in 90-minute cycles.',
    'Tempo de carga': 'Charging time', 'Estimativa do tempo para carregar uma bateria.':
      'Estimate of the time to charge a battery.',
    'Conversor de tempo': 'Time converter', 'Segundos, minutos, horas e dias.':
      'Seconds, minutes, hours and days.',
    'Contador de sílabas': 'Syllable counter', 'Estimativa de sílabas de uma palavra ou frase.':
      'Syllable estimate for a word or sentence.',
    'Quiz de bandeiras': 'Flag quiz', 'Adivinha o país pelas cores da bandeira.':
      'Guess the country from the flag colours.',
    /* account */
    'A minha conta — Pixlet': 'My account — Pixlet', 'A minha conta': 'My account',
    'O teu perfil Pixlet: pontos, Premium e definições.':
      'Your Pixlet profile: points, Premium and settings.',
    'A carregar…': 'Loading…', 'A confirmar a tua sessão…': 'Checking your session…',
    'Criar uma conta': 'Create an account',
    'Os teus pontos Pixlet': 'Your Pixlet points',
    'Cada pesquisa dá +1 ponto. 100 pontos = 3 dias de Premium grátis.':
      'Every search gives +1 point. 100 points = 3 days of free Premium.',
    'Atalhos': 'Shortcuts', '🔎 Pesquisar (+1 ponto)': '🔎 Search (+1 point)',
    '🛍️ Loja Pixlet': '🛍️ Pixlet Store',
    'Ecossistema e contas ligadas': 'Ecosystem and linked accounts',
    'Esta é a tua conta Pixlet (pontos e Premium Pixlet). A conta C_A é separada — e é a mesma no C_A OS, neste site, na app, no Pixpixelgram e na PixelCloud: o mesmo email e a mesma palavra-passe. Entrar aqui não entra automaticamente na conta C_A. Ligar as duas, de forma verificada, vale vantagens reais:':
      'This is your Pixlet account (points and Pixlet Premium). Your C_A account is separate — and it is the same one on C_A OS, this site, the app, Pixpixelgram and PixelCloud: same email and password. Signing in here does not sign you in to your C_A account automatically. Linking the two, verified, is worth real benefits:',
    'Pixlet: +1 ponto por pesquisa; 100 pontos = 3 dias de Premium Pixlet.':
      'Pixlet: +1 point per search; 100 points = 3 days of Pixlet Premium.',
    'Conta Pixlet ligada conta para o Premium do C_A: uma conta ligada (Pixlet ou USC) dá Premium Starter (perfil com nome e bio); as duas dão Premium (cor de destaque à tua escolha, nome colorido com selo Premium e o jogo pedra-papel-tesoura no terminal).':
      'A linked Pixlet account counts towards C_A Premium: one linked account (Pixlet or USC) gives Premium Starter (profile with name and bio); both give Premium (accent colour of your choice, coloured name with a Premium badge and the rock-paper-scissors game in the terminal).',
    'Uma só conta C_A no C_A OS, no Pixpixelgram (com as mesmas Mensagens) e na PixelCloud (5 MB por ficheiro, 25 MB no total).':
      'One C_A account on C_A OS, Pixpixelgram (with the same Messages) and PixelCloud (5 MB per file, 25 MB in total).',
    'Com a conta C_A, pede na Loja Pixlet a instalação remota das 89 apps da Loja do C_A OS; instalam quando o teu C_A OS arrancar e sincronizar.':
      'With your C_A account, request remote installs of the 89 C_A OS Store apps from the Pixlet Store; they install when your C_A OS starts and syncs.',
    'Ligar a conta C_A a esta conta Pixlet': 'Link your C_A account to this Pixlet account',
    'Entra aqui com a tua conta C_A para provares que ela também é tua. A ligação verificada fica guardada na tua conta C_A (a mesma ligação que podes fazer na Conta C_A) e a sessão C_A é fechada nesta página logo a seguir. A palavra-passe vai só para o Firebase Authentication do projeto C_A; nunca fica guardada nesta página nem é enviada para o projeto Pixlet.':
      'Sign in here with your C_A account to prove it is yours too. The verified link is saved on your C_A account (the same link you can make in C_A Account) and the C_A session is closed on this page right after. Your password goes only to Firebase Authentication in the C_A project; it is never stored on this page nor sent to the Pixlet project.',
    'A confirmar as sessões…': 'Checking your sessions…',
    'Ligar conta C_A': 'Link C_A account',
    '📸 Pixpixelgram (conta C_A)': '📸 Pixpixelgram (C_A account)',
    '☁️ PixelCloud (conta C_A)': '☁️ PixelCloud (C_A account)',
    'Os links externos abrem num separador novo, por isso esta página fica aqui para voltares. Sem rastreio: nada é enviado para os outros serviços só por abrires esta página; a ligação só acontece quando carregas em Ligar.':
      'External links open in a new tab, so this page stays here for you to come back to. No tracking: nothing is sent to the other services just by opening this page; linking only happens when you press Link.',
    'Entra primeiro na tua conta Pixlet (em cima) para poderes ligar a conta C_A.':
      'Sign in to your Pixlet account first (above) so you can link your C_A account.',
    'Ainda não ligaste a conta C_A a esta conta Pixlet.':
      'You have not linked your C_A account to this Pixlet account yet.',
    'Desligar conta C_A': 'Unlink C_A account',
    'Ligar com esta sessão C_A': 'Link with this C_A session',
    'A ligar as contas…': 'Linking the accounts…',
    '✅ Contas ligadas! A ligação já conta para o Premium do C_A (uma conta ligada dá Premium Starter; Pixlet + USC dão Premium). A sessão C_A foi fechada nesta página.':
      '✅ Accounts linked! The link already counts towards C_A Premium (one linked account gives Premium Starter; Pixlet + USC give Premium). The C_A session was closed on this page.',
    'Conta C_A desligada desta conta Pixlet. A sessão C_A foi fechada nesta página.':
      'C_A account unlinked from this Pixlet account. The C_A session was closed on this page.',
    'Email ou palavra-passe da conta C_A incorretos. Confirma os dois e tenta outra vez.':
      'C_A account email or password is incorrect. Check both and try again.',
    'Esse email parece incompleto. Confirma e tenta outra vez.':
      'That email does not look complete. Check it and try again.',
    'Demasiadas tentativas. Espera alguns minutos e tenta outra vez.':
      'Too many attempts. Wait a few minutes, then try again.',
    'Sem ligação ao servidor. Verifica a internet e tenta outra vez.':
      'No connection to the server. Check your internet and try again.',
    'O servidor recusou guardar a ligação. Tenta outra vez; se continuar, faz a ligação na Conta C_A.':
      'The server refused to save the link. Try again; if it keeps happening, link in C_A Account instead.',
    'A ligação não funcionou. Tenta outra vez daqui a pouco.':
      'Linking did not work. Try again in a moment.',
    'Escreve a palavra-passe da conta C_A.': 'Enter your C_A account password.',
    '🔗 Conta C_A — ligar contas': '🔗 C_A Account — link accounts',
    '📲 Instalar apps no meu C_A OS': '📲 Install apps on my C_A OS',
    'Sem rastreio: estes são só links; nada é enviado para os outros serviços ao abrir esta página.':
      'No tracking: these are just links; nothing is sent to the other services when you open this page.',
    'Definições': 'Settings',
    'Motor de pesquisa preferido (também podes mudar na página inicial):':
      'Preferred search engine (you can also change it on the homepage):',
    'Terminar sessão': 'Sign out',
    'Ainda não entraste': 'You are not signed in yet',
    'Conta grátis · ganha pontos a pesquisar': 'Free account · earn points by searching',
    'Entra para veres o teu perfil e os teus pontos.': 'Sign in to see your profile and your points.',
    'Tens Premium ativo': 'Your Premium is active',
    'Quando o Premium acabar, os pontos voltam a contar: 100 pontos = 3 dias.':
      'When Premium ends, points start counting again: 100 points = 3 days.',
    /* lite */
    'Pixlet Leve — pesquisa simples': 'Pixlet Lite — simple search',
    'Pixlet em versão leve: pesquisa e ligações do ecossistema C_A, para browsers antigos. Funciona sem JavaScript moderno.':
      'Pixlet in a lightweight version: search and C_A ecosystem links, for old browsers. Works without modern JavaScript.',
    'Leve': 'Lite', 'Versão leve ativada.': 'Lite version on.',
    'O teu browser parece antigo (ou escolheste esta versão), por isso mostramos uma página simples que funciona sem problemas: sem animações, sem JavaScript moderno, rápida em qualquer PC.':
      'Your browser looks old (or you chose this version), so we show a simple page that just works: no animations, no modern JavaScript, fast on any PC.',
    'Pesquisar na web': 'Search the web', 'O que queres procurar?': 'What do you want to look for?',
    'Ex.: C_A OS, Minecraft, receitas...': 'E.g. C_A OS, Minecraft, recipes...',
    'Pesquisa via DuckDuckGo (versão HTML simples, sem rastreio). Também podes usar':
      'Search via DuckDuckGo (simple HTML version, no tracking). You can also use',
    'ou': 'or', 'Ecossistema C_A': 'C_A ecosystem',
    'C_A OS — versão leve': 'C_A OS — lite version', '(descarregar e instalar)': '(download and install)',
    'Descarregar o C_A OS': 'Download C_A OS', 'Wiki do C_A OS': 'C_A OS Wiki',
    '(guias e ajuda)': '(guides and help)',
    'C_A Launcher para Minecraft': 'C_A Launcher for Minecraft',
    '(apps grátis; página moderna)': '(free apps; modern page)',
    'API de pesquisa Pixlet': 'Pixlet Search API', '(grátis, sem chave)': '(free, no key)',
    'O teu browser afinal aguenta o site normal?': 'Can your browser handle the normal site after all?',
    'Abrir o Pixlet normal': 'Open the normal Pixlet',
    '(fica guardado neste aparelho).': '(saved on this device).',
    'Para voltar aqui:': 'To come back here:', 'Pixlet Leve': 'Pixlet Lite',
    '(fica guardado neste aparelho).\nPara voltar aqui:':
      '(saved on this device).\nTo come back here:',
    'Pixlet · C_A Studios · Pesquisa sem rastreio.': 'Pixlet · C_A Studios · Search with no tracking.',
    /* API docs */
    'Pixlet Search API — grátis, sem chave': 'Pixlet Search API — free, no key',
    'Pixlet API — todas juntas, grátis, sem chave': 'Pixlet API — all joined, free, no key',
    'Todas as APIs juntas numa só — grátis, sem chave, sem conta.': 'Every API joined into one — free, no key, no account.',
    '🚀 Uma só chamada': '🚀 One single call',
    'Grátis, sem chave, sem conta.': 'Free, no key, no account.',
    'Junta o índice próprio Pixlet (ecossistema C_A) com APIs públicas que não pedem chave: Wikipedia, DuckDuckGo Instant Answers, Hacker News e Open Library.':
      'Combines Pixlet’s own index (C_A ecosystem) with public APIs that need no key: Wikipedia, DuckDuckGo Instant Answers, Hacker News and Open Library.',
    '⚠️ A verdade sobre “free unlimited”': '⚠️ The truth about “free unlimited”',
    'Não existe API de pesquisa web geral (Google/Bing/Brave) verdadeiramente grátis':
      'There is no truly free general web search API (Google/Bing/Brave)',
    'ilimitada — essas pedem chave, quota ou pagamento. Esta API é grátis e sem chave porque usa fontes públicas abertas e o nosso índice estático; os fornecedores podem limitar uso abusivo (por isso há cache local). Para pesquisa web geral a sério, liga uma instância':
      'and unlimited — those ask for a key, a quota or payment. This API is free with no key because it uses open public sources and our static index; providers may limit abusive use (hence the local cache). For serious general web search, connect your own',
    'SearXNG tua': 'SearXNG instance', 'com': 'with',
    '. Os pedidos vão diretos do teu browser para cada fonte — sem rastreio.':
      '. Requests go straight from your browser to each source — no tracking.',
    'Fonte': 'Source', 'Chave?': 'Key?', 'O que dá': 'What it gives',
    'Índice Pixlet': 'Pixlet index', 'Não': 'No', 'Ecossistema C_A (': 'C_A ecosystem (',
    'Artigos com resumo': 'Articles with summaries',
    'Resposta direta + relacionados': 'Direct answer + related topics',
    'Notícias/tech': 'News/tech', 'Livros': 'Books',
    'Web geral (self-hosted)': 'General web (self-hosted)',
    'Demo ao vivo': 'Live demo', 'Testar API': 'Test the API',
    'Pesquisa de teste': 'Test search', 'Usar no teu site': 'Use it on your site',
    'Opções:': 'Options:', "('pt'/'en'),": "('pt'/'en'),",
    '(subconjunto). Também funciona em Node 18+. Índice em JSON:':
      '(subset). Also works in Node 18+. Index as JSON:',
    '✨ IA na pesquisa (PixletAI)': '✨ AI in search (PixletAI)',
    'A página de resultados mostra uma': 'The results page shows an',
    'Resposta IA': 'AI Answer',
    'com fontes citadas. Três camadas honestas — não existe LLM verdadeiramente grátis e ilimitado sem chave/conta:':
      'with cited sources. Three honest layers — there is no truly free, unlimited LLM without a key/account:',
    'Camada': 'Layer', 'Como': 'How',
    'Resumo IA local': 'Local AI summary',
    'Extrativo, no aparelho: frases reais dos resultados, sem enviar nada':
      'Extractive, on-device: real sentences from the results, sending nothing',
    'IA do browser (Gemini Nano)': 'Browser AI (Gemini Nano)',
    'LLM no aparelho, só Chrome desktop capaz; download do modelo só com clique':
      'On-device LLM, capable desktop Chrome only; model download only on click',
    'IA Puter (opcional)': 'Puter AI (optional)',
    'IA Puter (predefinido)': 'Puter AI (default)',
    'LLM na cloud, conta Puter de quem pergunta (': 'Cloud LLM, on the asker’s Puter account (',
    '); só após clique': '); only after a click',
    '); automático com sessão Puter iniciada, um clique para entrar na primeira vez':
      '); automatic once signed in to Puter, one click to sign in the first time',
    'Puter por defeito:': 'Puter by default:',
    'nos resultados, a Resposta IA pergunta à Puter automaticamente quando já tens sessão Puter iniciada. Sem sessão, nunca abre popup sozinha — mostra o resumo local e um botão de um clique para entrar; depois disso fica automático. Podes mudar para resumo local/IA do browser ou desligar, e a escolha fica guardada.':
      'in the results, the AI Answer asks Puter automatically once you are signed in to Puter. Signed out, it never opens a popup by itself — it shows the local summary and a one-click sign-in button; after that it is automatic. You can switch to the local summary/browser AI or turn it off, and the choice is saved.',
    'A IA pode enganar-se — confirma sempre nas fontes citadas.':
      'AI can be wrong — always check the cited sources.',
    'Ranking unificado:': 'Unified ranking:',
    'internos Pixlet e resultados da web vêm misturados numa lista única por relevância (a fonte é só desempate) — sem blocos separados.':
      'Pixlet internal results and web results are mixed into a single list by relevance (the source is only a tie-breaker) — no separate blocks.',
    'Modo Como o Windows': 'Like-Windows mode',
    'Pixlet-Go — o browser': 'Pixlet-Go — the browser',
    'Metrónomo': 'Metronome', 'Pitágoras': 'Pythagoras',
    'SearXNG teu': 'Your SearXNG',
    /* 404, rewards, register alerts, feedback */
    'Página não encontrada - Pixlet': 'Page not found - Pixlet',
    'Oops! Página não encontrada.': 'Oops! Page not found.',
    'Será redirecionado para a página inicial em 5 segundos.':
      'You will be redirected to the homepage in 5 seconds.',
    'Voltar agora': 'Go back now',
    'Recompensas Pixlet': 'Pixlet Rewards', 'As tuas Recompensas': 'Your Rewards',
    'Objetivo: 100 pontos = 3 dias Premium': 'Goal: 100 points = 3 days of Premium',
    'Ativar Premium por 3 dias': 'Activate Premium for 3 days',
    'Inicia sessão!': 'Sign in!',
    'Premium ativado por 3 dias! Aproveita as vantagens.':
      'Premium activated for 3 days! Enjoy the benefits.',
    'As senhas não coincidem.': 'The passwords do not match.',
    'Conta criada com sucesso! A redirecionar para o login...':
      'Account created successfully! Redirecting to login...',
    'Crie seu próprio questionário de feedback de usuário':
      'Create your own user feedback survey'
  };

  /* Fragments inside sentences the pages build by concatenation. Distinctive
     UI phrases only — never applied inside web result cards (.r). */
  var FRAGMENTS = [
    [' resultado(s) para “', ' result(s) for “'],
    [' da web, misturados por relevância', ' from the web, mixed by relevance'],
    ['Sem resultados para “', 'No results for “'],
    [' · a juntar resultados da web…', ' · adding web results…'],
    [' · a web falhou agora, ficam os resultados Pixlet',
     ' · the web failed just now, keeping the Pixlet results'],
    [' · web em ', ' · web in '],
    [' ms (API Pixlet grátis, sem chave)', ' ms (free Pixlet API, no key)'],
    [' Fica o resumo local.', ' Keeping the local summary.'],
    [' A IA pode enganar-se — confirma nas fontes.',
     ' AI can be wrong — check the sources.'],
    ['A descarregar modelo IA… ', 'Downloading the AI model… '],
    ['IA do browser: ', 'Browser AI: '],
    ['Recentes: ', 'Recent: '],
    [/^(\s*)limpar(\s*)$/, '$1clear$2'],
    /* "Faltam N pontos para 3 dias…" as one pattern, so no other sentence
       containing "Faltam" is ever touched. */
    [/Faltam (\d+) pontos para 3 dias de Premium grátis \(\+1 por pesquisa\)\./,
     '$1 points to go for 3 days of free Premium (+1 per search).'],
    ['🌟 Premium ativo até ', '🌟 Premium active until '],
    ['Pedido guardado: ', 'Request saved: '],
    ['A instalação falhou', 'The install failed'],
    [' fica pendente até o teu C_A OS arrancar e sincronizar.',
     ' stays pending until your C_A OS starts and syncs.'],
    ['Não consegui ler os pedidos pendentes. ', 'Could not read the pending requests. '],
    [' resultados em ', ' results in '], [/^(\s*)Erro: /, '$1Error: '],
    ['🌟 Premium ativo! Expira em ', '🌟 Premium active! Expires in '],
    [' dia(s).', ' day(s).'],
    [' · Loja C_A · Grátis', ' · C_A Store · Free'],
    ['✅ Conta C_A ligada a esta conta Pixlet',
     '✅ C_A account linked to this Pixlet account'],
    ['. Já conta para o Premium do C_A.', '. It already counts towards C_A Premium.'],
    ['⚠️ Esta conta C_A está ligada a outra conta Pixlet. Ligar aqui substitui essa ligação. ',
     '⚠️ This C_A account is linked to a different Pixlet account. Linking here replaces that link. '],
    ['Sessão C_A encontrada neste navegador', 'C_A session found in this browser'],
    ['. Carrega para ligar sem escreveres a palavra-passe outra vez; a sessão C_A é fechada a seguir.',
     '. Press to link without typing your password again; the C_A session is closed right after.'],
    [' · C_A Studios · Grátis', ' · C_A Studios · Free'],
    [' · C_A Studios', ' · C_A Studios']
  ];

  /* Pages that were already in English (login/register): small reverse map so
     Portuguese visitors are not left with English either. */
  var PT = {
    'Login - Pixlet': 'Entrar - Pixlet', 'Login': 'Entrar',
    'Register - Pixlet': 'Criar conta - Pixlet', 'Register': 'Criar conta',
    'Password': 'Palavra-passe', 'Confirm Password': 'Confirmar palavra-passe',
    'Create an account': 'Criar uma conta'
  };

  function translateText(text, dict, useFragments) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    if (!m || !m[2]) return text;
    if (Object.prototype.hasOwnProperty.call(dict, m[2])) {
      return m[1] + dict[m[2]] + m[3];
    }
    if (useFragments) {
      var out = text, changed = false;
      for (var i = 0; i < FRAGMENTS.length; i++) {
        var from = FRAGMENTS[i][0];
        if (from instanceof RegExp) {
          if (from.test(out)) { out = out.replace(from, FRAGMENTS[i][1]); changed = true; }
        } else if (out.indexOf(from) >= 0) {
          out = out.split(from).join(FRAGMENTS[i][1]);
          changed = true;
        }
      }
      if (changed) return out;
    }
    return text;
  }

  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1 };
  function skipped(node) {
    var el = node.nodeType === 1 ? node : node.parentNode;
    while (el && el !== document.body) {
      if (SKIP[el.nodeName]) return true;
      if (el.getAttribute && el.getAttribute('data-no-i18n') !== null) return true;
      el = el.parentNode;
    }
    return false;
  }
  function inResultCard(node) {
    var el = node.parentNode;
    while (el && el !== document.body) {
      if (el.className && (' ' + el.className + ' ').indexOf(' r ') >= 0) return true;
      el = el.parentNode;
    }
    return false;
  }

  function applyTo(root) {
    var dict = lang === 'en' ? EN : PT;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (skipped(node)) return;
      var next = translateText(node.nodeValue, dict,
        lang === 'en' && !inResultCard(node));
      if (next !== node.nodeValue) node.nodeValue = next;
    });
    var els = root.querySelectorAll ?
      root.querySelectorAll('[placeholder],[title],[aria-label],[alt],meta[name="description"]') : [];
    Array.prototype.forEach.call(els, function (el) {
      if (skipped(el)) return;
      ['placeholder', 'title', 'aria-label', 'alt', 'content'].forEach(function (attr) {
        var v = el.getAttribute && el.getAttribute(attr);
        if (v) {
          var next = translateText(v, dict, false);
          if (next !== v) el.setAttribute(attr, next);
        }
      });
    });
  }

  function setLang(next, reload) {
    if (next !== 'en' && next !== 'pt') return;
    persist(next);
    global.PIXLET_LANG = next;
    document.documentElement.lang = next;
    if (reload !== false) global.location.reload();
  }

  function addToggle() {
    if (detectOnly || !document.body ||
        document.getElementById('pixlet-lang-toggle')) return;
    var box = document.createElement('div');
    box.id = 'pixlet-lang-toggle';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', lang === 'pt' ? 'Idioma / Language' : 'Language / Idioma');
    box.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;' +
      'display:flex;gap:2px;padding:3px;border-radius:999px;background:#14213d;' +
      'box-shadow:0 4px 18px rgba(0,0,0,.25);font:700 13px system-ui,sans-serif';
    ['pt', 'en'].forEach(function (code) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = code.toUpperCase();
      b.setAttribute('aria-pressed', String(code === lang));
      b.style.cssText = 'border:0;cursor:pointer;border-radius:999px;padding:6px 12px;' +
        (code === lang ? 'background:#fff;color:#14213d' : 'background:transparent;color:#fff');
      b.addEventListener('click', function () { if (code !== lang) setLang(code); });
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }

  function init() {
    if (!detectOnly) {
      document.title = translateText(document.title, lang === 'en' ? EN : PT, false);
      applyTo(document.body);
      addToggle();
      if (global.MutationObserver) {
        var pending = false;
        var observer = new MutationObserver(function () {
          if (pending) return;
          pending = true;
          setTimeout(function () {
            pending = false;
            observer.disconnect();
            applyTo(document.body);
            addToggle();
            observer.observe(document.body,
              { childList: true, subtree: true, characterData: true });
          }, 30);
        });
        observer.observe(document.body,
          { childList: true, subtree: true, characterData: true });
      }
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }

  global.PixletI18n = {
    lang: lang, detect: detect, setLang: setLang,
    t: function (text) { return lang === 'en' ? translateText(text, EN, true) : text; }
  };
})(typeof window !== 'undefined' ? window : this);
