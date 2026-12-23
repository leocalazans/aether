/**
 * design-system.test.mjs — contrato de DESIGN do AETHER (expande, sem
 * duplicar, tests/tokens.test.mjs e tests/ai-layer.test.mjs).
 *
 * O que já existe lá e NÃO se repete aqui: paridade JSON->CSS, pares de
 * contraste básicos, seletores/aliases, DTCG, assinaturas por linguagem,
 * manifesto/llms básicos e skill/MCP essenciais.
 *
 * O que este arquivo acrescenta:
 *  1. Contraste AA expandido: todo primeiro plano semântico de texto sobre
 *     TODA superfície neutra (bg/surface/raised/sunken/input), superfícies
 *     soft, véus de estado sobre toda superfície neutra, nav/tab compostos
 *     e superfícies translúcidas do vidro compostas (alfa) sobre o bg —
 *     em linguagem x modo x tema. UI essencial (foco, ícones semânticos,
 *     indicador de nav quando existe) >= 3:1.
 *     Fora do escopo, de propósito e documentado: o pico do gradiente
 *     especular (sheen diagonal 0->highlight, decorativo, não é par
 *     texto/superfície) e bordas decorativas (hairline/border-strong não
 *     são o único identificador do controle; WCAG 1.4.11 pede 3:1 só do
 *     que é essencial para identificar componente/estado).
 *     Texto desabilitado é exceção expressa do WCAG 1.4.3 (componente
 *     inativo); aqui só se exige que continue perceptível (> 2:1).
 *  2. Distinção de sistema por PAPEL estrutural (raio, borda, sombra,
 *     motion, foco, nav, tipografia) sem contar token de cor: linguagens
 *     entre si nos dois temas, modos do Fun entre si e contra o Fun base,
 *     e Glass liquid x aero (efeito + geometria/sombra/nav).
 *  3. Zero hex/rgb/hsl literal em src/components/*.js e src/base.js, com
 *     exceções documentadas listadas explicitamente (e só elas).
 *  4. Toda var(--aet-*) referenciada em src/ resolve em todo escopo
 *     efetivo do CSS gerado (raiz + linguagem/tema + modo/tema), exceto
 *     custom properties de consumidor/componente listadas, que precisam
 *     ter fallback ou ser escritas pelo próprio componente.
 *  5. Densidades comfortable/compact: altura e espaçamento diferem,
 *     resolvem no JSON e no CSS, e o eixo é ortogonal (só controle).
 *  6. Manifesto = arquivos aet-*.js reais e versão = package.json
 *     (contagem derivada dos arquivos, nunca número fixo).
 *  7. llms.txt, llms-full.txt e a skill mencionam TODOS os componentes
 *     reais (derivados dos arquivos).
 *  8. Qualquer contagem de componentes citada em README.md,
 *     site/index.html, site/main.js, stories/docs/intro/Intro.jsx,
 *     skills/aether-ds/SKILL.md e AGENTS.md é igual ao total real
 *     derivado. Divergência reprova com arquivo:linha — sem exceção
 *     silenciosa; quem integra a rodada corrige a citação.
 *
 * Rodar: node --test --test-concurrency=1 tests/design-system.test.mjs
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { resolveTokenValue } from '../scripts/build-tokens.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');

const tokens = JSON.parse(read('tokens/aether.tokens.json'));
const css = read('tokens/aether.css');
const manifest = JSON.parse(read('src/manifest.json'));
const pkg = JSON.parse(read('package.json'));

// --- Eixos: derivados do JSON, conferidos contra o contrato conhecido. ---
const LANGUAGES = Object.keys(tokens.language).filter((k) => !k.startsWith('$'));
const FUN_MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];
const ALL_MODES = [...FUN_MODES, ...GLASS_MODES];
const THEMES = ['dark', 'light'];
const SCOPES = [...LANGUAGES, ...ALL_MODES];

test('eixos do JSON são os do contrato (4 linguagens, 4 modos Fun, 2 Glass)', () => {
  assert.deepEqual([...LANGUAGES].sort(), ['fun', 'glass', 'mdl', 'minimal']);
  assert.deepEqual(
    Object.keys(tokens.mode).filter((k) => !k.startsWith('$')).sort(),
    [...ALL_MODES].sort(),
    'modos do JSON divergem do contrato Fun (cartoon/editorial/geometric/pop) '
      + '+ Glass (liquid/aero) — atualize este teste junto com o contrato',
  );
  assert.deepEqual(
    Object.keys(tokens.density).filter((k) => !k.startsWith('$')).sort(),
    ['comfortable', 'compact'],
  );
});

const languageOf = (scope) => (FUN_MODES.includes(scope) ? 'fun'
  : GLASS_MODES.includes(scope) ? 'glass' : scope);

/** Valor CSS resolvido de um token semântico no escopo (modo herda a linguagem). */
function tokenValue(scope, theme, group, name) {
  if (ALL_MODES.includes(scope) && tokens.mode[scope][theme][group]?.[name]) {
    return resolveTokenValue(tokens, ['mode', scope, theme, group, name]);
  }
  return resolveTokenValue(tokens, ['language', languageOf(scope), theme, group, name]);
}
const colorOf = (scope, theme, name) => tokenValue(scope, theme, 'color', name);
const effectOf = (scope, theme, name) => parseFloat(tokenValue(scope, theme, 'effect', name));

