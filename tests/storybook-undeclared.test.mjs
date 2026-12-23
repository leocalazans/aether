/**
 * storybook-undeclared.test.mjs — nenhum identificador livre não
 * declarado em stories/** nem .storybook/**.
 *
 * Regressões que este arquivo existe para pegar (mesma classe, três
 * vezes em 2026-12-23):
 *  - `isGlass` usado fora do componente no addon de modos: derrubou o
 *    manager inteiro do Storybook;
 *  - `LANGUAGES` usado sem declarar em stories/docs/intro/Intro.jsx:
 *    ReferenceError na Introduction, página morta;
 *  - `MODES`/`GLASS_MODES` idem na mesma Intro: os chips de modo do
 *    Fun e do Glass quebrariam ao selecionar a linguagem ("o botão
 *    ainda não está funcionando nem pro glass nem pro fun").
 *
 * O build NÃO pega isso (identificador livre é erro de runtime, não de
 * compilação) e importar o arquivo também não — só quebra quando o
 * caminho executa. Por isso a análise é estática de escopo: esbuild
 * transforma o JSX, acorn parseia, e toda referência precisa resolver
 * para uma declaração no escopo (import, var/let/const, parâmetro,
 * função, classe, catch) ou para um global conhecido do browser/JS.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';
import { transformSync } from 'esbuild';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const GLOBALS = new Set(
  (
    'globalThis undefined NaN Infinity eval isFinite isNaN parseFloat parseInt ' +
    'decodeURI decodeURIComponent encodeURI encodeURIComponent Object Function ' +
    'Boolean Symbol Error AggregateError EvalError RangeError ReferenceError ' +
    'SyntaxError TypeError URIError Number BigInt Math Date String RegExp Array ' +
    'Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array ' +
    'Uint32Array Float32Array Float64Array BigInt64Array BigUint64Array Map Set ' +
    'WeakMap WeakSet WeakRef FinalizationRegistry ArrayBuffer SharedArrayBuffer ' +
    'DataView Atomics JSON Promise Reflect Proxy Intl console window document ' +
    'navigator location history localStorage sessionStorage setTimeout ' +
    'clearTimeout setInterval clearInterval requestAnimationFrame ' +
    'cancelAnimationFrame fetch URL URLSearchParams CustomEvent Event ' +
    'HTMLElement Element Node customElements getComputedStyle matchMedia ' +
    'IntersectionObserver ResizeObserver MutationObserver FormData Blob File ' +
    'FileReader Image Audio Option alert confirm prompt queueMicrotask ' +
    'structuredClone crypto performance atob btoa TextEncoder TextDecoder ' +
    'AbortController DOMParser XMLSerializer CSS process Buffer __dirname ' +
    '__filename require module exports'
  ).split(' '),
);

function patternNames(node, out = []) {
  if (!node) return out;
  switch (node.type) {
    case 'Identifier':
      out.push(node.name);
      break;
    case 'ObjectPattern':
      for (const p of node.properties) {
        patternNames(p.type === 'RestElement' ? p.argument : p.value, out);
      }
      break;
    case 'ArrayPattern':
      for (const e of node.elements) patternNames(e, out);
      break;
    case 'RestElement':
      patternNames(node.argument, out);
      break;
    case 'AssignmentPattern':
      patternNames(node.left, out);
      break;
  }
  return out;
}

/** Linha gerada (1-based) -> linha original, via sourcemap do esbuild. */
function lineMapper(mapJson) {
  if (!mapJson) return (line) => line;
  const { mappings } = JSON.parse(mapJson);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const decode = (str) => {
    const out = [];
    let shift = 0;
    let value = 0;
    for (const ch of str) {
      const digit = B64.indexOf(ch);
      value |= (digit & 31) << shift;
      if (digit & 32) shift += 5;
      else {
        out.push(value & 1 ? -(value >> 1) : value >> 1);
        value = 0;
        shift = 0;
      }
    }
    return out;
  };
  const segmentsByLine = [];
  let origLine = 0;
  let origCol = 0;
  mappings.split(';').forEach((lineMappings, generatedIdx) => {
    let genCol = 0;
    const segments = [];
    for (const segment of lineMappings.split(',').filter(Boolean)) {
      const fields = decode(segment);
      genCol += fields[0];
      if (fields.length >= 4) {
        origLine += fields[2];
        origCol += fields[3];
        segments.push({ genCol, origLine: origLine + 1 });
      }
    }
    segmentsByLine[generatedIdx] = segments;
  });
  return (line, column = 0) => {
    const segments = segmentsByLine[line - 1] || [];
    let best = null;
    for (const segment of segments) {
      if (segment.genCol <= column) best = segment;
    }
    return best ? best.origLine : line;
  };
}

