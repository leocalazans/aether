/**
 * tokens.test.mjs — contrato dos tokens AETHER.
 *
 * (a) paridade JSON -> CSS (regenerar e comparar + flag --check);
 * (b) contraste WCAG AA >= 4.5:1 nos pares de texto, em toda combinação
 *     linguagem x tema e modo do Fun x tema (modo herda o resto do Fun);
 * (c) presença de todos os seletores linguagem/modo/tema/densidade e dos
 *     43 aliases legados --aether-*;
 * (d) formato DTCG: todo token folha tem $value e $type, e toda referência
 *     "{global...}" resolve.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { buildCss, resolveTokenValue } from '../scripts/build-tokens.mjs';

const tokens = JSON.parse(
  readFileSync(new URL('../tokens/aether.tokens.json', import.meta.url), 'utf8'),
);
const css = readFileSync(new URL('../tokens/aether.css', import.meta.url), 'utf8');

const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];
const ALL_MODES = [...MODES, ...GLASS_MODES];
const THEMES = ['dark', 'light'];

const SEMANTIC_TOKENS = {
  color: [
    'bg', 'surface', 'surface-raised', 'surface-sunken', 'input-bg', 'border',
    'border-strong', 'surface-border', 'button-border',
    'text', 'text-muted', 'accent', 'accent-hover', 'accent-active', 'on-accent',
    'accent-soft', 'danger', 'danger-soft', 'on-danger', 'warning', 'warning-soft',
    'on-warning', 'success', 'success-soft', 'on-success', 'info', 'info-soft',
    'on-info', 'link', 'focus', 'overlay', 'disabled-bg', 'disabled-text',
    'state-hover', 'state-pressed', 'state-selected', 'specular',
    'nav-bg', 'nav-current-bg', 'nav-current-text', 'nav-hover-bg',
    'nav-indicator', 'nav-item-border-hover', 'nav-current-border',
    'tab-selected-bg', 'tab-selected-text',
  ],
  radius: ['sm', 'md', 'lg', 'pill', 'avatar', 'switch', 'tab'],
  shadow: ['sm', 'md', 'card', 'hover', 'pressed', 'focus', 'nav', 'nav-current', 'inset'],
  border: ['width', 'width-strong', 'focus-width', 'focus-offset'],
  effect: [
    'blur', 'saturate', 'brightness', 'surface-opacity', 'surface-raised-opacity',
    'input-opacity', 'nav-opacity', 'chrome-opacity',
    'highlight-opacity', 'highlight-hover-opacity',
  ],
  font: ['display', 'body'],
  type: [
    'display-weight', 'display-tracking', 'heading-weight', 'heading-tracking',
    'heading-scale', 'label-weight', 'label-tracking', 'label-transform',
    'button-weight', 'button-tracking', 'button-transform',
    'nav-weight', 'nav-tracking',
  ],
  motion: [
    'duration-fast', 'duration-normal', 'duration-slow', 'ease-out', 'ease-spring',
    'press-x', 'press-y', 'press-scale', 'hover-x', 'hover-y',
  ],
  layout: [
    'card-pad-x', 'card-pad-y', 'nav-pad', 'nav-gap', 'nav-item-height',
    'nav-item-pad-x', 'stack-gap', 'accent-bar-width', 'tab-indicator-height',
    'progress-height',
  ],
  nav: ['border-width', 'radius', 'item-radius', 'item-border-width', 'indicator-width'],
};

const BASE_TOKENS = {
  font: ['sans', 'mono'],
  size: ['xs', 'sm', 'md', 'lg', 'xl', 'display'],
  weight: ['normal', 'medium', 'semibold', 'bold'],
  leading: ['tight', 'normal'],
  tracking: ['wide'],
  space: ['1', '2', '3', '4', '6', '8', '12', '16'],
  motion: ['duration-fast', 'duration-normal', 'duration-slow', 'ease-out', 'ease-spring'],
  opacity: ['disabled'],
  z: ['dropdown', 'sticky', 'overlay', 'modal', 'toast'],
  breakpoint: ['sm', 'md', 'lg', 'xl'],
  control: ['height-sm', 'height-md', 'height-lg', 'padding-x', 'padding-y'],
};

/** Cor semântica resolvida (hex) de uma combinação linguagem/modo x tema. */
function semanticColor(scope, theme, name) {
  // Modo sobrescreve a sua linguagem (Fun ou Glass); o resto é herdado.
  if (ALL_MODES.includes(scope) && tokens.mode[scope][theme].color?.[name]) {
    return resolveTokenValue(tokens, ['mode', scope, theme, 'color', name]);
  }
  const language = MODES.includes(scope) ? 'fun'
    : GLASS_MODES.includes(scope) ? 'glass' : scope;
  return resolveTokenValue(tokens, ['language', language, theme, 'color', name]);
}

