# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) · SemVer.

## [Unreleased]

### Added

- **Catálogo público de componentes em `/components/`**: página estilo
  Bootstrap para os 83 `aet-*`, com busca, filtro por categoria, preview vivo
  trocando linguagem/modo/tema/densidade, exemplo copiável, API
  (atributos/propriedades/métodos/eventos/slots), variantes, do/don't,
  relacionados e link para a Docs de cada componente no Storybook. O catálogo
  lê `src/manifest.json` em runtime — a mesma fonte de `llms.txt`, MCP e
  skill — então não vira uma segunda lista para manter. Storybook continua
  sendo o playground de controles, variantes, estados e acessibilidade.
  Landing, README e build do site apontam para o catálogo.

### Fixed

- **API do manifesto completa**: os 649 atributos dos 83 componentes agora têm
  descrição (antes 371 apareciam como "—" no catálogo) e booleanos são
  detectados da fonte (`hasAttribute`/`toggleAttribute`), corrigindo casos
  como `show-values`/`no-legend` do chart tipados como string e `value` do
  button tipado como number. Manifesto e `llms-full.txt` regenerados pelo
  gerador, com teste que reprova atributo sem descrição.

- **Kanban/Tree com filhos ainda não upgrade-ados**: o smoke dos 83 previews
  do catálogo expôs `column.cards is not a function` e
  `item._children is not a function` quando o pai conecta antes de os filhos
  upgrade-arem (innerHTML em container já conectado). Board/tree agora leem
  os filhos pelo DOM nesse instante e só chamam `sync()` de filho upgrade-ado,
  com testes de regressão.

- **Margens brancas das Docs (segunda tentativa)**: o branco vivia no
  `DocsWrapper` do addon-docs — styled-component Emotion com
  `background: theme.background.content` e padding generoso; a folha
  do Emotion injeta depois do nosso CSS e, com especificidade igual
  (classe única), ganhava pela ordem. Os seletores do
  `.storybook/preview.css` agora têm especificidade maior
  (`html[data-aether-theme] .sbdocs.sbdocs-wrapper` etc.), vencendo o
  Emotion sem `!important`, com teste de regressão do mecanismo.
- **Menu ★ não abria em página Docs + margens brancas nas Docs de
  componente**: em Docs (AI Usage), o clique no botão fazia o manager
  rolar para focar e o listener de scroll em captura fechava o menu no
  mesmo gesto — agora o menu abre no `pointerdown`, scroll/resize só
  reposiciona e há carência pós-abertura contra eventos do próprio
  gesto, com teste do gesto completo abrir→clicar item. As margens das
  Docs geradas (`.sbdocs-wrapper`/`.sbdocs-content`) ficavam fora da
  pintura das páginas customizadas e seguiam brancas em Dark: novo
  `.storybook/preview.css` pinta os ancestrais com `--aet-color-bg` e
  o `preview.js` sincroniza `data-aether-*` no `<html>` com a toolbar,
  então linguagem/modo/tema re-vestem as margens junto.
- **Menu de modo do Storybook invisível ("botão morto")**: o dropdown ★
  (Liquid/Aero, Cartoon/Editorial/Geometric/Pop) abria no DOM mas não
  aparecia — menu `absolute` dentro do container da toolbar do manager,
  que clipa. Agora abre em portal para `document.body`, `position:fixed`
  ancorado no botão, como os menus nativos, com teste de regressão.
  Secundários da mesma varredura: margens do Docs pintadas com o
  `--aet-color-bg` vigente (Dark não tem mais moldura branca), layout do
  preview consistente entre linguagens (`text-align:start`), densidade
  aplicada e perceptível na Introduction e nas páginas de docs, e limite
  conhecido documentado: a chrome do Storybook segue em inglês no
  locale pt-BR (sem API pública de i18n do manager).

