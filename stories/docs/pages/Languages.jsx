import React, { useEffect, useState } from 'react';
import { useGlobalsFromUrl, DocsPage, Hero, Section, Code } from './DocsShell.jsx';
import './languages.css';

/**
 * Languages — as quatro filosofias como espécimes vivos.
 *
 * A mesma mini-tela (mesmo markup, mesmos aet-*) é renderizada quatro
 * vezes, cada contêiner vestindo uma linguagem via data-aether-language.
 * Nada aqui é screenshot nem CSS por linguagem: geometria, material,
 * tipografia e navegação vêm dos tokens de cada linguagem — trocar o
 * atributo é trocar a personalidade, exatamente como num produto.
 * Conteúdo (intenção/uso/recusa/modos) fiel à página anterior, à
 * Introduction e ao manifesto (src/manifest.json: languages/funModes/
 * glassModes). EN padrão, pt-BR pelo locale dos globals.
 */

const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const FUN_MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];

const COPY = {
  en: {
    kicker: 'Languages',
    title: 'Four languages, one core',
    lede: 'Four visual philosophies over the same accessible core — same component contracts, same semantics, shared DTCG tokens. Below, the exact same mini-screen wears each language live. Switching language is not switching theme: theme and density are separate, orthogonal axes.',
    meta: ['Same markup ×4', 'data-aether-language', 'WCAG 2.2 AA in every combination'],
    sameTitle: 'The same screen, four materials',
    sameLede: 'Identical HTML and components in every frame — only the container attributes change. The theme follows the toolbar; each frame keeps its own language (Fun and Glass keep the mode picked in the toolbar).',
    demo: {
      brand: 'Central Auto Shop',
      nav: ['Dashboard', 'Work orders'],
      greeting: 'Good morning, Leo',
      dateLine: '18 open work orders.',
      kpiLabel: 'Revenue this month',
      kpiValue: 'R$ 42,380',
      kpiBadge: '+12% vs. November',
      tokensLabel: 'GraxaAI — tokens',
      notify: 'Notify via WhatsApp',
      schedule: 'Schedule',
      cancel: 'Cancel',
    },
    winsBy: 'Wins by',
    useFor: 'Use for',
    refuses: 'Refuses',
    languages: {
      glass: {
        name: 'Glass',
        tagline: 'Liquid Glass. Timeless Elegance.',
        intent: 'Material, translucency, depth: real liquid glass — translucent surfaces with backdrop blur and saturation, a specular hairline and inner top highlight, deep soft shadows over a canvas with depth to refract. Glass Restraint: sophistication without Aero/Vista excess.',
        wins: 'impact and perceived quality',
        use: 'premium SaaS and showcase surfaces',
        refuses: 'total transparency, purposeless effects, glow and decorative depth — the only gradient is light on the glass itself',
      },
      fun: {
        name: 'Fun',
        tagline: 'Creativity. Identity. Expression.',
        intent: 'Personality and expression, never childish. Square blocks, not rounded cuteness: near-zero corners, thick borders, hard offset shadows, protagonist color. Pressing sinks the block into its own shadow.',
        wins: 'emotion and memorability',
        use: 'education, consumer and community products',
        refuses: 'infantilizing critical flows — direct tone for money, security and errors, in every mode',
      },
      mdl: {
        name: 'MDL',
        tagline: 'Familiarity and productivity.',
        intent: 'Inspired by today’s Material Design language — tonal surfaces in layers, state layers answering hover and press, familiar patterns, productive density — with AETHER’s own identity, never a copy. Users spend zero effort learning the interface.',
        wins: 'habit and productivity',
        use: 'productivity tools and Android-adjacent products',
        refuses: 'copying Material components or tokens — familiarity, not imitation',
      },
      minimal: {
        name: 'Minimal',
        tagline: 'Essential and precise.',
        intent: 'Monochromatic, typographic, exact: hairlines, type and space carry everything, zero shadow, zero decoration. The accent is black or white; color only carries meaning.',
        wins: 'maturity and longevity',
        use: 'corporate, editorial and long-lived products',
        refuses: 'decorative color — and emptiness that removes information',
      },
    },
    modesTitle: 'Modes: art direction inside a language',
    modesLede: 'A mode is not a fifth language and not a theme: it re-directs form, type, surface and motion inside one language, over the same component contract. Fun has four expressive modes; Glass has two intensities of the same material. Pick them in the toolbar while the language is active — the frames below are all live.',
    funModesLabel: 'Fun modes',
    glassModesLabel: 'Glass modes',
    funModes: {
      cartoon: 'Playful comic blocks: thickest stroke, rounded display type, most elastic press.',
      editorial: 'Magazine system: serif type, flat surfaces, hairline rules, index-style navigation.',
      geometric: 'Sharp geometry: zero-radius blocks, wide-tracked uppercase, precise motion.',
      pop: 'Loud pop stickers: saturated flat color, colored hard shadows, bounciest press.',
    },
    glassModes: {
      liquid: 'The contained default: blur 28, saturate ~2, translucent surfaces with specular sheen. Glass Restraint.',
      aero: 'Maximum glassmorphism, Aero/Windows 7 spirit: strong transparency, blur 40, saturate 2.6, exaggerated depth over colorful wallpaper.',
    },
    modeDemo: { title: 'New job', badge: '4 modes, 1 core', action: 'Schedule', cancel: 'Cancel' },
    axesTitle: 'Orthogonal axes: theme and density',
    axesLede: 'Language, theme and density never mix. Every language ships dark and light with contrast proven in each; density only tightens the rhythm of controls. Flip both below on the language currently picked in the toolbar — the components do not change, only the attributes.',
    themeLabel: 'Theme',
    densityLabel: 'Density',
    dark: 'Dark',
    light: 'Light',
    comfortable: 'Comfortable',
    compact: 'Compact',
    axesCards: [
      ['Language', 'data-aether-language="glass|fun|mdl|minimal" — the philosophy: geometry, material, type, motion, navigation. One per surface.'],
      ['Mode', 'data-aether-mode — only inside its language: cartoon/editorial/geometric/pop in Fun, liquid/aero in Glass.'],
      ['Theme + density', 'data-aether-theme="dark|light" and data-aether-density="comfortable|compact" — orthogonal to language, combinable with all four.'],
    ],
    codeLabel: 'One attribute per axis',
    copy: 'Copy',
    copied: 'Copied',
  },
  'pt-BR': {
    kicker: 'Linguagens',
    title: 'Quatro linguagens, um Core',
    lede: 'Quatro filosofias visuais sobre o mesmo Core acessível — mesmos contratos de componente, mesma semântica, tokens DTCG compartilhados. Abaixo, a mesma mini-tela veste cada linguagem ao vivo. Trocar de linguagem não é trocar de tema: tema e densidade são eixos separados, ortogonais.',
    meta: ['Mesmo markup ×4', 'data-aether-language', 'WCAG 2.2 AA em toda combinação'],
    sameTitle: 'A mesma tela, quatro materiais',
    sameLede: 'HTML e componentes idênticos em cada quadro — só os atributos do contêiner mudam. O tema segue a toolbar; cada quadro mantém a própria linguagem (Fun e Glass mantêm o modo escolhido na toolbar).',
    demo: {
      brand: 'Oficina Central',
      nav: ['Dashboard', 'Ordens de serviço'],
      greeting: 'Bom dia, Leo',
      dateLine: '18 ordens de serviço abertas.',
      kpiLabel: 'Faturamento do mês',
      kpiValue: 'R$ 42.380',
      kpiBadge: '+12% vs. novembro',
      tokensLabel: 'GraxaAI — tokens',
      notify: 'Avisar por WhatsApp',
      schedule: 'Agendar',
      cancel: 'Cancelar',
    },
    winsBy: 'Conquista por',
    useFor: 'Use para',
    refuses: 'Recusa',
    languages: {
      glass: {
        name: 'Glass',
        tagline: 'Liquid Glass. Timeless Elegance.',
        intent: 'Material, transparência, profundidade: vidro líquido de verdade — superfícies translúcidas com blur e saturação de backdrop, hairline especular e highlight interno no topo, sombras suaves e profundas sobre um canvas com profundidade para refratar. Glass Restraint: sofisticação sem exagero Aero/Vista.',
        wins: 'impacto e qualidade percebida',
        use: 'SaaS premium e superfícies de vitrine',
        refuses: 'transparência total, efeito sem propósito, glow e profundidade decorativa — o único gradiente é a luz no próprio vidro',
      },
      fun: {
        name: 'Fun',
        tagline: 'Creativity. Identity. Expression.',
        intent: 'Personalidade e expressão, nunca infantil. Blocos quadrados, não fofura arredondada: cantos quase zero, bordas grossas, sombras duras deslocadas, cor protagonista. Pressionar afunda o bloco na própria sombra.',
        wins: 'emoção e memorabilidade',
        use: 'educação, consumo e comunidade',
        refuses: 'infantilizar fluxo crítico — tom direto para dinheiro, segurança e erro, em todo modo',
      },
      mdl: {
        name: 'MDL',
        tagline: 'Familiaridade e produtividade.',
        intent: 'Inspirado na linguagem atual do Material Design — superfícies tonais em camadas, state layers respondendo a hover e press, padrões familiares, densidade produtiva — com identidade própria do AETHER, nunca cópia. O usuário gasta zero esforço aprendendo a interface.',
        wins: 'costume e produtividade',
        use: 'ferramentas de produtividade e produtos próximos do Android',
        refuses: 'copiar componentes ou tokens do Material — familiaridade, não imitação',
      },
      minimal: {
        name: 'Minimal',
        tagline: 'Essencial e preciso.',
        intent: 'Monocromático, tipográfico, exato: fios, tipografia e espaço carregam tudo, sombra zero, decoração zero. O accent é preto ou branco; cor só carrega significado.',
        wins: 'maturidade e longevidade',
        use: 'produtos corporativos, editoriais e longevos',
        refuses: 'cor decorativa — e vazio que remove informação',
      },
    },
    modesTitle: 'Modos: direção de arte dentro da linguagem',
    modesLede: 'Modo não é quinta linguagem nem tema: redireciona forma, tipografia, superfície e movimento dentro de uma linguagem, sobre o mesmo contrato de componente. O Fun tem quatro modos expressivos; o Glass, duas intensidades do mesmo material. Escolha na toolbar com a linguagem ativa — os quadros abaixo estão todos vivos.',
    funModesLabel: 'Modos do Fun',
    glassModesLabel: 'Modos do Glass',
    funModes: {
      cartoon: 'Blocos de quadrinhos: traço mais grosso, display arredondada, press mais elástico.',
      editorial: 'Sistema de revista: tipografia serifada, superfícies chapadas, fios, navegação estilo índice.',
      geometric: 'Geometria afiada: blocos de raio zero, caixa alta com tracking largo, movimento preciso.',
      pop: 'Stickers pop barulhentos: cor chapada saturada, sombras duras coloridas, press mais saltitante.',
    },
    glassModes: {
      liquid: 'O padrão contido: blur 28, saturate ~2, superfícies translúcidas com sheen especular. Glass Restraint.',
      aero: 'Glassmorphism máximo, espírito Aero/Windows 7: transparência forte, blur 40, saturate 2.6, profundidade exagerada sobre wallpaper colorido.',
    },
    modeDemo: { title: 'Nova OS', badge: '4 modos, 1 Core', action: 'Agendar', cancel: 'Cancelar' },
    axesTitle: 'Eixos ortogonais: tema e densidade',
    axesLede: 'Linguagem, tema e densidade nunca se misturam. Toda linguagem tem dark e light com contraste provado em cada um; densidade só aperta o ritmo dos controles. Vire os dois abaixo na linguagem escolhida na toolbar — os componentes não mudam, só os atributos.',
    themeLabel: 'Tema',
    densityLabel: 'Densidade',
    dark: 'Escuro',
    light: 'Claro',
    comfortable: 'Confortável',
    compact: 'Compacta',
    axesCards: [
      ['Linguagem', 'data-aether-language="glass|fun|mdl|minimal" — a filosofia: geometria, material, tipografia, movimento, navegação. Uma por superfície.'],
      ['Modo', 'data-aether-mode — só dentro da sua linguagem: cartoon/editorial/geometric/pop no Fun, liquid/aero no Glass.'],
      ['Tema + densidade', 'data-aether-theme="dark|light" e data-aether-density="comfortable|compact" — ortogonais à linguagem, combináveis com as quatro.'],
    ],
    codeLabel: 'Um atributo por eixo',
    copy: 'Copiar',
    copied: 'Copiado',
  },
};

