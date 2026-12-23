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
  'react-dom': `
    export function createPortal(children, container) {
      return { type: 'portal', props: { container }, children: [children] };
    }
  `,
  'storybook/theming/create': `
    export const create = (options) => ({ __themeOptions: options });
  `,
  react: `
    export function useState(init) {
      const value = typeof init === 'function' ? init() : init;
      // O único useState do addon é o menu aberto/fechado: nasce aberto
      // no teste para os itens do menu existirem na árvore renderizada.
      return [value === false ? true : value, () => {}];
    }
    export function useEffect() {}
    export function useRef(init) { return { current: init }; }
    export default {
      createElement: (type, props, ...children) => ({ type, props, children }),
      useState, useEffect, useRef,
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

test('seletor de modo chama updateGlobals com a chave certa por linguagem (regressão Cartoon travado)', () => {
  const tool = state.elements['aether/fun-mode/tool'];
  const menuItems = (tree) => {
    const found = [];
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.props?.role === 'menuitemradio') found.push(node);
      for (const child of node.children ?? []) walk(child);
      if (Array.isArray(node)) node.forEach(walk);
    };
    walk(tree);
    return found;
  };
  const clickByTitle = (language, title) => {
    state.globals.language = language;
    const item = menuItems(tool.render()).find((n) => n.children[0] === title);
    assert.ok(item, `item ${title} não renderizou em language=${language}`);
    item.props.onClick();
  };

  state.globals.mode = 'cartoon';
  clickByTitle('fun', 'Editorial');
  assert.equal(state.globals.mode, 'editorial');
  clickByTitle('fun', 'Pop');
  assert.equal(state.globals.mode, 'pop');

  state.globals.glassMode = 'liquid';
  clickByTitle('glass', 'Aero');
  assert.equal(state.globals.glassMode, 'aero');
  // Trocar o Glass não pode vazar para o modo do Fun e vice-versa.
  assert.equal(state.globals.mode, 'pop');
});

test('globals de modo declarados com defaultValue no preview', async () => {
  const { readFile } = await import('node:fs/promises');
  const preview = await readFile(new URL('../.storybook/preview.js', import.meta.url), 'utf8');
  assert.match(preview, /mode: \{ defaultValue: 'cartoon'/);
  assert.match(preview, /glassMode: \{ defaultValue: 'liquid'/);
});

test('todos os globals da toolbar têm defaultValue (senão o preview ignora a troca)', async () => {
  const { readFile } = await import('node:fs/promises');
  const preview = await readFile(new URL('../.storybook/preview.js', import.meta.url), 'utf8');
  // Sem defaultValue o global não entra no contexto do preview: trocar
  // tema/linguagem na toolbar não re-vestia o componente (Fun/Pop idêntico
  // em dark/light). Todo eixo precisa declarar o padrão.
  for (const [name, value] of [['language', 'glass'], ['theme', 'dark'],
    ['density', 'comfortable'], ['locale', 'en']]) {
    assert.match(preview, new RegExp(`${name}: \\{\\s*defaultValue: '${value}'`),
      `global ${name} sem defaultValue '${value}' no preview`);
  }
});

test('fundo do preview é uma declaração background válida com os tokens vigentes', async () => {
  const { readFile } = await import('node:fs/promises');
  const preview = await readFile(new URL('../.storybook/preview.js', import.meta.url), 'utf8');
  // Regressão: cssText montado com join(';') sobre fragmentos do background
  // gerava `background:;radial-gradient(...),;...` — declaração inválida,
  // fundo do canvas nunca pintava (Light continuava quase preto).
  assert.doesNotMatch(preview, /'background:',\s*\n\s*'radial-gradient/,
    'background fragmentado com ; dentro do valor invalida a declaração');
  assert.match(preview, /'background:'\s*\n?\s*\+ 'radial-gradient/,
    'background deveria ser uma declaração só, concatenada');
  assert.match(preview, /var\(--aet-color-bg\)/,
    'canvas deveria pintar com --aet-color-bg da linguagem/tema atuais');
});

test('docs leem globals da URL do manager (pai), não do iframe congelado', async () => {
  const { readGlobals } = await import('../stories/docs/globals.js');
  const iframe = { location: { search: '?globals=language:fun;mode:cartoon;theme:dark' } };
  const manager = { location: { search: '?path=/docs/ai-usage--docs&globals=language:fun;mode:editorial;theme:light;locale:pt-BR' } };
  iframe.parent = manager;
  const g = readGlobals(iframe);
  assert.equal(g.mode, 'editorial', 'modo deveria vir da toolbar (pai), não do iframe');
  assert.equal(g.theme, 'light', 'tema deveria vir da toolbar (pai), não do iframe');
  assert.equal(g.locale, 'pt-BR');

  // Manager sem parâmetro = defaults; nunca a URL velha do iframe.
  manager.location.search = '?path=/docs/ai-usage--docs';
  const d = readGlobals(iframe);
  assert.equal(d.mode, 'cartoon');
  assert.equal(d.theme, 'dark');

  // Fora do Storybook (sem pai): lê a própria URL.
  const standalone = { location: { search: '?globals=language:glass;glassMode:aero;theme:light' } };
  standalone.parent = standalone;
  const s = readGlobals(standalone);
  assert.equal(s.glassMode, 'aero');
  assert.equal(s.theme, 'light');
});

test('pushGlobals empurra página -> toolbar pelo canal updateGlobals', async () => {
  const { pushGlobals } = await import('../stories/docs/globals.js');
  const emitted = [];
  const win = { __STORYBOOK_ADDONS_CHANNEL__: { emit: (type, payload) => emitted.push([type, payload]) } };
  assert.equal(pushGlobals({ language: 'fun', mode: 'pop' }, win), true);
  assert.deepEqual(emitted, [['updateGlobals', { globals: { language: 'fun', mode: 'pop' } }]]);
  // Sem canal (fora do Storybook): no-op honesto, sem exceção.
  assert.equal(pushGlobals({ language: 'fun' }, {}), false);
  assert.equal(pushGlobals({ language: 'fun' }, undefined), false);
});

test('hero da Introduction: acento herda tamanho/alinhamento do título', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../stories/docs/intro/intro.css', import.meta.url), 'utf8');
  const accent = css.match(/\.aet-intro-h1-accent \{([^}]*)\}/)?.[1] ?? '';
  assert.match(accent, /font-size:\s*inherit/, 'acento não pode encolher vs. o título');
  assert.match(accent, /vertical-align:\s*baseline/, 'acento não pode desalinhar da linha do título');
});

test('menu de modo abre em portal fixed fora da toolbar (regressão menu invisível)', () => {
  const tool = state.elements['aether/fun-mode/tool'];
  state.globals.language = 'glass';
  globalThis.document = { body: {}, addEventListener() {}, removeEventListener() {} };
  const tree = tool.render();
  delete globalThis.document;
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    found.push(node);
    for (const child of node.children ?? []) walk(child);
    if (Array.isArray(node)) node.forEach(walk);
  };
  walk(tree);
  const portal = found.find((n) => n.type === 'portal');
  assert.ok(portal, 'menu deveria renderizar em portal (fora do clipping da toolbar)');
  const menu = found.find((n) => n.props?.role === 'menu');
  assert.ok(menu, 'menu não renderizou');
  assert.equal(menu.props.style.position, 'fixed',
    'menu absolute dentro da toolbar clipava e ficava invisível');
  assert.ok(menu.props.style.zIndex > 9999, 'z-index do menu deveria ficar acima do manager');
});

test('docs leem density da toolbar e pintam fundo do Docs', async () => {
  const { readGlobals } = await import('../stories/docs/globals.js');
  const win = { location: { search: '?globals=density:compact' } };
  win.parent = win;
  assert.equal(readGlobals(win).density, 'compact');
  const { readFile } = await import('node:fs/promises');
  const globals = await readFile(new URL('../stories/docs/globals.js', import.meta.url), 'utf8');
  assert.match(globals, /paintDocsBackground/, 'fundo das margens do Docs sem pintura');
  const preview = await readFile(new URL('../.storybook/preview.js', import.meta.url), 'utf8');
  assert.match(preview, /'text-align:start'/, 'layout do preview deveria ser consistente');
});

test('gesto completo do menu: pointerdown abre, click do mesmo gesto não fecha, item troca o modo', () => {
  const tool = state.elements['aether/fun-mode/tool'];
  state.globals.language = 'fun';
  state.globals.mode = 'cartoon';
  globalThis.document = { body: {}, addEventListener() {}, removeEventListener() {} };
  const tree = tool.render();
  delete globalThis.document;
  const find = (node, pred) => {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) {
      for (const child of node) { const hit = find(child, pred); if (hit) return hit; }
      return null;
    }
    if (pred(node)) return node;
    for (const child of node.children ?? []) { const hit = find(child, pred); if (hit) return hit; }
    return null;
  };
  const button = find(tree, (n) => n.props?.['aria-haspopup'] === 'menu');
  assert.ok(button, 'botão ★ não renderizou');
  assert.equal(typeof button.props.onPointerDown, 'function',
    'menu tem que abrir no pointerdown (click era fechado pelo scroll/clique-fora do mesmo gesto em Docs)');
  let prevented = false;
  button.props.onPointerDown({ preventDefault: () => { prevented = true; } });
  assert.ok(prevented, 'pointerdown deveria prevenir foco/scroll do manager');
  // O click sintético logo após o pointerdown é do mesmo gesto: não fecha de novo.
  assert.doesNotThrow(() => button.props.onClick({ detail: 1 }));
  const item = find(tree, (n) => n.props?.role === 'menuitemradio' && n.children[0] === 'Editorial');
  assert.ok(item, 'item Editorial não renderizou');
  item.props.onClick();
  assert.equal(state.globals.mode, 'editorial', 'clicar no item deveria trocar o modo');
});

test('menu de modo não fecha em scroll (regressão Docs: scroll do foco fechava ao abrir)', async () => {
  const { readFile } = await import('node:fs/promises');
  const addon = await readFile(new URL('../.storybook/addons/fun-mode.js', import.meta.url), 'utf8');
  assert.doesNotMatch(addon, /addEventListener\('scroll', onReposition/,
    'scroll não pode fechar o menu — só reposicionar');
  assert.match(addon, /addEventListener\('scroll', place, true\)/,
    'scroll deveria reposicionar o menu ancorado no botão');
  assert.match(addon, /Date\.now\(\) - openedAtRef\.current < 350/,
    'carência pós-abertura protege do evento do próprio gesto');
});

test('margens das Docs geradas pintam com os tokens vigentes (regressão margens brancas)', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../.storybook/preview.css', import.meta.url), 'utf8');
  for (const sel of ['.sbdocs-wrapper', '.sbdocs-content', '#storybook-docs']) {
    assert.ok(css.includes(sel), `preview.css deveria pintar ${sel}`);
  }
  // Regressão 2: o DocsWrapper do addon-docs pinta
  // `background: theme.background.content` via Emotion (classe única,
  // folha injetada depois da nossa) — seletor de classe única perde
  // pela ordem. Os seletores precisam de especificidade maior.
  assert.match(css, /html\[data-aether-theme\] \.sbdocs\.sbdocs-wrapper/,
    'wrapper precisa de especificidade > Emotion para vencer o branco');
  assert.doesNotMatch(css, /^\.sbdocs-wrapper \{/m,
    'seletor de classe única perde para o Emotion injetado depois');
  assert.match(css, /background-color:\s*var\(--aet-color-bg\)/,
    'margens deveriam usar --aet-color-bg da linguagem/tema atuais');
  const preview = await readFile(new URL('../.storybook/preview.js', import.meta.url), 'utf8');
  assert.match(preview, /import '\.\/preview\.css'/, 'preview.css não importado');
  assert.match(preview, /syncRootAttrs/, 'atributos no <html> não sincronizam com a toolbar');
  assert.match(preview, /setInterval\(syncRootAttrs, 250\)/,
    'troca de globals sem reload precisa re-vestir as margens');
});
