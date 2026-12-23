/*
 * AETHER landing — behavior.
 * Static page, no framework:
 *  - i18n EN (default) / pt-BR, persisted in localStorage, <html lang> kept correct
 *  - live demo: one screen, data-aether-* axes switched in place
 *  - copy buttons with clipboard fallback + aria-live feedback
 */

const STRINGS = {
  en: {
    skip: 'Skip to content',
    brandAria: 'AETHER — home',
    brandSub: 'design system',
    navAria: 'Primary',
    navLanguages: 'Languages',
    navInstall: 'Install',
    navComponents: 'Components',
    navAgents: 'For AI agents',
    navNative: 'Native',
    nativeTitle: 'Native, without a webview',
    nativeLede: 'The same tokens are exported for native Windows/Linux programs — no embedded browser, no web simulator. Rust draws with egui/eframe; .NET draws with Avalonia. One Core, four languages, native window.',
    nativeRust: 'Rust + egui/eframe: AetButton, AetCard, AetBadge, AetInput and a live demo window switching language, theme, mode and density.',
    nativeDotnet: '.NET + Avalonia: generated XAML token dictionaries for all 20 variants, same identity on Windows and Linux.',
    nativeDownload: 'Download Windows demo (.exe) — native Rust window, no install. The exe is not code-signed yet, so Windows may show an "unknown publisher" warning: More info → Run anyway. Source code and SHA-256 are public on the release page. Never disable your antivirus for it.',
    nativeSigning: 'How releases are signed and approved — free code signing via SignPath Foundation, application in progress.',
    nativeDoc: 'Architecture, stack choice (why egui, why Avalonia) and the roadmap to the full native library.',
    heroKicker: '83 Web Components · DTCG tokens · WCAG 2.2 AA · zero runtime dependencies',
    heroTitleA: 'One core.',
    heroTitleB: 'Four ways to look like yourself.',
    heroLede: 'AETHER is not four libraries and not four themes. It is four visual philosophies on a single Core — same component contracts, same accessibility, same semantics. The screen below is one piece of HTML. Change the language and watch it become a different product without changing a line of markup.',
    copy: 'Copy',
    copied: 'Copied',
    copyInstallAria: 'Copy install command',
    copyCodeAria: 'Copy code',
    copiedStatus: 'Copied to clipboard.',
    ctaStorybook: 'Explore the Storybook',
    ctaComponents: 'Explore components',
    ctaStart: 'Start in 2 minutes',
    ctaNpm: 'View on npm',
    langSwitchAria: 'Design language',
    winsGlass: 'wins by impact',
    winsFun: 'wins by emotion',
    winsMdl: 'wins by habit',
    winsMinimal: 'wins by maturity',
    axisMode: 'Fun mode',
    axisGlassMode: 'Glass mode',
    axisTheme: 'Theme',
    axisDensity: 'Density',
    themeDark: 'Dark',
    themeLight: 'Light',
    densityComfortable: 'Comfortable',
    densityCompact: 'Compact',
    captionGlass: '<strong>Glass.</strong> Liquid material over colored depth — watch the menu float as a lit capsule, no side bar.',
    captionFun: '<strong>Fun.</strong> Square printed blocks with hard shadows — press a button and it sinks into its shadow.',
    captionMdl: '<strong>MDL.</strong> Tonal layers and state layers — the menu is a borderless tonal pill, familiar on purpose.',
    captionMinimal: '<strong>Minimal.</strong> Hairlines and space, zero shadow — the menu is text and a 2px rule.',
    demoShop: 'Central Auto Shop',
    demoPlan: 'Pro plan',
    demoNavLabel: 'Dashboard',
    demoNavOrders: 'Work orders',
    demoNavCustomers: 'Customers',
    demoNavInventory: 'Inventory',
    demoNavReports: 'Reports',
    demoTokens: 'AI tokens',
    demoTokensValue: '1,840 of 5,000 AI tokens',
    demoNotify: 'Notify via WhatsApp',
    demoGreeting: 'Good morning, Leo',
    demoDateLine: 'Wednesday — 18 open work orders, 4 waiting for parts.',
    demoOnline: 'Online',
    demoNewJob: 'New job',
    demoAlert: 'Front brake pad stock is below the minimum: 3 sets remaining.',
    demoKpiOpen: 'Open work orders',
    demoKpiOpenSub: '4 waiting for parts',
    demoKpiRevenue: 'Revenue this month',
    demoKpiRevenueValue: 'R$ 42,380',
    demoKpiRevenueSub: '+12% vs. last month',
    demoKpiTicket: 'Average ticket',
    demoKpiTicketValue: 'R$ 612',
    demoKpiTicketSub: '69 jobs completed',
    demoTableLabel: 'Work orders',
    demoTableCaption: "Today's work orders",
    demoColJob: 'Job',
    demoColVehicle: 'Vehicle',
    demoColCustomer: 'Customer',
    demoColStatus: 'Status',
    demoColAmount: 'Amount',
    demoStatusProgress: 'In progress',
    demoStatusWaiting: 'Waiting for part',
    demoStatusDone: 'Completed',
    demoStatusOverdue: 'Overdue',
    demoAmount1: 'R$ 640.00',
    demoAmount2: 'R$ 1,280.00',
    demoAmount3: 'R$ 390.00',
    demoAmount4: 'R$ 2,150.00',
    demoService: 'Service',
    demoServiceScheduled: 'Scheduled service',
    demoServiceBrakes: 'Brakes',
    demoServiceSuspension: 'Suspension',
    demoCancel: 'Cancel',
    demoSchedule: 'Schedule',
    demoScheduled: 'Follow-up scheduled for Maria Silva.',
    demoCodeNote: 'That whole screen changed because of one attribute. This is the code that did it:',
    whyTitle: 'Built so the result is never “almost”',
    whyLede: 'Most design systems give you components and wish you luck. AETHER gives you a contract: if you use the tokens and the elements as documented, the interface comes out beautiful, consistent, standardized and easy — by hand or generated by AI.',
    why1Title: 'One contract, four identities',
    why1Body: 'The same <aet-button> changes shape, surface, feedback and identity with the language — never its API. Switching language is not switching theme, and it never means rewriting screens.',
    why2Title: 'Tokens with roles, not values',
    why2Body: 'DTCG design tokens in three levels — Global, Language, Semantic. Components only consume semantic roles like --aet-color-text-muted. No literal hex where a token exists, so rebranding is a token change, not a search-and-replace.',
    why3Title: 'Accessibility is a requirement',
    why3Body: 'WCAG 2.2 AA contrast is proven by automated tests across every language × theme combination. State is never communicated by color alone, focus is always visible, and prefers-reduced-motion zeroes durations.',
    why4Title: 'Framework-agnostic, zero dependencies',
    why4Body: 'Plain CSS custom properties and vanilla Web Components. Use them in plain HTML, React, Vue, Svelte or anything that renders custom elements. No build step required, nothing to install at runtime.',
    why5Title: 'Orthogonal axes',
    why5Body: 'Language, theme (dark/light) and density (comfortable/compact) combine freely — on <html> or on any subtree. That is how this page renders four languages at once, and how your app can too.',
    langTitle: 'Pick a philosophy, not a palette',
    langLede: 'Each language is a set of documented refusals. What is forbidden in Glass is the soul of Fun — and that is exactly why none of them feels like a theme with a new name. Every panel below is live: real components, real tokens.',
    useWhen: 'Use it when',
    refuses: 'It refuses',
    specimenTitle: 'Work order #1042',
    specimenApprove: 'Approve',
    glassTagline: 'Liquid Glass. Timeless elegance.',
    glassBody: 'A liquid material, not a translucent card: surfaces refract what is behind them (blur, saturation, brightness), carry a specular rim and a sheen that answers the pointer, and float in layers over colored depth. The menu is a glass capsule; the current item is a lit pill. Premium and restrained — the only gradient is light on the material itself.',
    glassUse: 'your product sells on perceived quality: premium SaaS, impact dashboards, the first impression.',
    glassRefusal: 'transparency for its own sake, and glass over glass until contrast dies.',
    glassSpecimen: 'Brake service approved by the customer.',
    funTagline: 'Creativity. Identity. Expression.',
    funBody: 'Color as protagonist, square printed blocks, thick strokes and hard offset shadows with zero blur. Pressing sinks the block into its own shadow; the menu is a filled block, not a list with a side bar. Expressive type in four modes — Cartoon, Editorial, Geometric, Pop. Never childish: in critical flows the tone stays direct.',
    funUse: 'brand and memory matter: education, consumer, community, onboarding where emotion converts.',
    funRefusal: 'rounded friendliness as a default and corporate neutrality. Friendly here comes from color and motion, not from pill corners.',
    funModesLabel: 'Four expressive modes:',
    mdlTagline: 'Familiarity. Productivity. Always evolving.',
    mdlBody: "Inspired by current Material guidelines, never copied. Tonal surfaces in layers, state layers answering hover and press, a borderless tonal menu with a pill for the current item, standard motion with no bounce. Translated into AETHER's own contracts and tokens — users already know how to use it, because it behaves like what they know.",
    mdlUse: 'near-zero training beats a strong visual signature: daily work tools, Android audiences, productivity.',
    mdlRefusal: 'copying Material’s implementation, freezing on an old guideline version, or becoming “just another Material”.',
    minimalTagline: 'Essence. Precision. Timelessness.',
    minimalBody: 'Black, white and grays. Zero shadow, zero lift, zero decoration: hairlines, typography and negative space carry the hierarchy. The menu has no box at all — text, space and a 2px rule. Semantic color appears only when it means something, and when it appears, it means it.',
    minimalUse: 'trust and longevity matter: corporate, editorial, serious work tools that cannot look dated next season.',
    minimalRefusal: 'decorative color and the emptiness that removes information. Minimal is clear hierarchy with few elements — not missing content.',
    installTitle: 'Install it. Pick a language. Ship.',
    installLede: 'Two minutes from empty page to a screen that already looks like a product.',
    step1Title: 'Install the package',
    step1Note: 'Or skip the build entirely with the CDN — same files, no bundler:',
    step2Title: 'Import tokens, styles, elements',
    step2Note: 'Works the same in React, Vue, Svelte and plain HTML — custom elements are the platform.',
    step3Title: 'Choose the axes, write markup',
    step3Note: 'Change one attribute later and the whole product changes philosophy — markup untouched.',
    axesTitle: 'The four axes',
    axesColAttr: 'Attribute',
    axesColValues: 'Values',
    axesColNotes: 'Notes',
    axesLanguageNote: 'the visual philosophy',
    axesModeNote: 'expressive direction — only affects Fun',
    axesThemeNote: 'orthogonal axis, AA in both',
    axesDensityNote: 'orthogonal axis',
    axesNote: 'Attributes can live on <html> or on any subtree — mix languages on one page when the product asks for it, like this landing does.',
    tokensTitle: 'Your own CSS speaks the same language',
    tokensBody: 'Build custom surfaces from semantic roles and they inherit every language, theme and density for free. The golden rule: no literal hex where a token exists.',
    compTitle: '83 components. One contract.',
    compLede: 'Browse the public catalog for live previews, copyable examples and the API of all 83 components. Storybook remains the playground for variants, states, controls and accessibility checks.',
    compActions: 'Actions',
    compActionsNote: 'primary / secondary / ghost / danger, sizes, loading, disabled',
    compForms: 'Forms',
    compFormsNote: 'form-associated, labels and errors built in',
    compFeedback: 'Feedback',
    compFeedbackNote: 'state is icon + text + color, never color alone',
    compNav: 'Navigation',
    compNavNote: 'real links and real semantics underneath',
    compData: 'Data',
    compDataNote: 'semantic tables, sorting, filtering and selection built in',
    compLayout: 'Layout',
    compLayoutNote: 'native dialog behavior, resizable panes, accessible overlays',
    compCta: 'Open the component catalog',
    compStorybookCta: 'Open the Storybook',
    compCtaNote: 'Catalog for finding and copying; Storybook for controls, states and accessibility.',
    agentsTitle: 'For AI agents',
    agentsLede: 'AETHER was designed so generated UI lands on the system instead of next to it: semantic token roles, predictable APIs and a written contract. Point your agent at the machine-readable docs and let it build.',
    agentLlms: 'The compact map: what AETHER is, the axes, the components, the rules.',
    agentLlmsFull: 'The full reference in one file, ready to drop into context.',
    agentMcp: 'MCP server so agents can query tokens and components as tools.',
    agentSkill: 'A ready-made skill that teaches your agent the AETHER way.',
    agentAgents: 'The contract: invariants, refusals per language, verification commands.',
    agentPromptTitle: 'Hand this to your agent',
    agentPrompt: 'Build this screen with the AETHER design system (npm: aether-ds).\nFirst read /llms.txt, then follow it exactly: one language\n(data-aether-language), semantic --aet-* tokens only, aet-* components,\nWCAG 2.2 AA contrast, state never by color alone.',
    finalTitle: 'Your next screen already has a philosophy. Pick it.',
    footerTagline: 'one core, four design languages.',
    footerNavAria: 'Footer',
    footerLegal: 'MIT © 2026 Leonardo Calazans. This page is built with AETHER itself — no framework, no webfonts, no images.',
    docTitle: 'AETHER — One core. Four design languages.',
    docDescription: 'AETHER is a design system with one Core and four design languages — Glass, Fun, MDL and Minimal. 83 framework-agnostic Web Components, DTCG tokens, WCAG 2.2 AA, zero runtime dependencies.',
  },
  'pt-BR': {
    skip: 'Pular para o conteúdo',
    brandAria: 'AETHER — início',
    brandSub: 'design system',
    navAria: 'Navegação principal',
    navLanguages: 'Linguagens',
    navInstall: 'Instalação',
    navComponents: 'Componentes',
    navAgents: 'Para agentes de IA',
    navNative: 'Nativo',
    nativeTitle: 'Nativo, sem webview',
    nativeLede: 'Os mesmos tokens são exportados para programas nativos Windows/Linux — sem navegador embutido, sem simulador de web. Rust desenha com egui/eframe; .NET desenha com Avalonia. Um Core, quatro linguagens, janela nativa.',
    nativeRust: 'Rust + egui/eframe: AetButton, AetCard, AetBadge, AetInput e uma janela demo trocando linguagem, tema, modo e densidade ao vivo.',
    nativeDotnet: '.NET + Avalonia: dicionários XAML de tokens gerados para as 20 variantes, mesma identidade no Windows e no Linux.',
    nativeDownload: 'Baixar demo Windows (.exe) — janela nativa em Rust, sem instalar. O exe ainda não tem assinatura de código, então o Windows pode mostrar aviso de "editor desconhecido": Mais informações → Executar assim mesmo. Código-fonte e SHA-256 são públicos na página da release. Nunca desative seu antivírus por ele.',
    nativeSigning: 'Como as releases são assinadas e aprovadas — assinatura gratuita via SignPath Foundation, aplicação em processo.',
    nativeDoc: 'Arquitetura, escolha de stack (por que egui, por que Avalonia) e o roadmap para a biblioteca nativa completa.',
    heroKicker: '83 Web Components · tokens DTCG · WCAG 2.2 AA · zero dependências em runtime',
    heroTitleA: 'Um core.',
    heroTitleB: 'Quatro jeitos de ter cara própria.',
    heroLede: 'O AETHER não são quatro bibliotecas nem quatro temas. São quatro filosofias visuais sobre um único Core — mesmos contratos de componente, mesma acessibilidade, mesma semântica. A tela abaixo é um único HTML. Troque a linguagem e veja ela virar outro produto sem mudar uma linha de markup.',
    copy: 'Copiar',
    copied: 'Copiado',
    copyInstallAria: 'Copiar comando de instalação',
    copyCodeAria: 'Copiar código',
    copiedStatus: 'Copiado para a área de transferência.',
    ctaStorybook: 'Explorar o Storybook',
    ctaComponents: 'Explorar componentes',
    ctaStart: 'Começar em 2 minutos',
    ctaNpm: 'Ver no npm',
    langSwitchAria: 'Linguagem de design',
    winsGlass: 'conquista pelo impacto',
    winsFun: 'conquista pela emoção',
    winsMdl: 'conquista pelo costume',
    winsMinimal: 'conquista pela maturidade',
    axisMode: 'Modo do Fun',
    axisGlassMode: 'Modo do Glass',
    axisTheme: 'Tema',
    axisDensity: 'Densidade',
    themeDark: 'Escuro',
    themeLight: 'Claro',
    densityComfortable: 'Confortável',
    densityCompact: 'Compacta',
    captionGlass: '<strong>Glass.</strong> Material líquido sobre profundidade colorida — o menu flutua como cápsula acesa, sem barra lateral.',
    captionFun: '<strong>Fun.</strong> Blocos quadrados impressos, sombra dura — pressione um botão e ele afunda na sombra.',
    captionMdl: '<strong>MDL.</strong> Camadas tonais e state layers — o menu é pílula tonal sem borda, familiar de propósito.',
    captionMinimal: '<strong>Minimal.</strong> Fios e espaço, sombra zero — o menu é texto e um fio de 2px.',
    demoShop: 'Oficina Central',
    demoPlan: 'Plano Pro',
    demoNavLabel: 'Painel',
    demoNavOrders: 'Ordens de serviço',
    demoNavCustomers: 'Clientes',
    demoNavInventory: 'Estoque',
    demoNavReports: 'Relatórios',
    demoTokens: 'Tokens de IA',
    demoTokensValue: '1.840 de 5.000 tokens de IA',
    demoNotify: 'Avisar por WhatsApp',
    demoGreeting: 'Bom dia, Leo',
    demoDateLine: 'Quarta-feira — 18 ordens de serviço abertas, 4 aguardando peça.',
    demoOnline: 'Online',
    demoNewJob: 'Nova OS',
    demoAlert: 'Estoque da pastilha dianteira abaixo do mínimo: 3 jogos restantes.',
    demoKpiOpen: 'OS abertas',
    demoKpiOpenSub: '4 aguardando peça',
    demoKpiRevenue: 'Faturamento do mês',
    demoKpiRevenueValue: 'R$ 42.380',
    demoKpiRevenueSub: '+12% vs. mês passado',
    demoKpiTicket: 'Ticket médio',
    demoKpiTicketValue: 'R$ 612',
    demoKpiTicketSub: '69 OS concluídas',
    demoTableLabel: 'Ordens de serviço',
    demoTableCaption: 'Ordens de serviço de hoje',
    demoColJob: 'OS',
    demoColVehicle: 'Veículo',
    demoColCustomer: 'Cliente',
    demoColStatus: 'Status',
    demoColAmount: 'Valor',
    demoStatusProgress: 'Em execução',
    demoStatusWaiting: 'Aguardando peça',
    demoStatusDone: 'Concluída',
    demoStatusOverdue: 'Atrasada',
    demoAmount1: 'R$ 640,00',
    demoAmount2: 'R$ 1.280,00',
    demoAmount3: 'R$ 390,00',
    demoAmount4: 'R$ 2.150,00',
    demoService: 'Serviço',
    demoServiceScheduled: 'Revisão programada',
    demoServiceBrakes: 'Freios',
    demoServiceSuspension: 'Suspensão',
    demoCancel: 'Cancelar',
    demoSchedule: 'Agendar',
    demoScheduled: 'Retorno agendado para Maria Silva.',
    demoCodeNote: 'A tela inteira mudou por causa de um atributo. Este é o código que fez isso:',
    whyTitle: 'Feito para o resultado nunca ser “quase”',
    whyLede: 'A maioria dos design systems entrega componentes e deseja boa sorte. O AETHER entrega um contrato: usando os tokens e os elementos como documentado, a interface sai bonita, consistente, padronizada e fácil — à mão ou gerada por IA.',
    why1Title: 'Um contrato, quatro identidades',
    why1Body: 'O mesmo <aet-button> muda forma, superfície, feedback e identidade com a linguagem — nunca a API. Trocar de linguagem não é trocar de tema, e nunca significa reescrever telas.',
    why2Title: 'Tokens com papel, não com valor',
    why2Body: 'Tokens de design DTCG em três níveis — Global, Linguagem, Semântico. Componentes só consomem papéis semânticos como --aet-color-text-muted. Nada de hex literal onde existe token: rebranding vira troca de token, não busca-e-substitui.',
    why3Title: 'Acessibilidade é requisito',
    why3Body: 'O contraste WCAG 2.2 AA é provado por testes automatizados em toda combinação linguagem × tema. Estado nunca é comunicado só por cor, o foco é sempre visível e prefers-reduced-motion zera as durações.',
    why4Title: 'Agnóstico de framework, zero dependências',
    why4Body: 'Custom properties CSS puras e Web Components vanilla. Use em HTML puro, React, Vue, Svelte ou qualquer coisa que renderize custom elements. Sem build obrigatório, nada para instalar em runtime.',
    why5Title: 'Eixos ortogonais',
    why5Body: 'Linguagem, tema (escuro/claro) e densidade (confortável/compacta) combinam livremente — no <html> ou em qualquer subárvore. É assim que esta página renderiza quatro linguagens ao mesmo tempo, e o seu app também pode.',
    langTitle: 'Escolha uma filosofia, não uma paleta',
    langLede: 'Cada linguagem é um conjunto de recusas documentadas. O que é proibido no Glass é a alma do Fun — e é exatamente por isso que nenhuma parece um tema com nome novo. Cada painel abaixo está vivo: componentes reais, tokens reais.',
    useWhen: 'Use quando',
    refuses: 'Ele recusa',
    specimenTitle: 'Ordem de serviço #1042',
    specimenApprove: 'Aprovar',
    glassTagline: 'Liquid Glass. Elegância atemporal.',
    glassBody: 'Um material líquido, não um card translúcido: as superfícies refratam o que está atrás (blur, saturação, brilho), têm rim especular e um sheen que responde ao ponteiro, e flutuam em camadas sobre profundidade colorida. O menu é uma cápsula de vidro; o item atual é uma pílula acesa. Premium e contido — o único gradiente é a luz no próprio material.',
    glassUse: 'o produto vende pela percepção de qualidade: SaaS premium, dashboards de impacto, a primeira impressão.',
    glassRefusal: 'transparência pela transparência, e vidro sobre vidro até o contraste morrer.',
    glassSpecimen: 'Serviço de freios aprovado pelo cliente.',
    funTagline: 'Criatividade. Identidade. Expressão.',
    funBody: 'Cor protagonista, blocos quadrados impressos, traço grosso e sombra dura offset com blur zero. Pressionar afunda o bloco na própria sombra; o menu é bloco preenchido, não lista com barra lateral. Tipografia expressiva em quatro modos — Cartoon, Editorial, Geometric, Pop. Nunca infantil: em fluxo crítico o tom continua direto.',
    funUse: 'marca e memória importam: educação, consumo, comunidade, onboarding onde emoção converte.',
    funRefusal: 'o arredondado “amigável” como padrão e a neutralidade corporativa. Amigável aqui vem de cor e movimento, não de canto pill.',
    funModesLabel: 'Quatro modos expressivos:',
    mdlTagline: 'Familiaridade. Produtividade. Sempre evoluindo.',
    mdlBody: 'Inspirado nas diretrizes vigentes do Material, sem copiar. Superfícies tonais em camadas, state layers respondendo a hover e press, menu tonal sem borda com pílula no item atual, movimento padrão sem bounce. Traduzido para os contratos e tokens do próprio AETHER — o usuário já sabe usar, porque se comporta como o que ele conhece.',
    mdlUse: 'treinamento quase zero vale mais que assinatura visual forte: ferramentas de trabalho diário, público Android, produtividade.',
    mdlRefusal: 'copiar a implementação do Material, congelar numa versão antiga das diretrizes ou virar “mais um Material”.',
    minimalTagline: 'Essência. Precisão. Atemporalidade.',
    minimalBody: 'Preto, branco e cinzas. Sombra zero, lift zero, decoração zero: fios, tipografia e espaço negativo carregam a hierarquia. O menu não tem caixa nenhuma — texto, espaço e um fio de 2px. Cor semântica só aparece quando significa algo, e quando aparece, significa.',
    minimalUse: 'confiança e longevidade importam: corporativo, editorial, ferramenta séria que não pode parecer datada na próxima moda.',
    minimalRefusal: 'cor decorativa e o vazio que remove informação. Minimal é hierarquia clara com poucos elementos — não conteúdo faltando.',
    installTitle: 'Instale. Escolha a linguagem. Publique.',
    installLede: 'Dois minutos da página vazia até uma tela que já parece produto.',
    step1Title: 'Instale o pacote',
    step1Note: 'Ou pule o build com o CDN — mesmos arquivos, sem bundler:',
    step2Title: 'Importe tokens, estilos e elementos',
    step2Note: 'Funciona igual em React, Vue, Svelte e HTML puro — custom elements são a plataforma.',
    step3Title: 'Escolha os eixos, escreva o markup',
    step3Note: 'Troque um atributo depois e o produto inteiro muda de filosofia — markup intacto.',
    axesTitle: 'Os quatro eixos',
    axesColAttr: 'Atributo',
    axesColValues: 'Valores',
    axesColNotes: 'Notas',
    axesLanguageNote: 'a filosofia visual',
    axesModeNote: 'direção expressiva — só afeta o Fun',
    axesThemeNote: 'eixo ortogonal, AA nos dois',
    axesDensityNote: 'eixo ortogonal',
    axesNote: 'Os atributos podem viver no <html> ou em qualquer subárvore — misture linguagens numa página quando o produto pedir, como esta landing faz.',
    tokensTitle: 'Seu CSS fala a mesma língua',
    tokensBody: 'Construa superfícies customizadas a partir de papéis semânticos e elas herdam toda linguagem, tema e densidade de graça. A regra de ouro: nada de hex literal onde existe token.',
    compTitle: '83 componentes. Um contrato.',
    compLede: 'Explore o catálogo público para previews vivos, exemplos copiáveis e a API dos 83 componentes. O Storybook continua sendo o playground de variantes, estados, controles e acessibilidade.',
    compActions: 'Ações',
    compActionsNote: 'primary / secondary / ghost / danger, tamanhos, loading, disabled',
    compForms: 'Formulários',
    compFormsNote: 'associados ao form, com label e erro embutidos',
    compFeedback: 'Feedback',
    compFeedbackNote: 'estado é ícone + texto + cor, nunca só cor',
    compNav: 'Navegação',
    compNavNote: 'links reais e semântica real por baixo',
    compData: 'Dados',
    compDataNote: 'tabelas semânticas, ordenação, filtro e seleção embutidos',
    compLayout: 'Layout',
    compLayoutNote: 'comportamento nativo de dialog, painéis redimensionáveis, overlays acessíveis',
    compCta: 'Abrir o catálogo de componentes',
    compStorybookCta: 'Abrir o Storybook',
    compCtaNote: 'Catálogo para encontrar e copiar; Storybook para controles, estados e acessibilidade.',
    agentsTitle: 'Para agentes de IA',
    agentsLede: 'O AETHER foi desenhado para a UI gerada cair no sistema, e não ao lado dele: papéis semânticos de token, APIs previsíveis e um contrato escrito. Aponte seu agente para a documentação legível por máquina e deixe ele construir.',
    agentLlms: 'O mapa compacto: o que é o AETHER, os eixos, os componentes, as regras.',
    agentLlmsFull: 'A referência completa num arquivo só, pronta para o contexto.',
    agentMcp: 'Servidor MCP para agentes consultarem tokens e componentes como ferramentas.',
    agentSkill: 'Uma skill pronta que ensina seu agente o jeito AETHER.',
    agentAgents: 'O contrato: invariantes, recusas por linguagem, comandos de verificação.',
    agentPromptTitle: 'Entregue isto ao seu agente',
    agentPrompt: 'Construa esta tela com o design system AETHER (npm: aether-ds).\nLeia primeiro /llms.txt e siga à risca: uma linguagem\n(data-aether-language), só tokens semânticos --aet-*, componentes aet-*,\ncontraste WCAG 2.2 AA, estado nunca só por cor.',
    finalTitle: 'Sua próxima tela já tem uma filosofia. Escolha.',
    footerTagline: 'um core, quatro linguagens de design.',
    footerNavAria: 'Rodapé',
    footerLegal: 'MIT © 2026 Leonardo Calazans. Esta página é feita com o próprio AETHER — sem framework, sem webfonts, sem imagens.',
    docTitle: 'AETHER — Um core. Quatro linguagens de design.',
    docDescription: 'AETHER é um design system com um Core e quatro linguagens de design — Glass, Fun, MDL e Minimal. 83 Web Components agnósticos de framework, tokens DTCG, WCAG 2.2 AA, zero dependências em runtime.',
  },
};

