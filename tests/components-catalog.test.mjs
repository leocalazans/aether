/**
 * Catálogo público de componentes (/components/).
 *
 * O catálogo não pode virar uma segunda lista manual: ele lê o mesmo
 * src/manifest.json do llms.txt/MCP/skill. Estes testes provam busca,
 * agrupamento, links do Storybook e a ligação landing/build.
 * Rodar: node --test tests/components-catalog.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATEGORY_ORDER,
  filterComponents,
  groupComponents,
  previewMarkup,
  storybookDocsId,
} from '../site/components/catalog-core.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const manifest = JSON.parse(read('src/manifest.json'));
const components = manifest.components;

test('catálogo cobre os 83 componentes do manifesto, agrupados sem perda', () => {
  assert.equal(components.length, 83);
  const groups = groupComponents(components);
  assert.deepEqual(groups.map((group) => group.category), CATEGORY_ORDER);
  assert.equal(groups.reduce((total, group) => total + group.components.length, 0), 83);
  assert.deepEqual(
    groups.flatMap((group) => group.components.map((component) => component.tag)).sort(),
    components.map((component) => component.tag).sort(),
  );
});

test('busca do catálogo encontra por nome, tag, atributo e evento', () => {
  assert.equal(
    filterComponents(components, { query: 'aet-button' })[0].tag,
    'aet-button',
  );
  assert.ok(filterComponents(components, { query: 'dialog delete' })
    .some((component) => component.tag === 'aet-dialog'));
  assert.ok(filterComponents(components, { query: 'dismissible' })
    .some((component) => component.tag === 'aet-alert'));
  assert.ok(filterComponents(components, { query: 'aet-selection-change' })
    .some((component) => component.tag === 'aet-data-grid'));
  assert.ok(filterComponents(components, { query: 'DIALOG' })
    .some((component) => component.tag === 'aet-dialog'));
});

test('filtro de categoria do catálogo não mistura categorias', () => {
  for (const category of CATEGORY_ORDER) {
    const filtered = filterComponents(components, { category });
    assert.ok(filtered.length > 0, `${category} sem componentes`);
    assert.ok(filtered.every((component) => component.category === category));
  }
});

test('links do catálogo apontam para a Docs certa do Storybook', () => {
  const byTag = new Map(components.map((component) => [component.tag, component]));
  assert.equal(storybookDocsId(byTag.get('aet-button')), 'components-actions-button--docs');
  assert.equal(storybookDocsId(byTag.get('aet-icon-button')), 'components-actions-iconbutton--docs');
  assert.equal(storybookDocsId(byTag.get('aet-avatar-group')), 'components-data-avatargroup--docs');
  assert.equal(storybookDocsId(byTag.get('aet-command-palette')), 'components-actions-commandpalette--docs');

  const ids = components.map(storybookDocsId);
  assert.equal(new Set(ids).size, components.length, 'IDs de Docs duplicados');

  const storybookIndex = join(root, 'storybook-static/index.json');
  if (existsSync(storybookIndex)) {
    const entries = JSON.parse(readFileSync(storybookIndex, 'utf8')).entries ?? {};
    for (const id of ids) assert.ok(entries[id], `Storybook sem a Docs ${id}`);
  }
});

test('preview do catálogo nunca executa script do exemplo', () => {
  const dialog = components.find((component) => component.tag === 'aet-dialog');
  const markup = previewMarkup(dialog.example);
  assert.ok(markup.includes('<aet-dialog'));
  assert.ok(!markup.includes('<script'));
  assert.ok(!markup.includes('.show()'));
});

test('página do catálogo lê o manifesto e expõe busca + eixos', () => {
  const html = read('site/components/index.html');
  const js = read('site/components/components.js');
  const css = read('site/components/components.css');

  assert.ok(js.includes("fetch('../assets/aether/src/manifest.json'"));
  assert.ok(html.includes('id="component-search"'));
  for (const attribute of [
    'data-axis-language',
    'data-axis-glass-mode',
    'data-axis-fun-mode',
    'data-axis-theme',
    'data-axis-density',
  ]) {
    assert.ok(html.includes(attribute), `toolbar sem ${attribute}`);
  }
  assert.ok(html.includes('<noscript>'));
  assert.ok(html.includes('href="../storybook/"'));
  assert.match(css, /@media \(max-width: 64rem\)[\s\S]*\.component-nav \{ display: none; \}/);
});

test('landing e build apontam para /components/ sem esconder o Storybook', () => {
  const landing = read('site/index.html');
  const buildSite = read('scripts/build-site.mjs');

  assert.ok(landing.includes('href="components/"'));
  assert.ok(landing.includes('href="storybook/"'));
  assert.ok(buildSite.includes("site', 'components', 'index.html'"));
  assert.ok(buildSite.includes('/components/      public component catalog'));
});

test('API do manifesto não tem atributo sem descrição nem booleano como string', () => {
  for (const component of components) {
    for (const attribute of component.attributes) {
      assert.ok(attribute.description?.trim(),
        `${component.tag} ${attribute.name} sem descrição`);
    }
  }
  const byTag = new Map(components.map((component) => [component.tag, component]));
  const chart = Object.fromEntries(
    byTag.get('aet-chart').attributes.map((attribute) => [attribute.name, attribute.type]));
  assert.equal(chart['show-values'], 'boolean');
  assert.equal(chart['no-legend'], 'boolean');
  assert.equal(chart['show-table'], 'boolean');
  const button = Object.fromEntries(
    byTag.get('aet-button').attributes.map((attribute) => [attribute.name, attribute.type]));
  assert.equal(button.value, 'string');
  assert.equal(button.loading, 'boolean');
});
