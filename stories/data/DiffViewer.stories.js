import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Changes to app.js',
    before: 'Before',
    after: 'After',
    added: 'Added',
    removed: 'Removed',
    split: 'Split view',
    collapsed: 'Collapsed context (context="2")',
    identical: 'Identical texts',
    identicalLabel: 'No differences.',
    note: 'Line diff computed locally (LCS); +n −n statistics in the header.',
  },
  'pt-BR': {
    label: 'Alterações em app.js',
    before: 'Antes',
    after: 'Depois',
    added: 'Adicionado',
    removed: 'Removido',
    split: 'Visão lado a lado',
    collapsed: 'Contexto colapsado (context="2")',
    identical: 'Textos idênticos',
    identicalLabel: 'Sem diferenças.',
    note: 'Diff de linhas calculado localmente (LCS); estatísticas +n −n no cabeçalho.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const OLD_TEXT = [
  'const port = 3000;',
  'const host = "localhost";',
  '',
  'function start() {',
  '  console.log("starting");',
  '  server.listen(port);',
  '}',
  '',
  'start();',
].join('\n');

const NEW_TEXT = [
  'const port = process.env.PORT ?? 3000;',
  'const host = "0.0.0.0";',
  '',
  'function start() {',
  '  console.log(`listening on ${host}:${port}`);',
  '  server.listen(port, host);',
  '}',
  '',
  'start();',
].join('\n');

const LONG_OLD = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n');
const LONG_NEW = LONG_OLD.replace('line 15', 'line fifteen (changed)');

function viewer(c, oldText, newText, extra = '') {
  return el(
    `<aet-diff-viewer label="${c.label}" old-label="${c.before}"
       new-label="${c.after}" added-label="${c.added}"
       removed-label="${c.removed}"
       identical-label="${c.identicalLabel}" ${extra}></aet-diff-viewer>`,
    (root) => {
      const node = root.querySelector('aet-diff-viewer');
      node.oldText = oldText;
      node.newText = newText;
    },
  );
}

export default {
  title: 'Components/Data/DiffViewer',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Line-by-line diff viewer (own LCS implementation): unified or split mode, line numbers, +n −n statistics, collapsible unchanged context.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    const wrap = document.createElement('div');
    wrap.append(viewer(c, OLD_TEXT, NEW_TEXT), note(c.note));
    return wrap;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    const wrap = document.createElement('div');
    const split = document.createElement('div');
    split.innerHTML = section(c.split, '');
    split.firstElementChild.append(viewer(c, OLD_TEXT, NEW_TEXT, 'mode="split"'));
    const collapsed = document.createElement('div');
    collapsed.innerHTML = section(c.collapsed, '');
    collapsed.firstElementChild.append(viewer(c, LONG_OLD, LONG_NEW, 'context="2"'));
    const identical = document.createElement('div');
    identical.innerHTML = section(c.identical, '');
    identical.firstElementChild.append(viewer(c, OLD_TEXT, OLD_TEXT));
    wrap.append(split, collapsed, identical);
    return wrap;
  },
};