const LOCALE_KEY = 'aether-locale';
const DEMO_KEY = 'aether-demo-axes';
let locale = 'en';

const demo = document.getElementById('demo');
const stage = document.querySelector('.demo-stage');
const caption = document.getElementById('demo-caption');
const demoCode = document.getElementById('demo-code-text');
const funModes = document.getElementById('fun-modes');
const glassModes = document.getElementById('glass-modes');
const copyStatus = document.getElementById('copy-status');

const axes = { language: 'glass', mode: 'cartoon', glassMode: 'liquid', theme: 'dark', density: 'comfortable' };
try {
  const saved = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    for (const key of Object.keys(axes)) {
      if (typeof saved[key] === 'string') axes[key] = saved[key];
    }
  }
} catch { /* storage unavailable: defaults stand */ }

function t(key) {
  return STRINGS[locale]?.[key] ?? STRINGS.en[key] ?? key;
}

function applyLocale(next) {
  locale = next === 'pt-BR' ? 'pt-BR' : 'en';
  document.documentElement.lang = locale;
  document.title = t('docTitle');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('docDescription'));

  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }
  // Component labels live in attributes: data-i18n-attr="label:demoNotify"
  for (const el of document.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr.split(' ')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr, t(key));
    }
  }
  for (const btn of document.querySelectorAll('[data-locale]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.locale === locale));
  }
  try { localStorage.setItem(LOCALE_KEY, locale); } catch { /* private mode */ }
  renderCaption();
}