// --- Cor: parse, composição alfa e contraste WCAG 2.x. ---
function parseColor(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([0-9.]+)\)$/.exec(value);
  assert.ok(rgba, `cor não é hex nem rgba: ${value}`);
  return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Number(rgba[4])];
}

/** Compõe `foreground` (alfa próprio ou `alpha` dado) sobre fundo opaco. */
function compositeOver(foreground, background, alpha = null) {
  const [r, g, b, ownAlpha] = parseColor(foreground);
  const [br, bg, bb] = parseColor(background);
  const a = alpha ?? ownAlpha;
  const mix = (fg, under) => Math.round(fg * a + under * (1 - a));
  return `#${[mix(r, br), mix(g, bg), mix(b, bb)]
    .map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Cor do token já opaca: translúcida é composta sobre `under` (padrão: bg). */
function solidColor(scope, theme, name, under = 'bg') {
  const value = colorOf(scope, theme, name);
  if (parseColor(value)[3] >= 1) return value;
  return compositeOver(value, solidColor(scope, theme, under));
}

function luminance(hex) {
  const channel = (part) => {
    const c = parseInt(part, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [0, 2, 4].map((i) => channel(hex.slice(1 + i, 3 + i)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foregroundHex, backgroundHex) {
  const [lighter, darker] = [luminance(foregroundHex), luminance(backgroundHex)]
    .sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Coleta todas as falhas de contraste do escopo em vez de parar na primeira. */
function checkPair(failures, scope, theme, label, foregroundHex, backgroundHex, minimum) {
  const ratio = contrastRatio(foregroundHex, backgroundHex);
  if (ratio < minimum) {
    failures.push(`${scope}/${theme}: ${label} = ${ratio.toFixed(2)}:1 `
      + `(${foregroundHex} sobre ${backgroundHex}), abaixo de ${minimum}:1`);
  }
  return ratio;
}

// ---------------------------------------------------------------------------
// 1. Contraste AA expandido
// ---------------------------------------------------------------------------

const NEUTRAL_SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken', 'input-bg'];
const SOFT_SURFACES = ['accent-soft', 'danger-soft', 'warning-soft', 'success-soft', 'info-soft'];
const TEXT_FOREGROUNDS = ['text', 'text-muted', 'accent', 'danger', 'warning', 'success', 'info', 'link'];
const STATE_VEILS = ['state-hover', 'state-pressed', 'state-selected', 'nav-hover-bg'];

for (const scope of SCOPES) {
  for (const theme of THEMES) {
    test(`contraste texto AA >= 4.5:1 expandido — ${scope} ${theme}`, () => {
      const failures = [];
      const solid = (name, under) => solidColor(scope, theme, name, under);

      // Todo primeiro plano de texto sobre toda superfície neutra: um link
      // ou aviso dentro de card (raised), poço (sunken) ou campo (input)
      // tem o mesmo direito a AA que sobre o bg.
      for (const foreground of TEXT_FOREGROUNDS) {
        for (const surface of NEUTRAL_SURFACES) {
          checkPair(failures, scope, theme, `${foreground} sobre ${surface}`,
            solid(foreground, surface), solid(surface), 4.5);
        }
      }
      // Texto comum sobre superfícies soft e fundo desabilitado.
      for (const foreground of ['text', 'text-muted']) {
        for (const surface of [...SOFT_SURFACES, 'disabled-bg']) {
          checkPair(failures, scope, theme, `${foreground} sobre ${surface}`,
            solid(foreground, surface), solid(surface), 4.5);
        }
      }
      // Semântico sobre o próprio soft (badge/alerta) e link sobre soft.
      for (const [foreground, surface] of [
        ['accent', 'accent-soft'], ['danger', 'danger-soft'],
        ['warning', 'warning-soft'], ['success', 'success-soft'],
        ['info', 'info-soft'], ['link', 'accent-soft'],
      ]) {
        checkPair(failures, scope, theme, `${foreground} sobre ${surface}`,
          solid(foreground, surface), solid(surface), 4.5);
      }
      // Texto sobre sólidos semânticos e seus estados de botão.
      for (const [foreground, surface] of [
        ['on-accent', 'accent'], ['on-accent', 'accent-hover'],
        ['on-accent', 'accent-active'], ['on-danger', 'danger'],
        ['on-warning', 'warning'], ['on-success', 'success'], ['on-info', 'info'],
      ]) {
        checkPair(failures, scope, theme, `${foreground} sobre ${surface}`,
          solid(foreground, surface), solid(surface), 4.5);
      }
      // Véus de estado sobre toda superfície neutra, com texto e muted:
      // item selecionado/pressionado com texto secundário também é texto.
      for (const veil of STATE_VEILS) {
        for (const surface of NEUTRAL_SURFACES) {
          const background = compositeOver(colorOf(scope, theme, veil), solid(surface));
          for (const foreground of ['text', 'text-muted']) {
            checkPair(failures, scope, theme,
              `${foreground} sobre ${veil} composto sobre ${surface}`,
              solid(foreground), background, 4.5);
          }
        }
      }
      // Véu de estado sobre sólido semântico (hover/pressed de botão/alerta).
      for (const [foreground, veil, surface] of [
        ['on-accent', 'state-hover', 'accent'], ['on-accent', 'state-pressed', 'accent'],
        ['on-accent', 'state-hover', 'accent-hover'],
        ['on-danger', 'state-hover', 'danger'], ['on-warning', 'state-hover', 'warning'],
        ['on-success', 'state-hover', 'success'], ['on-info', 'state-hover', 'info'],
      ]) {
        const background = compositeOver(colorOf(scope, theme, veil), solid(surface));
        checkPair(failures, scope, theme,
          `${foreground} sobre ${veil} composto sobre ${surface}`,
          solid(foreground), background, 4.5);
      }
      // Navegação e aba: atual composto sobre o fundo do próprio contêiner
      // (que pode ser translúcido/transparente sobre bg ou surface), e
      // texto comum/muted sobre o fundo do menu composto sobre o bg.
      const navBackground = compositeOver(colorOf(scope, theme, 'nav-bg'), solid('bg'));
      for (const foreground of ['text', 'text-muted']) {
        checkPair(failures, scope, theme, `${foreground} sobre nav-bg composto sobre bg`,
          solid(foreground), navBackground, 4.5);
      }
      for (const under of [navBackground, solid('surface')]) {
        const current = compositeOver(colorOf(scope, theme, 'nav-current-bg'), under);
        checkPair(failures, scope, theme,
          `nav-current-text sobre nav-current-bg composto sobre ${under}`,
          solid('nav-current-text'), current, 4.5);
      }
      for (const surface of ['bg', 'surface']) {
        const selected = compositeOver(
          colorOf(scope, theme, 'tab-selected-bg'), solid(surface));
        checkPair(failures, scope, theme,
          `tab-selected-text sobre tab-selected-bg composto sobre ${surface}`,
          solid('tab-selected-text'), selected, 4.5);
      }
      assert.deepEqual(failures, [], `falhas de contraste de texto:\n  ${failures.join('\n  ')}`);
    });

    test(`contraste UI essencial >= 3:1 — ${scope} ${theme}`, () => {
      const failures = [];
      const solid = (name, under) => solidColor(scope, theme, name, under);
      // Foco e ícones/gráficos semânticos sobre toda superfície neutra.
      for (const foreground of ['focus', 'accent', 'danger', 'warning', 'success', 'info', 'link']) {
        for (const surface of NEUTRAL_SURFACES) {
          checkPair(failures, scope, theme, `${foreground} (UI) sobre ${surface}`,
            solid(foreground, surface), solid(surface), 3);
        }
      }
      // Indicador lateral de nav só é UI essencial onde ele existe
      // (largura > 0: Minimal/Editorial); onde é 0, quem marca é o fundo.
      const indicatorWidth = parseFloat(tokenValue(scope, theme, 'nav', 'indicator-width'));
      if (indicatorWidth > 0) {
        const navBackground = compositeOver(colorOf(scope, theme, 'nav-bg'), solid('bg'));
        for (const [label, background] of [
          ['bg', solid('bg')], ['surface', solid('surface')], ['nav-bg/bg', navBackground],
        ]) {
          checkPair(failures, scope, theme, `nav-indicator sobre ${label}`,
            solid('nav-indicator'), background, 3);
        }
      }
      assert.deepEqual(failures, [], `falhas de contraste de UI:\n  ${failures.join('\n  ')}`);
    });

    test(`superfícies translúcidas compostas sobre o bg — ${scope} ${theme}`, () => {
      // O vidro não é a cor sólida do token: é color-mix(cor, opacidade)
      // sobre o que está atrás. No pior caso documentado (sobre o bg da
      // própria linguagem), texto e muted precisam manter AA. Fora do
      // Glass as opacidades são 1 e isto degenera para a superfície sólida.
      const failures = [];
      const background = solidColor(scope, theme, 'bg');
      const layers = [
        ['surface', 'surface-opacity'],
        ['surface-raised', 'surface-raised-opacity'],
        ['surface-sunken', 'surface-opacity'],
        ['input-bg', 'input-opacity'],
        ['nav-bg', 'nav-opacity'],
      ];
      for (const [surface, opacityToken] of layers) {
        const surfaceColor = colorOf(scope, theme, surface);
        const alpha = effectOf(scope, theme, opacityToken) * parseColor(surfaceColor)[3];
        const composed = compositeOver(surfaceColor, background, alpha);
        for (const foreground of ['text', 'text-muted']) {
          checkPair(failures, scope, theme,
            `${foreground} sobre ${surface} a ${alpha.toFixed(2)} sobre bg`,
            solidColor(scope, theme, foreground), composed, 4.5);
        }
      }
      assert.deepEqual(failures, [],
        `falhas em superfície translúcida:\n  ${failures.join('\n  ')}`);
    });
  }
}

test('texto desabilitado: exceção WCAG 1.4.3 documentada, mas perceptível (> 2:1)', () => {
  // Componente inativo é isento de 4.5:1; o piso aqui só impede que o
  // estado suma de vez. Se um dia o design quiser AA também no disabled,
  // este teste é o lugar de apertar — não uma exceção silenciosa.
  const failures = [];
  for (const scope of SCOPES) {
    for (const theme of THEMES) {
      checkPair(failures, scope, theme, 'disabled-text sobre disabled-bg',
        solidColor(scope, theme, 'disabled-text', 'disabled-bg'),
        solidColor(scope, theme, 'disabled-bg'), 2);
    }
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

// ---------------------------------------------------------------------------
// 2. Distinção de sistema por papel estrutural (sem token de cor)
// ---------------------------------------------------------------------------

const STRUCTURAL_ROLES = {
  raio: [['radius', 'sm'], ['radius', 'md'], ['radius', 'lg'],
    ['radius', 'avatar'], ['radius', 'switch'], ['radius', 'tab']],
  borda: [['border', 'width'], ['border', 'width-strong']],
  sombra: [['shadow', 'sm'], ['shadow', 'md'], ['shadow', 'card'],
    ['shadow', 'hover'], ['shadow', 'pressed'], ['shadow', 'inset']],
  motion: [['motion', 'duration-fast'], ['motion', 'duration-normal'],
    ['motion', 'duration-slow'], ['motion', 'ease-out'], ['motion', 'ease-spring'],
    ['motion', 'press-x'], ['motion', 'press-y'], ['motion', 'press-scale'],
    ['motion', 'hover-x'], ['motion', 'hover-y']],
  foco: [['border', 'focus-width'], ['border', 'focus-offset'], ['shadow', 'focus']],
  nav: [['nav', 'border-width'], ['nav', 'radius'], ['nav', 'item-radius'],
    ['nav', 'item-border-width'], ['nav', 'indicator-width'],
    ['layout', 'nav-pad'], ['layout', 'nav-gap'], ['layout', 'nav-item-height'],
    ['layout', 'nav-item-pad-x'], ['shadow', 'nav'], ['shadow', 'nav-current'],
    ['type', 'nav-weight'], ['type', 'nav-tracking']],
  tipografia: [['font', 'display'], ['font', 'body'],
    ['type', 'display-weight'], ['type', 'display-tracking'],
    ['type', 'heading-weight'], ['type', 'heading-tracking'],
    ['type', 'heading-scale'], ['type', 'label-weight'],
    ['type', 'label-tracking'], ['type', 'label-transform'],
    ['type', 'button-weight'], ['type', 'button-tracking'],
    ['type', 'button-transform']],
};

/** Quantos tokens de cada papel diferem entre dois escopos (só estrutura). */
function roleDifferences(a, b, theme) {
  const differences = {};
  for (const [role, roleTokens] of Object.entries(STRUCTURAL_ROLES)) {
    differences[role] = roleTokens.filter(([group, name]) => (
      tokenValue(a, theme, group, name) !== tokenValue(b, theme, group, name)
    )).length;
  }
  return differences;
}

const pairsOf = (items) => items.flatMap((a, i) => items.slice(i + 1).map((b) => [a, b]));

for (const theme of THEMES) {
  for (const [a, b] of pairsOf(LANGUAGES)) {
    test(`linguagem é sistema, não máscara de cor — ${a} x ${b} (${theme})`, () => {
      const differences = roleDifferences(a, b, theme);
      const differingRoles = Object.entries(differences)
        .filter(([, count]) => count > 0).map(([role]) => role);
      // Pelo menos 6 dos 7 papéis estruturais diferem, e os que definem
      // forma/movimento/leitura diferem sempre (borda pode coincidir:
      // Glass/MDL/Minimal usam hairline de 1px, e tudo bem).
      assert.ok(differingRoles.length >= 6,
        `${a} x ${b} (${theme}) diferem em só ${differingRoles.length}/7 papéis `
          + `estruturais ${JSON.stringify(differences)} — máscara de cor`);
      for (const role of ['raio', 'sombra', 'motion', 'foco', 'nav', 'tipografia']) {
        assert.ok(differences[role] > 0,
          `${a} x ${b} (${theme}): papel ${role} idêntico ${JSON.stringify(differences)}`);
      }
    });
  }

  for (const [a, b] of pairsOf(FUN_MODES)) {
    test(`modos do Fun diferem entre si em todos os papéis — ${a} x ${b} (${theme})`, () => {
      const differences = roleDifferences(a, b, theme);
      for (const [role, count] of Object.entries(differences)) {
        assert.ok(count > 0,
          `${a} x ${b} (${theme}): papel ${role} idêntico ${JSON.stringify(differences)}`);
      }
    });
  }

  for (const mode of FUN_MODES) {
    test(`modo do Fun é sistema próprio, não o Fun base — ${mode} (${theme})`, () => {
      const differences = roleDifferences(mode, 'fun', theme);
      for (const [role, count] of Object.entries(differences)) {
        assert.ok(count > 0,
          `${mode} x fun (${theme}): papel ${role} idêntico ${JSON.stringify(differences)}`);
      }
    });
  }

  test(`Glass aero != liquid: mais vidro e outra geometria/sombra/nav (${theme})`, () => {
    // Direção do efeito: aero é o glassmorphism máximo.
    for (const name of ['surface-opacity', 'surface-raised-opacity', 'input-opacity',
      'nav-opacity', 'chrome-opacity']) {
      assert.ok(effectOf('aero', theme, name) < effectOf('liquid', theme, name),
        `${theme}: aero ${name} deveria ser mais transparente que liquid`);
    }
    for (const name of ['blur', 'saturate', 'brightness',
      'highlight-opacity', 'highlight-hover-opacity']) {
      assert.ok(effectOf('aero', theme, name) > effectOf('liquid', theme, name),
        `${theme}: aero ${name} deveria ser maior que liquid`);
    }
    // E não é só efeito: raio, sombra e nav também mudam de sistema.
    const differences = roleDifferences('liquid', 'aero', theme);
    for (const role of ['raio', 'sombra', 'nav']) {
      assert.ok(differences[role] > 0,
        `liquid x aero (${theme}): papel ${role} idêntico ${JSON.stringify(differences)}`);
    }
  });
}

// ---------------------------------------------------------------------------
// 2b. Aero perceptível no componente + Fun light != dark (regressão visual)
// ---------------------------------------------------------------------------

for (const theme of THEMES) {
  test(`Aero muda o componente, não só o painel — liquid x aero (${theme})`, () => {
    // Botão primary/chip selecionado consomem accent + accent-opacity +
    // highlight: os três precisam diferir, senão Liquid->Aero é invisível
    // num componente isolado sobre fundo liso (bug reportado no Button).
    for (const name of ['accent', 'accent-hover', 'accent-active', 'accent-soft',
      'focus', 'button-border']) {
      assert.notEqual(colorOf('aero', theme, name), colorOf('liquid', theme, name),
        `${theme}: aero ${name} idêntico ao liquid — primary não muda`);
    }
    assert.ok(effectOf('aero', theme, 'accent-opacity')
      < effectOf('liquid', theme, 'accent-opacity'),
    `${theme}: aero accent-opacity deveria ser mais translúcido que liquid`);
    assert.ok(effectOf('liquid', theme, 'accent-opacity') < 1,
      `${theme}: liquid accent-opacity deveria ser vidro (< 1), não sólido`);
  });

  test(`acento translúcido composto mantém AA — todos os escopos (${theme})`, () => {
    // Primary/chip/badge pintam color-mix(accent, accent-opacity) sobre o
    // que está atrás; on-accent precisa de AA composto sobre bg/surface/
    // raised. Idem danger/success/warning/info (chip/badge selecionados).
    const failures = [];
    for (const scope of SCOPES) {
      const alpha = effectOf(scope, theme, 'accent-opacity');
      // Só o acento é vidro translúcido; danger/success/warning/info
      // selecionados ficam sólidos de propósito (diluir derruba o AA).
      for (const [surface, on] of [['accent', 'on-accent'], ['accent-hover', 'on-accent'],
        ['accent-active', 'on-accent']]) {
        for (const under of ['bg', 'surface', 'surface-raised']) {
          const composed = compositeOver(
            colorOf(scope, theme, surface), solidColor(scope, theme, under), alpha);
          checkPair(failures, scope, theme,
            `${on} sobre ${surface} a ${alpha} sobre ${under}`,
            solidColor(scope, theme, on), composed, 4.5);
        }
      }
      // Badge: texto semântico sobre soft translúcido (surface-opacity).
      const softAlpha = effectOf(scope, theme, 'surface-opacity');
      for (const name of ['accent', 'success', 'warning', 'danger', 'info']) {
        const composed = compositeOver(
          colorOf(scope, theme, `${name}-soft`), solidColor(scope, theme, 'bg'), softAlpha);
        checkPair(failures, scope, theme,
          `${name} sobre ${name}-soft a ${softAlpha} sobre bg (badge)`,
          solidColor(scope, theme, name), composed, 4.5);
      }
    }
    assert.deepEqual(failures, [],
      `falhas de AA no acento translúcido:\n  ${failures.join('\n  ')}`);
  });
}

for (const mode of FUN_MODES) {
  test(`Fun ${mode}: light != dark de forma perceptível (bg e accent)`, () => {
    // Dark->Light tem que mudar fundo E botão de forma óbvia em todo modo
    // do Fun — não só um tom vizinho.
    const bgDark = luminance(solidColor(mode, 'dark', 'bg'));
    const bgLight = luminance(solidColor(mode, 'light', 'bg'));
    assert.ok(bgLight - bgDark > 0.5,
      `${mode}: bg light (${bgLight.toFixed(3)}) não é claramente mais claro `
        + `que o dark (${bgDark.toFixed(3)})`);
    assert.notEqual(colorOf(mode, 'light', 'accent'), colorOf(mode, 'dark', 'accent'),
      `${mode}: accent idêntico em light e dark — botão não muda com o tema`);
    assert.notEqual(colorOf(mode, 'light', 'on-accent'), colorOf(mode, 'dark', 'on-accent'),
      `${mode}: on-accent idêntico em light e dark`);
    assert.notEqual(colorOf(mode, 'light', 'surface'), colorOf(mode, 'dark', 'surface'),
      `${mode}: surface idêntica em light e dark`);
  });
}

// ---------------------------------------------------------------------------
// 3. Zero literal de cor em componente/base
// ---------------------------------------------------------------------------

const componentFiles = readdirSync(join(root, 'src/components'))
  .filter((file) => file.endsWith('.js')).sort();
const componentTags = componentFiles
  .filter((file) => /^aet-[a-z0-9-]+\.js$/.test(file))
  .map((file) => file.replace(/\.js$/, '')).sort();

test('zero hex/rgb/hsl literal em src/components/*.js e src/base.js (exceções listadas)', () => {
  // Exceções documentadas existentes — e só elas:
  //  - aet-color-picker.js: hex no exemplo de uso do cabeçalho é DADO do
  //    consumidor (a cor escolhida), não estilo do DS; o próprio arquivo
  //    documenta isso ("hex aqui é dado do usuário").
  //  - aet-color-picker.js: white/black puros são os extremos de
  //    referência da medição de contraste WCAG (dado de medição).
  // color-mix() derivado de var(--aet-*) não é literal e é permitido;
  // transparent/currentColor e cores de sistema de forced-colors
  // (Canvas, CanvasText, Highlight, ButtonText...) também.
  const DOCUMENTED_HEX = new Map([
    ['src/components/aet-color-picker.js', ['#16a34a', '#2563eb']],
  ]);
  const DOCUMENTED_NAMED = new Map([
    ['src/components/aet-color-picker.js', ['black', 'white']],
  ]);
  const NAMED_PALETTE = 'white|black|red|blue|green|yellow|orange|purple|pink|brown'
    + '|gray|grey|cyan|magenta|lime|navy|teal|olive|maroon|silver|gold';

  const failures = [];
  for (const path of [...componentFiles.map((f) => `src/components/${f}`), 'src/base.js']) {
    const source = read(path);
    const hexes = [...new Set(
      [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toLowerCase()),
    )].sort();
    assert.deepEqual(hexes, DOCUMENTED_HEX.get(path) ?? [],
      `${path}: hex literal fora das exceções documentadas: ${hexes.join(', ') || '(nenhum)'}`);
    // Função de cor com argumento numérico literal (rgb(1,2,3), hsl(210…)).
    // `get hsl() {}` do color-picker é método, não literal; rgb(var(--aet-*))
    // seria derivado de token, não literal.
    for (const match of source.matchAll(
      /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[0-9]/g,
    )) {
      failures.push(`${path}: função de cor literal "${match[0]}"`);
    }
    const named = [...new Set(
      [...source.matchAll(new RegExp(`:\\s*(${NAMED_PALETTE})\\b`, 'g'))].map((m) => m[1]),
    )].sort();
    assert.deepEqual(named, DOCUMENTED_NAMED.get(path) ?? [],
      `${path}: cor nomeada fora das exceções documentadas: ${named.join(', ') || '(nenhuma)'}`);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

// ---------------------------------------------------------------------------
// 4. Toda var(--aet-*) de src/ resolve em todo escopo efetivo do CSS
// ---------------------------------------------------------------------------

/** Blocos de topo do CSS gerado: seletor -> conjunto de --aet-* definidos. */
function cssBlocks() {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = new Map();
  let index = 0;
  while (index < stripped.length) {
    const open = stripped.indexOf('{', index);
    if (open === -1) break;
    const selector = stripped.slice(index, open).trim();
    let depth = 1;
    let end = open + 1;
    while (end < stripped.length && depth > 0) {
      if (stripped[end] === '{') depth += 1;
      else if (stripped[end] === '}') depth -= 1;
      end += 1;
    }
    const body = stripped.slice(open + 1, end - 1);
    blocks.set(selector, new Set(
      [...body.matchAll(/(--aet-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
    ));
    index = end;
  }
  return blocks;
}

const blocks = cssBlocks();
const selectorFor = (scope, theme) => {
  if (FUN_MODES.includes(scope)) {
    return `[data-aether-language="fun"][data-aether-mode="${scope}"]`
      + (theme === 'light' ? '[data-aether-theme="light"]' : '');
  }
  if (GLASS_MODES.includes(scope)) {
    return `[data-aether-language="glass"][data-aether-mode="${scope}"]`
      + (theme === 'light' ? '[data-aether-theme="light"]' : '');
  }
  return `[data-aether-language="${scope}"]`
    + (theme === 'light' ? '[data-aether-theme="light"]' : '');
};

/** Variáveis vigentes num escopo: raiz (base) + linguagem/tema + modo/tema. */
function effectiveVars(scope, theme) {
  const vars = new Set(blocks.get(':root'));
  for (const name of blocks.get(selectorFor(languageOf(scope), theme)) ?? []) vars.add(name);
  if (ALL_MODES.includes(scope)) {
    for (const name of blocks.get(selectorFor(scope, theme)) ?? []) vars.add(name);
  }
  return vars;
}

/** Referências --aet-* de um arquivo: var(--aet-*) e strings '--aet-*'. */
function referencedVars(source) {
  const refs = new Set();
  // Nome termina em alfanumérico: "var(--aet-chart-series-N, …)" em
  // comentário não vira a variável fantasma --aet-chart-series-.
  for (const match of source.matchAll(
    /var\(\s*(--aet-[a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9-])/g,
  )) {
    refs.add(match[1]);
  }
  for (const match of source.matchAll(/['"`](--aet-[a-z0-9]+(?:-[a-z0-9]+)*)['"`]/g)) {
    refs.add(match[1]);
  }
  return refs;
}

