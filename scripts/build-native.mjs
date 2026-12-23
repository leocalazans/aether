#!/usr/bin/env node
/**
 * build-native.mjs — exporta os tokens DTCG (tokens/aether.tokens.json) para
 * as stacks nativas (sem webview): Rust e .NET/Avalonia.
 *
 * Node puro, sem dependências. Uso:
 *   node scripts/build-native.mjs           escreve native/generated/**
 *   node scripts/build-native.mjs --check   falha (exit 1) se algo divergir
 *
 * Saídas (todas geradas, determinísticas, sem timestamp):
 *   native/generated/rust/aether_tokens.rs          constantes/tipos Rust
 *   native/generated/dotnet/AetherTokens.cs         constantes/tipos C#
 *   native/generated/dotnet/AetherTokens.axaml      ResourceDictionary padrão
 *                                                   (glass + dark + base)
 *   native/generated/dotnet/variants/<id>.axaml     1 dicionário por variante
 *                                                   (4 linguagens × dark/light
 *                                                   + 4 modos do Fun × dark/light)
 *
 * Convenções de unidade (documentadas em docs/NATIVE.md):
 *   - dimensões viram px lógicos (DIP): 1rem = 16px; `em` é mantido como em;
 *   - cores viram RGBA 8-bit por canal (alpha do DTCG preservado);
 *   - `size.display` é um clamp() fluido na web: exportamos min/max em px;
 *   - sombras viram camadas estruturadas (offset/blur/spread/cor/inset).
 *
 * A fonte da verdade continua sendo o JSON: se divergir, o JSON ganha.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
export const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
export const GLASS_MODES = ['liquid', 'aero'];
export const THEMES = ['dark', 'light'];
export const DENSITIES = ['comfortable', 'compact'];

/** Grupos semânticos obrigatórios em toda linguagem × tema. */
const SEMANTIC_GROUPS = ['color', 'radius', 'shadow', 'border', 'effect', 'font'];

const ALIAS_RE = /^\{([^{}]+)\}$/;
const REM_PX = 16;

// ---------------------------------------------------------------------------
// Leitura/resolução DTCG (mesma semântica de scripts/build-tokens.mjs)
// ---------------------------------------------------------------------------

function lookup(tokens, path) {
  let node = tokens;
  for (const key of path) {
    if (node == null || typeof node !== 'object' || !(key in node)) return undefined;
    node = node[key];
  }
  return node;
}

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
    if ('colorSpace' in value || ('value' in value && 'unit' in value)) return value;
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveValue(tokens, item, seen)]),
    );
  }
  return value;
}

/** Nomes de token de um grupo, na ordem do JSON (determinística). */
function tokenNames(group) {
  return Object.keys(group ?? {}).filter((name) => !name.startsWith('$'));
}

function resolvedToken(tokens, block, group, name, where) {
  const token = block?.[group]?.[name];
  if (!token || !('$value' in token)) {
    throw new Error(`Token obrigatório ausente: ${where}.${group}.${name}`);
  }
  return resolveValue(tokens, token.$value);
}

// ---------------------------------------------------------------------------
// Conversões de valor
// ---------------------------------------------------------------------------

/** Cor DTCG resolvida -> { r, g, b, a } 0–255. */
function toRgba(value, where) {
  if (typeof value === 'string') {
    const hex = value.replace('#', '');
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: 255,
      };
    }
    throw new Error(`Cor não suportada em ${where}: ${value}`);
  }
  const [r, g, b] = value.components.map((c) => Math.round(c * 255));
  const a = Math.round((value.alpha ?? 1) * 255);
  return { r, g, b, a };
}

const hex2 = (n) => n.toString(16).padStart(2, '0').toUpperCase();
/** #AARRGGBB (ordem do Avalonia/XAML). */
const argbHex = ({ r, g, b, a }) => `#${hex2(a)}${hex2(r)}${hex2(g)}${hex2(b)}`;

/** Dimensão DTCG -> px lógicos. `em` não converte: use dimensionEm(). */
function dimensionPx(value, where) {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'value' in value) {
    if (value.unit === 'px') return value.value;
    if (value.unit === 'rem') return value.value * REM_PX;
  }
  throw new Error(`Dimensão não convertível para px em ${where}: ${JSON.stringify(value)}`);
}

function dimensionEm(value, where) {
  if (value && typeof value === 'object' && value.unit === 'em') return value.value;
  throw new Error(`Dimensão em esperada em ${where}: ${JSON.stringify(value)}`);
}

