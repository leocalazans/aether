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
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildCss, resolveTokenValue } from '../scripts/build-tokens.mjs';

const tokens = JSON.parse(
  readFileSync(new URL('../tokens/aether.tokens.json', import.meta.url), 'utf8'),
);
const css = readFileSync(new URL('../tokens/aether.css', import.meta.url), 'utf8');

const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const THEMES = ['dark', 'light'];

const SEMANTIC_TOKENS = {
  color: [
    'bg', 'surface', 'surface-raised', 'input-bg', 'border', 'border-strong',
    'text', 'text-muted', 'accent', 'accent-hover', 'accent-active', 'on-accent',
    'accent-soft', 'danger', 'danger-soft', 'on-danger', 'warning', 'warning-soft',
    'on-warning', 'success', 'success-soft', 'on-success', 'info', 'info-soft',
    'on-info', 'link', 'focus', 'overlay', 'disabled-bg', 'disabled-text',
  ],
  radius: ['sm', 'md', 'lg', 'pill'],
  shadow: ['sm', 'md', 'card'],
  border: ['width'],
  effect: ['blur', 'surface-opacity'],
  font: ['display'],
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
  // Modo sobrescreve o Fun; o que o modo não define é herdado do Fun.
  if (MODES.includes(scope) && tokens.mode[scope][theme].color?.[name]) {
    return resolveTokenValue(tokens, ['mode', scope, theme, 'color', name]);
  }
  const language = MODES.includes(scope) ? 'fun' : scope;
  return resolveTokenValue(tokens, ['language', language, theme, 'color', name]);
}

// --- WCAG 2.x relative luminance / contrast ratio ---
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
];

test('paridade: CSS commitado é exatamente o gerado a partir do JSON', () => {
  assert.equal(buildCss(tokens), css);
});

test('paridade: scripts/build-tokens.mjs --check passa', () => {
  const script = fileURLToPath(new URL('../scripts/build-tokens.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
});

for (const scope of [...LANGUAGES, ...MODES]) {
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

test('.aether-glass com fallback sólido, -webkit-backdrop-filter e media queries', () => {
  const glass = /\.aether-glass \{([^}]*)\}/.exec(css)?.[1] ?? '';
  const solid = glass.indexOf('background: var(--aet-color-surface);');
  const mixed = glass.indexOf('background: color-mix(');
  assert.ok(solid !== -1 && mixed !== -1 && solid < mixed,
    '.aether-glass precisa de background sólido antes do color-mix');
  assert.ok(glass.includes('-webkit-backdrop-filter: blur(var(--aet-effect-blur));'));
  assert.ok(glass.includes('backdrop-filter: blur(var(--aet-effect-blur));'));

  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  for (const duration of ['fast', 'normal', 'slow']) {
    assert.ok(css.includes(`--aet-duration-${duration}: 0ms;`),
      `prefers-reduced-motion não zera duration-${duration}`);
  }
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
          assert.ok(css.includes(`--aet-${group}-${name}:`),
            `variável ausente no CSS: --aet-${group}-${name}`);
        }
      }
    }
  }
  for (const [group, names] of Object.entries(BASE_TOKENS)) {
    for (const name of names) {
      assert.ok(tokens.base[group]?.[name]?.$value !== undefined,
        `ausente: base.${group}.${name}`);
      const varName = group === 'motion' ? `--aet-${name}` : `--aet-${group}-${name}`;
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

test('blur só no Glass (>= 12px); demais linguagens sem blur e superfície sólida', () => {
  for (const theme of THEMES) {
    const glassBlur = parseFloat(
      resolveTokenValue(tokens, ['language', 'glass', theme, 'effect', 'blur']));
    assert.ok(glassBlur >= 12, `glass/${theme} blur ${glassBlur}px < 12px`);
    assert.ok(parseFloat(resolveTokenValue(
      tokens, ['language', 'glass', theme, 'effect', 'surface-opacity'])) < 1);
    for (const language of ['fun', 'mdl', 'minimal']) {
      assert.equal(parseFloat(resolveTokenValue(
        tokens, ['language', language, theme, 'effect', 'blur'])), 0,
      `${language}/${theme} deveria ter blur 0`);
      assert.equal(parseFloat(resolveTokenValue(
        tokens, ['language', language, theme, 'effect', 'surface-opacity'])), 1,
      `${language}/${theme} deveria ter superfície sólida`);
    }
  }
});

test('modos do Fun sobrescrevem as mesmas chaves em dark e light', () => {
  const keys = (block) => Object.entries(block)
    .filter(([group]) => !group.startsWith('$'))
    .flatMap(([group, groupTokens]) => Object.keys(groupTokens)
      .filter((name) => !name.startsWith('$'))
      .map((name) => `${group}.${name}`))
    .sort();
  for (const mode of MODES) {
    assert.deepEqual(keys(tokens.mode[mode].light), keys(tokens.mode[mode].dark),
      `mode.${mode}: overrides dark/light divergem (vazaria tema no cascade)`);
    assert.ok(keys(tokens.mode[mode].dark).length > 0, `mode.${mode} sem overrides`);
  }
});

test('DTCG: todo token folha tem $value e $type; toda referência resolve', () => {
  const DTCG_TYPES = new Set([
    'color', 'dimension', 'fontFamily', 'fontWeight', 'duration',
    'cubicBezier', 'number', 'shadow',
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