const sourceFiles = [
  ...componentFiles.map((f) => `src/components/${f}`),
  'src/base.js', 'src/index.js', 'src/toast.js', 'src/components.css',
];
const referencesByFile = new Map(
  sourceFiles.map((path) => [path, referencedVars(read(path))]),
);
const allReferences = new Set([...referencesByFile.values()].flatMap((refs) => [...refs]));

// Custom properties que NÃO são tokens do DS, documentadas uma a uma:
// override do consumidor (sempre com fallback semântico) ou estado escrito
// pelo próprio componente via setProperty (sempre com fallback).
const CONSUMER_VARS = new Map([
  ['--aet-chart-series-1', 'override do consumidor; fallback --aet-color-accent'],
  ['--aet-chart-series-2', 'override do consumidor; fallback --aet-color-info'],
  ['--aet-chart-series-3', 'override do consumidor; fallback --aet-color-success'],
  ['--aet-chart-series-4', 'override do consumidor; fallback --aet-color-warning'],
  ['--aet-chart-series-5', 'override do consumidor; fallback --aet-color-danger'],
  ['--aet-chart-series-6', 'override do consumidor; fallback color-mix de tokens'],
  ['--aet-chart-series-7', 'override do consumidor; fallback color-mix de tokens'],
  ['--aet-chart-series-8', 'override do consumidor; fallback color-mix de tokens'],
  ['--aet-kanban-column-width', 'override do consumidor; fallback de largura'],
  ['--aet-map-ratio', 'override do consumidor; fallback de proporção'],
  ['--aet-video-ratio', 'override do consumidor; fallback de proporção'],
  ['--aet-fill', 'estado do aet-slider via setProperty; fallback 0%'],
  ['--aet-tree-level', 'estado do aet-tree via setProperty; fallback 1'],
]);

