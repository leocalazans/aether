import React, { useEffect, useRef, useState } from 'react';
import './intro.css';
import { readGlobals, pushGlobals, paintDocsBackground } from '../globals.js';

const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];

/**
 * AETHER — Introduction.
 *
 * A página é a prova: o contêiner carrega data-aether-language/mode/theme
 * e trocar a linguagem re-veste a página inteira e a tela de demonstração
 * sem tocar no markup — só mudam os atributos, exatamente como num produto
 * real. A tela usa os componentes aet-* de verdade sobre um wallpaper
 * colorido (tokens a 40% de mix com o bg, teto provado de contraste),
 * para o Glass ter o que refratar.
 *
 * Locale/toolbar: hooks do preview-api não rodam em MDX (foi o bug
 * anterior), então lemos o parâmetro `globals` da URL do manager — o
 * mesmo mecanismo de ../Locale.jsx. Sincronização bidirecional: a
 * toolbar manda via URL (polling abaixo) e cliques nas abas/chips
 * empurram de volta pelo canal do Storybook (`pushGlobals`), então os
 * rótulos da toolbar acompanham a página.
 */


const COPY = {
  en: {
    wordmarkNote: 'design system',
    h1a: 'One core.',
    h1b: 'Four design ',
    h1Accent: 'languages.',
    lede: (
      <>
        Build interfaces by hand or with AI and have them come out{' '}
        <strong>beautiful, consistent, standardized and easy</strong>. Glass, Fun, MDL
        and Minimal are four visual philosophies over the same accessible core — same
        component contracts, same semantics, shared DTCG tokens. Change one attribute,
        change the product&rsquo;s entire personality. No markup changes. Try it —
        this page is already wearing the language you pick.
      </>
    ),
    meta: ['83 Web Components, no framework', 'DTCG design tokens', 'WCAG 2.2 AA, contrast proven by tests'],
    copy: 'Copy',
    copied: 'Copied',
    tabsLabel: 'Design language',
    themeLabel: 'Theme',
    dark: 'Dark',
    light: 'Light',
    modeLabel: 'Fun mode',
    glassModeLabel: 'Glass mode',
    tabDesc: {
      glass: 'Liquid material, specular rim, floating menus',
      fun: 'Square blocks, hard shadows, four modes',
      mdl: 'Tonal layers, state layers, familiar',
      minimal: 'Hairlines, space, no shadow at all',
    },
    captionSame: 'Same HTML, same components — only the attributes change.',
    demo: {
      brand: 'Central Auto Shop',
      nav: ['Dashboard', 'Work orders', 'Customers'],
      newJob: 'New job',
      greeting: 'Good morning, Leo',
      dateLine: 'Wednesday, December 23 — 18 open work orders.',
      revenueBadge: '+12% vs. November',
      alertTitle: 'Low stock',
      alert: 'Front brake pads below the minimum: 3 sets remaining.',
      kpis: [
        { label: 'Open work orders', value: '18', badge: '4 waiting for parts', variant: 'warning' },
        { label: 'Revenue this month', value: 'R$ 42,380', badge: '69 jobs completed', variant: 'success' },
      ],
      tokensLabel: 'GraxaAI — tokens',
      tokensValue: '1,840',
      tokensNote: 'of 5,000 on the plan',
      formTitle: 'Schedule a follow-up',
      customer: 'Customer',
      customerPlaceholder: 'Customer name',
      service: 'Service',
      services: ['Scheduled service', 'Brakes', 'Suspension'],
      notify: 'Notify via WhatsApp',
      schedule: 'Schedule',
      cancel: 'Cancel',
    },
    langTitle: 'Four languages, four intentions',
    langLede:
      'Each language is a material with a job to do — and a list of things it refuses to do. The specimens below are live components wearing their own language; press “try” and the screen above changes with them.',
    tryIt: (name) => `Try ${name} on the screen ↑`,
    winsBy: 'Wins by',
    useFor: 'Use for',
    refuses: 'Refuses',
    systemLabels: ['Geometry', 'Material', 'Motion', 'Navigation'],
    languages: {
      glass: {
        name: 'Glass',
        intent:
          'A liquid material, not a translucent card: surfaces float over colored depth, refracting what is behind them (blur, saturation, brightness), with a specular rim and a sheen that answers the pointer. Premium without shouting — the interface feels like an object, not a document.',
        wins: 'impact and perceived quality',
        use: 'premium SaaS, showcase surfaces, dashboards that sell the product',
        refuses: 'decorative gradients, glow and colored shadows — the only gradient is light on the material itself',
        system: [
          'continuous corners, capsule controls',
          'translucent layers, specular rim, hover sheen',
          'fluid 180–320ms, compresses on press',
          'floating glass capsule; current item is a lit pill, no side bar',
        ],
      },
      fun: {
        name: 'Fun',
        intent:
          'Personality in square blocks: flat color, thick strokes, hard offset shadows and display type with an opinion. Pressing sinks the block into its own shadow. Four modes — Cartoon, Editorial, Geometric and Pop — art-direct the whole system, from serif magazine rules to pop stickers.',
        wins: 'emotion and memorability',
        use: 'consumer products, campaigns, brands that need a face',
        refuses: 'being childish — direct tone in critical flows, always',
        system: [
          'square blocks, thick strokes, square avatars',
          'flat color, hard offset shadow, no blur',
          'elastic spring; press collapses the shadow',
          'printed block menu; current item filled, with its own shadow',
        ],
      },
      mdl: {
        name: 'MDL',
        intent:
          'The familiar one: tonal surfaces in layers, state layers answering hover and press, generous corners and patterns people already know from modern Material — inspired by it, never copied. Users spend zero effort learning the interface and all of it on the task.',
        wins: 'habit and productivity',
        use: 'internal tools, dense workflows, teams that ship fast',
        refuses: 'copying Material components or tokens — familiarity, not imitation',
        system: [
          'generous tonal corners, pill navigation',
          'tonal layers; hover/pressed are state layers',
          'standard curves, no bounce, nothing theatrical',
          'borderless tonal container; current item is a tonal pill',
        ],
      },
      minimal: {
        name: 'Minimal',
        intent:
          'Monochrome essentialism: hairlines, type and space carry everything. Zero shadow, zero lift, zero decoration — hierarchy is spacing and weight. Precision that will not look dated in five years.',
        wins: 'maturity and longevity',
        use: 'finance, documentation, products that must age well',
        refuses: 'decorative color and emptiness that removes information',
        system: [
          'near-square corners, 1px hairlines',
          'no shadow, no effect — space is the hierarchy',
          'almost invisible; nothing lifts or bounces',
          'no box at all: text, space and a 2px rule',
        ],
      },
    },
    funSticker: '4 modes, 1 core',
    mdlRows: [
      ['Notifications', 'On'],
      ['Compact density', 'Off'],
      ['Weekly report', 'Mon'],
    ],
    minimalRows: [
      ['01 / contrast', 'AA'],
      ['02 / decoration', 'none'],
      ['03 / lifespan', 'long'],
    ],
    axesTitle: 'Language is not theme',
    axes: [
      {
        title: 'Theme',
        body: <>Dark and light are an orthogonal axis: every language ships both, contrast-proven in each. Flip it in the demo controls and watch the same screen hold up.</>,
      },
      {
        title: 'Density',
        body: <>Comfortable or compact spacing via <code>data-aether-density</code> — same components, tighter rhythm for data-heavy screens.</>,
      },
      {
        title: 'Mode',
        body: <>Cartoon, Editorial, Geometric and Pop exist only inside Fun, via <code>data-aether-mode</code>. Art direction, not another system.</>,
      },
    ],
    installTitle: 'Install it, ship the personality later',
    installLede:
      'One package, framework-free. Set the axes on <html> and use the components — rebrand the whole product by changing an attribute.',
    links: [
      ['Languages', 'the four philosophies in depth', 'languages--docs'],
      ['Tokens', 'DTCG source of truth', 'tokens--docs'],
      ['Accessibility', 'AA in every combination', 'accessibility--docs'],
      ['AI Usage', 'contracts for agents', 'ai-usage--docs'],
      ['Experiment', 'same screen, four languages', null],
    ],
    aiTitle: 'For AI agents',
    aiBody:
      'AETHER was designed to be consumed by agents: explicit contracts, semantic tokens, verifiable rules. Point your agent at these entry points and it can build on the system without guessing.',
    aiCards: [
      ['/llms.txt', 'Machine-readable map of the whole system, served at the site root.', '/llms.txt'],
      ['mcp/', 'MCP server exposing tokens, components and rules as tools.', 'https://github.com/leocalazans/aether/tree/main/mcp'],
      ['skills/aether-ds/', 'Agent skill: how to build with AETHER, step by step.', 'https://github.com/leocalazans/aether/tree/main/skills/aether-ds'],
      ['AGENTS.md', 'Invariants, prohibitions and verification commands.', 'https://github.com/leocalazans/aether/blob/main/AGENTS.md'],
    ],
    footerLeft: 'AETHER — one core, four design languages. MIT.',
    footerRight: 'Built by Leonardo Calazans.',
  },
  'pt-BR': {
    wordmarkNote: 'design system',
    h1a: 'Um Core.',
    h1b: 'Quatro linguagens ',
    h1Accent: 'de design.',
    lede: (
      <>
        Crie interfaces à mão ou com IA e o resultado sai{' '}
        <strong>bonito, consistente, padronizado e fácil</strong>. Glass, Fun, MDL e
        Minimal são quatro filosofias visuais sobre o mesmo Core acessível — mesmos
        contratos, mesma semântica, tokens DTCG compartilhados. Mude um atributo, mude
        a personalidade inteira do produto. Sem mudar o markup. Teste: esta página já
        está vestindo a linguagem que você escolher.
      </>
    ),
    meta: ['83 Web Components, sem framework', 'Tokens de design DTCG', 'WCAG 2.2 AA, contraste provado por testes'],
    copy: 'Copiar',
    copied: 'Copiado',
    tabsLabel: 'Linguagem de design',
    themeLabel: 'Tema',
    dark: 'Escuro',
    light: 'Claro',
    modeLabel: 'Modo do Fun',
    glassModeLabel: 'Modo do Glass',
    tabDesc: {
      glass: 'Material líquido, rim especular, menu flutuante',
      fun: 'Blocos quadrados, sombra dura, quatro modos',
      mdl: 'Camadas tonais, state layers, familiar',
      minimal: 'Fios, espaço, sombra nenhuma',
    },
    captionSame: 'Mesmo HTML, mesmos componentes — só os atributos mudam.',
    demo: {
      brand: 'Oficina Central',
      nav: ['Dashboard', 'Ordens de serviço', 'Clientes'],
      newJob: 'Nova OS',
      greeting: 'Bom dia, Leo',
      dateLine: 'Quarta-feira, 23 de dezembro — 18 ordens de serviço abertas.',
      revenueBadge: '+12% vs. novembro',
      alertTitle: 'Estoque baixo',
      alert: 'Pastilha de freio dianteira abaixo do mínimo: restam 3 jogos.',
      kpis: [
        { label: 'OS abertas', value: '18', badge: '4 aguardando peça', variant: 'warning' },
        { label: 'Faturamento do mês', value: 'R$ 42.380', badge: '69 OS concluídas', variant: 'success' },
      ],
      tokensLabel: 'GraxaAI — tokens',
      tokensValue: '1.840',
      tokensNote: 'de 5.000 no plano',
      formTitle: 'Agendar retorno',
      customer: 'Cliente',
      customerPlaceholder: 'Nome do cliente',
      service: 'Serviço',
      services: ['Revisão programada', 'Freios', 'Suspensão'],
      notify: 'Avisar por WhatsApp',
      schedule: 'Agendar',
      cancel: 'Cancelar',
    },
    langTitle: 'Quatro linguagens, quatro intenções',
    langLede:
      'Cada linguagem é um material com um trabalho a fazer — e uma lista do que ela se recusa a fazer. Os espécimes abaixo são componentes vivos vestindo a própria linguagem; aperte “testar” e a tela acima muda junto.',
    tryIt: (name) => `Testar ${name} na tela ↑`,
    winsBy: 'Conquista por',
    useFor: 'Use para',
    refuses: 'Recusa',
    systemLabels: ['Geometria', 'Material', 'Movimento', 'Navegação'],
    languages: {
      glass: {
        name: 'Glass',
        intent:
          'Um material líquido, não um card translúcido: as superfícies flutuam sobre profundidade colorida refratando o que está atrás (blur, saturação, brilho), com rim especular e um sheen que responde ao ponteiro. Premium sem gritar — a interface parece um objeto, não um documento.',
        wins: 'impacto e qualidade percebida',
        use: 'SaaS premium, superfícies de vitrine, dashboards que vendem o produto',
        refuses: 'gradiente decorativo, glow e sombra colorida — o único gradiente é a luz no próprio material',
        system: [
          'cantos contínuos, controles em cápsula',
          'camadas translúcidas, rim especular, sheen no hover',
          'fluido, 180–320ms; comprime ao pressionar',
          'cápsula de vidro flutuante; item atual é pílula acesa, sem barra lateral',
        ],
      },
      fun: {
        name: 'Fun',
        intent:
          'Personalidade em blocos quadrados: cor chapada, traço grosso, sombra dura offset e tipografia display com opinião. Pressionar afunda o bloco na própria sombra. Quatro modos — Cartoon, Editorial, Geometric e Pop — dirigem o sistema inteiro, da regra de revista serifada ao sticker pop.',
        wins: 'emoção e memorabilidade',
        use: 'produtos de consumo, campanhas, marcas que precisam de um rosto',
        refuses: 'ser infantil — tom direto em fluxo crítico, sempre',
        system: [
          'blocos quadrados, traço grosso, avatar quadrado',
          'cor chapada, sombra dura offset, blur nenhum',
          'spring elástico; o press colapsa a sombra',
          'menu em bloco impresso; item atual preenchido, com sombra própria',
        ],
      },
      mdl: {
        name: 'MDL',
        intent:
          'A familiar: superfícies tonais em camadas, state layers respondendo a hover e press, cantos generosos e padrões que as pessoas já conhecem do Material atual — inspirado nele, nunca copiado. O usuário gasta zero esforço aprendendo a interface e todo o esforço na tarefa.',
        wins: 'costume e produtividade',
        use: 'ferramentas internas, fluxos densos, times que entregam rápido',
        refuses: 'copiar componentes ou tokens do Material — familiaridade, não imitação',
        system: [
          'cantos tonais generosos, navegação em pílula',
          'camadas tonais; hover/pressed são state layers',
          'curvas padrão, sem bounce, nada teatral',
          'contêiner tonal sem borda; item atual é pílula tonal',
        ],
      },
      minimal: {
        name: 'Minimal',
        intent:
          'Essencialismo monocromático: fios, tipografia e espaço carregam tudo. Sombra zero, lift zero, decoração zero — a hierarquia é espaçamento e peso. Precisão que não vai parecer datada em cinco anos.',
        wins: 'maturidade e longevidade',
        use: 'finanças, documentação, produtos que precisam envelhecer bem',
        refuses: 'cor decorativa e vazio que remove informação',
        system: [
          'cantos quase retos, fios de 1px',
          'sem sombra, sem efeito — espaço é a hierarquia',
          'quase invisível; nada levanta nem quica',
          'caixa nenhuma: texto, espaço e um fio de 2px',
        ],
      },
    },
    funSticker: '4 modos, 1 Core',
    mdlRows: [
      ['Notificações', 'Ligado'],
      ['Densidade compacta', 'Desligado'],
      ['Relatório semanal', 'Seg'],
    ],
    minimalRows: [
      ['01 / contraste', 'AA'],
      ['02 / decoração', 'nenhuma'],
      ['03 / vida útil', 'longa'],
    ],
    axesTitle: 'Linguagem não é tema',
    axes: [
      {
        title: 'Tema',
        body: <>Escuro e claro são um eixo ortogonal: toda linguagem tem os dois, com contraste provado em cada um. Vire nos controles da demo e veja a mesma tela se sustentar.</>,
      },
      {
        title: 'Densidade',
        body: <>Espaçamento confortável ou compacto via <code>data-aether-density</code> — mesmos componentes, ritmo mais apertado para telas densas.</>,
      },
      {
        title: 'Modo',
        body: <>Cartoon, Editorial, Geometric e Pop existem só dentro do Fun, via <code>data-aether-mode</code>. Direção de arte, não outro sistema.</>,
      },
    ],
    installTitle: 'Instale agora, escolha a personalidade depois',
    installLede:
      'Um pacote, sem framework. Defina os eixos no <html> e use os componentes — mude a cara do produto inteiro trocando um atributo.',
    links: [
      ['Languages', 'as quatro filosofias em profundidade', 'languages--docs'],
      ['Tokens', 'a fonte da verdade DTCG', 'tokens--docs'],
      ['Accessibility', 'AA em toda combinação', 'accessibility--docs'],
      ['AI Usage', 'contratos para agentes', 'ai-usage--docs'],
      ['Experiment', 'a mesma tela, quatro linguagens', null],
    ],
    aiTitle: 'Para agentes de IA',
    aiBody:
      'O AETHER foi desenhado para ser consumido por agentes: contratos explícitos, tokens semânticos, regras verificáveis. Aponte seu agente para estas entradas e ele constrói sobre o sistema sem adivinhar.',
    aiCards: [
      ['/llms.txt', 'Mapa legível por máquina de todo o sistema, servido na raiz do site.', '/llms.txt'],
      ['mcp/', 'Servidor MCP expondo tokens, componentes e regras como ferramentas.', 'https://github.com/leocalazans/aether/tree/main/mcp'],
      ['skills/aether-ds/', 'Skill de agente: como construir com o AETHER, passo a passo.', 'https://github.com/leocalazans/aether/tree/main/skills/aether-ds'],
      ['AGENTS.md', 'Invariantes, proibições e comandos de verificação.', 'https://github.com/leocalazans/aether/blob/main/AGENTS.md'],
    ],
    footerLeft: 'AETHER — um Core, quatro linguagens de design. MIT.',
    footerRight: 'Feito por Leonardo Calazans.',
  },
};