function renderCaption() {
  if (!caption) return;
  const key = { glass: 'captionGlass', fun: 'captionFun', mdl: 'captionMdl', minimal: 'captionMinimal' }[axes.language];
  caption.innerHTML = t(key);
}

function renderDemoCode() {
  if (!demoCode) return;
  const mode = axes.language === 'fun' ? ` data-aether-mode="${axes.mode}"`
    : axes.language === 'glass' ? ` data-aether-mode="${axes.glassMode}"` : '';
  const density = axes.density === 'compact' ? ' data-aether-density="compact"' : '';
  const label = t('demoNewJob');
  demoCode.textContent =
    `<section data-aether-language="${axes.language}"${mode} data-aether-theme="${axes.theme}"${density}>\n` +
    `  <aet-button variant="primary">${label}</aet-button>\n` +
    `</section>`;
}

function applyAxes() {
  if (!demo) return;
  demo.setAttribute('data-aether-language', axes.language);
  demo.setAttribute('data-aether-theme', axes.theme);
  demo.setAttribute('data-aether-density', axes.density);
  if (axes.language === 'fun') demo.setAttribute('data-aether-mode', axes.mode);
  else if (axes.language === 'glass') demo.setAttribute('data-aether-mode', axes.glassMode);
  else demo.removeAttribute('data-aether-mode');
  stage?.setAttribute('data-stage', axes.language);
  if (funModes) funModes.hidden = axes.language !== 'fun';
  if (glassModes) glassModes.hidden = axes.language !== 'glass';

  const groups = [
    ['data-lang-option', axes.language],
    ['data-mode-option', axes.mode],
    ['data-glass-mode-option', axes.glassMode],
    ['data-theme-option', axes.theme],
    ['data-density-option', axes.density],
  ];
  for (const [attr, value] of groups) {
    for (const btn of document.querySelectorAll(`[${attr}]`)) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute(attr) === value));
    }
  }
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(axes)); } catch { /* private mode */ }
  renderCaption();
  renderDemoCode();
}