/** clamp(2rem, 5vw, 2.8rem) -> { minPx, maxPx } (o vw não existe nativo). */
function clampPx(value, where) {
  const match = /^clamp\(\s*([\d.]+)rem\s*,[^,]+,\s*([\d.]+)rem\s*\)$/.exec(String(value));
  if (!match) throw new Error(`clamp() não reconhecido em ${where}: ${value}`);
  return { minPx: parseFloat(match[1]) * REM_PX, maxPx: parseFloat(match[2]) * REM_PX };
}

function shadowLayers(tokens, value, where) {
  return (Array.isArray(value) ? value : [value]).map((layer) => ({
    offsetX: dimensionPx(layer.offsetX, where),
    offsetY: dimensionPx(layer.offsetY, where),
    blur: dimensionPx(layer.blur, where),
    spread: dimensionPx(layer.spread, where),
    color: toRgba(layer.color, where),
    inset: Boolean(layer.inset),
  }));
}

const fontStack = (value) => (Array.isArray(value) ? value : [value]).map(String);

// ---------------------------------------------------------------------------
// Modelo intermediário
// ---------------------------------------------------------------------------

/** Bloco linguagem×tema com overrides de modo do Fun aplicados por cima. */
function mergedBlock(tokens, language, theme, mode = null) {
  const base = lookup(tokens, ['language', language, theme]);
  if (!base) throw new Error(`Bloco ausente: language.${language}.${theme}`);
  if (!mode) return base;
  const overrides = lookup(tokens, ['mode', mode, theme]);
  if (!overrides) throw new Error(`Bloco ausente: mode.${mode}.${theme}`);
  const merged = { ...base };
  for (const group of tokenNames(overrides)) {
    merged[group] = { ...base[group], ...overrides[group] };
  }
  return merged;
}

function variantModel(tokens, { id, language, theme, mode }) {
  const where = mode ? `mode.${mode}.${theme}` : `language.${language}.${theme}`;
  const block = mergedBlock(tokens, language, theme, mode);
  for (const group of SEMANTIC_GROUPS) {
    if (!block[group]) throw new Error(`Grupo obrigatório ausente: ${where}.${group}`);
  }
  const colors = tokenNames(block.color).map((name) => [
    name,
    toRgba(resolvedToken(tokens, block, 'color', name, where), `${where}.color.${name}`),
  ]);
  const radius = tokenNames(block.radius).map((name) => [
    name,
    dimensionPx(resolvedToken(tokens, block, 'radius', name, where), `${where}.radius.${name}`),
  ]);
  const shadows = tokenNames(block.shadow).map((name) => [
    name,
    shadowLayers(tokens, resolvedToken(tokens, block, 'shadow', name, where), `${where}.shadow.${name}`),
  ]);
  const effect = Object.fromEntries(
    tokenNames(block.effect).map((name) => {
      const value = resolvedToken(tokens, block, 'effect', name, where);
      return [name, typeof value === 'number' ? value : dimensionPx(value, `${where}.effect.${name}`)];
    }),
  );
  return {
    id,
    language,
    theme,
    mode,
    colors,
    radius,
    shadows,
    borderWidth: dimensionPx(
      resolvedToken(tokens, block, 'border', 'width', where), `${where}.border.width`),
    effect,
    fontDisplay: fontStack(resolvedToken(tokens, block, 'font', 'display', where)),
  };
}

function baseModel(tokens) {
  const base = tokens.base;
  const group = (name, convert) => tokenNames(base[name]).map((key) => [
    key,
    convert(resolvedToken(tokens, base, name, key, 'base'), `base.${name}.${key}`),
  ]);
  const sizes = group('size', (value, where) => (
    typeof value === 'string' ? clampPx(value, where) : dimensionPx(value, where)
  ));
  const control = Object.fromEntries(DENSITIES.map((density) => {
    const block = lookup(tokens, ['density', density]);
    if (!block) throw new Error(`Bloco ausente: density.${density}`);
    return [density, tokenNames(block.control).map((name) => [
      name,
      dimensionPx(resolvedToken(tokens, block, 'control', name, `density.${density}`),
        `density.${density}.control.${name}`),
    ])];
  }));
  return {
    fontSans: fontStack(resolvedToken(tokens, base, 'font', 'sans', 'base')),
    fontMono: fontStack(resolvedToken(tokens, base, 'font', 'mono', 'base')),
    sizes,
    weights: group('weight', (value) => value),
    leading: group('leading', (value) => value),
    trackingWideEm: dimensionEm(resolvedToken(tokens, base, 'tracking', 'wide', 'base'), 'base.tracking.wide'),
    space: group('space', dimensionPx),
    durations: tokenNames(base.motion)
      .filter((name) => name.startsWith('duration-'))
      .map((name) => [name, resolvedToken(tokens, base, 'motion', name, 'base').value]),
    easings: tokenNames(base.motion)
      .filter((name) => name.startsWith('ease-'))
      .map((name) => [name, resolvedToken(tokens, base, 'motion', name, 'base')]),
    opacityDisabled: resolvedToken(tokens, base, 'opacity', 'disabled', 'base'),
    z: group('z', (value) => value),
    breakpoints: group('breakpoint', dimensionPx),
    control,
  };
}