/** Referências não declaradas de um fonte JS/JSX: [{ name, line }]. */
export function undeclaredRefs(source, filename = 'file.jsx') {
  let code = source;
  let mapLine = (line) => line;
  if (filename.endsWith('.jsx')) {
    const transformed = transformSync(source, {
      loader: 'jsx',
      format: 'esm',
      jsx: 'transform',
      sourcemap: true,
    });
    code = transformed.code;
    mapLine = lineMapper(transformed.map);
  }
  const ast = acorn.parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    locations: true,
  });

  const nodeScope = new Map();
  const newScope = (node, kind, parent) => {
    const scope = { kind, parent, names: new Set() };
    nodeScope.set(node, scope);
    return scope;
  };
  const moduleScope = newScope(ast, 'module', null);
  const varScope = (scope) => {
    let s = scope;
    while (s && s.kind === 'block') s = s.parent;
    return s || moduleScope;
  };
  const children = (node, fn) => {
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'start' || key === 'end') continue;
      const value = node[key];
      if (Array.isArray(value)) {
        for (const child of value) if (child?.type) fn(child);
      } else if (value?.type) fn(value);
    }
  };

  // Passo 1: escopos e declarações (hoisting incluído: a declaração
  // vale para o escopo inteiro, como no runtime).
  const visitDecl = (node, scope) => {
    if (!node?.type) return;
    nodeScope.set(node, scope);
    let cur = scope;
    switch (node.type) {
      case 'ImportDeclaration':
        for (const sp of node.specifiers) moduleScope.names.add(sp.local.name);
        return;
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression': {
        if (node.type === 'FunctionDeclaration' && node.id) {
          varScope(scope).names.add(node.id.name);
        }
        cur = newScope(node, 'function', scope);
        if (node.type === 'FunctionExpression' && node.id) cur.names.add(node.id.name);
        for (const param of node.params) {
          for (const name of patternNames(param)) cur.names.add(name);
          visitDecl(param, cur);
        }
        visitDecl(node.body, cur);
        return;
      }
      case 'ClassDeclaration':
      case 'ClassExpression': {
        if (node.type === 'ClassDeclaration' && node.id) scope.names.add(node.id.name);
        cur = newScope(node, 'block', scope);
        if (node.id) cur.names.add(node.id.name);
        if (node.superClass) visitDecl(node.superClass, scope);
        visitDecl(node.body, cur);
        return;
      }
      case 'BlockStatement':
      case 'StaticBlock':
      case 'SwitchStatement':
      case 'ForStatement':
      case 'ForInStatement':
      case 'ForOfStatement': {
        cur = newScope(node, 'block', scope);
        children(node, (child) => visitDecl(child, cur));
        return;
      }
      case 'CatchClause': {
        cur = newScope(node, 'block', scope);
        if (node.param) {
          for (const name of patternNames(node.param)) cur.names.add(name);
        }
        visitDecl(node.body, cur);
        return;
      }
      case 'VariableDeclaration': {
        const target = node.kind === 'var' ? varScope(scope) : scope;
        for (const decl of node.declarations) {
          for (const name of patternNames(decl.id)) target.names.add(name);
        }
        break;
      }
    }
    children(node, (child) => visitDecl(child, cur));
  };
  visitDecl(ast, moduleScope);

  // Passo 2: referências (posições que leem/escrevem um nome).
  const refs = [];
  const visitPatternRefs = (node, scope) => {
    if (!node) return;
    switch (node.type) {
      case 'Identifier':
        return; // declaração, não referência
      case 'AssignmentPattern':
        visitPatternRefs(node.left, scope);
        visitRef(node.right, scope);
        return;
      case 'ObjectPattern':
        for (const p of node.properties) {
          if (p.type === 'RestElement') visitPatternRefs(p.argument, scope);
          else {
            if (p.computed) visitRef(p.key, scope);
            visitPatternRefs(p.value, scope);
          }
        }
        return;
      case 'ArrayPattern':
        node.elements.forEach((e) => visitPatternRefs(e, scope));
        return;
      case 'RestElement':
        visitPatternRefs(node.argument, scope);
        return;
      default:
        visitRef(node, scope);
    }
  };
  const visitRef = (node, scope) => {
    if (!node?.type) return;
    const cur = nodeScope.get(node) || scope;
    switch (node.type) {
      case 'Identifier':
        refs.push({ name: node.name, scope: cur, line: node.loc?.start.line, column: node.loc?.start.column });
        return;
      case 'ImportDeclaration':
      case 'ExportAllDeclaration':
      case 'BreakStatement':
      case 'ContinueStatement':
      case 'MetaProperty':
        return;
      case 'ExportNamedDeclaration':
        if (node.declaration) visitRef(node.declaration, cur);
        else if (!node.source) {
          for (const sp of node.specifiers) {
            refs.push({ name: sp.local.name, scope: cur, line: sp.loc?.start.line, column: sp.loc?.start.column });
          }
        }
        return;
      case 'ExportDefaultDeclaration':
        visitRef(node.declaration, cur);
        return;
      case 'MemberExpression':
        visitRef(node.object, cur);
        if (node.computed) visitRef(node.property, cur);
        return;
      case 'Property':
        if (node.computed) visitRef(node.key, cur);
        visitRef(node.value, cur);
        return;
      case 'MethodDefinition':
      case 'PropertyDefinition':
        if (node.computed) visitRef(node.key, cur);
        if (node.value) visitRef(node.value, cur);
        return;
      case 'VariableDeclarator':
        visitPatternRefs(node.id, cur);
        if (node.init) visitRef(node.init, cur);
        return;
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        for (const param of node.params) visitPatternRefs(param, cur);
        visitRef(node.body, cur);
        return;
      case 'ClassDeclaration':
      case 'ClassExpression':
        if (node.superClass) visitRef(node.superClass, cur.parent || cur);
        visitRef(node.body, cur);
        return;
      case 'CatchClause':
        if (node.param) visitPatternRefs(node.param, cur);
        visitRef(node.body, cur);
        return;
      case 'LabeledStatement':
        visitRef(node.body, cur);
        return;
    }
    children(node, (child) => visitRef(child, cur));
  };
  visitRef(ast, moduleScope);

  const bad = [];
  for (const ref of refs) {
    if (GLOBALS.has(ref.name)) continue;
    let scope = ref.scope;
    let found = false;
    while (scope) {
      if (scope.names.has(ref.name)) {
        found = true;
        break;
      }
      scope = scope.parent;
    }
    if (!found) bad.push({ name: ref.name, line: mapLine(ref.line, ref.column) });
  }
  return bad;
}

function sourceFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...sourceFiles(path));
    else if (/\.(js|jsx)$/.test(entry)) out.push(path);
  }
  return out;
}

test('analisador pega identificador livre (autoteste isGlass/LANGUAGES/MODES)', () => {
  const broken = `
    function Tool() { const isGlass = true; return isGlass; }
    export const title = isGlass ? 'Glass mode' : 'Fun mode';
    export const tabs = LANGUAGES.map((l) => l);
    export const chips = [...MODES, ...GLASS_MODES];
  `;
  const names = undeclaredRefs(broken, 'broken.js').map((r) => r.name);
  assert.deepEqual(names.sort(), ['GLASS_MODES', 'LANGUAGES', 'MODES', 'isGlass']);

  const fixed = `
    const LANGUAGES = ['glass']; const MODES = []; const GLASS_MODES = [];
    function Tool() { const isGlass = true; return isGlass; }
    export const tabs = LANGUAGES.map((l) => l);
    export const chips = [...MODES, ...GLASS_MODES];
  `;
  assert.deepEqual(undeclaredRefs(fixed, 'fixed.js'), []);
});

test('stories/** e .storybook/** sem identificador não declarado', () => {
  const files = [
    ...sourceFiles(join(ROOT, 'stories')),
    ...sourceFiles(join(ROOT, '.storybook')),
  ];
  assert.ok(files.length > 90, `esperava >90 arquivos, achei ${files.length}`);
  const problems = [];
  for (const file of files) {
    const bad = undeclaredRefs(readFileSync(file, 'utf8'), file);
    const unique = [...new Map(bad.map((b) => [`${b.name}@${b.line}`, b])).values()];
    for (const b of unique) {
      problems.push(`${relative(ROOT, file)}:${b.line} ${b.name} não declarado`);
    }
  }
  assert.deepEqual(problems, []);
});

test('Introduction renderiza em Glass e Fun (chips Liquid/Aero e modos do Fun)', async () => {
  const render = async (search) => {
    globalThis.window = {
      location: { search },
      matchMedia: () => ({ matches: false }),
      addEventListener() {},
      removeEventListener() {},
    };
    globalThis.window.parent = globalThis.window;
    let src = readFileSync(join(ROOT, 'stories/docs/intro/Intro.jsx'), 'utf8');
    src = src
      .replace("import './intro.css';", '')
      .replace("from 'react'", "from 'react'")
      .replace(
        "from '../globals.js'",
        `from ${JSON.stringify(new URL('../stories/docs/globals.js', import.meta.url).href)}`,
      );
    const code = transformSync(src, { loader: 'jsx', format: 'esm', jsx: 'transform' }).code;
    // 'react' nu não resolve a partir de data: — troca pelo arquivo real.
    const reactUrl = new URL('../node_modules/react/index.js', import.meta.url).href;
    const mod = await import(
      'data:text/javascript,' +
        encodeURIComponent(code.replaceAll('from "react"', `from ${JSON.stringify(reactUrl)}`)),
    );
    const React = (await import('react')).default;
    const { renderToString } = await import('react-dom/server');
    return renderToString(React.createElement(mod.default));
  };

  const glass = await render('?globals=language:glass;glassMode:aero');
  assert.match(glass, /data-aether-language="glass"/);
  assert.match(glass, />Liquid</);
  assert.match(glass, />Aero</);

  const fun = await render('?globals=language:fun;mode:editorial');
  assert.match(fun, /data-aether-language="fun"/);
  for (const mode of ['Cartoon', 'Editorial', 'Geometric', 'Pop']) {
    assert.match(fun, new RegExp(`>${mode}<`), `chip ${mode} não renderizou`);
  }
});