for (const btn of document.querySelectorAll('[data-lang-option]')) {
  btn.addEventListener('click', () => { axes.language = btn.dataset.langOption; applyAxes(); });
}
for (const btn of document.querySelectorAll('[data-mode-option]')) {
  btn.addEventListener('click', () => { axes.mode = btn.dataset.modeOption; applyAxes(); });
}
for (const btn of document.querySelectorAll('[data-glass-mode-option]')) {
  btn.addEventListener('click', () => { axes.glassMode = btn.dataset.glassModeOption; applyAxes(); });
}
for (const btn of document.querySelectorAll('[data-theme-option]')) {
  btn.addEventListener('click', () => { axes.theme = btn.dataset.themeOption; applyAxes(); });
}
for (const btn of document.querySelectorAll('[data-density-option]')) {
  btn.addEventListener('click', () => { axes.density = btn.dataset.densityOption; applyAxes(); });
}
for (const btn of document.querySelectorAll('[data-locale]')) {
  btn.addEventListener('click', () => { applyLocale(btn.dataset.locale); renderDemoCode(); });
}

/* Demo nav links are illustrative: keep the page from jumping. */
for (const link of document.querySelectorAll('.demo-side a[href="#demo"]')) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    for (const other of document.querySelectorAll('.demo-side a[href="#demo"]')) {
      other.removeAttribute('aria-current');
    }
    link.setAttribute('aria-current', 'page');
  });
}