const prevent = (e) => e.preventDefault();
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** A mini-tela: markup idêntico em todo espécime. */
function MiniScreen({ c }) {
  const d = c.demo;
  return (
    <div className="aet-lang-screen">
      <aet-nav layout="topbar" label={d.brand}>
        <strong>{d.brand}</strong>
        {d.nav.map((item, i) => (
          <a key={item} href="#" onClick={prevent} aria-current={i === 0 ? 'page' : undefined}>{item}</a>
        ))}
        <aet-avatar initials="LC"></aet-avatar>
      </aet-nav>
      <div className="aet-lang-panel">
        <h4>{d.greeting}</h4>
        <p>{d.dateLine}</p>
      </div>
      <aet-card>
        <div className="aet-lang-kpi-label">{d.kpiLabel}</div>
        <div className="aet-lang-kpi-value">{d.kpiValue}</div>
        <aet-badge variant="success" dot>{d.kpiBadge}</aet-badge>
        <div className="aet-lang-progress">
          <aet-progress value="1840" max="5000" label={d.tokensLabel}></aet-progress>
        </div>
      </aet-card>
      <div className="aet-lang-row">
        <aet-button variant="primary">{d.schedule}</aet-button>
        <aet-button variant="secondary">{d.cancel}</aet-button>
        <aet-switch label={d.notify} checked></aet-switch>
      </div>
    </div>
  );
}

