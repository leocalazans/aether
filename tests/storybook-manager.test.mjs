/**
 * storybook-manager.test.mjs — o código do manager do Storybook não pode
 * derrubar o Storybook inteiro.
 *
 * Regressão que este arquivo existe para pegar: o bug `isGlass`
 * (0df21cd) — variável definida dentro do componente FunModeTool e usada
 * no callback de `addons.register`. Importar o arquivo NÃO quebrava; só
 * quebrava quando o Storybook invocava o callback de registro, e aí o
 * manager inteiro caía ("Storybook fora do ar"). Por isso o teste executa
 * de verdade, com mocks de 'storybook/manager-api',
 * 'storybook/theming/create' e 'react' via loader do Node:
 *  1. import de .storybook/manager.js e .storybook/addons/fun-mode.js;
 *  2. invocação de TODOS os callbacks de addons.register com uma api mock;
 *  3. render do tool registrado nas linguagens glass/fun/minimal;
 *  4. sidebar.renderLabel/renderAriaLabel: contagem de componentes
 *     derivada do hash do índice (nunca hardcoded) e fallback seguro
 *     quando a api quebra;
 *  5. auto-expand da sidebar: ao chegar o índice (setIndex), emite
 *     'storiesExpandAll' uma única vez por carregamento.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

// Estado compartilhado entre o teste e os mocks (módulos data: não têm
// como importar o teste; globalThis é a ponte).
const listeners = new Map();
const channel = {
  on(type, handler) {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(handler);
  },
  off() {},
  emit(type, ...args) {
    state.emitted.push(type);
    for (const handler of listeners.get(type) ?? []) handler(...args);
  },
};
const state = {
  configs: [],
  loaders: {},
  elements: {},
  emitted: [],
  globals: { language: 'glass', mode: 'cartoon', glassMode: 'liquid' },
  channel,
};
globalThis.__aetherSbMock = state;

const MOCKS = {
  'storybook/manager-api': `
    const S = globalThis.__aetherSbMock;
    export const types = { TOOL: 'tool', PANEL: 'panel', TAB: 'tab' };
    export function useGlobals() {
      return [S.globals, (patch) => Object.assign(S.globals, patch)];
    }
    export const addons = {
      setConfig: (config) => S.configs.push(config),
      register: (id, callback) => { S.loaders[id] = callback; },
      add: (id, element) => { S.elements[id] = element; },
      hasChannel: () => true,
      getChannel: () => S.channel,
      ready: () => Promise.resolve(S.channel),
    };
  `,
  'storybook/theming/create': `
    export const create = (options) => ({ __themeOptions: options });
  `,
  react: `
    export function useState(init) {
      return [typeof init === 'function' ? init() : init, () => {}];
    }
    export default {
      createElement: (type, props, ...children) => ({ type, props, children }),
      useState,
    };
  `,
};

register(
  'data:text/javascript,' +
    encodeURIComponent(`
      const mocks = ${JSON.stringify(MOCKS)};
      export async function resolve(specifier, context, nextResolve) {
        if (Object.hasOwn(mocks, specifier)) {
          return {
            url: 'data:text/javascript,' + encodeURIComponent(mocks[specifier]),
            shortCircuit: true,
          };
        }
        return nextResolve(specifier, context);
      }
    `),
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const mockApi = {
  on: (type, handler) => channel.on(type, handler),
  emit: (type, ...args) => channel.emit(type, ...args),
  resolveStory: () => undefined,
};

before(async () => {
  await import('../.storybook/manager.js');
  await import('../.storybook/addons/fun-mode.js');
  // Esvazia os timers iniciais do auto-expand ([0, 500]ms) para as
  // contagens de emissão dos testes serem determinísticas.
  await sleep(600);
});

test('callbacks de addons.register executam sem referência indefinida (regressão isGlass)', () => {
  const ids = Object.keys(state.loaders);
  assert.ok(ids.includes('aether/fun-mode'), `loaders registrados: ${ids}`);
  assert.ok(ids.includes('aether/sidebar-expand-all'), `loaders registrados: ${ids}`);
  for (const id of ids) {
    assert.doesNotThrow(() => state.loaders[id](mockApi), `loader ${id} quebrou ao registrar`);
  }
  const tool = state.elements['aether/fun-mode/tool'];
  assert.ok(tool, 'tool do fun-mode não foi adicionado');
  assert.equal(typeof tool.title, 'string');
  assert.equal(typeof tool.render, 'function');
});

test('tool de modos renderiza em glass/fun e some nas outras linguagens', () => {
  const tool = state.elements['aether/fun-mode/tool'];
  for (const language of ['glass', 'fun']) {
    state.globals.language = language;
    assert.ok(tool.render(), `render deveria existir em language=${language}`);
  }
  for (const language of ['mdl', 'minimal']) {
    state.globals.language = language;
    assert.equal(tool.render(), null, `render deveria ser null em language=${language}`);
  }
  state.globals.language = 'glass';
});

test('sidebar.renderLabel conta componentes derivados do índice, sem hardcode', () => {
  const config = state.configs.at(-1);
  assert.ok(config, 'manager.js não chamou addons.setConfig');
  const { renderLabel, renderAriaLabel, showRoots, collapsedRoots } = config.sidebar;
  assert.equal(showRoots, true);
  assert.deepEqual(collapsedRoots, []);

  // Hash no formato do Storybook 11: root -> group -> component -> leaves.
  const hash = {
    components: { id: 'components', type: 'root', name: 'Components', children: ['components-actions', 'components-forms'] },
    'components-actions': { id: 'components-actions', type: 'group', name: 'Actions', children: ['button', 'link'] },
    'components-forms': { id: 'components-forms', type: 'group', name: 'Forms', children: ['input'] },
    button: { id: 'button', type: 'component', name: 'Button', children: ['button--docs', 'button--playground'] },
    link: { id: 'link', type: 'component', name: 'Link', children: ['link--docs'] },
    input: { id: 'input', type: 'component', name: 'Input', children: ['input--docs'] },
    'button--docs': { id: 'button--docs', type: 'docs', name: 'Docs' },
    'button--playground': { id: 'button--playground', type: 'story', name: 'Playground' },
  };
  const api = { resolveStory: (id) => hash[id] };

  assert.equal(renderLabel(hash.components, api), 'Components (3)');
  assert.equal(renderLabel(hash['components-actions'], api), 'Actions (2)');
  assert.equal(renderLabel(hash['components-forms'], api), 'Forms (1)');
  assert.equal(renderAriaLabel(hash.components, api), 'Components (3)');
  // Componente/folha: nome puro, sem contagem.
  assert.equal(renderLabel(hash.button, api), 'Button');
  assert.equal(renderLabel(hash['button--docs'], api), 'Docs');
});

test('sidebar.renderLabel nunca quebra: api defeituosa volta o nome puro', () => {
  const { renderLabel } = state.configs.at(-1).sidebar;
  const group = { id: 'g', type: 'group', name: 'Actions', children: ['x'] };
  assert.equal(renderLabel(group, { resolveStory: () => { throw new Error('boom'); } }), 'Actions');
  assert.equal(renderLabel(group, { resolveStory: () => undefined }), 'Actions');
  assert.equal(renderLabel(group, null), 'Actions');
  assert.equal(renderLabel(null, null), '');
  assert.equal(renderLabel(undefined, undefined), '');
  // Ciclo no hash não pode travar a sidebar.
  const cyclic = { id: 'c', type: 'group', name: 'Loop', children: ['c'] };
  assert.equal(renderLabel(cyclic, { resolveStory: () => cyclic }), 'Loop');
});

test('auto-expand emite storiesExpandAll uma vez quando o índice chega', async () => {
  const expandCount = () => state.emitted.filter((type) => type === 'storiesExpandAll').length;
  const beforeIndex = expandCount();
  channel.emit('setIndex', {});
  await sleep(50);
  assert.ok(expandCount() > beforeIndex, 'não emitiu storiesExpandAll após setIndex');

  // Segundo índice (HMR/filtro) não re-expande: quem manda é o usuário.
  await sleep(500); // esvazia os retries [0, 100, 400] do primeiro índice
  const settled = expandCount();
  channel.emit('setIndex', {});
  channel.emit('setStories', {});
  await sleep(50);
  assert.equal(expandCount(), settled, 're-expandiu sozinho após o primeiro índice');
});