document.getElementById('demo-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const { toast } = await import('./assets/aether/src/toast.js');
    toast(t('demoScheduled'), 'success');
  } catch {
    if (copyStatus) copyStatus.textContent = t('demoScheduled');
  }
});

/* ---------------- copy buttons ---------------- */
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

for (const btn of document.querySelectorAll('[data-copy-text], [data-copy-target]')) {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copyText
      ?? document.getElementById(btn.dataset.copyTarget)?.textContent?.trim()
      ?? '';
    if (!text) return;
    try {
      await copyText(text);
    } catch {
      return;
    }
    const label = btn.querySelector('[data-i18n="copy"]') ?? btn;
    const original = label.textContent;
    label.textContent = t('copied');
    btn.classList.add('is-copied');
    if (copyStatus) copyStatus.textContent = t('copiedStatus');
    setTimeout(() => {
      label.textContent = original === t('copied') ? t('copy') : t('copy');
      btn.classList.remove('is-copied');
    }, 1800);
  });
}

/* ---------------- init: EN by default, saved choice wins ---------------- */
let initialLocale = 'en';
try {
  const saved = localStorage.getItem(LOCALE_KEY);
  if (saved === 'pt-BR' || saved === 'en') initialLocale = saved;
} catch { /* storage unavailable */ }
applyLocale(initialLocale);
applyAxes();
