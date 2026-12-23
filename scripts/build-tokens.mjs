#!/usr/bin/env node
/**
 * build-tokens.mjs — gera tokens/aether.css a partir de tokens/aether.tokens.json.
 *
 * Node puro, sem dependências. Uso:
 *   node scripts/build-tokens.mjs           escreve tokens/aether.css
 *   node scripts/build-tokens.mjs --check   falha (exit 1) se o CSS divergir do JSON
 *
 * O JSON é a fonte da verdade (DTCG): primitivos em `global`, base compartilhada
 * em `base`, semânticos em `language.<linguagem>.<tema>`, overrides do Fun em
 * `mode.<modo>.<tema>` e `density.<densidade>`. Referências DTCG
 * ("{global.color.mint-325}") são resolvidas aqui, inclusive dentro de sombras.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
export const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
export const GLASS_MODES = ['liquid', 'aero'];
export const THEMES = ['dark', 'light'];

const COLOR_TOKENS = [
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
];

/** Grupos semânticos por linguagem×tema, na ordem de emissão. */
/**
 * Cada linguagem é um sistema completo, não uma máscara de cor: geometria
 * (radius), elevação/material (shadow+effect), borda/foco, tipografia
 * (font+type), assinatura de movimento (motion), ritmo (layout) e
 * tratamento de navegação (nav) são tokens semânticos por linguagem×tema
 * (e por modo do Fun). Componente consome o papel; a linguagem decide o valor.
 */
const SEMANTIC_GROUPS = [
  ['color', COLOR_TOKENS],
  ['radius', ['sm', 'md', 'lg', 'pill', 'avatar', 'switch', 'tab']],
  ['shadow', ['sm', 'md', 'card', 'hover', 'pressed', 'focus', 'nav', 'nav-current', 'inset']],
  ['border', ['width', 'width-strong', 'focus-width', 'focus-offset']],
  ['effect', [
    'blur', 'saturate', 'brightness', 'surface-opacity', 'surface-raised-opacity',
    'input-opacity', 'nav-opacity', 'chrome-opacity', 'accent-opacity',
    'highlight-opacity', 'highlight-hover-opacity',
  ]],
  ['font', ['display', 'body']],
  ['type', [
    'display-weight', 'display-tracking', 'heading-weight', 'heading-tracking',
    'heading-scale', 'label-weight', 'label-tracking', 'label-transform',
    'button-weight', 'button-tracking', 'button-transform',
    'nav-weight', 'nav-tracking',
  ]],
  ['motion', [
    'duration-fast', 'duration-normal', 'duration-slow', 'ease-out', 'ease-spring',
    'press-x', 'press-y', 'press-scale', 'hover-x', 'hover-y',
  ]],
  ['layout', [
    'card-pad-x', 'card-pad-y', 'nav-pad', 'nav-gap', 'nav-item-height',
    'nav-item-pad-x', 'stack-gap', 'accent-bar-width', 'tab-indicator-height',
    'progress-height',
  ]],
  ['nav', ['border-width', 'radius', 'item-radius', 'item-border-width', 'indicator-width']],
];

/** Grupos da base compartilhada, na ordem de emissão. */
const BASE_GROUPS = [
  ['font', ['sans', 'mono']],
  ['size', ['xs', 'sm', 'md', 'lg', 'xl', 'display']],
  ['weight', ['normal', 'medium', 'semibold', 'bold']],
  ['leading', ['tight', 'normal']],
  ['tracking', ['wide']],
  ['space', ['1', '2', '3', '4', '6', '8', '12', '16']],
  ['motion', ['duration-fast', 'duration-normal', 'duration-slow', 'ease-out', 'ease-spring']],
  ['opacity', ['disabled']],
  ['z', ['dropdown', 'sticky', 'overlay', 'modal', 'toast']],
  ['breakpoint', ['sm', 'md', 'lg', 'xl']],
  ['control', ['height-sm', 'height-md', 'height-lg', 'padding-x', 'padding-y']],
];