/** As 20 variantes: 4 linguagens × 2 + 4 modos do Fun × 2 + 2 modos do Glass × 2. */
export function nativeVariants(tokens) {
  const variants = [];
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      variants.push(variantModel(tokens, { id: `${language}-${theme}`, language, theme, mode: null }));
    }
  }
  for (const mode of MODES) {
    for (const theme of THEMES) {
      variants.push(variantModel(tokens, {
        id: `fun-${mode}-${theme}`, language: 'fun', theme, mode,
      }));
    }
  }
  for (const mode of GLASS_MODES) {
    for (const theme of THEMES) {
      variants.push(variantModel(tokens, {
        id: `glass-${mode}-${theme}`, language: 'glass', theme, mode,
      }));
    }
  }
  return variants;
}

// ---------------------------------------------------------------------------
// Nomes por linguagem alvo
// ---------------------------------------------------------------------------

const pascal = (name) => name.split('-').map((part) => (
  /^\d+$/.test(part) ? part : part[0].toUpperCase() + part.slice(1)
)).join('');
const snake = (name) => name.replaceAll('-', '_');
const screaming = (name) => snake(name).toUpperCase();
const variantConst = (variant) => screaming(variant.id);
const variantClass = (variant) => pascal(variant.id);

/** Número estável entre execuções (sem notação científica, sem zeros à toa). */
function num(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 10000) / 10000);
}
const f32 = (value) => (Number.isInteger(value) ? `${value}.0` : num(value));
const csDouble = (value) => num(value);
const xmlEscape = (text) => text
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const GENERATED_NOTE = 'ARQUIVO GERADO por scripts/build-native.mjs a partir de '
  + 'tokens/aether.tokens.json. Não edite à mão: altere o JSON e rode '
  + '`npm run build:native`. Se divergir, o JSON ganha.';

// ---------------------------------------------------------------------------
// Rust
// ---------------------------------------------------------------------------

function rustColor({ r, g, b, a }) {
  return `Color::rgba(${r}, ${g}, ${b}, ${a})`;
}

function rustShadow(layers) {
  const items = layers.map((layer) => '        ShadowLayer { '
    + `offset_x: ${f32(layer.offsetX)}, offset_y: ${f32(layer.offsetY)}, `
    + `blur: ${f32(layer.blur)}, spread: ${f32(layer.spread)}, `
    + `color: ${rustColor(layer.color)}, inset: ${layer.inset} },`);
  return `&[\n${items.join('\n')}\n    ]`;
}