/** Contêiner-espécime: veste a linguagem; Glass ganha profundidade p/ refratar. */
function Specimen({ language, mode, theme, density, children, className = '' }) {
  return (
    <div
      className={`aet-lang-specimen ${className}`}
      data-aether-language={language}
      data-aether-mode={mode}
      data-aether-theme={theme}
      data-aether-density={density}
    >
      {language === 'glass' && (
        <>
          <div className="aet-lang-blob aet-lang-blob--accent" aria-hidden="true" />
          <div className="aet-lang-blob aet-lang-blob--info" aria-hidden="true" />
          <div className="aet-lang-blob aet-lang-blob--warning" aria-hidden="true" />
        </>
      )}
      {children}
    </div>
  );
}

function ModeSpecimen({ c, language, mode, theme, description }) {
  return (
    <article className="aet-lang-mode">
      <Specimen language={language} mode={mode} theme={theme} className="aet-lang-specimen--small">
        <div className="aet-lang-screen aet-lang-screen--small">
          <div className="aet-lang-row aet-lang-row--between">
            <h4>{c.modeDemo.title}</h4>
            <aet-badge variant="accent" dot>{c.modeDemo.badge}</aet-badge>
          </div>
          <div className="aet-lang-row">
            <aet-button variant="primary" size="sm">{c.modeDemo.action}</aet-button>
            <aet-button variant="secondary" size="sm">{c.modeDemo.cancel}</aet-button>
          </div>
        </div>
      </Specimen>
      <h3>{cap(mode)}</h3>
      <p>{description}</p>
      <code>{`data-aether-mode="${mode}"`}</code>
    </article>
  );
}