export default function Intro() {
  const initial = useRef(readGlobals());
  const [language, setLanguage] = useState(initial.current.language);
  const [mode, setMode] = useState(initial.current.mode);
  const [glassMode, setGlassMode] = useState(initial.current.glassMode);
  const [theme, setTheme] = useState(initial.current.theme);
  const [locale, setLocale] = useState(initial.current.locale);
  const [density, setDensity] = useState(initial.current.density || 'comfortable');
  const rootRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const lastRaw = useRef(initial.current.raw);

  /* Clique local: estado imediato + push para a toolbar (bidirecional). */
  const pickLanguage = (lang) => { setLanguage(lang); pushGlobals({ language: lang }); };
  const pickMode = (m) => { setMode(m); pushGlobals({ mode: m }); };
  const pickGlassMode = (m) => { setGlassMode(m); pushGlobals({ glassMode: m }); };
  const pickTheme = (t) => { setTheme(t); pushGlobals({ theme: t }); };
  const stageRef = useRef(null);

  /* A toolbar manda quando muda; cliques locais não tocam na URL. */
  useEffect(() => {
    const update = () => {
      const g = readGlobals();
      if (g.raw === lastRaw.current) return;
      lastRaw.current = g.raw;
      setLanguage(g.language);
      setMode(g.mode);
      setGlassMode(g.glassMode);
      setTheme(g.theme);
      setLocale(g.locale);
      setDensity(g.density || 'comfortable');
    };
    window.addEventListener('popstate', update);
    const id = setInterval(update, 500);
    return () => {
      window.removeEventListener('popstate', update);
      clearInterval(id);
    };
  }, []);

  useEffect(() => paintDocsBackground(rootRef.current), [language, mode, glassMode, theme]);

  const c = COPY[locale] ?? COPY.en;
  const d = c.demo;
  const globalsSuffix = lastRaw.current ? `&globals=${lastRaw.current}` : '';
  const docsHref = (id) => `?path=/docs/${id}${globalsSuffix}`;
  const experimentHref =
    `?path=/story/experiments-same-screen-four-languages--five-versions${globalsSuffix}`;

  const tryLanguage = (lang, nextMode) => {
    setLanguage(lang);
    if (nextMode) setMode(nextMode);
    pushGlobals(nextMode ? { language: lang, mode: nextMode } : { language: lang });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stageRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText('npm install aether-ds');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard indisponível no iframe: o comando continua visível */
    }
  };

  const prevent = (e) => e.preventDefault();
  const attrs =
    `data-aether-language="${language}"` +
    (language === 'fun' ? ` data-aether-mode="${mode}"`
      : language === 'glass' ? ` data-aether-mode="${glassMode}"` : '') +
    ` data-aether-theme="${theme}"`;

  return (
    <div
      ref={rootRef}
      className="aet-intro"
      data-aether-language={language}
      data-aether-mode={language === 'fun' ? mode : language === 'glass' ? glassMode : undefined}
      data-aether-theme={theme}
      data-aether-density={density}
      lang={locale}
    >
      <header className="aet-intro-topbar">
        <div className="aet-intro-wordmark">
          AETHER<span>{c.wordmarkNote}</span>
        </div>
        <nav aria-label="AETHER">
          <a href="https://github.com/leocalazans/aether" target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href="https://www.npmjs.com/package/aether-ds" target="_blank" rel="noreferrer">npm ↗</a>
          <a href={docsHref('languages--docs')}>Languages</a>
          <a href={docsHref('tokens--docs')}>Tokens</a>
        </nav>
      </header>

      <section className="aet-intro-hero">
        <h1>
          {c.h1a}
          <br />
          {c.h1b}
          <span className="aet-intro-h1-accent">{c.h1Accent}</span>
        </h1>
        <div className="aet-intro-hero-row">
          <div>
            <p className="aet-intro-lede">{c.lede}</p>
            <ul className="aet-intro-meta">
              {c.meta.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="aet-intro-install">
            <code>
              <span className="aet-intro-prompt">$</span> npm install aether-ds
            </code>
            <button type="button" className="aet-intro-copy" onClick={copyInstall}>
              {copied ? c.copied : c.copy}
            </button>
          </div>
        </div>
      </section>

      {/* Controles: cada aba é um espécime da própria linguagem. */}
      <div className="aet-intro-controls">
        <div className="aet-intro-tabs" role="group" aria-label={c.tabsLabel}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              className="aet-intro-tab"
              data-aether-language={lang}
              data-aether-mode={lang === 'fun' ? mode : lang === 'glass' ? glassMode : undefined}
              data-aether-theme={theme}
              aria-pressed={language === lang}
              onClick={() => pickLanguage(lang)}
            >
              <span className="aet-intro-tab-check" aria-hidden="true">✓</span>
              <span className="aet-intro-tab-name">{c.languages[lang].name}</span>
              <span className="aet-intro-tab-desc">{c.tabDesc[lang]}</span>
            </button>
          ))}
        </div>
        <div className="aet-intro-theme" role="group" aria-label={c.themeLabel}>
          <button type="button" aria-pressed={theme === 'dark'} onClick={() => pickTheme('dark')}>
            {c.dark}
          </button>
          <button type="button" aria-pressed={theme === 'light'} onClick={() => pickTheme('light')}>
            {c.light}
          </button>
        </div>
      </div>

      {language === 'fun' && (
        <div className="aet-intro-modes" role="group" aria-label={c.modeLabel}>
          <span className="aet-intro-modes-label">{c.modeLabel}</span>
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              className="aet-intro-mode-chip"
              data-aether-language="fun"
              data-aether-mode={m}
              data-aether-theme={theme}
              aria-pressed={mode === m}
              onClick={() => pickMode(m)}
            >
              <span className="aet-intro-mode-dot" aria-hidden="true" />
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      )}

      {language === 'glass' && (
        <div className="aet-intro-modes" role="group" aria-label={c.glassModeLabel}>
          <span className="aet-intro-modes-label">{c.glassModeLabel}</span>
          {GLASS_MODES.map((m) => (
            <button
              key={m}
              type="button"
              className="aet-intro-mode-chip"
              data-aether-language="glass"
              data-aether-mode={m}
              data-aether-theme={theme}
              aria-pressed={glassMode === m}
              onClick={() => pickGlassMode(m)}
            >
              <span className="aet-intro-mode-dot" aria-hidden="true" />
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* A mesma tela, sempre. Só os atributos do contêiner mudam. */}
      <div
        ref={stageRef}
        className="aet-intro-stage"
        data-aether-language={language}
        data-aether-mode={language === 'fun' ? mode : language === 'glass' ? glassMode : undefined}
        data-aether-theme={theme}
      >
        <div className="aet-intro-blob aet-intro-blob--accent" aria-hidden="true" />
        <div className="aet-intro-blob aet-intro-blob--info" aria-hidden="true" />
        <div className="aet-intro-blob aet-intro-blob--warning" aria-hidden="true" />
        <div className="aet-intro-blob aet-intro-blob--ring" aria-hidden="true" />
        <div className="aet-intro-screen">
          <aet-nav layout="topbar" label={d.brand}>
            <strong>{d.brand}</strong>
            {d.nav.map((item, i) => (
              <a key={i} href="#" onClick={prevent} aria-current={i === 0 ? 'page' : undefined}>
                {item}
              </a>
            ))}
            <aet-avatar initials="LC"></aet-avatar>
            <aet-button variant="primary" size="sm">{d.newJob}</aet-button>
          </aet-nav>

          <div className="aet-intro-panel aet-intro-screen-head">
            <div>
              <h3>{d.greeting}</h3>
              <p>{d.dateLine}</p>
            </div>
            <aet-badge variant="success" dot>{d.revenueBadge}</aet-badge>
          </div>

          {/* variant via ref: aet-alert expõe `variant` como getter sem
              setter e o React 19 tenta setar a propriedade, não o atributo. */}
          <aet-alert
            ref={(el) => el?.setAttribute('variant', 'warning')}
            title={d.alertTitle}
          >
            {d.alert}
          </aet-alert>

          <div className="aet-intro-kpis">
            {d.kpis.map((kpi, i) => (
              <aet-card key={i}>
                <div className="aet-intro-kpi-label">{kpi.label}</div>
                <div className="aet-intro-kpi-value">{kpi.value}</div>
                <aet-badge variant={kpi.variant}>{kpi.badge}</aet-badge>
              </aet-card>
            ))}
            <aet-card>
              <div className="aet-intro-kpi-label">{d.tokensLabel}</div>
              <div className="aet-intro-kpi-value">{d.tokensValue}</div>
              <aet-progress value="1840" max="5000" label={d.tokensLabel}></aet-progress>
              <div className="aet-intro-kpi-note">{d.tokensNote}</div>
            </aet-card>
          </div>

          <div className="aet-intro-panel">
            <div className="aet-intro-form-title">{d.formTitle}</div>
            <div className="aet-intro-form-grid">
              <aet-input label={d.customer} placeholder={d.customerPlaceholder}></aet-input>
              <aet-select label={d.service}>
                {d.services.map((s, i) => (
                  <option key={i} value={`service-${i}`}>{s}</option>
                ))}
              </aet-select>
              <aet-switch label={d.notify} checked></aet-switch>
            </div>
            <div className="aet-intro-form-actions">
              <aet-button variant="primary">{d.schedule}</aet-button>
              <aet-button variant="secondary">{d.cancel}</aet-button>
            </div>
          </div>
        </div>
      </div>
      <div className="aet-intro-caption">
        <code>{attrs}</code>
        <span>{c.captionSame}</span>
      </div>

      {/* Cada linguagem com intenção, capacidade e recusa — espécime vivo. */}
      <section className="aet-intro-section">
        <h2>{c.langTitle}</h2>
        <p className="aet-intro-section-lede">{c.langLede}</p>

        {LANGUAGES.map((lang) => {
          const info = c.languages[lang];
          return (
            <article
              key={lang}
              className={`aet-intro-lang aet-intro-lang--${lang}`}
              data-aether-language={lang}
              data-aether-mode={lang === 'fun' ? mode : lang === 'glass' ? glassMode : undefined}
              data-aether-theme={theme}
            >
              {lang === 'glass' && (
                <>
                  <div className="aet-intro-blob aet-intro-blob--accent" aria-hidden="true" />
                  <div className="aet-intro-blob aet-intro-blob--info" aria-hidden="true" />
                  <div className="aet-intro-blob aet-intro-blob--warning" aria-hidden="true" />
                </>
              )}
              <div className="aet-intro-lang-grid">
                <div>
                  <h3>{info.name}</h3>
                  <p className="aet-intro-lang-intent">{info.intent}</p>
                  <ul className="aet-intro-lang-facts">
                    <li><strong>{c.winsBy}:</strong> {info.wins}.</li>
                    <li><strong>{c.useFor}:</strong> {info.use}.</li>
                  </ul>
                  <ul className="aet-intro-system">
                    {info.system.map((fact, i) => (
                      <li key={i}>
                        <span>{c.systemLabels[i]}</span>
                        {fact}
                      </li>
                    ))}
                  </ul>
                  <p className="aet-intro-lang-refusal">
                    <strong>{c.refuses}:</strong> {info.refuses}.
                  </p>
                  <div className="aet-intro-lang-try" onClick={() => tryLanguage(lang)}>
                    <aet-button variant="primary">
                      {c.tryIt(info.name)}
                    </aet-button>
                  </div>
                </div>
                <div className="aet-intro-specimen">
                  {/* O menu é o espécime: mesmo markup, sistema diferente. */}
                  <aet-nav label={d.brand}>
                    {d.nav.map((item, i) => (
                      <a key={i} href="#" onClick={prevent} aria-current={i === 0 ? 'page' : undefined}>
                        {item}
                      </a>
                    ))}
                  </aet-nav>
                  {lang === 'glass' && (
                    <>
                      <div className="aet-intro-panel">
                        <div className="aet-intro-kpi-label">{d.kpis[1].label}</div>
                        <div className="aet-intro-kpi-value">{d.kpis[1].value}</div>
                        <aet-badge variant="success" dot>{d.revenueBadge}</aet-badge>
                      </div>
                      <div className="aet-intro-specimen-row">
                        <aet-button variant="primary">{d.schedule}</aet-button>
                        <aet-button variant="secondary">{d.cancel}</aet-button>
                        <aet-switch label={d.notify} checked></aet-switch>
                      </div>
                    </>
                  )}
                  {lang === 'fun' && (
                    <>
                      <div className="aet-intro-specimen-row">
                        <span className="aet-intro-sticker">{c.funSticker}</span>
                        <aet-badge variant="accent" dot>{info.name}</aet-badge>
                      </div>
                      <div className="aet-intro-specimen-row" role="group" aria-label={c.modeLabel}>
                        {MODES.map((m) => (
                          <button
                            key={m}
                            type="button"
                            className="aet-intro-mode-chip"
                            data-aether-language="fun"
                            data-aether-mode={m}
                            data-aether-theme={theme}
                            aria-pressed={language === 'fun' && mode === m}
                            onClick={() => tryLanguage('fun', m)}
                          >
                            <span className="aet-intro-mode-dot" aria-hidden="true" />
                            {m[0].toUpperCase() + m.slice(1)}
                          </button>
                        ))}
                      </div>
                      <div className="aet-intro-specimen-row">
                        <aet-button variant="primary">{d.newJob}</aet-button>
                        <aet-button variant="secondary">{d.cancel}</aet-button>
                      </div>
                    </>
                  )}
                  {lang === 'mdl' && (
                    <>
                      <ul className="aet-intro-mdl-list">
                        {c.mdlRows.map(([label, value], i) => (
                          <li key={i}>
                            <span>{label}</span>
                            <aet-badge variant="accent">{value}</aet-badge>
                          </li>
                        ))}
                      </ul>
                      <div className="aet-intro-specimen-row">
                        <aet-button variant="primary">{d.schedule}</aet-button>
                        <aet-switch label={d.notify} checked></aet-switch>
                      </div>
                    </>
                  )}
                  {lang === 'minimal' && (
                    <>
                      <ul className="aet-intro-minimal-rows">
                        {c.minimalRows.map(([label, value], i) => (
                          <li key={i}>
                            <span>{label}</span>
                            <span>{value}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="aet-intro-specimen-row">
                        <aet-button variant="primary">{d.schedule}</aet-button>
                        <aet-button variant="ghost">{d.cancel}</aet-button>
                        <aet-badge variant="neutral">{info.name}</aet-badge>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="aet-intro-section">
        <h2>{c.axesTitle}</h2>
        <div className="aet-intro-axes">
          {c.axes.map((axis, i) => (
            <div key={i}>
              <h3>{axis.title}</h3>
              <p>{axis.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="aet-intro-section">
        <h2>{c.installTitle}</h2>
        <p className="aet-intro-section-lede">{c.installLede}</p>
        <div className="aet-intro-install-grid">
          <pre className="aet-intro-code">{`npm install aether-ds

import 'aether-ds/css';          // tokens
import 'aether-ds/components.css';
import 'aether-ds';              // aet-* components

<html data-aether-language="glass"
      data-aether-theme="dark">
  <body>
    <aet-button variant="primary">${locale === 'pt-BR' ? 'Salvar' : 'Save'}</aet-button>
  </body>
</html>`}</pre>
          <nav className="aet-intro-links" aria-label="AETHER">
            {c.links.map(([label, desc, id], i) => (
              <a key={i} href={id ? docsHref(id) : experimentHref}>
                {label} — {desc}
                <span aria-hidden="true">→</span>
              </a>
            ))}
            <a href="https://github.com/leocalazans/aether" target="_blank" rel="noreferrer">
              GitHub — leocalazans/aether
              <span aria-hidden="true">↗</span>
            </a>
            <a href="https://www.npmjs.com/package/aether-ds" target="_blank" rel="noreferrer">
              npm — aether-ds
              <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </section>

      <section className="aet-intro-ai">
        <h2>{c.aiTitle}</h2>
        <p>{c.aiBody}</p>
        <div className="aet-intro-ai-list">
          {c.aiCards.map(([label, desc, href]) => (
            <a
              key={label}
              href={href}
              {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <code>{label}</code>
              <p>{desc}</p>
            </a>
          ))}
        </div>
      </section>

      <footer className="aet-intro-footer">
        <span>{c.footerLeft}</span>
        <span>{c.footerRight}</span>
      </footer>
    </div>
  );
}