function buildRust(base, variants) {
  const lines = [
    '// AETHER — design tokens para Rust (UI nativa, sem webview).',
    '//',
    `// ${GENERATED_NOTE}`,
    '//',
    '// 1 Core, 4 linguagens (glass, fun, mdl, minimal) × tema dark/light,',
    '// 4 modos do Fun (cartoon, editorial, geometric, pop) e densidade',
    '// comfortable/compact como eixos ortogonais. Dimensões em px lógicos',
    '// (1rem = 16px). Padrão sem escolha: `GLASS_DARK`.',
    '',
    '/// Cor RGBA de 8 bits por canal (alpha preservado do token DTCG).',
    '#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]',
    'pub struct Color {',
    '    pub r: u8,',
    '    pub g: u8,',
    '    pub b: u8,',
    '    pub a: u8,',
    '}',
    '',
    'impl Color {',
    '    pub const fn rgba(r: u8, g: u8, b: u8, a: u8) -> Self {',
    '        Self { r, g, b, a }',
    '    }',
    '',
    '    /// Componentes normalizados 0.0–1.0, na ordem (r, g, b, a).',
    '    pub const fn to_f32(self) -> [f32; 4] {',
    '        [',
    '            self.r as f32 / 255.0,',
    '            self.g as f32 / 255.0,',
    '            self.b as f32 / 255.0,',
    '            self.a as f32 / 255.0,',
    '        ]',
    '    }',
    '',
    '    /// Mesma cor com outro alpha (ex.: superfície translúcida do Glass).',
    '    pub const fn with_alpha(self, a: u8) -> Self {',
    '        Self { a, ..self }',
    '    }',
    '}',
    '',
    '/// Uma camada de sombra (equivalente a um item do box-shadow da web).',
    '#[derive(Debug, Clone, Copy, PartialEq)]',
    'pub struct ShadowLayer {',
    '    pub offset_x: f32,',
    '    pub offset_y: f32,',
    '    pub blur: f32,',
    '    pub spread: f32,',
    '    pub color: Color,',
    '    pub inset: bool,',
    '}',
    '',
    '/// Tema resolvido de uma variante linguagem×tema (ou modo do Fun×tema).',
    '/// Os campos têm os mesmos nomes/papéis dos tokens semânticos `--aet-*`.',
    '#[derive(Debug, Clone, Copy, PartialEq)]',
    'pub struct Theme {',
    '    /// Id da variante: "glass-dark", "fun-pop-light", ...',
    "    pub id: &'static str,",
    '    pub language: Language,',
    '    pub dark: bool,',
  ];
  for (const [name] of variants[0].colors) lines.push(`    pub ${snake(name)}: Color,`);
  for (const [name] of variants[0].radius) lines.push(`    pub radius_${snake(name)}: f32,`);
  for (const [name] of variants[0].shadows) {
    lines.push(`    pub shadow_${snake(name)}: &'static [ShadowLayer],`);
  }
  lines.push(
    '    pub border_width: f32,',
    '    /// Blur do vidro (Glass); 0 nas linguagens sólidas.',
    '    pub effect_blur: f32,',
    '    pub effect_saturate: f32,',
    '    pub effect_surface_opacity: f32,',
    '    pub effect_surface_raised_opacity: f32,',
    '    pub effect_input_opacity: f32,',
    '    pub effect_accent_opacity: f32,',
    "    pub font_display: &'static [&'static str],",
    '}',
    '',
    '#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]',
    'pub enum Language {',
    '    Glass,',
    '    Fun,',
    '    Mdl,',
    '    Minimal,',
    '}',
    '',
    '#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]',
    'pub enum FunMode {',
    '    Cartoon,',
    '    Editorial,',
    '    Geometric,',
    '    Pop,',
    '}',
    '',
    '#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]',
    'pub enum GlassMode {',
    '    Liquid,',
    '    Aero,',
    '}',
    '',
  );

  for (const variant of variants) {
    lines.push(
      `/// Variante \`${variant.id}\`.`,
      `pub const ${variantConst(variant)}: Theme = Theme {`,
      `    id: "${variant.id}",`,
      `    language: Language::${pascal(variant.language)},`,
      `    dark: ${variant.theme === 'dark'},`,
    );
    for (const [name, color] of variant.colors) {
      lines.push(`    ${snake(name)}: ${rustColor(color)},`);
    }
    for (const [name, value] of variant.radius) {
      lines.push(`    radius_${snake(name)}: ${f32(value)},`);
    }
    for (const [name, layers] of variant.shadows) {
      lines.push(`    shadow_${snake(name)}: ${rustShadow(layers)},`);
    }
    lines.push(
      `    border_width: ${f32(variant.borderWidth)},`,
      `    effect_blur: ${f32(variant.effect.blur)},`,
      `    effect_saturate: ${f32(variant.effect.saturate)},`,
      `    effect_surface_opacity: ${f32(variant.effect['surface-opacity'])},`,
      `    effect_surface_raised_opacity: ${f32(variant.effect['surface-raised-opacity'])},`,
      `    effect_input_opacity: ${f32(variant.effect['input-opacity'])},`,
      `    effect_accent_opacity: ${f32(variant.effect['accent-opacity'])},`,
      `    font_display: &[${variant.fontDisplay.map((f) => JSON.stringify(f)).join(', ')}],`,
      '};',
      '',
    );
  }

  lines.push(
    '/// Todas as variantes, na ordem canônica de geração.',
    'pub const ALL_THEMES: &[&Theme] = &[',
    ...variants.map((variant) => `    &${variantConst(variant)},`),
    '];',
    '',
    '/// Tema de uma linguagem (sem modo do Fun).',
    'pub fn theme(language: Language, dark: bool) -> Theme {',
    '    match (language, dark) {',
  );
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      lines.push(`        (Language::${pascal(language)}, ${theme === 'dark'}) => `
        + `${screaming(`${language}-${theme}`)},`);
    }
  }
  lines.push(
    '    }',
    '}',
    '',
    '/// Tema de um modo do Fun (overrides já aplicados sobre o Fun).',
    'pub fn fun_mode_theme(mode: FunMode, dark: bool) -> Theme {',
    '    match (mode, dark) {',
  );
  for (const mode of MODES) {
    for (const theme of THEMES) {
      lines.push(`        (FunMode::${pascal(mode)}, ${theme === 'dark'}) => `
        + `${screaming(`fun-${mode}-${theme}`)},`);
    }
  }
  lines.push(
    '    }',
    '}',
    '',
    '/// Tema de um modo do Glass (liquid = padrão contido, aero = máximo).',
    'pub fn glass_mode_theme(mode: GlassMode, dark: bool) -> Theme {',
    '    match (mode, dark) {',
  );
  for (const mode of GLASS_MODES) {
    for (const theme of THEMES) {
      lines.push(`        (GlassMode::${pascal(mode)}, ${theme === 'dark'}) => `
        + `${screaming(`glass-${mode}-${theme}`)},`);
    }
  }
  lines.push('    }', '}', '');

  // Base compartilhada + densidade.
  lines.push(
    '/// Base compartilhada por todas as linguagens (tipografia, espaço,',
    '/// motion, controles). Dimensões em px lógicos.',
    'pub mod base {',
    `    pub const FONT_SANS: &[&str] = &[${base.fontSans.map((f) => JSON.stringify(f)).join(', ')}];`,
    `    pub const FONT_MONO: &[&str] = &[${base.fontMono.map((f) => JSON.stringify(f)).join(', ')}];`,
  );
  for (const [name, value] of base.sizes) {
    if (typeof value === 'object') {
      lines.push(
        `    /// clamp() fluido da web: nativo usa entre min e max conforme a janela.`,
        `    pub const SIZE_${screaming(name)}_MIN: f32 = ${f32(value.minPx)};`,
        `    pub const SIZE_${screaming(name)}_MAX: f32 = ${f32(value.maxPx)};`,
      );
    } else {
      lines.push(`    pub const SIZE_${screaming(name)}: f32 = ${f32(value)};`);
    }
  }
  for (const [name, value] of base.weights) {
    lines.push(`    pub const WEIGHT_${screaming(name)}: u16 = ${value};`);
  }
  for (const [name, value] of base.leading) {
    lines.push(`    pub const LEADING_${screaming(name)}: f32 = ${f32(value)};`);
  }
  lines.push(`    pub const TRACKING_WIDE_EM: f32 = ${f32(base.trackingWideEm)};`);
  for (const [name, value] of base.space) {
    lines.push(`    pub const SPACE_${name}: f32 = ${f32(value)};`);
  }
  for (const [name, value] of base.durations) {
    lines.push(`    pub const ${screaming(name)}_MS: u32 = ${value};`);
  }
  for (const [name, value] of base.easings) {
    lines.push(`    pub const ${screaming(name)}: [f32; 4] = [${value.map(f32).join(', ')}];`);
  }
  lines.push(`    pub const OPACITY_DISABLED: f32 = ${f32(base.opacityDisabled)};`);
  for (const [name, value] of base.z) {
    lines.push(`    pub const Z_${screaming(name)}: i32 = ${value};`);
  }
  for (const [name, value] of base.breakpoints) {
    lines.push(`    pub const BREAKPOINT_${screaming(name)}: f32 = ${f32(value)};`);
  }
  lines.push(
    '}',
    '',
    '/// Métricas de controle por densidade (eixo ortogonal à linguagem).',
    '#[derive(Debug, Clone, Copy, PartialEq)]',
    'pub struct Control {',
  );
  for (const [name] of base.control.comfortable) lines.push(`    pub ${snake(name)}: f32,`);
  lines.push('}', '');
  for (const density of DENSITIES) {
    lines.push(`pub const CONTROL_${screaming(density)}: Control = Control {`);
    for (const [name, value] of base.control[density]) {
      lines.push(`    ${snake(name)}: ${f32(value)},`);
    }
    lines.push('};', '');
  }
  return `${lines.join('\n')}\n`;
}