export default function Languages() {
  const globals = useGlobalsFromUrl();
  const c = COPY[globals.locale] ?? COPY.en;
  const [axisTheme, setAxisTheme] = useState(globals.theme);
  const [density, setDensity] = useState('comfortable');

  /* A toolbar manda no tema inicial do demo de eixos. */
  useEffect(() => { setAxisTheme(globals.theme); }, [globals.theme]);

  const modeFor = (lang) => (lang === 'fun' ? globals.mode
    : lang === 'glass' ? globals.glassMode : undefined);
  const axisMode = modeFor(globals.language);
  const axisAttrs = `data-aether-language="${globals.language}"`
    + (axisMode ? ` data-aether-mode="${axisMode}"` : '')
    + ` data-aether-theme="${axisTheme}" data-aether-density="${density}"`;

  return (
    <DocsPage globals={globals}>
      <Hero kicker={c.kicker} title={c.title} lede={c.lede} meta={c.meta} />

      <Section title={c.sameTitle} lede={c.sameLede}>
        <div className="aet-lang-grid">
          {LANGUAGES.map((lang) => {
            const info = c.languages[lang];
            const mode = modeFor(lang);
            return (
              <article key={lang} className="aet-lang-card">
                <Specimen language={lang} mode={mode} theme={globals.theme}>
                  <MiniScreen c={c} />
                </Specimen>
                <div className="aet-lang-card-body">
                  <h3>{info.name}</h3>
                  <p className="aet-lang-tagline">{info.tagline}</p>
                  <p>{info.intent}</p>
                  <ul className="aet-lang-facts">
                    <li><strong>{c.winsBy}:</strong> {info.wins}.</li>
                    <li><strong>{c.useFor}:</strong> {info.use}.</li>
                    <li><strong>{c.refuses}:</strong> {info.refuses}.</li>
                  </ul>
                  <code>
                    {`data-aether-language="${lang}"${mode ? ` data-aether-mode="${mode}"` : ''}`}
                  </code>
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section title={c.modesTitle} lede={c.modesLede}>
        <h3 className="aet-lang-subhead">{c.funModesLabel}</h3>
        <div className="aet-lang-modes">
          {FUN_MODES.map((m) => (
            <ModeSpecimen key={m} c={c} language="fun" mode={m} theme={globals.theme} description={c.funModes[m]} />
          ))}
        </div>
        <h3 className="aet-lang-subhead">{c.glassModesLabel}</h3>
        <div className="aet-lang-modes aet-lang-modes--glass">
          {GLASS_MODES.map((m) => (
            <ModeSpecimen key={m} c={c} language="glass" mode={m} theme={globals.theme} description={c.glassModes[m]} />
          ))}
        </div>
      </Section>

      <Section title={c.axesTitle} lede={c.axesLede}>
        <div className="aet-lang-axis-controls">
          <div className="aet-lang-axis-group" role="group" aria-label={c.themeLabel}>
            <span>{c.themeLabel}</span>
            <button type="button" aria-pressed={axisTheme === 'dark'} onClick={() => setAxisTheme('dark')}>{c.dark}</button>
            <button type="button" aria-pressed={axisTheme === 'light'} onClick={() => setAxisTheme('light')}>{c.light}</button>
          </div>
          <div className="aet-lang-axis-group" role="group" aria-label={c.densityLabel}>
            <span>{c.densityLabel}</span>
            <button type="button" aria-pressed={density === 'comfortable'} onClick={() => setDensity('comfortable')}>{c.comfortable}</button>
            <button type="button" aria-pressed={density === 'compact'} onClick={() => setDensity('compact')}>{c.compact}</button>
          </div>
        </div>
        <Specimen
          language={globals.language}
          mode={axisMode}
          theme={axisTheme}
          density={density}
          className="aet-lang-specimen--axis"
        >
          <MiniScreen c={c} />
        </Specimen>
        <p className="aet-lang-caption"><code>{axisAttrs}</code></p>
        <div className="aet-lang-axes-cards">
          {c.axesCards.map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <Code
          label={c.codeLabel}
          copyLabel={c.copy}
          copiedLabel={c.copied}
          code={`<html data-aether-language="fun"
      data-aether-mode="editorial"
      data-aether-theme="light"
      data-aether-density="compact">`}
        />
      </Section>
    </DocsPage>
  );
}