test('exceções de var(--aet-*) têm fallback ou setProperty no arquivo que usa', () => {
  const failures = [];
  for (const [path, refs] of referencesByFile) {
    const source = read(path);
    for (const name of refs) {
      if (!CONSUMER_VARS.has(name)) continue;
      const hasFallback = new RegExp(`var\\(\\s*${name}\\s*,`).test(source);
      const isWritten = source.includes(`setProperty('${name}'`)
        || source.includes(`setProperty("${name}"`);
      if (!hasFallback && !isWritten) {
        failures.push(`${path}: ${name} (${CONSUMER_VARS.get(name)}) `
          + 'sem fallback nem setProperty — resolveria para nada');
      }
    }
  }
  // Exceção que ninguém mais usa sai da lista (não vira permissão eterna).
  for (const name of CONSUMER_VARS.keys()) {
    assert.ok(allReferences.has(name),
      `${name} está nas exceções mas nenhum arquivo em src/ referencia — remova da lista`);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('paridade de variáveis semânticas entre linguagens/temas; modo não inventa nome', () => {
  const reference = blocks.get(selectorFor('glass', 'dark'));
  assert.ok(reference?.size > 0, 'bloco glass/dark ausente do CSS gerado');
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      assert.deepEqual(
        [...(blocks.get(selectorFor(language, theme)) ?? [])].sort(),
        [...reference].sort(),
        `${language}/${theme} define conjunto de variáveis diferente de glass/dark`,
      );
    }
  }
  for (const mode of ALL_MODES) {
    for (const theme of THEMES) {
      const modeVars = blocks.get(selectorFor(mode, theme));
      assert.ok(modeVars?.size > 0, `bloco do modo ${mode}/${theme} ausente do CSS gerado`);
      for (const name of modeVars) {
        assert.ok(reference.has(name),
          `modo ${mode}/${theme} define ${name}, que não existe na linguagem base (órfã)`);
      }
    }
  }
});

for (const scope of SCOPES) {
  for (const theme of THEMES) {
    test(`toda var(--aet-*) de src/ resolve — ${scope} ${theme}`, () => {
      const effective = effectiveVars(scope, theme);
      const missing = [...allReferences]
        .filter((name) => !CONSUMER_VARS.has(name) && !effective.has(name))
        .sort();
      assert.deepEqual(missing, [],
        `${scope}/${theme}: variáveis referenciadas em src/ sem definição no escopo: `
          + missing.map((name) => `${name} (${[...referencesByFile]
            .filter(([, refs]) => refs.has(name)).map(([path]) => path).join(', ')})`)
            .join('; '));
    });
  }
}

// ---------------------------------------------------------------------------
// 5. Densidades
// ---------------------------------------------------------------------------

const CONTROL_TOKENS = ['height-sm', 'height-md', 'height-lg', 'padding-x', 'padding-y'];
const densityValue = (density, name) => parseFloat(
  resolveTokenValue(tokens, ['density', density, 'control', name]),
);

test('densidades: altura e espaçamento diferem, compact é menor e ordenado', () => {
  for (const name of CONTROL_TOKENS) {
    assert.ok(densityValue('compact', name) < densityValue('comfortable', name),
      `density compact control.${name} (${densityValue('compact', name)}px) deveria ser `
        + `menor que comfortable (${densityValue('comfortable', name)}px)`);
  }
  for (const density of ['comfortable', 'compact']) {
    assert.ok(densityValue(density, 'height-sm') < densityValue(density, 'height-md')
      && densityValue(density, 'height-md') < densityValue(density, 'height-lg'),
    `density ${density}: alturas sm/md/lg fora de ordem`);
    // Alvo de toque mínimo do WCAG 2.2 AA (2.5.8: 24px) mesmo no compact.
    assert.ok(densityValue(density, 'height-sm') >= 24,
      `density ${density}: height-sm abaixo do alvo mínimo de 24px`);
  }
  // Comfortable é o padrão: igual à base compartilhada.
  for (const name of CONTROL_TOKENS) {
    assert.equal(
      resolveTokenValue(tokens, ['density', 'comfortable', 'control', name]),
      resolveTokenValue(tokens, ['base', 'control', name]),
      `density comfortable control.${name} deveria ser igual a base.control.${name}`,
    );
  }
});

test('densidades resolvem no CSS e o eixo é ortogonal (só tokens de controle)', () => {
  for (const density of ['comfortable', 'compact']) {
    const vars = blocks.get(`[data-aether-density="${density}"]`);
    assert.deepEqual([...(vars ?? [])].sort(),
      CONTROL_TOKENS.map((name) => `--aet-control-${name}`).sort(),
      `bloco de densidade ${density} deveria definir só os tokens de controle`);
    for (const name of CONTROL_TOKENS) {
      const value = resolveTokenValue(tokens, ['density', density, 'control', name]);
      assert.ok(css.includes(`--aet-control-${name}: ${value};`),
        `CSS sem --aet-control-${name}: ${value} (densidade ${density})`);
    }
  }
  // Os tokens de controle são de fato consumidos pelos componentes.
  for (const name of CONTROL_TOKENS) {
    assert.ok(allReferences.has(`--aet-control-${name}`),
      `--aet-control-${name} não é referenciado em src/ (densidade sem efeito)`);
  }
});

// ---------------------------------------------------------------------------
// 6. Manifesto = componentes reais; versão = package.json
// ---------------------------------------------------------------------------

test('manifesto é exatamente os aet-*.js reais e a versão é a do package.json', () => {
  const manifestTags = manifest.components.map((component) => component.tag);
  assert.equal(new Set(manifestTags).size, manifestTags.length,
    'manifesto tem tag duplicada');
  const missing = componentTags.filter((tag) => !manifestTags.includes(tag));
  const invented = manifestTags.filter((tag) => !componentTags.includes(tag));
  assert.deepEqual({ missing, invented }, { missing: [], invented: [] },
    `manifesto fora de sincronia com src/components (total real derivado: `
      + `${componentTags.length}) — rode node scripts/build-manifest.mjs. `
      + `Faltam no manifesto: ${missing.join(', ') || '(nenhum)'}; `
      + `inventados no manifesto: ${invented.join(', ') || '(nenhum)'}`);
  assert.equal(manifest.version, pkg.version,
    `versão do manifesto (${manifest.version}) != package.json (${pkg.version}) `
      + '— rode node scripts/build-manifest.mjs');
});

// ---------------------------------------------------------------------------
// 7. llms.txt / llms-full.txt / skill mencionam todos os componentes reais
// ---------------------------------------------------------------------------

for (const path of ['llms.txt', 'llms-full.txt', 'skills/aether-ds/SKILL.md']) {
  test(`${path} menciona todos os componentes reais (${componentTags.length} derivados)`, () => {
    const content = read(path);
    const missing = componentTags.filter((tag) => !new RegExp(
      `(?<![a-z0-9-])${tag}(?![a-z0-9-])`,
    ).test(content));
    assert.deepEqual(missing, [],
      `${path} não menciona: ${missing.join(', ')} `
        + '(regenere a camada AI / atualize a skill na mesma rodada)');
  });
}

// ---------------------------------------------------------------------------
// 8. Contagens citadas = total real derivado
// ---------------------------------------------------------------------------

const COUNT_PATTERNS = [
  // "68 Web Components", "68 framework-agnostic Web Components",
  // "68 `aet-*` Web Components", "68 aet-* Web Components"
  /(\d+)\s+(?:framework-agnostic\s+)?(?:`?aet-\*`?\s+)?Web Components\b/g,
  // "68 components.", "os 68 componentes", "all 68\ncomponents"
  /(\d+)\s+(?:components|componentes)\b/gi,
  // badge do README: components-68-blue
  /badge\/components-(\d+)-/g,
  // "68-component library"
  /(\d+)-component\b/g,
  // "## Components (68 + child elements)"
  /\b(?:Components|Componentes)\s*\((\d+)\b/g,
];

for (const path of [
  'README.md', 'site/index.html', 'site/main.js',
  'stories/docs/intro/Intro.jsx', 'skills/aether-ds/SKILL.md', 'AGENTS.md',
]) {
  test(`contagem de componentes citada em ${path} = total real (${componentTags.length})`, () => {
    const content = read(path);
    const citations = [];
    const seenAt = new Set();
    for (const pattern of COUNT_PATTERNS) {
      for (const match of content.matchAll(pattern)) {
        if (seenAt.has(match.index)) continue;
        seenAt.add(match.index);
        const line = content.slice(0, match.index).split('\n').length;
        citations.push({ value: Number(match[1]), line, text: match[0].replace(/\s+/g, ' ') });
      }
    }
    assert.ok(citations.length > 0,
      `${path}: nenhuma contagem de componentes encontrada — se a citação foi `
        + 'removida de propósito, atualize este teste; se o formato mudou, '
        + 'o padrão de busca apodreceu');
    const wrong = citations.filter((citation) => citation.value !== componentTags.length);
    assert.deepEqual(wrong, [],
      `${path} cita contagem divergente do total real derivado `
        + `(${componentTags.length} arquivos aet-*.js): `
        + wrong.map((c) => `linha ${c.line}: "${c.text}"`).join('; '));
  });
}