// --- WCAG 2.x relative luminance / contrast ratio ---
/** Cor CSS resolvida (hex ou rgba) -> [r, g, b, alpha] 0..255/0..1. */
function parseColor(css) {
  const hex = /^#([0-9a-f]{6})$/i.exec(css);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([0-9.]+)\)$/.exec(css);
  assert.ok(rgba, `cor não é hex nem rgba: ${css}`);
  return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Number(rgba[4])];
}

/** Compõe uma cor translúcida sobre um fundo opaco (state layer, vidro). */
function compositeOver(foregroundCss, backgroundCss) {
  const [r, g, b, a] = parseColor(foregroundCss);
  const [br, bg, bb] = parseColor(backgroundCss);
  const mix = (fg, bgc) => Math.round(fg * a + bgc * (1 - a));
  return `#${[mix(r, br), mix(g, bg), mix(b, bb)]
    .map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function luminance(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  assert.ok(match, `cor não é hex de 6 dígitos: ${hex}`);
  const channel = (value) => {
    const c = parseInt(value, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [0, 2, 4].map((i) => channel(match[1].slice(i, i + 2)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground, background) {
  const [lighter, darker] = [luminance(foreground), luminance(background)]
    .sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

// Pares obrigatórios do contrato + pares de uso real (hover/ativo, fundos
// suaves de badge/alerta, link e accent sobre surface, texto sobre raised/input).
const CONTRAST_PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['text-muted', 'bg'], ['text-muted', 'surface'],
  ['accent', 'bg'], ['on-accent', 'accent'], ['danger', 'bg'], ['success', 'bg'],
  ['warning', 'bg'], ['info', 'bg'], ['link', 'bg'], ['on-danger', 'danger'],
  ['on-success', 'success'], ['on-warning', 'warning'], ['on-info', 'info'],
  ['on-accent', 'accent-hover'], ['on-accent', 'accent-active'],
  ['accent', 'accent-soft'], ['danger', 'danger-soft'], ['warning', 'warning-soft'],
  ['success', 'success-soft'], ['info', 'info-soft'],
  ['accent', 'surface'], ['link', 'surface'],
  ['text', 'surface-raised'], ['text-muted', 'surface-raised'], ['text', 'input-bg'],
  ['text', 'surface-sunken'], ['text-muted', 'surface-sunken'],
];

// Pares com camada translúcida: [texto, véu, fundo sob o véu]. State layers
// e o item de navegação/aba atual (vidro, tonal ou transparente) precisam
// manter AA depois da composição — não basta a cor sólida passar.
const LAYERED_CONTRAST_PAIRS = [
  ['text', 'state-hover', 'surface'],
  ['text-muted', 'state-hover', 'surface'],
  ['text', 'state-pressed', 'surface'],
  ['text', 'state-selected', 'surface'],
  ['on-accent', 'state-hover', 'accent'],
  ['on-accent', 'state-pressed', 'accent-active'],
  ['nav-current-text', 'nav-current-bg', 'surface'],
  ['tab-selected-text', 'tab-selected-bg', 'bg'],
];

test('paridade: CSS commitado é exatamente o gerado a partir do JSON', () => {
  assert.equal(buildCss(tokens), css);
});

test('paridade: scripts/build-tokens.mjs --check passa', () => {
  const script = fileURLToPath(new URL('../scripts/build-tokens.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
});

for (const scope of [...LANGUAGES, ...ALL_MODES]) {
  for (const theme of THEMES) {
    test(`contraste AA >= 4.5:1 — ${scope} ${theme}`, () => {
      for (const [foreground, background] of CONTRAST_PAIRS) {
        const fg = semanticColor(scope, theme, foreground);
        const bg = semanticColor(scope, theme, background);
        const ratio = contrastRatio(fg, bg);
        assert.ok(
          ratio >= 4.5,
          `${scope}/${theme}: ${foreground} (${fg}) sobre ${background} (${bg}) `
            + `= ${ratio.toFixed(2)}:1, abaixo de 4.5:1`,
        );
      }
      for (const [foreground, veil, under] of LAYERED_CONTRAST_PAIRS) {
        const fg = semanticColor(scope, theme, foreground);
        const bg = compositeOver(
          semanticColor(scope, theme, veil),
          semanticColor(scope, theme, under),
        );
        const ratio = contrastRatio(fg, bg);
        assert.ok(
          ratio >= 4.5,
          `${scope}/${theme}: ${foreground} (${fg}) sobre ${veil} composto `
            + `sobre ${under} (${bg}) = ${ratio.toFixed(2)}:1, abaixo de 4.5:1`,
        );
      }
      // Menu: item atual composto sobre o fundo do próprio menu (que pode
      // ser transparente — aí quem está atrás é o bg da aplicação).
      const navBg = compositeOver(
        semanticColor(scope, theme, 'nav-bg'),
        semanticColor(scope, theme, 'bg'),
      );
      const navCurrentBg = compositeOver(
        semanticColor(scope, theme, 'nav-current-bg'), navBg);
      const navRatio = contrastRatio(
        semanticColor(scope, theme, 'nav-current-text'), navCurrentBg);
      assert.ok(navRatio >= 4.5,
        `${scope}/${theme}: nav-current-text sobre nav-current-bg/nav-bg `
          + `(${navCurrentBg}) = ${navRatio.toFixed(2)}:1, abaixo de 4.5:1`);
    });
  }
}

test('seletores de linguagem, modo, tema e densidade presentes no CSS', () => {
  const selectors = [':root {', '[data-aether-density="comfortable"]',
    '[data-aether-density="compact"]'];
  for (const language of LANGUAGES) {
    selectors.push(`[data-aether-language="${language}"] {`);
    selectors.push(`[data-aether-language="${language}"][data-aether-theme="light"] {`);
  }
  for (const mode of MODES) {
    selectors.push(`[data-aether-language="fun"][data-aether-mode="${mode}"] {`);
    selectors.push(
      `[data-aether-language="fun"][data-aether-mode="${mode}"][data-aether-theme="light"] {`,
    );
  }
  for (const mode of GLASS_MODES) {
    selectors.push(`[data-aether-language="glass"][data-aether-mode="${mode}"] {`);
    selectors.push(
      `[data-aether-language="glass"][data-aether-mode="${mode}"][data-aether-theme="light"] {`,
    );
  }
  for (const selector of selectors) {
    assert.ok(css.includes(selector), `seletor ausente no CSS: ${selector}`);
  }
});

test('aliases legados --aether-* (43) presentes e apontando para --aet-*', () => {
  assert.ok(css.includes(':root, [data-aether-language] {'),
    'bloco de aliases legados ausente');
  const legacy = [
    'color-bg', 'color-surface', 'color-surface-raised', 'color-border',
    'color-border-strong', 'color-text', 'color-text-muted', 'color-accent',
    'color-accent-contrast', 'color-danger', 'color-warning', 'color-success',
    'font-sans', 'font-mono', 'size-xs', 'size-sm', 'size-md', 'size-lg',
    'size-xl', 'size-display', 'leading-tight', 'leading-normal', 'tracking-wide',
    'space-1', 'space-2', 'space-3', 'space-4', 'space-6', 'space-8',
    'space-12', 'space-16', 'radius-sm', 'radius-md', 'radius-lg', 'radius-pill',
    'shadow-sm', 'shadow-md', 'blur-glass', 'opacity-glass-surface',
    'opacity-disabled', 'duration-fast', 'duration-normal', 'ease-out',
  ];
  assert.equal(legacy.length, 43);
  for (const name of legacy) {
    assert.match(css, new RegExp(`--aether-${name}: var\\(--aet-[a-z0-9-]+\\);`),
      `alias legado ausente ou sem apontar para --aet-*: --aether-${name}`);
  }
});

test('.aether-glass vidro líquido: fallback sólido, blur+saturate e media queries', () => {
  const glass = /\.aether-glass \{([^}]*)\}/.exec(css)?.[1] ?? '';
  const solid = glass.indexOf('background: var(--aet-color-surface);');
  const mixed = glass.indexOf('color-mix(in srgb, var(--aet-color-surface)');
  assert.ok(solid !== -1 && mixed !== -1 && solid < mixed,
    '.aether-glass precisa de background sólido antes das camadas translúcidas');
  assert.ok(glass.includes('var(--aet-color-specular)'),
    '.aether-glass precisa do sheen especular (gradiente da cor specular)');
  assert.ok(glass.includes('var(--aet-effect-highlight-opacity)'),
    '.aether-glass precisa da força do highlight vinda de token');
  assert.ok(glass.includes(
    '-webkit-backdrop-filter: blur(var(--aet-effect-blur)) saturate(var(--aet-effect-saturate)) brightness(var(--aet-effect-brightness));'));
  assert.ok(glass.includes(
    'backdrop-filter: blur(var(--aet-effect-blur)) saturate(var(--aet-effect-saturate)) brightness(var(--aet-effect-brightness));'));
  assert.ok(css.includes('.aether-glass:hover'),
    'vidro em hover precisa acender o especular (highlight-hover)');
  assert.ok(css.includes('var(--aet-effect-highlight-hover-opacity)'));
  assert.ok(glass.includes('box-shadow: var(--aet-shadow-card);'),
    '.aether-glass precisa da sombra especular do vidro (shadow-card)');
  // Fallback sólido no nível dos tokens: sem backdrop-filter, com
  // transparência reduzida e em forced-colors as opacidades voltam a 1.
  assert.ok(css.includes(
    '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))'));
  assert.ok(css.includes('@media (prefers-reduced-transparency: reduce)'));
  for (const name of ['surface-opacity', 'surface-raised-opacity', 'input-opacity',
    'nav-opacity', 'chrome-opacity']) {
    assert.ok(css.includes(`--aet-effect-${name}: 1;`),
      `fallback sólido não restaura --aet-effect-${name}`);
  }

  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  for (const duration of ['fast', 'normal', 'slow']) {
    assert.ok(css.includes(`--aet-duration-${duration}: 0ms;`),
      `prefers-reduced-motion não zera duration-${duration}`);
  }
  // Durações são por linguagem/modo: o reduced-motion precisa vencer os
  // blocos de linguagem também em subárvore, não só no :root.
  const reducedMotion = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.ok(reducedMotion.includes('[data-aether-language]'),
    'prefers-reduced-motion não cobre subárvores de linguagem');
  assert.ok(reducedMotion.includes('[data-aether-language="fun"][data-aether-mode]'),
    'prefers-reduced-motion não cobre os modos do Fun');
  assert.ok(css.includes('@media (forced-colors: active)'));
  assert.ok(css.includes('--aet-color-border: CanvasText;'));
  assert.ok(css.includes('--aet-color-focus: Highlight;'));
});

test('tokens semânticos obrigatórios em toda linguagem x tema; base e densidade completas', () => {
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      for (const [group, names] of Object.entries(SEMANTIC_TOKENS)) {
        for (const name of names) {
          const token = tokens.language[language][theme][group]?.[name];
          assert.ok(token && '$value' in token,
            `ausente: language.${language}.${theme}.${group}.${name}`);
          const varName = group === 'motion' && /^(duration|ease)-/.test(name)
            ? `--aet-${name}` : `--aet-${group}-${name}`;
          assert.ok(css.includes(`${varName}:`),
            `variável ausente no CSS: ${varName}`);
        }
      }
    }
  }
  for (const [group, names] of Object.entries(BASE_TOKENS)) {
    for (const name of names) {
      assert.ok(tokens.base[group]?.[name]?.$value !== undefined,
        `ausente: base.${group}.${name}`);
      const varName = group === 'motion' && /^(duration|ease)-/.test(name)
        ? `--aet-${name}` : `--aet-${group}-${name}`;
      assert.ok(css.includes(`${varName}:`), `variável ausente no CSS: ${varName}`);
    }
  }
  for (const density of ['comfortable', 'compact']) {
    for (const name of BASE_TOKENS.control) {
      assert.ok(tokens.density[density]?.control?.[name]?.$value !== undefined,
        `ausente: density.${density}.control.${name}`);
    }
  }
  // Densidade compacta é de fato menor que a confortável.
  const px = (path) => parseFloat(resolveTokenValue(tokens, path));
  assert.ok(px(['density', 'compact', 'control', 'height-md'])
    < px(['density', 'comfortable', 'control', 'height-md']));
});

test('vidro líquido só no Glass: blur+saturate e superfícies translúcidas; demais sólidos', () => {
  const effect = (language, theme, name) => parseFloat(
    resolveTokenValue(tokens, ['language', language, theme, 'effect', name]));
  const opacities = ['surface-opacity', 'surface-raised-opacity', 'input-opacity'];
  for (const theme of THEMES) {
    assert.ok(effect('glass', theme, 'blur') >= 24,
      `glass/${theme} blur ${effect('glass', theme, 'blur')}px < 24px (vidro, não card translúcido)`);
    assert.ok(effect('glass', theme, 'saturate') >= 1.8,
      `glass/${theme} saturate deveria ser >= 1.8 (refração simulada)`);
    assert.ok(effect('glass', theme, 'brightness') > 1,
      `glass/${theme} brightness deveria clarear o backdrop (> 1)`);
    assert.ok(effect('glass', theme, 'highlight-opacity') > 0,
      `glass/${theme} sem sheen especular (highlight-opacity 0)`);
    assert.ok(effect('glass', theme, 'highlight-hover-opacity')
      > effect('glass', theme, 'highlight-opacity'),
      `glass/${theme} especular deveria acender em hover`);
    for (const name of opacities) {
      assert.ok(effect('glass', theme, name) < 1,
        `glass/${theme} ${name} deveria ser translúcida (< 1)`);
    }
    // Rim especular completo: highlight inset no topo, fio lateral e
    // sombra inset embaixo (3 camadas inset) + externa profunda em camadas.
    const card = resolveTokenValue(tokens, ['language', 'glass', theme, 'shadow', 'card']);
    assert.ok((card.match(/inset/g)?.length ?? 0) >= 3,
      `glass/${theme} shadow-card deveria ter rim especular (topo/lateral/base): ${card}`);
    assert.ok(card.includes('rgba(255, 255, 255'),
      `glass/${theme} shadow-card sem highlight especular claro: ${card}`);
    for (const language of ['fun', 'mdl', 'minimal']) {
      assert.equal(effect(language, theme, 'blur'), 0,
        `${language}/${theme} deveria ter blur 0`);
      assert.equal(effect(language, theme, 'saturate'), 1,
        `${language}/${theme} deveria ter saturate neutro (1)`);
      assert.equal(effect(language, theme, 'brightness'), 1,
        `${language}/${theme} deveria ter brightness neutro (1)`);
      assert.equal(effect(language, theme, 'highlight-opacity'), 0,
        `${language}/${theme} não deveria ter sheen especular`);
      for (const name of [...opacities, 'nav-opacity', 'chrome-opacity']) {
        assert.equal(effect(language, theme, name), 1,
          `${language}/${theme} ${name} deveria ser sólida (1)`);
      }
    }
  }
  // Hairline clara translúcida no dark.
  assert.equal(resolveTokenValue(tokens, ['language', 'glass', 'dark', 'color', 'border']),
    'rgba(255, 255, 255, 0.16)');
});

test('Fun quadrado: raios sm/md/lg pequenos em fun e modos; pill 999 só p/ badge/switch/avatar', () => {
  const radius = (scope, theme, name) => parseFloat(resolveTokenValue(
    tokens,
    ALL_MODES.includes(scope)
      ? ['mode', scope, theme, 'radius', name]
      : ['language', scope, theme, 'radius', name],
  ));
  const expected = {
    fun: [2, 4, 6], cartoon: [4, 6, 8], pop: [2, 4, 6],
    editorial: [0, 2, 4], geometric: [0, 0, 2],
  };
  for (const [scope, [sm, md, lg]] of Object.entries(expected)) {
    for (const theme of THEMES) {
      assert.deepEqual(
        [radius(scope, theme, 'sm'), radius(scope, theme, 'md'), radius(scope, theme, 'lg')],
        [sm, md, lg],
        `${scope}/${theme} deveria ser quadrado (${sm}/${md}/${lg})`);
      assert.equal(radius(scope, theme, 'pill'), 999,
        `${scope}/${theme} pill deveria ser 999 (badge/switch/avatar)`);
    }
  }
  // radius-pill só em círculos naturais (radio, spinner/dots/marcadores,
  // dia do calendário, thumb do slider, overflow de avatares) e chip
  // (família do badge). Badge/avatar/switch têm token de geometria próprio
  // por linguagem desde a 1.3 — pill neles é regressão.
  const allowed = new Set([
    'aet-radio.js', 'aet-button.js', 'aet-progress.js', 'aet-skeleton.js',
    'aet-avatar-group.js', 'aet-calendar.js', 'aet-carousel.js',
    'aet-chip.js', 'aet-icon-button.js', 'aet-slider.js', 'aet-spinner.js',
    'aet-stepper.js', 'aet-timeline.js',
    'aet-image.js', // radius="pill" é opt-in explícito do consumidor
    'aet-kanban.js', // contador WIP (família badge) + indicador de inserção
    'aet-scroll-area.js', // thumb da scrollbar
    'aet-split-pane.js', // grip do divisor
    'aet-password-field.js', // segmentos do medidor (família progress)
    'aet-transfer-list.js', // contador (família badge)
    'aet-tour.js', // barra de progresso do tour
    'aet-video-player.js', // play circular + trilha/thumb do seek
    'aet-audio-player.js', // play circular + trilha/thumb do seek
    'aet-gantt.js', // chip de hoje + barra (família progress)
    'aet-org-chart.js', // botão circular de colapsar
  ]);
  const dir = new URL('../src/components/', import.meta.url);
  for (const file of readdirSync(dir)) {
    const source = readFileSync(new URL(file, dir), 'utf8');
    if (source.includes('--aet-radius-pill')) {
      assert.ok(allowed.has(file),
        `${file} usa radius-pill fora dos círculos naturais (radio/spinner)`);
    }
  }
  const componentsCss = readFileSync(new URL('../src/components.css', import.meta.url), 'utf8');
  assert.ok(!componentsCss.includes('--aet-radius-pill'),
    'components.css não deveria usar radius-pill');
});

test('modos (Fun e Glass) sobrescrevem as mesmas chaves em dark e light', () => {
  const keys = (block) => Object.entries(block)
    .filter(([group]) => !group.startsWith('$'))
    .flatMap(([group, groupTokens]) => Object.keys(groupTokens)
      .filter((name) => !name.startsWith('$'))
      .map((name) => `${group}.${name}`))
    .sort();
  for (const mode of ALL_MODES) {
    assert.deepEqual(keys(tokens.mode[mode].light), keys(tokens.mode[mode].dark),
      `mode.${mode}: overrides dark/light divergem (vazaria tema no cascade)`);
    assert.ok(keys(tokens.mode[mode].dark).length > 0, `mode.${mode} sem overrides`);
  }
});

test('DTCG: todo token folha tem $value e $type; toda referência resolve', () => {
  const DTCG_TYPES = new Set([
    'color', 'dimension', 'fontFamily', 'fontWeight', 'duration',
    'cubicBezier', 'number', 'shadow',
    // Extensão documentada: caixa tipográfica (text-transform) não tem
    // tipo DTCG; 'string' carrega 'uppercase'/'none' dos tokens type.*.
    'string',
  ]);
  let tokenCount = 0;
  const references = [];
  const collectReferences = (value) => {
    if (typeof value === 'string') {
      const match = /^\{([^{}]+)\}$/.exec(value.trim());
      if (match) references.push(match[1].trim());
    } else if (Array.isArray(value)) {
      value.forEach(collectReferences);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(collectReferences);
    }
  };
  const walk = (node, path) => {
    if (!node || typeof node !== 'object') return;
    if ('$value' in node) {
      tokenCount += 1;
      assert.equal(typeof node.$type, 'string', `${path.join('.')}: sem $type`);
      assert.ok(DTCG_TYPES.has(node.$type),
        `${path.join('.')}: $type fora do DTCG: ${node.$type}`);
      assert.equal(typeof node.$description, 'string',
        `${path.join('.')}: sem $description`);
      collectReferences(node.$value);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (!key.startsWith('$')) walk(child, [...path, key]);
    }
  };
  walk(tokens, []);
  assert.ok(tokenCount > 0, 'nenhum token encontrado');
  for (const reference of references) {
    // resolveTokenValue lança se a referência não existir ou for circular.
    resolveTokenValue(tokens, reference.split('.'));
  }
});

/** Token bruto de um escopo (linguagem ou modo, com herança do Fun). */
function scopedToken(scope, theme, group, name) {
  if (ALL_MODES.includes(scope) && tokens.mode[scope][theme][group]?.[name]) {
    return tokens.mode[scope][theme][group][name];
  }
  const language = MODES.includes(scope) ? 'fun'
    : GLASS_MODES.includes(scope) ? 'glass' : scope;
  return tokens.language[language][theme][group][name];
}

function scopedCss(scope, theme, group, name) {
  if (ALL_MODES.includes(scope) && tokens.mode[scope][theme][group]?.[name]) {
    return resolveTokenValue(tokens, ['mode', scope, theme, group, name]);
  }
  const language = MODES.includes(scope) ? 'fun'
    : GLASS_MODES.includes(scope) ? 'glass' : scope;
  return resolveTokenValue(tokens, ['language', language, theme, group, name]);
}

test('cada linguagem é um sistema, não uma máscara: sistemas diferem em profundidade', () => {
  // Geometria, borda, elevação, tipografia, motion, ritmo e navegação:
  // qualquer par de linguagens precisa diferir na maioria dos eixos.
  const axes = [
    ['radius', 'lg'], ['radius', 'avatar'], ['border', 'width'],
    ['shadow', 'card'], ['shadow', 'nav'], ['effect', 'blur'],
    ['type', 'button-weight'], ['type', 'button-transform'],
    ['type', 'label-tracking'], ['type', 'display-tracking'],
    ['motion', 'duration-normal'], ['motion', 'ease-spring'],
    ['motion', 'press-x'], ['layout', 'card-pad-x'],
    ['layout', 'nav-item-height'], ['nav', 'item-radius'],
    ['nav', 'indicator-width'], ['color', 'nav-current-bg'],
  ];
  for (let i = 0; i < LANGUAGES.length; i += 1) {
    for (let j = i + 1; j < LANGUAGES.length; j += 1) {
      const [a, b] = [LANGUAGES[i], LANGUAGES[j]];
      const diffs = axes.filter(([group, name]) => (
        scopedCss(a, 'dark', group, name) !== scopedCss(b, 'dark', group, name)
      ));
      assert.ok(diffs.length >= 8,
        `${a} × ${b} diferem em só ${diffs.length}/${axes.length} eixos de sistema `
          + `(${diffs.map(([g, n]) => `${g}.${n}`).join(', ')}) — máscara superficial`);
    }
  }
});

test('menu por linguagem: sem barra lateral genérica; cada uma marca o atual do seu jeito', () => {
  const indicator = (scope, theme) => parseFloat(scopedCss(scope, theme, 'nav', 'indicator-width'));
  for (const theme of THEMES) {
    // Glass/Fun/MDL marcam por fundo (pílula de vidro, bloco, tonal):
    // indicador lateral zero. Minimal/Editorial marcam por fio de 2px.
    for (const scope of ['glass', 'fun', 'mdl', 'cartoon', 'geometric', 'pop']) {
      assert.equal(indicator(scope, theme), 0,
        `${scope}/${theme} não deveria ter barra lateral no menu`);
    }
    for (const scope of ['minimal', 'editorial']) {
      assert.equal(indicator(scope, theme), 2,
        `${scope}/${theme} deveria marcar o atual com fio de 2px`);
    }
    // Caixa do menu: Glass/Fun têm contêiner; MDL tonal sem borda;
    // Minimal sem caixa (borda 0, padding 0, fundo transparente).
    assert.ok(parseFloat(scopedCss('glass', theme, 'nav', 'border-width')) > 0);
    assert.ok(parseFloat(scopedCss('fun', theme, 'nav', 'border-width')) >= 2.5,
      'menu do Fun deveria ser bloco de traço grosso');
    assert.equal(parseFloat(scopedCss('mdl', theme, 'nav', 'border-width')), 0);
    assert.equal(parseFloat(scopedCss('minimal', theme, 'nav', 'border-width')), 0);
    assert.equal(parseFloat(scopedCss('minimal', theme, 'layout', 'nav-pad')), 0);
    assert.equal(scopedCss('minimal', theme, 'color', 'nav-bg'), 'rgba(0, 0, 0, 0)');
    // Item: cápsula no Glass/MDL, bloco no Fun, reto no Minimal.
    assert.equal(parseFloat(scopedCss('glass', theme, 'nav', 'item-radius')), 999);
    assert.equal(parseFloat(scopedCss('mdl', theme, 'nav', 'item-radius')), 999);
    assert.ok(parseFloat(scopedCss('fun', theme, 'nav', 'item-radius')) <= 6);
    assert.equal(parseFloat(scopedCss('minimal', theme, 'nav', 'item-radius')), 0);
  }
  const componentsCss = readFileSync(
    new URL('../src/components.css', import.meta.url), 'utf8');
  assert.ok(!componentsCss.includes('calc(var(--aet-border-width) * 3)'),
    'components.css voltou à barra lateral genérica (border-width × 3)');
  assert.ok(componentsCss.includes('var(--aet-nav-indicator-width)'),
    'menu não consome o token de indicador por linguagem');
  assert.ok(componentsCss.includes('var(--aet-shadow-nav-current)'),
    'item atual não consome a sombra da linguagem');
});

test('assinaturas: Fun sombra dura que colapsa, Minimal zero sombra, MDL state layer sem bounce', () => {
  const shadowLayers = (scope, theme, name) => {
    const value = scopedToken(scope, theme, 'shadow', name).$value;
    return Array.isArray(value) ? value : [value];
  };
  for (const theme of THEMES) {
    // Fun e modos de bloco: toda sombra é offset duro (blur 0).
    for (const scope of ['fun', 'cartoon', 'geometric', 'pop']) {
      for (const name of ['sm', 'md', 'card', 'hover', 'pressed', 'nav', 'nav-current']) {
        for (const layer of shadowLayers(scope, theme, name)) {
          assert.equal(layer.blur.value, 0,
            `${scope}/${theme} shadow.${name} deveria ser dura (blur 0)`);
        }
      }
      // Press afunda na sombra: deslocamento positivo e sombra menor.
      assert.ok(parseFloat(scopedCss(scope, theme, 'motion', 'press-x')) >= 3,
        `${scope}/${theme} press deveria afundar o bloco`);
      const smOffset = shadowLayers(scope, theme, 'sm')[0].offsetX.value;
      const pressedOffset = shadowLayers(scope, theme, 'pressed')[0].offsetX.value;
      assert.ok(pressedOffset < smOffset,
        `${scope}/${theme} sombra pressed deveria colapsar (${pressedOffset} !< ${smOffset})`);
    }
    // Minimal: zero sombra em tudo, zero lift, zero press.
    for (const name of ['sm', 'md', 'card', 'hover', 'pressed', 'focus', 'nav', 'nav-current', 'inset']) {
      assert.equal(scopedCss('minimal', theme, 'shadow', name), '0px 0px 0px 0px rgba(0, 0, 0, 0)',
        `minimal/${theme} shadow.${name} deveria ser nenhuma`);
    }
    assert.equal(parseFloat(scopedCss('minimal', theme, 'motion', 'hover-y')), 0);
    assert.equal(parseFloat(scopedCss('minimal', theme, 'motion', 'press-x')), 0);
    assert.equal(parseFloat(scopedCss('minimal', theme, 'motion', 'press-scale')), 1);
    // Glass comprime no press e levanta no hover; Fun translada sem escalar.
    assert.ok(parseFloat(scopedCss('glass', theme, 'motion', 'press-scale')) < 1);
    assert.ok(parseFloat(scopedCss('glass', theme, 'motion', 'hover-y')) < 0);
    assert.equal(parseFloat(scopedCss('fun', theme, 'motion', 'press-scale')), 1);
    // MDL: state layer translúcido de verdade e curva sem overshoot.
    const stateHover = parseColor(scopedCss('mdl', theme, 'color', 'state-hover'));
    assert.ok(stateHover[3] >= 0.04 && stateHover[3] <= 0.16,
      `mdl/${theme} state-hover alpha ${stateHover[3]} fora da faixa de state layer`);
    const spring = scopedToken('mdl', theme, 'motion', 'ease-spring').$value;
    assert.ok(spring[1] <= 1 && spring[3] <= 1,
      `mdl/${theme} não deveria ter bounce (ease-spring ${spring})`);
    const funSpring = scopedToken('fun', theme, 'motion', 'ease-spring').$value;
    assert.ok(funSpring[1] > 1.4,
      `fun/${theme} deveria ter spring elástico contido (${funSpring})`);
  }
});

test('orçamento de movimento e tipografia por linguagem/modo', () => {
  for (const scope of [...LANGUAGES, ...ALL_MODES]) {
    for (const theme of THEMES) {
      const fast = parseFloat(scopedCss(scope, theme, 'motion', 'duration-fast'));
      const normal = parseFloat(scopedCss(scope, theme, 'motion', 'duration-normal'));
      const slow = parseFloat(scopedCss(scope, theme, 'motion', 'duration-slow'));
      assert.ok(fast >= 120 && fast <= 200,
        `${scope}/${theme} duration-fast ${fast}ms fora de 120–200ms`);
      assert.ok(normal > fast && normal <= 280,
        `${scope}/${theme} duration-normal ${normal}ms fora do orçamento`);
      assert.ok(slow >= normal && slow <= 320,
        `${scope}/${theme} duration-slow ${slow}ms acima de 320ms`);
    }
  }
  // Caixa e tracking são identidade: Fun grita em caixa alta, MDL/Minimal
  // falam normal, Minimal/Editorial espaçam o eyebrow.
  assert.equal(scopedCss('fun', 'dark', 'type', 'button-transform'), 'uppercase');
  assert.equal(scopedCss('mdl', 'dark', 'type', 'button-transform'), 'none');
  assert.equal(scopedCss('minimal', 'dark', 'type', 'button-transform'), 'none');
  assert.ok(parseFloat(scopedCss('minimal', 'dark', 'type', 'label-tracking'))
    > parseFloat(scopedCss('mdl', 'dark', 'type', 'label-tracking')));
  assert.ok(parseFloat(scopedCss('editorial', 'dark', 'type', 'label-tracking')) >= 0.14);
  assert.ok(parseFloat(scopedCss('geometric', 'dark', 'type', 'button-tracking')) >= 0.1);
  assert.equal(scopedCss('cartoon', 'dark', 'type', 'button-transform'), 'none');
});

test('Glass aero é mais agressivo que liquid (transparência, blur, saturação, reflexo)', () => {
  for (const theme of THEMES) {
    const eff = (scope, name) => parseFloat(scopedCss(scope, theme, 'effect', name));
    assert.ok(eff('aero', 'surface-opacity') < eff('liquid', 'surface-opacity'),
      `${theme}: aero deveria ser mais transparente que liquid`);
    assert.ok(eff('aero', 'blur') > eff('liquid', 'blur'), `${theme}: aero blur maior`);
    assert.ok(eff('aero', 'saturate') > eff('liquid', 'saturate'),
      `${theme}: aero saturação maior`);
    assert.ok(eff('aero', 'highlight-opacity') > eff('liquid', 'highlight-opacity'),
      `${theme}: aero reflexo especular mais intenso`);
    assert.ok(eff('aero', 'highlight-hover-opacity') > eff('liquid', 'highlight-hover-opacity'));
    // Liquid é o Glass padrão aprovado: mesmos efeitos da linguagem base.
    assert.equal(eff('liquid', 'blur'), parseFloat(scopedCss('glass', theme, 'effect', 'blur')));
    assert.equal(eff('liquid', 'surface-opacity'),
      parseFloat(scopedCss('glass', theme, 'effect', 'surface-opacity')));
  }
});