- **Glass Aero perceptível no componente + fundo do preview + tema no
  Fun**: o botão primary era acento sólido idêntico em Liquid e Aero —
  agora o acento é material de vidro (novo token
  `effect.accent-opacity`: Liquid 0.92/0.95, Aero 0.74/0.88, sólido nas
  demais linguagens) com sheen especular, e o Aero ganha acento
  azul-vidro (o Liquid segue mint) em accent/hover/active/soft/focus;
  badge e chip selecionado também vestem a superfície material
  (danger/semânticos seguem sólidos: diluir derrubava o AA). O fundo
  do canvas do Storybook nunca pintava — `cssText` montado com `;`
  dentro do valor de `background` invalidava a declaração — e os
  globals `language`/`theme`/`density`/`locale` não tinham
  `defaultValue`, então trocar tema na toolbar não re-vestia o
  componente. Testes novos provam Aero≠Liquid em tokens de componente,
  AA do acento translúcido composto sobre bg/surface/raised, Fun
  light≠dark perceptível em todos os modos e o preview sem os dois
  bugs. Token novo propagado para manifesto/llms e export nativo
  Rust/.NET (`effect_accent_opacity`/`EffectAccentOpacity`).

- **Storybook Introduction**: sincronização bidirecional página ↔
  toolbar — cliques nas abas/chips empurram os globals de volta pelo
  canal do Storybook (`updateGlobals`, o mesmo do `useGlobals`), então
  os rótulos da toolbar acompanham a página; e a palavra de destaque
  do hero ("languages.") herda tamanho/alinhamento do título em vez
  de encolher/desalinhar após a primeira troca de linguagem.

- **Storybook Introduction**: `LANGUAGES`, `MODES` e `GLASS_MODES` eram
  usados sem declarar em `stories/docs/intro/Intro.jsx` —
  ReferenceError derrubava a página e os chips de modo do Glass/Fun
  nunca funcionavam. Constantes declaradas e teste novo
  (`tests/storybook-undeclared.test.mjs`) faz análise estática de
  escopo em `stories/**` + `.storybook/**`: identificador livre não
  declarado reprova a suíte (mesma classe dos bugs `isGlass` e
  `LANGUAGES`, que o build não pega).

- **Storybook toolbar**: páginas de docs liam os globals da URL do iframe
  do preview (congelada nos valores iniciais) em vez da URL do manager —
  seletor de modo parecia travado em Cartoon e o tema não saía do dark
  nas docs. Leitura compartilhada em `stories/docs/globals.js` (URL do
  pai), `defaultValue` nos globals `mode`/`glassMode`, menu de modos
  fecha com Escape/clique fora, testes de regressão dos três pontos.

