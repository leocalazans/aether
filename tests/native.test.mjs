/**
 * native.test.mjs — exportadores nativos (Rust + .NET/Avalonia).
 *
 * Prova: cobertura das 4 linguagens × dark/light (+ 4 modos do Fun × 2),
 * determinismo/idempotência da geração, sincronia dos arquivos commitados
 * com o JSON DTCG e paridade de valores com o exportador CSS (mesma fonte).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildNative, nativeVariants, LANGUAGES, MODES, GLASS_MODES, THEMES } from '../scripts/build-native.mjs';
import { resolveTokenValue } from '../scripts/build-tokens.mjs';

const tokens = JSON.parse(
  readFileSync(new URL('../tokens/aether.tokens.json', import.meta.url), 'utf8'),
);
const files = buildNative(tokens);
const rust = files.get('native/generated/rust/aether_tokens.rs');
const csharp = files.get('native/generated/dotnet/AetherTokens.cs');

const EXPECTED_VARIANTS = [
  ...LANGUAGES.flatMap((language) => THEMES.map((theme) => `${language}-${theme}`)),
  ...MODES.flatMap((mode) => THEMES.map((theme) => `fun-${mode}-${theme}`)),
  ...GLASS_MODES.flatMap((mode) => THEMES.map((theme) => `glass-${mode}-${theme}`)),
];

test('nativo: cobre 4 linguagens, 4 modos do Fun e 2 do Glass, × dark/light', () => {
  const variants = nativeVariants(tokens);
  assert.deepEqual(variants.map((variant) => variant.id), EXPECTED_VARIANTS);
  assert.equal(variants.length, 20);
  for (const variant of variants) {
    // Mesmos papéis semânticos em toda variante (contrato único).
    assert.equal(variant.colors.length, variants[0].colors.length, `${variant.id}: cores semânticas`);
    assert.ok(variant.colors.length >= 30, `${variant.id}: papéis de cor`);
    assert.deepEqual(variant.radius.map(([name]) => name), variants[0].radius.map(([name]) => name));
    assert.deepEqual(variant.shadows.map(([name]) => name), variants[0].shadows.map(([name]) => name));
    assert.ok(variant.fontDisplay.length > 0, `${variant.id}: font.display`);
    // Saída por variante existe nos três formatos.
    const constName = variant.id.replaceAll('-', '_').toUpperCase();
    assert.ok(rust.includes(`pub const ${constName}: Theme`), `Rust sem ${constName}`);
    const className = variant.id.split('-')
      .map((part) => part[0].toUpperCase() + part.slice(1)).join('');
    assert.ok(csharp.includes(`AetherTheme ${className} = new(`), `C# sem ${className}`);
    assert.ok(files.has(`native/generated/dotnet/variants/${variant.id}.axaml`),
      `XAML sem variante ${variant.id}`);
  }
});

test('nativo: geração é determinística e idempotente (rodar 2× = mesmo resultado)', () => {
  const again = buildNative(JSON.parse(JSON.stringify(tokens)));
  assert.deepEqual([...again.entries()], [...files.entries()]);
  for (const content of files.values()) {
    assert.ok(!content.includes('1970') && !/gerado em \d/i.test(content),
      'saída gerada não pode carregar timestamp');
  }
});

test('nativo: arquivos commitados em native/generated estão em sincronia com o JSON', () => {
  assert.equal(files.size, 23);
  for (const [path, content] of files) {
    const onDisk = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.equal(onDisk, content, `${path} diverge — rode npm run build:native`);
  }
});

test('nativo: valores batem com o exportador CSS (mesma fonte DTCG)', () => {
  // glass-dark accent: CSS resolve para hex; Rust/C#/XAML para o mesmo RGB.
  const cssAccent = resolveTokenValue(tokens, ['language', 'glass', 'dark', 'color', 'accent']);
  assert.match(cssAccent, /^#[0-9a-f]{6}$/i);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(cssAccent.slice(i, i + 2), 16));
  assert.ok(rust.includes(`accent: Color::rgba(${r}, ${g}, ${b}, 255)`));
  assert.ok(csharp.includes(`Color.FromArgb(255, ${r}, ${g}, ${b})`));
  const axaml = files.get('native/generated/dotnet/AetherTokens.axaml');
  assert.ok(axaml.includes(`<Color x:Key="AetColorAccent">#FF${cssAccent.slice(1).toUpperCase()}</Color>`));
  // Alpha preservado: borda do Glass é hairline translúcida, não opaca.
  const cssBorder = resolveTokenValue(tokens, ['language', 'glass', 'dark', 'color', 'border']);
  assert.match(cssBorder, /^rgba\(255, 255, 255, 0\.16\)$/);
  assert.ok(rust.includes('border: Color::rgba(255, 255, 255, 41)'));
});

test('nativo: base e densidade exportadas (espaço, tipografia, controle)', () => {
  // space-4 = 1rem = 16px lógicos; size-md = 1rem; controle confortável 40px.
  assert.ok(rust.includes('pub const SPACE_4: f32 = 16.0;'));
  assert.ok(rust.includes('pub const SIZE_MD: f32 = 16.0;'));
  assert.ok(rust.includes('pub const SIZE_DISPLAY_MIN: f32 = 32.0;'));
  assert.ok(rust.includes('pub const CONTROL_COMFORTABLE: Control'));
  assert.ok(rust.includes('height_md: 40.0'));
  assert.ok(rust.includes('height_md: 32.0')); // compact
  assert.ok(csharp.includes('public const double Space4 = 16;'));
  assert.ok(csharp.includes('AetherControl Comfortable = new(32, 40, 48, 16, 8)'));
  assert.ok(csharp.includes('AetherControl Compact = new(28, 32, 40, 12, 4)'));
  const axaml = files.get('native/generated/dotnet/AetherTokens.axaml');
  assert.ok(axaml.includes('<Double x:Key="AetSpace4">16</Double>'));
  assert.ok(axaml.includes('<Double x:Key="AetControlHeightMd">40</Double>'));
  assert.ok(axaml.includes('<Double x:Key="AetControlHeightMdCompact">32</Double>'));
});

test('nativo: linguagens mantêm identidade (Fun quadrado, Glass translúcido)', () => {
  const byId = Object.fromEntries(nativeVariants(tokens).map((v) => [v.id, v]));
  const radiusMd = (variant) => Object.fromEntries(variant.radius).md;
  assert.ok(radiusMd(byId['fun-dark']) < radiusMd(byId['glass-dark']));
  assert.ok(radiusMd(byId['fun-geometric-dark']) <= radiusMd(byId['fun-dark']));
  assert.equal(byId['glass-dark'].effect.blur, 28);
  assert.ok(byId['glass-dark'].effect['surface-opacity'] < 1);
  for (const id of ['fun-dark', 'mdl-dark', 'minimal-dark']) {
    assert.equal(byId[id].effect.blur, 0, `${id} deve ser sólido`);
    assert.equal(byId[id].effect['surface-opacity'], 1);
  }
});

test('nativo: XAML bem-formado o bastante (chaves únicas, sem & cru)', () => {
  for (const [path, content] of files) {
    if (!path.endsWith('.axaml')) continue;
    assert.ok(content.startsWith('<!--'), path);
    assert.ok(content.trimEnd().endsWith('</ResourceDictionary>'), path);
    assert.ok(!/&(?!amp;|lt;|gt;|quot;)/.test(content), `${path}: & não escapado`);
    const keys = [...content.matchAll(/x:Key="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(keys).size, keys.length, `${path}: chave duplicada`);
    assert.ok(keys.includes('AetColorAccentBrush'), path);
    assert.ok(keys.includes('AetShadowCard'), path);
    assert.ok(keys.includes('AetFontDisplay'), path);
  }
});

test('nativo: Rust/C# sem float quebrado nem placeholder', () => {
  assert.ok(!/\d+\.\d+\.\d+/.test(rust), 'float Rust inválido (ex.: 1.8.0)');
  assert.ok(!/undefined|NaN|\[object/.test(rust + csharp));
  assert.ok(rust.includes('pub fn theme(language: Language, dark: bool) -> Theme'));
  assert.ok(rust.includes('pub fn fun_mode_theme(mode: FunMode, dark: bool) -> Theme'));
  assert.ok(csharp.includes('public static readonly IReadOnlyList<AetherTheme> All'));
});