const CONTROL_TOKENS = ['height-sm', 'height-md', 'height-lg', 'padding-x', 'padding-y'];

/**
 * Aliases legados da Fase 1 (43 tokens `--aether-*`) apontando para os novos
 * `--aet-*`, para templates antigos continuarem funcionando sem migração.
 */
const LEGACY_ALIASES = [
  ['--aether-color-bg', '--aet-color-bg'],
  ['--aether-color-surface', '--aet-color-surface'],
  ['--aether-color-surface-raised', '--aet-color-surface-raised'],
  ['--aether-color-border', '--aet-color-border'],
  ['--aether-color-border-strong', '--aet-color-border-strong'],
  ['--aether-color-text', '--aet-color-text'],
  ['--aether-color-text-muted', '--aet-color-text-muted'],
  ['--aether-color-accent', '--aet-color-accent'],
  ['--aether-color-accent-contrast', '--aet-color-on-accent'],
  ['--aether-color-danger', '--aet-color-danger'],
  ['--aether-color-warning', '--aet-color-warning'],
  ['--aether-color-success', '--aet-color-success'],
  ['--aether-font-sans', '--aet-font-sans'],
  ['--aether-font-mono', '--aet-font-mono'],
  ['--aether-size-xs', '--aet-size-xs'],
  ['--aether-size-sm', '--aet-size-sm'],
  ['--aether-size-md', '--aet-size-md'],
  ['--aether-size-lg', '--aet-size-lg'],
  ['--aether-size-xl', '--aet-size-xl'],
  ['--aether-size-display', '--aet-size-display'],
  ['--aether-leading-tight', '--aet-leading-tight'],
  ['--aether-leading-normal', '--aet-leading-normal'],
  ['--aether-tracking-wide', '--aet-tracking-wide'],
  ['--aether-space-1', '--aet-space-1'],
  ['--aether-space-2', '--aet-space-2'],
  ['--aether-space-3', '--aet-space-3'],
  ['--aether-space-4', '--aet-space-4'],
  ['--aether-space-6', '--aet-space-6'],
  ['--aether-space-8', '--aet-space-8'],
  ['--aether-space-12', '--aet-space-12'],
  ['--aether-space-16', '--aet-space-16'],
  ['--aether-radius-sm', '--aet-radius-sm'],
  ['--aether-radius-md', '--aet-radius-md'],
  ['--aether-radius-lg', '--aet-radius-lg'],
  ['--aether-radius-pill', '--aet-radius-pill'],
  ['--aether-shadow-sm', '--aet-shadow-sm'],
  ['--aether-shadow-md', '--aet-shadow-md'],
  ['--aether-blur-glass', '--aet-effect-blur'],
  ['--aether-opacity-glass-surface', '--aet-effect-surface-opacity'],
  ['--aether-opacity-disabled', '--aet-opacity-disabled'],
  ['--aether-duration-fast', '--aet-duration-fast'],
  ['--aether-duration-normal', '--aet-duration-normal'],
  ['--aether-ease-out', '--aet-ease-out'],
];

const ALIAS_RE = /^\{([^{}]+)\}$/;
const GENERIC_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', '-apple-system',
]);

function lookup(tokens, path) {
  let node = tokens;
  for (const key of path) {
    if (node == null || typeof node !== 'object' || !(key in node)) return undefined;
    node = node[key];
  }
  return node;
}

/** Resolve referências DTCG ("{global.color.x}") recursivamente. */
function resolveValue(tokens, value, seen = new Set()) {
  if (typeof value === 'string') {
    const match = ALIAS_RE.exec(value.trim());
    if (!match) return value;
    const ref = match[1].trim();
    if (seen.has(ref)) throw new Error(`Referência circular de token: {${ref}}`);
    const target = lookup(tokens, ref.split('.'));
    if (!target || typeof target !== 'object' || !('$value' in target)) {
      throw new Error(`Referência de token não resolvida: {${ref}}`);
    }
    return resolveValue(tokens, target.$value, new Set([...seen, ref]));
  }
  if (Array.isArray(value)) return value.map((item) => resolveValue(tokens, item, seen));
  if (value && typeof value === 'object') {
    // Objetos de valor DTCG (cor/dimensão) não contêm referências; sombras sim
    // (a cor de cada camada), por isso a recursão é genérica.
    if ('colorSpace' in value || ('value' in value && 'unit' in value)) return value;
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveValue(tokens, item, seen)]),
    );
  }
  return value;
}