- **Storybook**: sidebar expande até os componentes ao abrir, com contagem
  por categoria no label (Components (83), Forms (27)…) derivada do índice;
  páginas AI Usage, Accessibility, Languages e Tokens refeitas com design
  (demos vivas, explorador de tokens, do/don't), no padrão da Introduction.
  Teste novo executa manager/addons com mocks e pega referência indefinida
  no registro (regressão do bug `isGlass`).

- **Demo Rust nativo**: renderer wgpu (DX12/Vulkan) primeiro com fallback
  glow (OpenGL), log em `aether-demo.log`, panic hook e feature
  `diagnostico` com console — corrige o exe que não abria janela em GPU
  com driver antigo (erro Glutin/WGL invisível).

## [1.6.0] — 2026-12-23

### Added

- **15 componentes de nicho (83 no total)**: otp-input, password-field,
  transfer-list, cascader, mentions, tour, map (embed OpenStreetMap sem
  chave), video-player, audio-player, pdf-viewer (renderização nativa do
  browser), gantt, org-chart, image-cropper, diff-viewer (LCS próprio) e
  markdown-editor (parser próprio, saída sanitizada). Mesma barra: shadow
  DOM, só tokens semânticos, acessibilidade completa, stories EN/pt-BR,
  manifesto/llms regenerados.
- **Suíte de testes expandida para tudo**: testes unitários por componente
  (registro, atributos/propriedades, eventos, estados, form-associated,
  teclado) e testes de design (contraste AA em todas as
  linguagens/modos/temas, distinção de sistema, zero hex em src/, tokens
  resolvendo em todas as variantes, manifesto/llms/skill/contagens em
  sincronia).

### Fixed

- Bugs reais encontrados pela suíte nova e corrigidos: reset de
  checkbox/switch/radio não restaurava o estado inicial; combobox não
  exibia o rótulo do valor declarativo; file-upload single apagava a
  seleção ao rejeitar arquivo; icon-button pressed era de mão única;
  carousel voltava ao índice do atributo; avatar/divider/stat deixavam
  aria órfão; split-pane ignorava atributo value novo; chart tratava
  zeros legítimos como vazio; dropdown disabled abria via atributo;
  qr-code sem value renderizava QR vazio; contraste AA de text-muted
  sobre state-selected (Glass/Aero dark) e warning/link (Fun light);
  contagem antiga (23) no docDescription da landing.

## [1.5.0] — 2026-12-23

### Added

- **Glass ganha dois modos** (`data-aether-mode`, só no Glass, como os modos
  do Fun): **liquid** — o vidro líquido contido atual, agora nomeado e
  padrão — e **aero** — glassmorphism máximo estilo Aero/Windows 7:
  transparência forte (superfície 0.34), blur 40, saturação 2.6, reflexo
  especular intenso, bordas de luz, profundidade exagerada. Tokens próprios
  por modo/tema, contraste AA provado por teste, seletor contextual só na
  linguagem Glass (landing + Storybook + intro). Manifesto/llms e exportação
  nativa atualizados (20 variantes: + glass-liquid/aero × dark/light).

### Fixed

- Landing: o seletor "Fun mode" aparecia também em Glass — o CSS
  `.axis-group { display:flex }` sobrescrevia o atributo `hidden`. Agora
  seletores de modo são contextuais de verdade: Fun mode só no Fun, Glass
  mode só no Glass.
- Landing: meta description dizia 23 componentes e a seção de componentes
  listava só 23 dos 68; agora lista os 68 nas 6 categorias e ganhou seção
  nativa (Rust/.NET sem webview).
- README: CDN pinado em 1.1.0, seção nativa e seção para agentes ausentes.

## [1.4.0] — 2026-12-23

### Added

- **15 componentes novos (68 no total) — catálogo fechado**: color-picker,
  context-menu, data-grid (ordenação/filtro/seleção/paginação, aria grid),
  split-pane, scroll-area, form-field, link, image, text/heading, chart
  (SVG acessível bar/line/donut), rich-text (HTML sanitizado, sem
  dependência), code-block, qr-code (encoder próprio, versões 1–10),
  signature-pad e kanban (drag + teclado completo) — acessíveis,
  form-associated onde aplicável, stories EN/pt-BR, manifesto/llms com
  do/don't.

## [1.3.0] — 2026-12-23

### Added

- **30 componentes novos (53 no total)**: accordion, avatar-group, banner,
  bottom-navigation, calendar, carousel, chip, combobox, command-palette,
  date-picker, drawer, dropdown-menu, file-upload, icon-button, list, menu,
  number-input, popover, rating, segmented-control, slider, spinner, stepper,
  tag, time-picker, toggle-group, tree, kbd, stat e timeline — acessíveis,
  form-associated onde aplicável, stories EN/pt-BR, manifesto/llms com do/don't.
- **Fundação nativa sem webview**: exportadores de tokens DTCG para Rust e
  .NET (XAML + C#) em `native/generated/`, scaffolds de janela nativa
  `native/rust/` (egui/eframe, compilado e linkado em Linux) e
  `native/dotnet/` (Avalonia), e `docs/NATIVE.md` com a comparação de stacks
  e o contrato compartilhado.


### Changed

- **Linguagens como sistemas profundos (não máscaras de cor)**: cada linguagem —
  e cada modo do Fun — agora define em tokens DTCG geometria, espessura de
  borda, elevação/material, tipografia (peso/tracking/caixa/escala), assinatura
  de movimento (duração/curva/press/hover), ritmo e tratamento de navegação.
  Tokens novos: `color.state-*`/`specular`/`nav-*`/`tab-selected-*`/
  `surface-sunken`, `radius.avatar|switch|tab`, `shadow.hover|pressed|focus|
  nav|nav-current|inset`, `border.width-strong|focus-*`,
  `effect.brightness|nav-opacity|chrome-opacity|highlight-*`, `font.body`,
  `type.*`, `motion.press-*|hover-*` (com durações/curvas por linguagem),
  `layout.*` e `nav.*`. Componentes consomem os papéis sem ramo por linguagem
  e sem mudar API.
- **Glass é vidro de verdade**: blur 28px, saturate ~2, brightness, sheen
  especular diagonal que acende em hover, rim especular completo (topo/
  lateral/base), profundidade em camadas sobre wallpaper colorido nas demos e
  press que comprime. Fallbacks sólidos (sem backdrop-filter, transparência
  reduzida, forced-colors) cobrem os novos tokens de efeito.
- **Menu por linguagem, sem borda lateral genérica**: Glass flutua como cápsula
  de vidro com item atual em pílula acesa; Fun é bloco impresso de traço grosso
  e sombra dura, item atual preenchido; MDL é contêiner tonal sem borda com
  pílula tonal e state layers; Minimal não tem caixa — texto, espaço e fio de
  2px (Editorial segue o fio). Tabs e paginação falam a mesma língua do menu.
- **Fun de bloco até o fim**: sombra dura offset em toda elevação (colapsa no
  press), avatar/badge/switch quadrados, caixa alta expressiva; modos com
  sistema próprio (Cartoon elástico, Editorial serifado e plano com regras,
  Geometric caixa alta espaçada, Pop sticker). **MDL** com state layers e
  movimento padrão sem bounce. **Minimal** com sombra zero, lift zero e
  movimento quase invisível.
- Intro do Storybook e landing refeitas para provar o sistema: espécime de
  menu em cada linguagem, palco/wallpaper por linguagem e fatos de
  geometria/material/movimento/navegação. Contraste AA provado também com
  composição alfa (state layers, item atual translúcido) e testes de distinção
  de sistema entre linguagens.

## [1.2.0] - 2026-12-23

Landing page, intro impactante e camada completa para agentes de IA.

### Added

- **Landing page** na raiz do site (demo viva das 4 linguagens, i18n EN/pt-BR);
  Storybook movido para `/storybook/` no mesmo domínio.
- **Intro do Storybook** refeita: a página é a demo — trocar a linguagem
  re-veste a tela inteira; contraste AA corrigido nos cards.
- **MCP server** próprio em `mcp/` (stdio): list_components, get_component,
  list_languages, get_tokens, get_usage_rules.
- **Camada AI-ready**: `llms.txt`/`llms-full.txt`, manifesto de componentes
  gerado (`src/manifest.json`, export `./manifest`), Agent Skill em
  `skills/aether-ds/` e AGENTS.md reforçado.

### Fixed

- `aet-alert`: setter de `variant` (React 19 quebrava ao setar a propriedade).

## [1.1.0] - 2026-12-23

Refino visual e profissionalização do Storybook: as linguagens ganham a forma
que a origem desenhava (Fun de bloco, Glass líquido) e a documentação passa a
falar inglês por padrão, com pt-BR completo.

### Added

- Tokens de efeito `effect.saturate`, `effect.surface-raised-opacity` e
  `effect.input-opacity` (neutros/sólidos fora do Glass).

### Changed

- **Fun com cantos quadrados (square corners)**: a geometria do Fun deixa de ser
  arredondada e passa a ser de bloco — formas retas, com assinatura, em todos os
  modos (Cartoon, Editorial, Geometric, Pop). Expressivo sem ser infantil, e
  nunca mais "pill" genérico.
- **Glass com superfícies Liquid Glass**: materiais translúcidos em camadas com
  profundidade percebida e adaptação ao fundo, sob a regra de contenção
  (Glass Restraint) — sofisticado e contido, sem exagero estilo Aero/Vista e
  sem negociar o contraste AA.
- **Toolbar contextual do modo Fun**: o seletor de modo expressivo
  (`data-aether-mode`) só aparece quando a linguagem ativa é o Fun — nos demais
  idiomas ele some em vez de ficar morto na toolbar.
- **Tema e landing customizados do Storybook**: identidade própria do AETHER na
  interface e página inicial de apresentação, no lugar do visual padrão.
- **i18n com inglês padrão + pt-BR**: Storybook, stories e README em inglês por
  padrão, com português brasileiro completo via seletor de locale na toolbar
  (global `locale`, fallback para inglês). Títulos das stories normalizados em
  inglês profissional (`Components/<Categoria>/<Nome>`, experimento em
  `Experiments/Same Screen, Four Languages`) e descrições de `argTypes` em
  inglês.
- **README bilíngue e vendável**: inglês completo primeiro (instalação via
  npm/CDN/HTML puro, uso com `data-aether-*`, Storybook e CI na Vercel), com
  resumo em pt-BR no final. `homepage` do pacote corrigida para o Storybook na
  Vercel (antes apontava para o GitHub Pages).

## [1.0.0] - 2026-12-23

A versão que restaura o desenho original de 26/11/2026: um Core, **quatro linguagens**
e componentes de verdade. A 0.1.0 tinha uma linhagem só porque as linguagens se
perderam na tradução entre a conversa de desenho e a de execução (história completa em
`docs/ORIGEM-E-VISAO.md`).

### Added

- **Quatro linguagens de design** sobre um Core único, via `data-aether-language`:
  Glass (material/transparência/profundidade), Fun (personalidade/expressão),
  MDL (familiaridade/produtividade, inspirado no Material vigente sem copiar — a
  linguagem perdida no resumo de 30/11/2026) e Minimal (monocromática, proposta do Leo).
- **Quatro modos expressivos do Fun** via `data-aether-mode`: Cartoon, Editorial,
  Geometric e Pop — direções de arte, não novos design systems.
- **Eixos ortogonais** `data-aether-theme` (dark/light) e `data-aether-density`
  (comfortable/compact), combináveis com qualquer linguagem e aplicáveis a subárvores.
- **Tokens DTCG de verdade** (`$value`/`$type`/`$description`) em três níveis
  (Global, Language, Semantic), com gerador `scripts/build-tokens.mjs`
  (`npm run build:tokens`): o CSS deixou de ser derivado à mão e o CI cobra paridade.
- **23 Web Components `aet-*`** com contrato único nas quatro linguagens:
  `aet-button`, `aet-input`, `aet-textarea`, `aet-select`, `aet-checkbox`,
  `aet-switch`, `aet-radio`, `aet-card`, `aet-badge`, `aet-alert`, `aet-dialog`
  (`show()`/`close()`), `aet-tabs` + `aet-tab`, `aet-table`, `aet-nav`,
  `aet-breadcrumb`, `aet-pagination` (emite `aet-page-change`), `aet-progress`,
  `aet-skeleton`, `aet-avatar`, `aet-tooltip`, `aet-toast` (+ função `toast()`),
  `aet-divider` e `aet-empty-state`. Componentes consomem só tokens semânticos,
  sem hex literal.
- **Testes automatizados** (`npm test`, Node test runner + happy-dom): contratos dos
  componentes e contraste WCAG 2.2 AA em todas as combinações linguagem × tema.
- **Storybook** (HTML + Vite) com toolbar de linguagem/modo/tema/densidade, stories de
  todos os componentes, docs (Introdução, As 4 Linguagens, Tokens, Acessibilidade,
  Uso com IA), addon de acessibilidade e o experimento **"Mesma tela, 4 linguagens"**
  (dashboard realista nas quatro linguagens + Fun cartoon, mesmo HTML).
- **Deploy**: Storybook na Vercel a cada push na `main`, com os testes rodando
  no build. GitHub Actions/Pages ficaram manuais: a conta está bloqueada por
  billing e o job nem inicia.
- **Documentação completa**: `docs/ORIGEM-E-VISAO.md` (origem integral de 26/11/2026),
  `docs/linguagens/{glass,fun,mdl,minimal}.md`, `docs/PRINCIPLES.md` reescrito
  (princípios do Core + recusas por linguagem), `CONTRIBUTING.md` e `AGENTS.md`
  atualizado com as invariantes novas.
- **Arquivo `LICENSE`** (MIT) — a 0.1.0 declarava MIT sem ter o arquivo.

### Changed

- Pacote renomeado de `@aether/tokens` para **`aether-ds`**, com exports
  `.` (componentes), `./css` e `./tokens.css` (tokens), `./components.css` e
  `./tokens` (JSON DTCG).
- Variáveis CSS primárias agora são `--aet-*`, com **aliases `--aether-*`** mantidos
  para compatibilidade com quem consumia a 0.1.0.
- Princípio "um efeito só / Fun é sutil" deixou de ser regra global e desceu um andar:
  vale dentro do Glass (identidade), enquanto o Fun é expressivo limitado pelo Core.
- README reescrito e corrigido (o exemplo da 0.1.0 usava variáveis inexistentes).

## [0.1.0] - 2026-11-30

### Added
- Estrutura inicial: `tokens/aether.tokens.json` + `tokens/aether.css`
- Fase 0: princípios documentados (`docs/PRINCIPLES.md`)
- Tokens de cor, tipografia, espaço, raio, sombra, blur, opacidade e movimento
  (43 tokens, uma linhagem dark glass)
- Classe utilitária `.aether-glass` (o único efeito sancionado)
- Pacote `@aether/tokens` com exports CSS/JSON