// ---------------------------------------------------------------------------
// .NET / Avalonia — XAML
// ---------------------------------------------------------------------------

function boxShadowsValue(layers) {
  return layers.map((layer) => `${layer.inset ? 'inset ' : ''}`
    + `${num(layer.offsetX)} ${num(layer.offsetY)} ${num(layer.blur)} ${num(layer.spread)} `
    + argbHex(layer.color)).join(', ');
}

function xamlDictionary(base, variant, { includeBase }) {
  const lines = [
    '<!--',
    `  AETHER — tokens da variante ${variant.id} (Avalonia ResourceDictionary).`,
    `  ${GENERATED_NOTE}`,
    '  Chaves: AetColor* (Color), AetColor*Brush (SolidColorBrush),',
    '  AetRadius*/AetSpace*/AetSize*/AetControl* (Double, px lógicos),',
    '  AetShadow* (BoxShadows), AetFont* (FontFamily).',
    '-->',
    '<ResourceDictionary xmlns="https://github.com/avaloniaui"',
    '                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">',
  ];
  const entry = (markup) => lines.push(`  ${markup}`);
  entry(`<!-- cor semântica: ${variant.id} -->`);
  for (const [name, color] of variant.colors) {
    entry(`<Color x:Key="AetColor${pascal(name)}">${argbHex(color)}</Color>`);
    entry(`<SolidColorBrush x:Key="AetColor${pascal(name)}Brush" `
      + `Color="{StaticResource AetColor${pascal(name)}}" />`);
  }
  entry('<!-- raio / borda / efeito -->');
  for (const [name, value] of variant.radius) {
    entry(`<Double x:Key="AetRadius${pascal(name)}">${csDouble(value)}</Double>`);
    entry(`<CornerRadius x:Key="AetCornerRadius${pascal(name)}">${csDouble(value)}</CornerRadius>`);
  }
  entry(`<Double x:Key="AetBorderWidth">${csDouble(variant.borderWidth)}</Double>`);
  entry(`<Thickness x:Key="AetBorderThickness">${csDouble(variant.borderWidth)}</Thickness>`);
  entry(`<Double x:Key="AetEffectBlur">${csDouble(variant.effect.blur)}</Double>`);
  entry(`<Double x:Key="AetEffectSaturate">${csDouble(variant.effect.saturate)}</Double>`);
  entry(`<Double x:Key="AetEffectSurfaceOpacity">${csDouble(variant.effect['surface-opacity'])}</Double>`);
  entry(`<Double x:Key="AetEffectSurfaceRaisedOpacity">${csDouble(variant.effect['surface-raised-opacity'])}</Double>`);
  entry(`<Double x:Key="AetEffectInputOpacity">${csDouble(variant.effect['input-opacity'])}</Double>`);
  entry(`<Double x:Key="AetEffectAccentOpacity">${csDouble(variant.effect['accent-opacity'])}</Double>`);
  entry('<!-- sombra -->');
  for (const [name, layers] of variant.shadows) {
    entry(`<BoxShadows x:Key="AetShadow${pascal(name)}">${boxShadowsValue(layers)}</BoxShadows>`);
  }
  entry('<!-- tipografia da linguagem -->');
  entry(`<FontFamily x:Key="AetFontDisplay">${xmlEscape(variant.fontDisplay.join(', '))}</FontFamily>`);

  if (includeBase) {
    entry('<!-- base compartilhada -->');
    entry(`<FontFamily x:Key="AetFontSans">${xmlEscape(base.fontSans.join(', '))}</FontFamily>`);
    entry(`<FontFamily x:Key="AetFontMono">${xmlEscape(base.fontMono.join(', '))}</FontFamily>`);
    for (const [name, value] of base.sizes) {
      if (typeof value === 'object') {
        entry(`<Double x:Key="AetSize${pascal(name)}Min">${csDouble(value.minPx)}</Double>`);
        entry(`<Double x:Key="AetSize${pascal(name)}Max">${csDouble(value.maxPx)}</Double>`);
      } else {
        entry(`<Double x:Key="AetSize${pascal(name)}">${csDouble(value)}</Double>`);
      }
    }
    for (const [name, value] of base.space) {
      entry(`<Double x:Key="AetSpace${name}">${csDouble(value)}</Double>`);
    }
    for (const [name, value] of base.durations) {
      entry(`<Double x:Key="Aet${pascal(name)}Ms">${csDouble(value)}</Double>`);
    }
    entry(`<Double x:Key="AetOpacityDisabled">${csDouble(base.opacityDisabled)}</Double>`);
    for (const density of DENSITIES) {
      const suffix = density === 'comfortable' ? '' : pascal(density);
      const control = Object.fromEntries(base.control[density]);
      for (const [name, value] of base.control[density]) {
        entry(`<Double x:Key="AetControl${pascal(name)}${suffix}">${csDouble(value)}</Double>`);
      }
      entry(`<Thickness x:Key="AetControlPadding${suffix}">`
        + `${csDouble(control['padding-x'])},${csDouble(control['padding-y'])}</Thickness>`);
    }
  }
  lines.push('</ResourceDictionary>', '');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// .NET — C#
// ---------------------------------------------------------------------------

function csColor({ r, g, b, a }) {
  return `Color.FromArgb(${a}, ${r}, ${g}, ${b})`;
}

function buildCSharp(base, variants) {
  const lines = [
    '// AETHER — design tokens para .NET/Avalonia (UI nativa, sem webview).',
    `// ${GENERATED_NOTE}`,
    '// Dimensões em px lógicos (DIP, 1rem = 16px). Padrão: AetherThemes.GlassDark.',
    '',
    'using System.Collections.Generic;',
    'using Avalonia.Media;',
    '',
    'namespace Aether.Native.Tokens;',
    '',
    '/// <summary>Chaves dos recursos XAML gerados (AetherTokens.axaml).</summary>',
    'public static class AetherTokenKeys',
    '{',
  ];
  for (const [name] of variants[0].colors) {
    lines.push(`    public const string Color${pascal(name)} = "AetColor${pascal(name)}";`);
    lines.push(`    public const string Color${pascal(name)}Brush = "AetColor${pascal(name)}Brush";`);
  }
  for (const [name] of variants[0].radius) {
    lines.push(`    public const string Radius${pascal(name)} = "AetRadius${pascal(name)}";`);
  }
  for (const [name] of variants[0].shadows) {
    lines.push(`    public const string Shadow${pascal(name)} = "AetShadow${pascal(name)}";`);
  }
  lines.push(
    '    public const string BorderWidth = "AetBorderWidth";',
    '    public const string FontDisplay = "AetFontDisplay";',
    '    public const string FontSans = "AetFontSans";',
    '    public const string FontMono = "AetFontMono";',
    '}',
    '',
    '/// <summary>Base compartilhada: tipografia, espaço, motion, controles.</summary>',
    'public static class AetherBase',
    '{',
    `    public static readonly string[] FontSans = { ${base.fontSans.map((f) => JSON.stringify(f)).join(', ')} };`,
    `    public static readonly string[] FontMono = { ${base.fontMono.map((f) => JSON.stringify(f)).join(', ')} };`,
  );
  for (const [name, value] of base.sizes) {
    if (typeof value === 'object') {
      lines.push(`    public const double Size${pascal(name)}Min = ${csDouble(value.minPx)};`);
      lines.push(`    public const double Size${pascal(name)}Max = ${csDouble(value.maxPx)};`);
    } else {
      lines.push(`    public const double Size${pascal(name)} = ${csDouble(value)};`);
    }
  }
  for (const [name, value] of base.weights) {
    lines.push(`    public const int Weight${pascal(name)} = ${value};`);
  }
  for (const [name, value] of base.leading) {
    lines.push(`    public const double Leading${pascal(name)} = ${csDouble(value)};`);
  }
  lines.push(`    public const double TrackingWideEm = ${csDouble(base.trackingWideEm)};`);
  for (const [name, value] of base.space) {
    lines.push(`    public const double Space${name} = ${csDouble(value)};`);
  }
  for (const [name, value] of base.durations) {
    lines.push(`    public const double ${pascal(name)}Ms = ${csDouble(value)};`);
  }
  for (const [name, value] of base.easings) {
    lines.push(`    public static readonly double[] ${pascal(name)} = { ${value.map(csDouble).join(', ')} };`);
  }
  lines.push(`    public const double OpacityDisabled = ${csDouble(base.opacityDisabled)};`);
  for (const [name, value] of base.z) {
    lines.push(`    public const int Z${pascal(name)} = ${value};`);
  }
  for (const [name, value] of base.breakpoints) {
    lines.push(`    public const double Breakpoint${pascal(name)} = ${csDouble(value)};`);
  }
  lines.push('}', '');

  lines.push(
    '/// <summary>Métricas de controle por densidade.</summary>',
    'public sealed record AetherControl(',
    `    ${base.control.comfortable.map(([name]) => `double ${pascal(name)}`).join(',\n    ')});`,
    '',
    'public static class AetherControls',
    '{',
  );
  for (const density of DENSITIES) {
    const values = base.control[density].map(([, value]) => csDouble(value)).join(', ');
    lines.push(`    public static readonly AetherControl ${pascal(density)} = new(${values});`);
  }
  lines.push('}', '');

  // Tema resolvido por variante.
  const themeFields = [
    ['string', 'Id'],
    ['string', 'Language'],
    ['bool', 'IsDark'],
    ...variants[0].colors.map(([name]) => ['Color', pascal(name)]),
    ...variants[0].radius.map(([name]) => ['double', `Radius${pascal(name)}`]),
    ...variants[0].shadows.map(([name]) => ['BoxShadows', `Shadow${pascal(name)}`]),
    ['double', 'BorderWidth'],
    ['double', 'EffectBlur'],
    ['double', 'EffectSaturate'],
    ['double', 'EffectSurfaceOpacity'],
    ['double', 'EffectSurfaceRaisedOpacity'],
    ['double', 'EffectInputOpacity'],
    ['double', 'EffectAccentOpacity'],
    ['string[]', 'FontDisplay'],
  ];
  lines.push(
    '/// <summary>Tema resolvido de uma variante linguagem×tema (ou modo do Fun×tema).</summary>',
    'public sealed record AetherTheme(',
    `    ${themeFields.map(([type, name]) => `${type} ${name}`).join(',\n    ')});`,
    '',
    'public static class AetherThemes',
    '{',
  );
  for (const variant of variants) {
    const args = [
      JSON.stringify(variant.id),
      JSON.stringify(variant.language),
      variant.theme === 'dark' ? 'true' : 'false',
      ...variant.colors.map(([, color]) => csColor(color)),
      ...variant.radius.map(([, value]) => csDouble(value)),
      ...variant.shadows.map(([, layers]) => `BoxShadows.Parse(${JSON.stringify(boxShadowsValue(layers))})`),
      csDouble(variant.borderWidth),
      csDouble(variant.effect.blur),
      csDouble(variant.effect.saturate),
      csDouble(variant.effect['surface-opacity']),
      csDouble(variant.effect['surface-raised-opacity']),
      csDouble(variant.effect['input-opacity']),
      csDouble(variant.effect['accent-opacity']),
      `new[] { ${variant.fontDisplay.map((f) => JSON.stringify(f)).join(', ')} }`,
    ];
    lines.push(
      `    public static readonly AetherTheme ${variantClass(variant)} = new(`,
      `        ${args.join(',\n        ')});`,
    );
  }
  lines.push(
    '',
    '    public static readonly IReadOnlyList<AetherTheme> All = new[]',
    '    {',
    ...variants.map((variant) => `        ${variantClass(variant)},`),
    '    };',
    '}',
    '',
  );
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------

/**
 * Gera todos os arquivos nativos a partir dos tokens parseados.
 * Retorna Map<caminho relativo à raiz do repo, conteúdo>. Determinístico.
 */
export function buildNative(tokens) {
  const base = baseModel(tokens);
  const variants = nativeVariants(tokens);
  const files = new Map();
  files.set('native/generated/rust/aether_tokens.rs', buildRust(base, variants));
  files.set('native/generated/dotnet/AetherTokens.cs', buildCSharp(base, variants));
  const fallback = variants.find((variant) => variant.id === 'glass-dark');
  files.set('native/generated/dotnet/AetherTokens.axaml',
    xamlDictionary(base, fallback, { includeBase: true }));
  for (const variant of variants) {
    files.set(`native/generated/dotnet/variants/${variant.id}.axaml`,
      xamlDictionary(base, variant, { includeBase: true }));
  }
  return files;
}

function main(argv) {
  const args = argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
    console.error('Uso: node scripts/build-native.mjs [--check]');
    process.exitCode = 2;
    return;
  }
  const root = new URL('../', import.meta.url);
  const tokens = JSON.parse(readFileSync(new URL('tokens/aether.tokens.json', root), 'utf8'));
  const files = buildNative(tokens);
  if (args[0] === '--check') {
    const divergent = [];
    for (const [path, content] of files) {
      let current = '';
      try {
        current = readFileSync(new URL(path, root), 'utf8');
      } catch {
        // arquivo ausente = divergente
      }
      if (current !== content) divergent.push(path);
    }
    if (divergent.length > 0) {
      console.error('Arquivos nativos divergem de tokens/aether.tokens.json:\n  '
        + `${divergent.join('\n  ')}\nRode: npm run build:native`);
      process.exitCode = 1;
      return;
    }
    console.log(`native/generated em sincronia com tokens/aether.tokens.json (${files.size} arquivos).`);
    return;
  }
  for (const [path, content] of files) {
    const target = fileURLToPath(new URL(path, root));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`native/generated gerado (${files.size} arquivos).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv);
}