function formatColor(value) {
  if (typeof value === 'string') return value;
  const { components, alpha, hex } = value;
  if (alpha != null && alpha < 1) {
    const [r, g, b] = components.map((c) => Math.round(c * 255));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (hex) return hex;
  const [r, g, b] = components.map((c) => Math.round(c * 255));
  return `rgb(${r}, ${g}, ${b})`;
}

function formatDimension(value) {
  if (typeof value === 'string') return value; // ex.: clamp() do size-display
  if (typeof value === 'number') return String(value);
  return `${value.value}${value.unit}`;
}

function formatShadowLayer(layer) {
  const parts = [
    formatDimension(layer.offsetX),
    formatDimension(layer.offsetY),
    formatDimension(layer.blur),
    formatDimension(layer.spread),
    formatColor(layer.color),
  ];
  return `${layer.inset ? 'inset ' : ''}${parts.join(' ')}`;
}

function formatFontFamily(value) {
  const families = Array.isArray(value) ? value : [value];
  return families
    .map((name) => (GENERIC_FAMILIES.has(name) || !/[\s]/.test(name) ? name : `"${name}"`))
    .join(', ');
}

/** Formata o $value (já resolvido) de um token como valor CSS. */
function formatValue(token, resolved) {
  switch (token.$type) {
    case 'color':
      return formatColor(resolved);
    case 'dimension':
    case 'duration':
      return formatDimension(resolved);
    case 'fontFamily':
      return formatFontFamily(resolved);
    case 'cubicBezier':
      return `cubic-bezier(${resolved.join(', ')})`;
    case 'shadow':
      return (Array.isArray(resolved) ? resolved : [resolved]).map(formatShadowLayer).join(', ');
    default:
      return String(resolved);
  }
}

/**
 * Valor CSS final do token em `path` (ex.: ['language','glass','dark','color','bg']),
 * com referências resolvidas. Lança se o token não existir.
 */
export function resolveTokenValue(tokens, path) {
  const token = lookup(tokens, path);
  if (!token || typeof token !== 'object' || !('$value' in token)) {
    throw new Error(`Token não encontrado: ${path.join('.')}`);
  }
  return formatValue(token, resolveValue(tokens, token.$value));
}

/**
 * Declarações [nome, valor] de um bloco de tokens (base, linguagem, modo ou
 * densidade), seguindo a ordem canônica dos grupos. Com `required`, token
 * obrigatório ausente é erro; sem, emite só o que existe (overrides de modo).
 * Tokens fora da ordem canônica são emitidos ao final do grupo, na ordem do JSON.
 */
function declarations(tokens, blockPath, groups, { required = true } = {}) {
  const block = lookup(tokens, blockPath);
  if (!block) throw new Error(`Bloco de tokens não encontrado: ${blockPath.join('.')}`);
  const out = [];
  const missing = [];
  const emit = (group, name) => {
    const token = block[group]?.[name];
    if (!token || !('$value' in token)) {
      if (required) missing.push([...blockPath, group, name].join('.'));
      return;
    }
    // duration-*/ease-* mantêm o nome histórico (--aet-duration-fast);
    // o resto do grupo motion leva o prefixo do grupo (--aet-motion-press-x).
    const varName = group === 'motion' && /^(duration|ease)-/.test(name)
      ? `--aet-${name}`
      : `--aet-${group}-${name}`;
    out.push([group, varName, formatValue(token, resolveValue(tokens, token.$value))]);
  };
  for (const [group, names] of groups) {
    for (const name of names) emit(group, name);
    for (const name of Object.keys(block[group] ?? {})) {
      if (name.startsWith('$') || names.includes(name)) continue;
      emit(group, name);
    }
  }
  for (const group of Object.keys(block)) {
    if (group.startsWith('$') || groups.some(([known]) => known === group)) continue;
    for (const name of Object.keys(block[group] ?? {})) {
      if (!name.startsWith('$')) emit(group, name);
    }
  }
  if (missing.length > 0) {
    throw new Error(`Tokens obrigatórios ausentes:\n  ${missing.join('\n  ')}`);
  }
  return out;
}

function cssBlock(selector, decls, { colorScheme = null } = {}) {
  const lines = [`${selector} {`];
  if (colorScheme) lines.push(`  color-scheme: ${colorScheme};`);
  let lastGroup = null;
  for (const [group, name, value] of decls) {
    if (group !== lastGroup) {
      if (lastGroup !== null) lines.push('');
      lines.push(`  /* ${group} */`);
      lastGroup = group;
    }
    lines.push(`  ${name}: ${value};`);
  }
  lines.push('}');
  return lines.join('\n');
}

const HEADER = `/*
 * AETHER — design tokens (CSS custom properties)
 *
 * ARQUIVO GERADO por scripts/build-tokens.mjs a partir de tokens/aether.tokens.json.
 * Não edite à mão: altere o JSON e rode \`node scripts/build-tokens.mjs\`.
 * Se divergir, o JSON ganha.
 *
 * 1 Core, 4 linguagens (glass, fun, mdl, minimal), tema dark/light e
 * densidade comfortable/compact como eixos ortogonais; o Fun tem 4 modos
 * (cartoon, editorial, geometric, pop) e o Glass tem 2 (liquid = padrão
 * contido, aero = glassmorphism máximo). Padrão: glass + dark.
 *
 *   <html data-aether-language="fun" data-aether-mode="pop"
 *         data-aether-theme="light" data-aether-density="compact">
 *
 * Variáveis novas: --aet-*. Os 43 nomes legados --aether-* (Fase 1) seguem
 * como aliases no fim do arquivo.
 */`;

/** Gera o CSS completo a partir dos tokens parseados. Determinístico. */
export function buildCss(tokens) {
  const blocks = [HEADER];

  // :root = base compartilhada + glass dark (padrão).
  blocks.push(cssBlock(':root', [
    ...declarations(tokens, ['base'], BASE_GROUPS),
    ...declarations(tokens, ['language', 'glass', 'dark'], SEMANTIC_GROUPS),
  ], { colorScheme: 'dark' }));

  // Linguagens: sem data-aether-theme = dark; light é override explícito.
  for (const language of LANGUAGES) {
    blocks.push(cssBlock(
      `[data-aether-language="${language}"]`,
      declarations(tokens, ['language', language, 'dark'], SEMANTIC_GROUPS),
      { colorScheme: 'dark' },
    ));
  }
  for (const language of LANGUAGES) {
    blocks.push(cssBlock(
      `[data-aether-language="${language}"][data-aether-theme="light"]`,
      declarations(tokens, ['language', language, 'light'], SEMANTIC_GROUPS),
      { colorScheme: 'light' },
    ));
  }

  // Modos do Fun: só overrides (o resto herda do fun do mesmo tema). O bloco
  // light tem especificidade maior que o dark, então vence onde sobrescreve.
  for (const mode of MODES) {
    blocks.push(cssBlock(
      `[data-aether-language="fun"][data-aether-mode="${mode}"]`,
      declarations(tokens, ['mode', mode, 'dark'], SEMANTIC_GROUPS, { required: false }),
      { colorScheme: 'dark' },
    ));
  }
  for (const mode of MODES) {
    blocks.push(cssBlock(
      `[data-aether-language="fun"][data-aether-mode="${mode}"][data-aether-theme="light"]`,
      declarations(tokens, ['mode', mode, 'light'], SEMANTIC_GROUPS, { required: false }),
      { colorScheme: 'light' },
    ));
  }

  // Modos do Glass: liquid (padrão contido) e aero (glassmorphism máximo).
  for (const mode of GLASS_MODES) {
    blocks.push(cssBlock(
      `[data-aether-language="glass"][data-aether-mode="${mode}"]`,
      declarations(tokens, ['mode', mode, 'dark'], SEMANTIC_GROUPS, { required: false }),
      { colorScheme: 'dark' },
    ));
  }
  for (const mode of GLASS_MODES) {
    blocks.push(cssBlock(
      `[data-aether-language="glass"][data-aether-mode="${mode}"][data-aether-theme="light"]`,
      declarations(tokens, ['mode', mode, 'light'], SEMANTIC_GROUPS, { required: false }),
      { colorScheme: 'light' },
    ));
  }

  // Densidade: sobrescreve só os tokens de controle.
  for (const density of ['comfortable', 'compact']) {
    blocks.push(cssBlock(
      `[data-aether-density="${density}"]`,
      declarations(tokens, ['density', density], [['control', CONTROL_TOKENS]]),
    ));
  }

  // Aliases legados: definidos na raiz e em cada subárvore de linguagem,
  // para resolverem contra os --aet-* vigentes naquele ponto.
  blocks.push([
    '/* Aliases legados da Fase 1 (43 tokens --aether-*). */',
    ':root, [data-aether-language] {',
    ...LEGACY_ALIASES.map(([legacy, current]) => `  ${legacy}: var(${current});`),
    '}',
  ].join('\n'));

  // Superfície de vidro líquido: fundo sólido primeiro (fallback sem
  // color-mix), depois a versão translúcida com blur+saturate. A borda
  // especular e os highlights inset vêm dos tokens de borda/sombra do Glass;
  // fora dele as opacidades são 1 e blur/saturate são neutros (sólido).
  blocks.push(`/* Superfície de vidro líquido (Glass): sólido como fallback, translúcido
   por cima, com sheen especular diagonal (a luz pegando na borda do vidro)
   e refração simulada (blur + saturate + brightness do backdrop). Fora do
   Glass os tokens de efeito são neutros/sólidos e isto é superfície comum. */
.aether-glass {
  background: var(--aet-color-surface);
  background:
    linear-gradient(135deg,
      color-mix(in srgb, var(--aet-color-specular) calc(var(--aet-effect-highlight-opacity) * 100%), transparent),
      transparent 46%),
    color-mix(in srgb, var(--aet-color-surface) calc(var(--aet-effect-surface-opacity) * 100%), transparent);
  border: var(--aet-border-width) solid var(--aet-color-surface-border);
  border-radius: var(--aet-radius-lg);
  box-shadow: var(--aet-shadow-card);
  -webkit-backdrop-filter: blur(var(--aet-effect-blur)) saturate(var(--aet-effect-saturate)) brightness(var(--aet-effect-brightness));
  backdrop-filter: blur(var(--aet-effect-blur)) saturate(var(--aet-effect-saturate)) brightness(var(--aet-effect-brightness));
}
.aether-glass:hover {
  background:
    linear-gradient(135deg,
      color-mix(in srgb, var(--aet-color-specular) calc(var(--aet-effect-highlight-hover-opacity) * 100%), transparent),
      transparent 52%),
    color-mix(in srgb, var(--aet-color-surface) calc(var(--aet-effect-surface-opacity) * 100%), transparent);
  box-shadow: var(--aet-shadow-hover);
}`);

  // Fallback sólido do vidro, no nível dos tokens (vale para .aether-glass e
  // para todo componente aet-* de uma vez): sem backdrop-filter, ou com
  // transparência reduzida pedida pelo usuário, as superfícies voltam a
  // opacas e o efeito zera. Seletores com especificidade >= aos blocos de
  // linguagem/modo, para vencerem também nos temas light e modos do Fun.
  const solidGlass = `{
    --aet-effect-blur: 0px;
    --aet-effect-saturate: 1;
    --aet-effect-brightness: 1;
    --aet-effect-surface-opacity: 1;
    --aet-effect-surface-raised-opacity: 1;
    --aet-effect-input-opacity: 1;
    --aet-effect-nav-opacity: 1;
    --aet-effect-chrome-opacity: 1;
    --aet-effect-accent-opacity: 1;
    --aet-effect-highlight-opacity: 0;
    --aet-effect-highlight-hover-opacity: 0;
  }`;
  const solidSelectors = `  :root,
  [data-aether-language],
  [data-aether-language][data-aether-theme],
  [data-aether-language="fun"][data-aether-mode],
  [data-aether-language="fun"][data-aether-mode][data-aether-theme],
  [data-aether-language="glass"][data-aether-mode],
  [data-aether-language="glass"][data-aether-mode][data-aether-theme]`;
  blocks.push(`/* Sem backdrop-filter: vidro vira superfície sólida (nada translúcido sem blur). */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
${solidSelectors} ${solidGlass}
}`);
  blocks.push(`/* Transparência reduzida: vidro vira superfície sólida. */
@media (prefers-reduced-transparency: reduce) {
${solidSelectors} ${solidGlass}
}`);

  blocks.push(`/* Movimento reduzido: durações zeradas, não apenas encurtadas.
   As durações são por linguagem/modo, então os seletores têm a mesma
   especificidade dos blocos de linguagem (subárvore inclusa). */
@media (prefers-reduced-motion: reduce) {
${solidSelectors} {
    --aet-duration-fast: 0ms;
    --aet-duration-normal: 0ms;
    --aet-duration-slow: 0ms;
  }
}`);

  // Seletores com especificidade >= aos blocos de linguagem/modo, para
  // vencerem também nos temas light e nos modos do Fun.
  blocks.push(`/* Cores forçadas (Windows High Contrast): borda e foco do sistema. */
@media (forced-colors: active) {
  :root,
  [data-aether-language],
  [data-aether-language][data-aether-theme],
  [data-aether-language="fun"][data-aether-mode],
  [data-aether-language="fun"][data-aether-mode][data-aether-theme],
  [data-aether-language="glass"][data-aether-mode],
  [data-aether-language="glass"][data-aether-mode][data-aether-theme] {
    --aet-color-border: CanvasText;
    --aet-color-border-strong: CanvasText;
    --aet-color-focus: Highlight;
    --aet-color-link: LinkText;
    --aet-effect-blur: 0px;
    --aet-effect-saturate: 1;
    --aet-effect-brightness: 1;
    --aet-effect-surface-opacity: 1;
    --aet-effect-surface-raised-opacity: 1;
    --aet-effect-input-opacity: 1;
    --aet-effect-nav-opacity: 1;
    --aet-effect-chrome-opacity: 1;
    --aet-effect-accent-opacity: 1;
    --aet-effect-highlight-opacity: 0;
    --aet-effect-highlight-hover-opacity: 0;
  }

  .aether-glass {
    background: Canvas;
    border-color: CanvasText;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}`);

  return `${blocks.join('\n\n')}\n`;
}

function main(argv) {
  const args = argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
    console.error('Uso: node scripts/build-tokens.mjs [--check]');
    process.exitCode = 2;
    return;
  }
  const jsonUrl = new URL('../tokens/aether.tokens.json', import.meta.url);
  const cssUrl = new URL('../tokens/aether.css', import.meta.url);
  const tokens = JSON.parse(readFileSync(jsonUrl, 'utf8'));
  const css = buildCss(tokens);
  if (args[0] === '--check') {
    let current = '';
    try {
      current = readFileSync(cssUrl, 'utf8');
    } catch {
      // arquivo ausente = divergente
    }
    if (current !== css) {
      console.error('tokens/aether.css diverge de tokens/aether.tokens.json. '
        + 'Rode: node scripts/build-tokens.mjs');
      process.exitCode = 1;
      return;
    }
    console.log('tokens/aether.css em sincronia com tokens/aether.tokens.json.');
    return;
  }
  writeFileSync(cssUrl, css);
  console.log(`tokens/aether.css gerado (${Buffer.byteLength(css)} bytes).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv);
}
