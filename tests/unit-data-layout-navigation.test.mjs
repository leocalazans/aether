/**
 * Testes unitários de comportamento — Data, Layout e Navigation (aet-*).
 * node:test + happy-dom, mesmo padrão de tests/components.test.mjs:
 * globals do happy-dom ANTES do import dos componentes.
 *
 * Os componentes são importados direto de src/components/ (não do
 * src/index.js) para a suíte ficar isolada de componentes novos que
 * estejam entrando em paralelo no catálogo.
 *
 * Rodar: node --test --test-concurrency=1 tests/unit-data-layout-navigation.test.mjs
 */
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });

// Globals que os componentes esperam (precisam existir ANTES do import).
for (const key of [
  'window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements',
  'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent', 'MutationObserver',
  'DocumentFragment', 'HTMLInputElement', 'HTMLSelectElement',
  'HTMLTextAreaElement', 'HTMLButtonElement', 'HTMLDialogElement',
  'ResizeObserver', 'localStorage', 'getComputedStyle',
  'requestAnimationFrame', 'cancelAnimationFrame',
]) {
  if (window[key] !== undefined) globalThis[key] = window[key];
}
globalThis.window = window;
globalThis.document = window.document;
if (typeof globalThis.matchMedia !== 'function') {
  globalThis.matchMedia = (query) => ({
    matches: false, media: query,
    addEventListener() {}, removeEventListener() {},
  });
}
if (typeof globalThis.ResizeObserver !== 'function') {
  globalThis.ResizeObserver = class {
    observe() {} unobserve() {} disconnect() {}
  };
}

const COMPONENTS = [
  // Data
  'table', 'data-grid', 'list', 'avatar', 'avatar-group', 'stat', 'chart',
  'timeline', 'kanban', 'code-block', 'qr-code', 'kbd', 'image', 'text',
  'tree', 'carousel',
  // Layout
  'card', 'dialog', 'drawer', 'accordion', 'split-pane', 'scroll-area',
  'divider', 'stepper',
  // Navigation
  'nav', 'bottom-navigation', 'breadcrumb', 'pagination', 'tabs', 'menu',
  'dropdown-menu', 'context-menu', 'command-palette',
];

before(async () => {
  for (const name of COMPONENTS) {
    await import(`../src/components/aet-${name}.js`);
  }
});

function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const key = (el, k, opts = {}) => el.dispatchEvent(new KeyboardEvent('keydown', {
  key: k, bubbles: true, composed: true, cancelable: true, ...opts,
}));
/** Coleta os detail de um evento a partir de agora. */
function collect(el, type) {
  const details = [];
  el.addEventListener(type, (event) => details.push(event.detail));
  return details;
}
const shadow = (el, selector) => el.shadowRoot.querySelector(selector);
const shadowAll = (el, selector) => [...el.shadowRoot.querySelectorAll(selector)];

/* ================================ DATA ================================ */

describe('aet-table', () => {
  test('label vira região nomeada rolável e a <table> semântica é preservada', async () => {
    const el = mount(`<aet-table label="Ordens de serviço" striped compact>
      <table><caption>Ordens</caption>
        <thead><tr><th scope="col">Placa</th></tr></thead>
        <tbody><tr><td>ABC1D23</td></tr></tbody></table>
    </aet-table>`);
    await tick();
    const wrap = shadow(el, '.wrap');
    assert.equal(wrap.getAttribute('role'), 'region');
    assert.equal(wrap.getAttribute('aria-label'), 'Ordens de serviço');
    assert.equal(wrap.tabIndex, 0, 'região rolável alcançável por teclado');
    assert.ok(el.hasAttribute('striped') && el.hasAttribute('compact'));
    // O autor mantém caption/scope: o componente não reescreve a tabela.
    assert.equal(el.querySelector('caption').textContent, 'Ordens');
    assert.equal(el.querySelector('th').getAttribute('scope'), 'col');
    assert.equal(shadow(el, 'slot').assignedNodes()
      .some((node) => node.tagName === 'TABLE'), true);
  });

  test('sem label não inventa região; remover o label limpa role/aria-label', async () => {
    const el = mount('<aet-table><table><tbody><tr><td>1</td></tr></tbody></table></aet-table>');
    await tick();
    const wrap = shadow(el, '.wrap');
    assert.equal(wrap.hasAttribute('role'), false);
    assert.equal(wrap.hasAttribute('aria-label'), false);
    el.setAttribute('label', 'Peças');
    assert.equal(wrap.getAttribute('aria-label'), 'Peças');
    el.removeAttribute('label');
    assert.equal(wrap.hasAttribute('role'), false);
    assert.equal(wrap.hasAttribute('aria-label'), false);
  });
});

describe('aet-data-grid', () => {
  const DATA = [
    { id: 3, customer: 'Carlos', amount: 300 },
    { id: 1, customer: 'Ana', amount: 100 },
    { id: 2, customer: 'Bruno', amount: 200 },
  ];
  const COLUMNS = [
    { key: 'id', label: 'OS' },
    { key: 'customer', label: 'Cliente' },
    { key: 'amount', label: 'Valor', align: 'end', format: (v) => `R$ ${v}` },
  ];
  const bodyRows = (el) => shadowAll(el, '.body .row')
    .map((row) => row.textContent.trim().replace(/\s+/g, ' '));

  test('colunas declarativas + data renderizam grid ARIA com format', async () => {
    const el = mount(`<aet-data-grid label="Ordens" page-size="0">
      <aet-column key="id" label="OS"></aet-column>
      <aet-column key="customer" label="Cliente"></aet-column>
    </aet-data-grid>`);
    el.data = DATA;
    await tick();
    const grid = shadow(el, '[role="grid"]');
    assert.equal(grid.getAttribute('aria-label'), 'Ordens');
    assert.equal(grid.getAttribute('aria-rowcount'), '4', 'cabeçalho + 3 linhas');
    assert.equal(grid.getAttribute('aria-colcount'), '2');
    assert.deepEqual(bodyRows(el), ['3 Carlos', '1 Ana', '2 Bruno']);

    // Propriedade columns vence as declarativas e format é aplicado.
    el.columns = COLUMNS;
    await tick();
    assert.equal(grid.getAttribute('aria-colcount'), '3');
    assert.match(bodyRows(el)[0], /R\$ 300/);
    assert.equal(shadow(el, '.footer').hidden, true, 'page-size=0 não pagina');
  });

  test('teclado no cabeçalho ordena asc → desc → limpa, com aet-sort e aria-sort', async () => {
    const el = mount('<aet-data-grid label="Ordens" page-size="0"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = DATA;
    await tick();
    const sorts = collect(el, 'aet-sort');
    const head = () => shadowAll(el, '.head-cell')[0];

    key(head(), 'Enter');
    await tick();
    assert.deepEqual(sorts.at(-1), { key: 'id', direction: 'asc' });
    assert.deepEqual(el.sort, { key: 'id', direction: 'asc' });
    assert.equal(head().getAttribute('aria-sort'), 'ascending');
    assert.match(bodyRows(el)[0], /^1 Ana/);

    key(head(), 'Enter');
    await tick();
    assert.deepEqual(sorts.at(-1), { key: 'id', direction: 'desc' });
    assert.equal(head().getAttribute('aria-sort'), 'descending');
    assert.match(bodyRows(el)[0], /^3 Carlos/);

    key(head(), ' ');
    await tick();
    assert.deepEqual(sorts.at(-1), { key: 'id', direction: null });
    assert.equal(el.sort, null);
    assert.equal(head().hasAttribute('aria-sort'), false);
    assert.match(bodyRows(el)[0], /^3 Carlos/, 'volta à ordem original');
  });

  test('setas movem o foco entre células (roving tabindex) e Enter ativa a linha', async () => {
    const el = mount('<aet-data-grid label="Ordens" page-size="0"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = DATA;
    await tick();
    const activations = collect(el, 'aet-row-activate');
    const firstHead = shadowAll(el, '.head-cell')[0];
    firstHead.focus();
    key(firstHead, 'ArrowDown');
    const cell = el.shadowRoot.activeElement;
    assert.equal(cell.dataset.row, '1');
    assert.equal(cell.dataset.col, '0');
    assert.equal(cell.tabIndex, 0);
    assert.equal(firstHead.tabIndex, -1, 'só a célula focada fica na tabulação');

    key(cell, 'ArrowRight');
    assert.equal(el.shadowRoot.activeElement.dataset.col, '1');
    key(el.shadowRoot.activeElement, 'End');
    assert.equal(el.shadowRoot.activeElement.dataset.col, '2');
    key(el.shadowRoot.activeElement, 'Home');
    assert.equal(el.shadowRoot.activeElement.dataset.col, '0');

    key(el.shadowRoot.activeElement, 'Enter');
    assert.equal(activations.length, 1);
    assert.equal(activations[0].key, 3);
    assert.equal(activations[0].index, 0);
    assert.equal(activations[0].row.customer, 'Carlos');
  });

  test('filtro pelo input emite aet-filter e reduz linhas/range', async () => {
    const el = mount('<aet-data-grid label="Ordens" filterable page-size="2"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = DATA;
    await tick();
    const filters = collect(el, 'aet-filter');
    const input = shadow(el, '.filter input');
    assert.equal(shadow(el, '.filter label').htmlFor, input.id);
    input.value = 'ana';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await tick();
    assert.deepEqual(filters, [{ query: 'ana', total: 1 }]);
    assert.equal(el.filter, 'ana');
    assert.equal(shadow(el, '[role="grid"]').getAttribute('aria-rowcount'), '2');
    assert.deepEqual(bodyRows(el), ['1 Ana R$ 100']);
    assert.match(shadow(el, '.range').textContent, /1–1 of 1/);

    el.filter = 'ninguém';
    await tick();
    assert.match(shadow(el, '.empty').textContent, /No rows match/);
  });

  test('seleção multiple: Space, checkbox, select-all indeterminado e evento', async () => {
    const el = mount('<aet-data-grid label="Ordens" selection="multiple" page-size="0"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = DATA;
    await tick();
    assert.equal(shadow(el, '[role="grid"]').getAttribute('aria-multiselectable'), 'true');
    const changes = collect(el, 'aet-selection-change');

    const cell = shadow(el, '.body .cell[data-col="1"]');
    key(cell, ' ');
    await tick();
    assert.deepEqual(el.selectedKeys, [3]);
    assert.deepEqual(changes.at(-1).selectedKeys, [3]);
    assert.equal(changes.at(-1).selectedRows[0].customer, 'Carlos');
    assert.equal(shadow(el, '.body .row').getAttribute('aria-selected'), 'true');
    const selectAll = shadow(el, 'input[data-check="all"]');
    assert.equal(selectAll.indeterminate, true, 'parcial = indeterminado');

    selectAll.click();
    await tick();
    assert.deepEqual([...el.selectedKeys].sort(), [1, 2, 3]);
    assert.equal(shadow(el, 'input[data-check="all"]').checked, true);
    assert.match(shadow(el, '.selection-count').textContent, /3 selected/);

    // Trocar os dados descarta seleção de linhas que sumiram.
    el.data = [DATA[1]];
    await tick();
    assert.deepEqual(el.selectedKeys, [1]);
  });

  test('paginação: PageDown troca de página e emite aet-page-change', async () => {
    const el = mount('<aet-data-grid label="Ordens" page-size="2"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = DATA;
    await tick();
    assert.equal(bodyRows(el).length, 2);
    assert.match(shadow(el, '.range').textContent, /1–2 of 3/);
    const pages = collect(el, 'aet-page-change');

    const cell = shadow(el, '.body .cell');
    cell.focus();
    key(cell, 'PageDown');
    await tick();
    assert.equal(el.page, 2);
    assert.deepEqual(pages, [{ page: 2, pageSize: 2, totalPages: 2 }]);
    assert.deepEqual(bodyRows(el), ['2 Bruno R$ 200']);
    assert.equal(shadow(el, '.pager button[aria-current="page"]').dataset.page, '2');

    key(shadow(el, '.body .cell'), 'PageUp');
    await tick();
    assert.equal(el.page, 1);
    assert.equal(bodyRows(el).length, 2);
  });

  test('loading marca aria-busy; vazio mostra empty-text', async () => {
    const el = mount('<aet-data-grid label="Ordens" loading empty-text="Sem ordens"></aet-data-grid>');
    el.columns = COLUMNS;
    el.data = [];
    await tick();
    assert.equal(shadow(el, '[role="grid"]').getAttribute('aria-busy'), 'true');
    assert.ok(shadow(el, '.loading[role="status"]'));
    el.loading = false;
    await tick();
    assert.equal(shadow(el, '[role="grid"]').hasAttribute('aria-busy'), false);
    assert.equal(shadow(el, '.empty').textContent, 'Sem ordens');
  });
});

describe('aet-list (+ aet-list-item)', () => {
  test('lista e itens semânticos com label/description', async () => {
    const el = mount(`<aet-list label="Peças" variant="divided">
      <aet-list-item label="Pastilha de freio" description="Jogo dianteiro"></aet-list-item>
      <aet-list-item label="Disco"></aet-list-item>
    </aet-list>`);
    await tick();
    const list = shadow(el, '.list');
    assert.equal(list.getAttribute('role'), 'list');
    assert.equal(list.getAttribute('aria-label'), 'Peças');
    const [first, second] = el.children;
    assert.equal(first.getAttribute('role'), 'listitem');
    assert.equal(shadow(first, '.label').textContent, 'Pastilha de freio');
    assert.equal(shadow(first, '.description').textContent, 'Jogo dianteiro');
    assert.equal(shadow(second, '.item').tagName, 'DIV', 'sem href/interactive é texto');
    assert.equal(second.value, 'Disco', 'value cai para o label');
  });

  test('item interactive emite aet-select {index, value}; disabled não emite', async () => {
    const el = mount(`<aet-list label="Peças">
      <aet-list-item label="Pastilha" value="pastilha" interactive></aet-list-item>
      <aet-list-item label="Disco" value="disco" interactive disabled></aet-list-item>
    </aet-list>`);
    await tick();
    const selects = collect(el, 'aet-select');
    const enabled = shadow(el.children[0], '.item');
    assert.equal(enabled.tagName, 'BUTTON');
    enabled.click();
    assert.deepEqual(selects, [{ index: 0, value: 'pastilha' }]);

    const disabled = shadow(el.children[1], '.item');
    assert.equal(disabled.disabled, true);
    assert.equal(disabled.getAttribute('aria-disabled'), 'true');
    disabled.click();
    assert.equal(selects.length, 1, 'item desabilitado não seleciona');
  });

  test('href vira link (inclusive dinâmico) com chevron', async () => {
    const el = mount(`<aet-list label="Peças">
      <aet-list-item label="Disco" href="/disco"></aet-list-item>
      <aet-list-item label="Vela"></aet-list-item>
    </aet-list>`);
    await tick();
    const link = shadow(el.children[0], '.item');
    assert.equal(link.tagName, 'A');
    assert.equal(link.getAttribute('href'), '/disco');
    assert.ok(shadow(el.children[0], '.chevron'));

    el.children[1].setAttribute('href', '/vela');
    await tick();
    assert.equal(shadow(el.children[1], '.item').tagName, 'A');
    assert.equal(shadow(el.children[1], '.item').getAttribute('href'), '/vela');
  });
});

describe('aet-avatar', () => {
  test('sem imagem mostra iniciais (primeiro + último nome) com role=img', async () => {
    const el = mount('<aet-avatar name="Leonardo Alves Calazans" size="lg"></aet-avatar>');
    await tick();
    const box = shadow(el, '.avatar');
    assert.equal(box.textContent, 'LC');
    assert.equal(box.getAttribute('role'), 'img');
    assert.equal(box.getAttribute('aria-label'), 'Leonardo Alves Calazans');

    const single = mount('<aet-avatar name="Ana"></aet-avatar>');
    await tick();
    assert.equal(shadow(single, '.avatar').textContent, 'A');
  });

  test('com src mostra imagem decorativa; erro cai para as iniciais', async () => {
    const el = mount('<aet-avatar name="Ana Souza" src="/foto.jpg"></aet-avatar>');
    await tick();
    const img = shadow(el, 'img');
    assert.ok(img);
    assert.equal(img.getAttribute('src'), '/foto.jpg');
    assert.equal(img.getAttribute('alt'), '', 'nome já está no aria-label do box');
    img.dispatchEvent(new Event('error'));
    await tick();
    assert.equal(shadow(el, 'img'), null);
    assert.equal(shadow(el, '.avatar').textContent, 'AS');
  });

  test('initials força o texto; sem name é decorativo (aria-hidden)', async () => {
    const forced = mount('<aet-avatar name="Ana Souza" initials="ZZ"></aet-avatar>');
    await tick();
    assert.equal(shadow(forced, '.avatar').textContent, 'ZZ');

    const decorative = mount('<aet-avatar></aet-avatar>');
    await tick();
    const box = shadow(decorative, '.avatar');
    assert.equal(box.getAttribute('aria-hidden'), 'true');
    assert.equal(box.hasAttribute('role'), false);
  });
});

describe('aet-avatar-group', () => {
  test('max gera +N com aria-label e oculta o excedente', async () => {
    const el = mount(`<aet-avatar-group max="2" label="Equipe" overflow-label="mais {count} pessoas">
      <aet-avatar name="Ana Souza"></aet-avatar>
      <aet-avatar name="Beto Lima"></aet-avatar>
      <aet-avatar name="Cida Reis"></aet-avatar>
      <aet-avatar name="Duda Melo"></aet-avatar>
    </aet-avatar-group>`);
    await tick();
    const group = shadow(el, '.group');
    assert.equal(group.getAttribute('role'), 'group');
    assert.equal(group.getAttribute('aria-label'), 'Equipe');
    const overflow = shadow(el, '.overflow');
    assert.equal(overflow.textContent, '+2');
    assert.equal(overflow.getAttribute('aria-label'), 'mais 2 pessoas');
    assert.deepEqual([...el.children].map((a) => a.hidden),
      [false, false, true, true]);
  });

  test('size propaga só para quem não declara; aumentar max libera todos', async () => {
    const el = mount(`<aet-avatar-group max="1" size="sm" label="Equipe">
      <aet-avatar name="Ana Souza"></aet-avatar>
      <aet-avatar name="Beto Lima" size="lg"></aet-avatar>
      <aet-avatar name="Cida Reis"></aet-avatar>
    </aet-avatar-group>`);
    await tick();
    assert.deepEqual([...el.children].map((a) => a.getAttribute('size')),
      ['sm', 'lg', 'sm']);
    el.setAttribute('max', '5');
    await tick();
    assert.deepEqual([...el.children].map((a) => a.hidden),
      [false, false, false]);
    assert.equal(shadow(el, '.overflow').style.display, 'none');
  });
});

describe('aet-stat', () => {
  test('label/value/delta/description e aria-label resumido com tendência', async () => {
    const el = mount(`<aet-stat label="Ordens no mês" value="128" delta="+12%"
      trend="up" description="vs. mês anterior"></aet-stat>`);
    await tick();
    assert.equal(shadow(el, '.label-text').textContent, 'Ordens no mês');
    assert.equal(shadow(el, '.value').textContent, '128');
    assert.match(shadow(el, '.delta').textContent, /↑\s*\+12%/);
    assert.equal(shadow(el, '.description-text').textContent, 'vs. mês anterior');
    assert.equal(el.getAttribute('role'), 'group');
    assert.equal(el.getAttribute('aria-label'), 'Ordens no mês: 128, +12% (up)');
  });

  test('trend down/flat troca a seta e atualizar atributos reflete no resumo', async () => {
    const el = mount('<aet-stat label="Ticket" value="R$ 640" delta="-5%" trend="down"></aet-stat>');
    await tick();
    assert.match(shadow(el, '.delta').textContent, /↓/);
    el.setAttribute('trend', 'flat');
    el.setAttribute('delta', '0%');
    el.setAttribute('value', 'R$ 650');
    await tick();
    assert.match(shadow(el, '.delta').textContent, /→\s*0%/);
    assert.equal(el.getAttribute('aria-label'), 'Ticket: R$ 650, 0% (flat)');
  });
});

describe('aet-chart', () => {
  test('barras multi-série: svg resumido, pontos focáveis e Enter ativa', async () => {
    const el = mount('<aet-chart label="Ordens" unit=" OS"></aet-chart>');
    el.data = {
      labels: ['Jan', 'Fev'],
      series: [
        { name: 'Concluídas', values: [10, 20] },
        { name: 'Atrasadas', values: [2, 3] },
      ],
    };
    await tick();
    const svg = shadow(el, 'svg[role="img"]');
    assert.ok(svg);
    assert.match(svg.getAttribute('aria-label'), /Ordens\. Total 35 OS/);
    assert.match(svg.getAttribute('aria-label'), /Highest Concluídas, Fev: 20 OS/);
    assert.equal(shadow(el, 'figcaption').textContent, 'Ordens');
    const datums = shadowAll(el, '.datum');
    assert.equal(datums.length, 4);
    assert.equal(datums[0].getAttribute('aria-label'), 'Concluídas · Jan: 10 OS');
    assert.equal(datums[0].tabIndex, 0);

    const points = collect(el, 'aet-point-activate');
    key(datums[0], 'Enter');
    assert.deepEqual(points, [{ series: 'Concluídas', label: 'Jan', value: 10 }]);
    datums[3].dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    assert.deepEqual(points.at(-1), { series: 'Atrasadas', label: 'Fev', value: 3 });
  });

  test('legenda liga/desliga série (aria-pressed) e tabela de dados alterna', async () => {
    const el = mount('<aet-chart label="Ordens"></aet-chart>');
    el.data = {
      labels: ['Jan', 'Fev'],
      series: [
        { name: 'Concluídas', values: [10, 20] },
        { name: 'Atrasadas', values: [2, 3] },
      ],
    };
    await tick();
    const legend = () => shadowAll(el, '.legend button');
    assert.deepEqual(legend().map((b) => b.getAttribute('aria-pressed')),
      ['true', 'true']);
    legend()[1].click();
    await tick();
    assert.deepEqual(legend().map((b) => b.getAttribute('aria-pressed')),
      ['true', 'false']);
    assert.equal(shadowAll(el, '.datum').length, 2, 'série desligada some do plot');
    legend()[1].click();
    await tick();
    assert.equal(shadowAll(el, '.datum').length, 4);

    const toggle = shadow(el, '.table-toggle');
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(shadow(el, '.data-table').hidden, true);
    toggle.click();
    await tick();
    assert.equal(el.hasAttribute('show-table'), true);
    assert.equal(shadow(el, '.table-toggle').getAttribute('aria-expanded'), 'true');
    const table = shadow(el, '.data-table');
    assert.equal(table.hidden, false);
    assert.match(table.textContent, /Concluídas/);
    assert.match(table.textContent, /Jan/);
    assert.match(table.querySelector('caption').textContent, /Total 35/);
  });

  test('donut: fatias com percentual, legenda por fatia e negativos viram 0', async () => {
    const el = mount('<aet-chart type="donut" label="Status"></aet-chart>');
    el.data = [
      { label: 'Prontas', value: 3 },
      { label: 'Esperando', value: 1 },
      { label: 'Canceladas', value: -5 },
    ];
    await tick();
    assert.equal(el.type, 'donut');
    const datums = shadowAll(el, '.datum');
    assert.equal(datums[0].getAttribute('aria-label'), 'Prontas: 3 (75%)');
    assert.equal(datums[1].getAttribute('aria-label'), 'Esperando: 1 (25%)');
    assert.deepEqual(shadowAll(el, '.legend button')
      .map((b) => b.textContent.trim()), ['Prontas', 'Esperando', 'Canceladas']);
  });

  test('sem dados mostra empty-text e esconde o botão de tabela', async () => {
    const el = mount('<aet-chart label="Ordens" empty-text="Nada por aqui"></aet-chart>');
    await tick();
    assert.equal(shadow(el, '.empty').textContent, 'Nada por aqui');
    assert.equal(shadow(el, '.empty').getAttribute('role'), 'status');
    assert.equal(shadow(el, '.table-toggle').hidden, true);
    assert.equal(shadow(el, 'svg'), null);
  });
});

describe('aet-timeline (+ aet-timeline-item)', () => {
  test('lista semântica com título, horário e datetime', async () => {
    const el = mount(`<aet-timeline label="Histórico da ordem">
      <aet-timeline-item title="Ordem criada" time="09:12"
        datetime="2026-12-23T09:12" variant="success">Recebida na recepção.</aet-timeline-item>
      <aet-timeline-item title="Diagnóstico" time="10:40" variant="info"></aet-timeline-item>
    </aet-timeline>`);
    await tick();
    const timeline = shadow(el, '.timeline');
    assert.equal(timeline.getAttribute('role'), 'list');
    assert.equal(timeline.getAttribute('aria-label'), 'Histórico da ordem');
    const [first, second] = el.children;
    assert.equal(first.getAttribute('role'), 'listitem');
    assert.equal(shadow(first, '.title').textContent, 'Ordem criada');
    const time = shadow(first, 'time');
    assert.equal(time.textContent, '09:12');
    assert.equal(time.getAttribute('datetime'), '2026-12-23T09:12');
    assert.equal(first.getAttribute('variant'), 'success');
    assert.equal(shadow(second, 'time').hasAttribute('datetime'), false,
      'sem datetime não inventa atributo');
  });

  test('atualizar title/time reflete; título é escapado (sem HTML injetado)', async () => {
    const el = mount('<aet-timeline><aet-timeline-item title="Criada"></aet-timeline-item></aet-timeline>');
    await tick();
    const item = el.children[0];
    item.setAttribute('title', '<b>Pronta</b>');
    item.setAttribute('time', '15:00');
    await tick();
    assert.equal(shadow(item, '.title').textContent, '<b>Pronta</b>');
    assert.equal(shadow(item, '.title').querySelector('b'), null);
    assert.equal(shadow(item, 'time').textContent, '15:00');
    assert.equal(shadow(el, '.timeline').hasAttribute('aria-label'), false);
  });
});

describe('aet-kanban (+ column/card)', () => {
  const BOARD = `<aet-kanban label="Ordens de serviço" hint="Espaço pega o card">
    <aet-kanban-column label="Espera" value="waiting">
      <aet-kanban-card label="OS 1" value="os-1" description="Gol 1.0"></aet-kanban-card>
      <aet-kanban-card label="OS 2" value="os-2"></aet-kanban-card>
    </aet-kanban-column>
    <aet-kanban-column label="Fazendo" value="doing" wip="2">
      <aet-kanban-card label="OS 3" value="os-3"></aet-kanban-card>
    </aet-kanban-column>
    <aet-kanban-column label="Pronto" value="done"></aet-kanban-column>
  </aet-kanban>`;

  test('colunas/cards semânticos: contagem, WIP, posição e vazio', async () => {
    const el = mount(BOARD);
    await tick();
    assert.equal(el.getAttribute('role'), 'group');
    assert.equal(el.getAttribute('aria-label'), 'Ordens de serviço');
    assert.equal(shadow(el, '.hint').textContent, 'Espaço pega o card');
    const [waiting, doing, done] = el.columns();
    assert.equal(waiting.getAttribute('aria-label'), 'Espera, 2 cards');
    assert.equal(doing.getAttribute('aria-label'), 'Fazendo, 1 cards, WIP limit 2');
    assert.equal(shadow(doing, '.count').textContent, '1/2');
    assert.equal(doing.count, 1);
    assert.equal(doing.isFull, false);
    assert.equal(shadow(done, '.empty').hidden, false);
    assert.equal(shadow(done, '.empty').textContent, 'No cards');

    const card = waiting.cards()[0];
    assert.equal(card.getAttribute('role'), 'listitem');
    assert.equal(card.getAttribute('aria-label'), 'OS 1');
    assert.equal(card.getAttribute('aria-posinset'), '1');
    assert.equal(card.getAttribute('aria-setsize'), '2');
    assert.equal(card.tabIndex, 0);
    assert.equal(card.draggable, true);
    assert.equal(shadow(card, '.description').textContent, 'Gol 1.0');
  });

  test('teclado: Espaço pega, seta move de coluna, Espaço solta e emite aet-move', async () => {
    const el = mount(BOARD);
    await tick();
    const moves = collect(el, 'aet-move');
    const card = el.querySelector('[value="os-1"]');
    card.focus();
    key(card, ' ');
    await tick();
    assert.equal(card.hasAttribute('data-picked'), true);
    assert.equal(card.getAttribute('aria-grabbed'), 'true');
    assert.match(shadow(el, '[aria-live]').textContent, /Picked up OS 1/);

    key(card, 'ArrowRight');
    await tick();
    assert.equal(card.parentElement.getAttribute('value'), 'doing');
    assert.match(shadow(el, '[aria-live]').textContent,
      /OS 1, Fazendo, position 1 of 2/);

    key(card, ' ');
    await tick();
    assert.equal(card.hasAttribute('data-picked'), false);
    assert.equal(card.hasAttribute('aria-grabbed'), false);
    assert.equal(moves.length, 1);
    assert.equal(moves[0].card, card);
    assert.equal(moves[0].value, 'os-1');
    assert.deepEqual(
      { value: moves[0].from.value, index: moves[0].from.index },
      { value: 'waiting', index: 0 });
    assert.deepEqual(
      { value: moves[0].to.value, index: moves[0].to.index },
      { value: 'doing', index: 0 });
    assert.match(shadow(el, '[aria-live]').textContent, /Dropped OS 1 in Fazendo/);
  });

  test('WIP cheio bloqueia mover entre colunas; Esc cancela sem evento', async () => {
    const el = mount(`<aet-kanban label="OS">
      <aet-kanban-column label="Espera" value="waiting">
        <aet-kanban-card label="OS 1" value="os-1"></aet-kanban-card>
        <aet-kanban-card label="OS 2" value="os-2"></aet-kanban-card>
      </aet-kanban-column>
      <aet-kanban-column label="Fazendo" value="doing" wip="1">
        <aet-kanban-card label="OS 3" value="os-3"></aet-kanban-card>
      </aet-kanban-column>
    </aet-kanban>`);
    await tick();
    const moves = collect(el, 'aet-move');
    const card = el.querySelector('[value="os-1"]');
    card.focus();
    key(card, 'Enter');
    key(card, 'ArrowRight');
    await tick();
    assert.equal(card.parentElement.getAttribute('value'), 'waiting',
      'coluna cheia não recebe card de outra coluna');
    assert.match(shadow(el, '[aria-live]').textContent,
      /Fazendo is at its WIP limit of 1/);

    // Reordenar dentro da própria coluna é livre mesmo com WIP alheio.
    key(card, 'ArrowDown');
    assert.deepEqual([...card.parentElement.cards()].map((c) => c.value),
      ['os-2', 'os-1']);
    key(card, 'Escape');
    await tick();
    assert.deepEqual([...card.parentElement.cards()].map((c) => c.value),
      ['os-1', 'os-2'], 'Esc volta à posição de origem');
    assert.equal(moves.length, 0, 'cancelar não emite aet-move');
    assert.match(shadow(el, '[aria-live]').textContent, /Move cancelled/);
  });

  test('acima do WIP sinaliza; board/card disabled desligam teclado e drag', async () => {
    const over = mount(`<aet-kanban label="OS">
      <aet-kanban-column label="Fazendo" value="doing" wip="1">
        <aet-kanban-card label="OS 1" value="os-1"></aet-kanban-card>
        <aet-kanban-card label="OS 2" value="os-2"></aet-kanban-card>
      </aet-kanban-column>
    </aet-kanban>`);
    await tick();
    const column = over.columns()[0];
    assert.match(shadow(column, '.wip-note').textContent, /Over WIP limit/);
    assert.match(column.getAttribute('aria-label'), /Over WIP limit/);
    assert.equal(column.cards().length, 2, 'cards acima do limite não somem');

    const el = mount(`<aet-kanban label="OS" disabled>
      <aet-kanban-column label="Espera" value="waiting">
        <aet-kanban-card label="OS 1" value="os-1"></aet-kanban-card>
      </aet-kanban-column>
    </aet-kanban>`);
    await tick();
    const card = el.querySelector('aet-kanban-card');
    assert.equal(el.getAttribute('aria-disabled'), 'true');
    assert.equal(card.tabIndex, -1);
    assert.equal(card.draggable, false);
    key(card, ' ');
    assert.equal(card.hasAttribute('data-picked'), false);
  });

  test('pai conectando antes da coluna upgrade-ar não quebra o refresh', async () => {
    const el = mount(BOARD);
    await tick();
    const column = el.columns()[0];
    column.cards = undefined; // simula coluna ainda não upgrade-ada
    assert.doesNotThrow(() => el._refresh());
    assert.equal(column.querySelector('aet-kanban-card').tabIndex, 0);
    delete column.cards;
  });
});

describe('aet-code-block', () => {
  test('código do light DOM com highlight, header e pre focável rotulado', async () => {
    const el = mount(`<aet-code-block language="js" label="app.js">
      const answer = 42;
      const label = "os";
    </aet-code-block>`);
    await tick();
    assert.equal(el.code, 'const answer = 42;\nconst label = "os";');
    assert.equal(shadow(el, '.label').textContent, 'app.js');
    assert.equal(shadow(el, '.lang').textContent, 'js');
    const pre = shadow(el, 'pre');
    assert.equal(pre.tabIndex, 0);
    assert.equal(pre.getAttribute('aria-label'), 'app.js');
    assert.equal(shadow(el, '.tok-keyword').textContent, 'const');
    assert.equal(shadow(el, '.tok-number').textContent, '42');
    assert.equal(shadow(el, '.tok-string').textContent, '"os"');
  });

  test('propriedade code, alias de linguagem, line-numbers e escape de HTML', async () => {
    const el = mount('<aet-code-block language="typescript" line-numbers></aet-code-block>');
    el.code = 'let a = 1;\nlet b = "<script>alert(1)</" + "script>";';
    await tick();
    assert.equal(el.language, 'typescript');
    const numbers = shadowAll(el, '.line .no');
    assert.deepEqual(numbers.map((n) => n.textContent), ['1', '2']);
    assert.ok(numbers.every((n) => n.getAttribute('aria-hidden') === 'true'),
      'números de linha fora da leitura');
    assert.equal(shadow(el, 'code script'), null, 'código é texto, não HTML');
    assert.match(shadow(el, 'code').textContent, /<script>/);
    assert.equal(shadow(el, 'pre').getAttribute('aria-label'), 'typescript code');
  });

  test('no-copy esconde o botão; copiar emite aet-copy e anuncia no status', async () => {
    const noCopy = mount('<aet-code-block language="js" no-copy>const a = 1;</aet-code-block>');
    await tick();
    assert.equal(shadow(noCopy, '.copy').style.display, 'none');

    const originalNavigator = globalThis.navigator;
    let copied = null;
    Object.defineProperty(globalThis, 'navigator', {
      value: { clipboard: { writeText: async (text) => { copied = text; } } },
      configurable: true,
    });
    try {
      const el = mount('<aet-code-block language="js">const a = 1;</aet-code-block>');
      await tick();
      const copies = collect(el, 'aet-copy');
      shadow(el, '.copy').click();
      await tick();
      await tick();
      assert.equal(copied, 'const a = 1;');
      assert.deepEqual(copies, [{ code: 'const a = 1;', ok: true }]);
      assert.equal(shadow(el, '[role="status"]').textContent, 'Copied');
      assert.equal(shadow(el, '.copy').dataset.copied, 'true');
    } finally {
      Object.defineProperty(globalThis, 'navigator', {
        value: originalNavigator, configurable: true,
      });
    }
  });
});

describe('aet-qr-code', () => {
  test('svg acessível com quiet zone, caption e size clampado', async () => {
    const el = mount(`<aet-qr-code value="https://example.com" label="Abrir exemplo"
      caption="example.com" size="10"></aet-qr-code>`);
    await tick();
    const svg = shadow(el, 'svg[role="img"]');
    assert.ok(svg);
    assert.equal(svg.getAttribute('aria-label'), 'Abrir exemplo');
    const [, , width, height] = svg.getAttribute('viewBox').split(' ').map(Number);
    assert.equal(width, height);
    assert.ok(width >= 29, 'módulos + quiet zone de 4 por lado');
    assert.equal(shadow(el, 'figcaption').textContent, 'example.com');
    assert.equal(shadow(el, '.frame').style.width, '64px', 'size mínimo 64');
    assert.ok(shadow(el, 'path.fg').getAttribute('d').length > 0);
  });

  test('value/level por propriedade e atributo; nível inválido cai para M', async () => {
    const el = mount('<aet-qr-code value="HELLO WORLD" level="X"></aet-qr-code>');
    await tick();
    assert.equal(el.level, 'M');
    assert.equal(shadow(el, 'svg').getAttribute('aria-label'), 'HELLO WORLD',
      'sem label, o conteúdo codificado é o nome acessível');
    const before = shadow(el, 'path.fg').getAttribute('d');
    el.value = 'OUTRO CONTEÚDO';
    await tick();
    assert.equal(el.value, 'OUTRO CONTEÚDO');
    assert.notEqual(shadow(el, 'path.fg').getAttribute('d'), before);
    el.level = 'H';
    await tick();
    assert.equal(el.level, 'H');
    assert.ok(shadow(el, 'svg'));
  });

  test('overflow mostra role=alert em vez de QR ilegível; encoder é testável', async () => {
    const el = mount(`<aet-qr-code value="${'x'.repeat(300)}"></aet-qr-code>`);
    await tick();
    const alert = shadow(el, '[role="alert"]');
    assert.ok(alert);
    assert.match(alert.textContent, /too long/i);
    assert.equal(shadow(el, 'svg'), null);

    const { encodeQrCode } = await import('../src/components/aet-qr-code.js');
    const qr = encodeQrCode('HELLO WORLD', { level: 'M' });
    assert.equal(qr.version, 1);
    assert.equal(qr.size, 21);
    assert.equal(qr.modules[0][0], true, 'finder pattern');
    assert.equal(qr.modules[1][1], false);
    assert.throws(() => encodeQrCode('x'.repeat(300), { level: 'M' }), RangeError);
  });
});

describe('aet-kbd', () => {
  test('renderiza <kbd> semântico com o texto do slot', async () => {
    const el = mount('<aet-kbd size="lg">Ctrl</aet-kbd>');
    await tick();
    const kbd = shadow(el, 'kbd');
    assert.ok(kbd);
    assert.deepEqual(shadow(el, 'slot').assignedNodes().map((n) => n.textContent),
      ['Ctrl']);
    assert.equal(el.getAttribute('size'), 'lg');
  });

  test('atalho composto é texto real e acompanha mudança de conteúdo', async () => {
    document.body.innerHTML = '<p><aet-kbd>Ctrl</aet-kbd> + <aet-kbd>K</aet-kbd></p>';
    await tick();
    const [ctrl, k] = document.querySelectorAll('aet-kbd');
    assert.equal(ctrl.textContent, 'Ctrl');
    assert.equal(k.textContent, 'K');
    k.textContent = 'P';
    await tick();
    assert.deepEqual(shadow(k, 'slot').assignedNodes().map((n) => n.textContent),
      ['P']);
  });
});

describe('aet-image', () => {
  test('contrato de atributos: alt, lazy padrão, srcset/sizes, ratio e caption', async () => {
    const el = mount(`<aet-image src="/fachada.jpg" alt="Fachada da oficina"
      ratio="16/9" srcset="/fachada-400.jpg 400w" sizes="100vw"
      width="800" height="450">
      <span slot="caption">Fachada em 2026</span>
    </aet-image>`);
    await tick();
    const img = shadow(el, 'img');
    assert.equal(img.getAttribute('src'), '/fachada.jpg');
    assert.equal(img.alt, 'Fachada da oficina');
    assert.equal(img.loading, 'lazy');
    assert.equal(el.loading, 'lazy');
    assert.equal(img.getAttribute('srcset'), '/fachada-400.jpg 400w');
    assert.equal(img.getAttribute('sizes'), '100vw');
    assert.equal(img.getAttribute('width'), '800');
    assert.equal(shadow(el, '.frame').style.aspectRatio, '16 / 9');
    assert.equal(shadow(el, 'figcaption').hidden, false);
    assert.equal(shadow(el, 'figure').tagName, 'FIGURE');
  });

  test('load marca state=loaded, limpa aria-busy e emite aet-load', async () => {
    const el = mount('<aet-image src="/x.jpg" alt="Foto" loading="eager"></aet-image>');
    await tick();
    assert.equal(shadow(el, 'img').loading, 'eager');
    const loads = collect(el, 'aet-load');
    shadow(el, 'img').dispatchEvent(new Event('load'));
    await tick();
    assert.equal(el.state, 'loaded');
    assert.equal(shadow(el, '.frame').dataset.state, 'loaded');
    assert.equal(el.hasAttribute('aria-busy'), false);
    assert.equal(loads.length, 1);
    assert.ok(loads[0].src.endsWith('/x.jpg'), 'detail traz o src (currentSrc)');
  });

  test('erro tenta fallback-src uma vez e depois emite aet-error', async () => {
    const el = mount('<aet-image src="/a.jpg" fallback-src="/b.jpg" alt="Foto"></aet-image>');
    await tick();
    const img = shadow(el, 'img');
    const errors = collect(el, 'aet-error');
    // happy-dom já pode ter tentado o fallback no connect (img.complete);
    // o contrato é: no máximo uma troca e o erro final é emitido uma vez.
    if (img.getAttribute('src') === '/a.jpg') {
      img.dispatchEvent(new Event('error'));
      assert.equal(img.getAttribute('src'), '/b.jpg');
      assert.notEqual(el.state, 'error');
    }
    img.dispatchEvent(new Event('error'));
    await tick();
    assert.equal(el.state, 'error');
    assert.equal(shadow(el, '.frame').dataset.state, 'error');
    assert.deepEqual(errors, [{ src: '/a.jpg' }]);
    assert.equal(shadow(el, '.fallback .alt').textContent, 'Foto');
  });

  test('alt ausente avisa no console; alt="" declara decorativa sem aviso', async () => {
    const warnings = [];
    const originalWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(' '));
    try {
      mount('<aet-image src="/x.jpg"></aet-image>');
      await tick();
      assert.equal(warnings.length, 1);
      assert.match(warnings[0], /alt/);
      mount('<aet-image src="/y.jpg" alt=""></aet-image>');
      await tick();
      assert.equal(warnings.length, 1, 'alt vazio explícito não avisa');
    } finally {
      console.warn = originalWarn;
    }
  });
});

describe('aet-text', () => {
  test('padrão é <p> e propriedades refletem os atributos', async () => {
    const el = mount(`<aet-text variant="lead" size="lg" weight="semibold"
      tone="muted" align="center">Texto</aet-text>`);
    await tick();
    assert.equal(shadow(el, '.text').tagName, 'P');
    assert.equal(el.variant, 'lead');
    assert.equal(el.size, 'lg');
    assert.equal(el.weight, 'semibold');
    assert.equal(el.tone, 'muted');
    assert.equal(el.align, 'center');
    assert.equal(el.as, 'p');
    assert.deepEqual(shadow(el, 'slot').assignedNodes().map((n) => n.textContent),
      ['Texto']);
    el.tone = 'accent';
    assert.equal(el.getAttribute('tone'), 'accent');
  });

  test('as troca a tag semântica (inválido cai para p); truncate/lines', async () => {
    const el = mount('<aet-text as="span" truncate lines="2">Texto longo</aet-text>');
    await tick();
    assert.equal(shadow(el, '.text').tagName, 'SPAN');
    assert.equal(el.truncate, true);
    assert.equal(shadow(el, '.text').style.getPropertyValue('--_aet-lines'), '2');
    el.as = 'strong';
    await tick();
    assert.equal(shadow(el, '.text').tagName, 'STRONG');
    el.as = 'marquee';
    await tick();
    assert.equal(el.as, 'p');
    assert.equal(shadow(el, '.text').tagName, 'P');
    el.truncate = false;
    assert.equal(el.hasAttribute('truncate'), false);
  });
});

describe('aet-heading', () => {
  test('level vira o hN semântico; padrão e inválido caem para h2', async () => {
    const el = mount('<aet-heading level="3">Seção</aet-heading>');
    await tick();
    assert.equal(el.level, 3);
    assert.equal(shadow(el, '.text').tagName, 'H3');

    const fallback = mount('<aet-heading>Título</aet-heading>');
    await tick();
    assert.equal(fallback.level, 2);
    assert.equal(shadow(fallback, '.text').tagName, 'H2');

    const invalid = mount('<aet-heading level="9">Título</aet-heading>');
    await tick();
    assert.equal(invalid.level, 2);
    assert.equal(shadow(invalid, '.text').tagName, 'H2');
  });

  test('mudar level troca a tag; size é só visual e não muda o nível', async () => {
    const el = mount('<aet-heading level="2" size="display">Título</aet-heading>');
    await tick();
    assert.equal(el.size, 'display');
    assert.equal(shadow(el, '.text').tagName, 'H2');
    el.level = 4;
    await tick();
    assert.equal(el.getAttribute('level'), '4');
    assert.equal(shadow(el, '.text').tagName, 'H4');
  });
});

describe('aet-tree (+ aet-tree-item)', () => {
  const TREE = `<aet-tree label="Categorias">
    <aet-tree-item label="Motor" value="motor">
      <aet-tree-item label="Correias" value="correias"></aet-tree-item>
      <aet-tree-item label="Velas" value="velas" disabled></aet-tree-item>
    </aet-tree-item>
    <aet-tree-item label="Freios" value="freios"></aet-tree-item>
  </aet-tree>`;

  test('roles e aria de nível/posição/expansão calculados', async () => {
    const el = mount(TREE);
    await tick();
    const tree = shadow(el, '.tree');
    assert.equal(tree.getAttribute('role'), 'tree');
    assert.equal(tree.getAttribute('aria-label'), 'Categorias');
    const motor = el.children[0];
    const correias = motor.children[0];
    const freios = el.children[1];
    assert.equal(motor.getAttribute('role'), 'treeitem');
    assert.equal(motor.getAttribute('aria-level'), '1');
    assert.equal(motor.getAttribute('aria-setsize'), '2');
    assert.equal(motor.getAttribute('aria-posinset'), '1');
    assert.equal(motor.getAttribute('aria-expanded'), 'false');
    assert.equal(correias.getAttribute('aria-level'), '2');
    assert.equal(correias.hasAttribute('aria-expanded'), false, 'folha não expande');
    assert.equal(freios.getAttribute('aria-posinset'), '2');
    assert.equal(motor.tabIndex, 0, 'roving: primeiro visível focável');
    assert.equal(freios.tabIndex, -1);
  });

  test('teclado: → expande/desce, Enter seleciona, ↓ pula disabled, ← colapsa', async () => {
    const el = mount(TREE);
    await tick();
    const toggles = collect(el, 'aet-toggle');
    const selects = collect(el, 'aet-select');
    const motor = el.children[0];
    motor.focus();

    key(motor, 'ArrowRight');
    await tick();
    assert.equal(motor.expanded, true);
    assert.equal(motor.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(toggles, [{ label: 'Motor', expanded: true }]);

    key(motor, 'ArrowRight');
    const correias = motor.children[0];
    assert.equal(document.activeElement, correias, '→ de novo desce ao filho');

    key(correias, 'Enter');
    assert.equal(correias.selected, true);
    assert.equal(correias.getAttribute('aria-selected'), 'true');
    assert.deepEqual(selects, [{ label: 'Correias', value: 'correias' }]);

    key(correias, 'ArrowDown');
    assert.equal(document.activeElement, el.children[1],
      '↓ pula o item disabled (Velas)');

    key(el.children[1], 'Home');
    assert.equal(document.activeElement, motor);
    key(motor, 'ArrowLeft');
    assert.equal(motor.expanded, false);
    assert.deepEqual(toggles.at(-1), { label: 'Motor', expanded: false });
    key(motor, 'End');
    assert.equal(document.activeElement, el.children[1]);
  });

  test('clique na linha seleciona, no toggle expande; disabled não seleciona', async () => {
    const el = mount(`<aet-tree label="Categorias">
      <aet-tree-item label="Motor" expanded>
        <aet-tree-item label="Velas" disabled></aet-tree-item>
      </aet-tree-item>
      <aet-tree-item label="Freios"></aet-tree-item>
    </aet-tree>`);
    await tick();
    const selects = collect(el, 'aet-select');
    const motor = el.children[0];
    shadow(motor.children[0], '.row').click();
    assert.equal(selects.length, 0, 'disabled não emite aet-select');
    assert.equal(motor.children[0].selected, false);
    assert.equal(motor.children[0].getAttribute('aria-disabled'), 'true');

    shadow(el.children[1], '.row').click();
    assert.deepEqual(selects, [{ label: 'Freios', value: 'Freios' }]);

    shadow(motor, '.toggle').click();
    assert.equal(motor.expanded, false, 'toggle colapsa sem selecionar');
    assert.equal(selects.length, 1);
  });

  test('pai conectando antes do item upgrade-ar não quebra a pintura', async () => {
    const el = mount(TREE);
    await tick();
    const motor = el.children[0];
    motor._children = undefined; // simula item ainda não upgrade-ado
    assert.doesNotThrow(() => el._paint());
    assert.equal(motor.children[0].getAttribute('aria-level'), '2');
    delete motor._children;
  });
});

describe('aet-carousel', () => {
  test('região/slides/dots com aria e status "N de M"', async () => {
    const el = mount(`<aet-carousel label="Fotos do veículo" slide-label="{index} de {count}">
      <figure>1</figure><figure>2</figure><figure>3</figure>
    </aet-carousel>`);
    await tick();
    const region = shadow(el, '.carousel');
    assert.equal(region.getAttribute('role'), 'region');
    assert.equal(region.getAttribute('aria-roledescription'), 'carousel');
    assert.equal(region.getAttribute('aria-label'), 'Fotos do veículo');
    assert.deepEqual([...el.children].map((s) => s.getAttribute('aria-label')),
      ['1 de 3', '2 de 3', '3 de 3']);
    assert.ok([...el.children].every(
      (s) => s.getAttribute('aria-roledescription') === 'slide'));
    assert.equal(el.children[0].hasAttribute('aria-hidden'), false);
    assert.equal(el.children[1].getAttribute('aria-hidden'), 'true');
    assert.equal(shadow(el, '.status').textContent, '1 de 3');
    const dots = shadowAll(el, '.dot');
    assert.equal(dots.length, 3);
    assert.equal(dots[0].getAttribute('aria-current'), 'true');
    assert.equal(shadow(el, '.prev').disabled, true, 'sem loop, início trava');
    assert.equal(shadow(el, '.next').disabled, false);
  });

  test('next/previous/dots/goTo emitem aet-change só quando muda', async () => {
    const el = mount('<aet-carousel label="Fotos"><figure>1</figure><figure>2</figure><figure>3</figure></aet-carousel>');
    await tick();
    const changes = collect(el, 'aet-change');
    shadow(el, '.next').click();
    assert.equal(el.index, 1);
    shadowAll(el, '.dot')[2].click();
    assert.equal(el.index, 2);
    assert.equal(shadow(el, '.next').disabled, true, 'sem loop, fim trava');
    el.next();
    assert.equal(el.index, 2, 'next no fim não passa');
    el.previous();
    assert.equal(el.index, 1);
    el.goTo(99);
    assert.equal(el.index, 2, 'goTo clampado sem loop');
    assert.deepEqual(changes.map((c) => c.index), [1, 2, 1, 2]);
  });

  test('teclado ←/→ com loop dá a volta e tira slides ocultos da tabulação', async () => {
    const el = mount(`<aet-carousel label="Fotos" loop>
      <figure><a href="/1">Foto 1</a></figure>
      <figure><a href="/2">Foto 2</a></figure>
    </aet-carousel>`);
    await tick();
    const links = [...el.querySelectorAll('a')];
    assert.deepEqual(links.map((a) => a.tabIndex), [0, -1]);
    key(el, 'ArrowLeft');
    await tick();
    assert.equal(el.index, 1, 'loop: ← do primeiro vai ao último');
    assert.deepEqual(links.map((a) => a.tabIndex), [-1, 0],
      'tabindex original restaurado no slide visível');
    key(el, 'ArrowRight');
    assert.equal(el.index, 0);
    assert.equal(shadow(el, '.prev').disabled, false, 'com loop nada trava');
  });

  test('autoplay avança, pausa no hover e não inicia com reduced-motion', async () => {
    const el = mount('<aet-carousel label="Fotos" loop autoplay="10"><figure>1</figure><figure>2</figure><figure>3</figure></aet-carousel>');
    await tick();
    // Espera ativa (ambiente lento não deve reprovar o autoplay).
    for (let i = 0; i < 100 && el.index === 0; i += 1) await sleep(20);
    assert.notEqual(el.index, 0, 'autoplay avançou');
    el.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    const pausedAt = el.index;
    await sleep(200);
    assert.equal(el.index, pausedAt, 'hover pausa o autoplay');
    document.body.innerHTML = '';

    const originalMatchMedia = globalThis.matchMedia;
    globalThis.matchMedia = (query) => ({
      matches: true, media: query, addEventListener() {}, removeEventListener() {},
    });
    try {
      const reduced = mount('<aet-carousel label="Fotos" loop autoplay="10"><figure>1</figure><figure>2</figure></aet-carousel>');
      await tick();
      await sleep(150);
      assert.equal(reduced.index, 0, 'reduced-motion não inicia autoplay');
    } finally {
      globalThis.matchMedia = originalMatchMedia;
    }
  });
});

/* =============================== LAYOUT =============================== */

describe('aet-card', () => {
  test('slots header/body/footer e regiões vazias escondidas', async () => {
    const el = mount(`<aet-card elevated interactive>
      <h3 slot="header">Ordem 1042</h3>
      Troca de embreagem
    </aet-card>`);
    await tick();
    assert.ok(el.hasAttribute('elevated') && el.hasAttribute('interactive'));
    assert.equal(shadow(el, 'slot[name="header"]').assignedNodes()[0].textContent,
      'Ordem 1042');
    assert.notEqual(shadow(el, '.header').style.display, 'none');
    assert.notEqual(shadow(el, '.body').style.display, 'none');
    assert.equal(shadow(el, '.footer').style.display, 'none',
      'footer sem conteúdo não deixa padding fantasma');
  });

  test('adicionar footer depois mostra a região (slotchange)', async () => {
    const el = mount('<aet-card>Corpo</aet-card>');
    await tick();
    assert.equal(shadow(el, '.header').style.display, 'none');
    assert.equal(shadow(el, '.footer').style.display, 'none');
    const footer = document.createElement('div');
    footer.slot = 'footer';
    footer.textContent = 'Ações';
    el.append(footer);
    await tick();
    assert.notEqual(shadow(el, '.footer').style.display, 'none');
    assert.equal(shadow(el, 'slot[name="footer"]').assignedNodes()[0], footer);
  });
});

describe('aet-dialog', () => {
  test('show() abre modal, emite aet-open e foca o primeiro focável', async () => {
    document.body.innerHTML = '<button id="abrir">Abrir</button>';
    const opener = document.querySelector('#abrir');
    opener.focus();
    const host = document.createElement('aet-dialog');
    host.setAttribute('label', 'Confirmar exclusão');
    host.innerHTML = '<h2 slot="header">Excluir?</h2><p>Sem volta.</p>'
      + '<div slot="footer"><button>Excluir</button></div>';
    document.body.append(host);
    await tick();
    const opens = collect(host, 'aet-open');
    assert.equal(host.open, false);
    host.show();
    await tick();
    assert.equal(host.open, true);
    assert.equal(host.hasAttribute('open'), true);
    assert.equal(shadow(host, 'dialog').open, true);
    assert.equal(shadow(host, 'dialog').getAttribute('aria-label'),
      'Confirmar exclusão');
    assert.equal(opens.length, 1);
    assert.equal(document.activeElement, host.querySelector('button'),
      'foco inicial no primeiro focável');
    host.show();
    assert.equal(opens.length, 1, 'show() já aberto é no-op');
  });

  test('close(returnValue) emite close com detail e devolve o foco', async () => {
    document.body.innerHTML = '<button id="abrir">Abrir</button>';
    const opener = document.querySelector('#abrir');
    opener.focus();
    const host = document.createElement('aet-dialog');
    host.setAttribute('label', 'Confirmar');
    host.innerHTML = '<button>OK</button>';
    document.body.append(host);
    await tick();
    const closes = collect(host, 'close');
    host.show();
    host.close('ok');
    await tick();
    assert.equal(host.open, false);
    assert.equal(host.hasAttribute('open'), false);
    assert.equal(host.returnValue, 'ok');
    assert.deepEqual(closes, [{ returnValue: 'ok' }]);
    assert.equal(document.activeElement, opener, 'foco retorna a quem abriu');
  });

  test('data-close fecha com o valor; backdrop fecha salvo persistent', async () => {
    const el = mount(`<aet-dialog label="Confirmar">
      <button data-close="cancelar">Cancelar</button>
    </aet-dialog>`);
    await tick();
    const closes = collect(el, 'close');
    el.show();
    el.querySelector('[data-close]').click();
    await tick();
    assert.equal(el.open, false);
    assert.deepEqual(closes, [{ returnValue: 'cancelar' }]);

    const persistent = mount('<aet-dialog label="Aviso" persistent><p>Leia</p></aet-dialog>');
    await tick();
    persistent.show();
    const dialog = shadow(persistent, 'dialog');
    dialog.dispatchEvent(new MouseEvent('click', {
      bubbles: true, composed: true, clientX: 9999, clientY: 9999,
    }));
    assert.equal(persistent.open, true, 'persistent ignora clique no backdrop');
    persistent.removeAttribute('persistent');
    dialog.dispatchEvent(new MouseEvent('click', {
      bubbles: true, composed: true, clientX: 9999, clientY: 9999,
    }));
    await tick();
    assert.equal(persistent.open, false, 'sem persistent, backdrop fecha');
  });

  test('atributo open controla o estado; close nativo (caminho do Esc) sincroniza', async () => {
    // Esc é do <dialog> modal nativo e o happy-dom não o simula; o que o
    // componente garante é reagir ao close nativo resultante.
    const el = mount('<aet-dialog label="Aviso"><p>Oi</p></aet-dialog>');
    await tick();
    const closes = collect(el, 'close');
    el.setAttribute('open', '');
    await tick();
    assert.equal(el.open, true);
    shadow(el, 'dialog').close();
    await tick();
    assert.equal(el.open, false);
    assert.equal(el.hasAttribute('open'), false);
    assert.equal(closes.length, 1);
    el.open = true;
    assert.equal(el.open, true);
    el.open = false;
    await tick();
    assert.equal(el.open, false);
  });
});

describe('aet-drawer', () => {
  test('show/close com eventos, label e side', async () => {
    const el = mount(`<aet-drawer label="Filtros" side="left">
      <h2 slot="header">Filtros</h2>Conteúdo
      <div slot="footer"><button data-close>Fechar</button></div>
    </aet-drawer>`);
    await tick();
    assert.equal(el.getAttribute('side'), 'left');
    const events = [];
    el.addEventListener('aet-open', () => events.push('open'));
    el.addEventListener('close', (e) => events.push(`close:${e.detail.returnValue}`));
    el.show();
    await tick();
    assert.equal(el.open, true);
    assert.equal(shadow(el, 'dialog').getAttribute('aria-label'), 'Filtros');
    el.querySelector('[data-close]').click();
    await tick();
    assert.equal(el.open, false);
    assert.deepEqual(events, ['open', 'close:']);
  });

  test('backdrop fecha salvo persistent; atributo open sincroniza', async () => {
    const el = mount('<aet-drawer label="Filtros" side="bottom" persistent><p>x</p></aet-drawer>');
    await tick();
    el.setAttribute('open', '');
    await tick();
    assert.equal(el.open, true);
    const dialog = shadow(el, 'dialog');
    dialog.dispatchEvent(new MouseEvent('click', {
      bubbles: true, composed: true, clientX: 9999, clientY: 9999,
    }));
    assert.equal(el.open, true, 'persistent ignora backdrop');
    el.removeAttribute('persistent');
    dialog.dispatchEvent(new MouseEvent('click', {
      bubbles: true, composed: true, clientX: 9999, clientY: 9999,
    }));
    await tick();
    assert.equal(el.open, false);
    assert.equal(el.hasAttribute('open'), false);
  });
});

describe('aet-accordion (+ aet-accordion-item)', () => {
  const ACCORDION = (attrs = '') => `<aet-accordion ${attrs}>
    <aet-accordion-item label="Motor" expanded>Conteúdo A</aet-accordion-item>
    <aet-accordion-item label="Freios">Conteúdo B</aet-accordion-item>
    <aet-accordion-item label="Elétrica">Conteúdo C</aet-accordion-item>
  </aet-accordion>`;

  test('cabeçalho/painel APG: aria-expanded, controls, region e hidden', async () => {
    const el = mount(ACCORDION('label="Seções da ordem"'));
    await tick();
    const box = shadow(el, '.accordion');
    assert.equal(box.getAttribute('role'), 'group');
    assert.equal(box.getAttribute('aria-label'), 'Seções da ordem');
    const [motor, freios] = el.children;
    const trigger = shadow(motor, '.trigger');
    const panel = shadow(motor, '.panel');
    assert.equal(trigger.tagName, 'BUTTON');
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(trigger.getAttribute('aria-controls'), panel.id);
    assert.equal(panel.getAttribute('role'), 'region');
    assert.equal(panel.getAttribute('aria-labelledby'), trigger.id);
    assert.equal(panel.hidden, false);
    assert.equal(shadow(freios, '.panel').hidden, true);
    assert.equal(shadow(freios, '.trigger').getAttribute('aria-expanded'), 'false');
  });

  test('sem multiple abrir um fecha os outros e emite aet-toggle', async () => {
    const el = mount(ACCORDION());
    await tick();
    const toggles = collect(el, 'aet-toggle');
    const [motor, freios] = el.children;
    shadow(freios, '.trigger').click();
    await tick();
    assert.equal(motor.expanded, false);
    assert.equal(freios.expanded, true);
    assert.equal(shadow(motor, '.panel').hidden, true);
    assert.deepEqual(toggles, [{ index: 1, expanded: true }]);
    shadow(freios, '.trigger').click();
    assert.equal(freios.expanded, false);
    assert.deepEqual(toggles.at(-1), { index: 1, expanded: false });
  });

  test('multiple mantém vários abertos; disabled não abre', async () => {
    const el = mount(`<aet-accordion multiple>
      <aet-accordion-item label="Motor">A</aet-accordion-item>
      <aet-accordion-item label="Freios" disabled>B</aet-accordion-item>
      <aet-accordion-item label="Elétrica">C</aet-accordion-item>
    </aet-accordion>`);
    await tick();
    assert.equal(el.multiple, true);
    const items = [...el.children];
    shadow(items[0], '.trigger').click();
    shadow(items[2], '.trigger').click();
    assert.deepEqual(items.map((i) => i.expanded), [true, false, true]);
    const disabledTrigger = shadow(items[1], '.trigger');
    assert.equal(disabledTrigger.disabled, true);
    disabledTrigger.click();
    assert.equal(items[1].expanded, false);
  });

  test('teclado ↑/↓/Home/End move entre cabeçalhos pulando disabled', async () => {
    const el = mount(`<aet-accordion>
      <aet-accordion-item label="Motor">A</aet-accordion-item>
      <aet-accordion-item label="Freios" disabled>B</aet-accordion-item>
      <aet-accordion-item label="Elétrica">C</aet-accordion-item>
    </aet-accordion>`);
    await tick();
    const items = [...el.children];
    items[0].focus();
    assert.equal(document.activeElement, items[0]);
    key(items[0], 'ArrowDown');
    assert.equal(document.activeElement, items[2], '↓ pula o disabled');
    assert.equal(items[2].shadowRoot.activeElement, shadow(items[2], '.trigger'));
    key(items[2], 'ArrowDown');
    assert.equal(document.activeElement, items[0], '↓ no fim dá a volta');
    key(items[0], 'End');
    assert.equal(document.activeElement, items[2]);
    key(items[2], 'Home');
    assert.equal(document.activeElement, items[0]);
    key(items[0], 'ArrowUp');
    assert.equal(document.activeElement, items[2], '↑ no início dá a volta');
  });
});

describe('aet-split-pane', () => {
  const PANE = (attrs = '') => `<aet-split-pane label="Redimensionar painéis"
    value="40" min="20" max="80" ${attrs}>
    <section slot="start">Lista</section><section slot="end">Detalhe</section>
  </aet-split-pane>`;

  test('separator APG com aria de valor/orientação e clamp em [min, max]', async () => {
    const el = mount(PANE());
    await tick();
    const sep = shadow(el, '[role="separator"]');
    assert.equal(sep.tabIndex, 0);
    assert.equal(sep.getAttribute('aria-label'), 'Redimensionar painéis');
    assert.equal(sep.getAttribute('aria-orientation'), 'vertical');
    assert.equal(sep.getAttribute('aria-valuemin'), '20');
    assert.equal(sep.getAttribute('aria-valuemax'), '80');
    assert.equal(sep.getAttribute('aria-valuenow'), '40');
    assert.equal(sep.getAttribute('aria-valuetext'), '40%');
    assert.equal(el.value, 40);
    el.value = 95;
    assert.equal(el.value, 80, 'clamp no max');
    el.value = 5;
    assert.equal(el.value, 20, 'clamp no min');
  });

  test('teclado: setas por step, Shift 10×, Home/End, eventos resize/change', async () => {
    const el = mount(PANE('step="2"'));
    await tick();
    const resizes = collect(el, 'aet-resize');
    const changes = collect(el, 'aet-change');
    const sep = shadow(el, '[role="separator"]');
    sep.focus();
    key(sep, 'ArrowRight');
    assert.equal(el.value, 42);
    key(sep, 'ArrowLeft');
    assert.equal(el.value, 40);
    key(sep, 'ArrowRight', { shiftKey: true });
    assert.equal(el.value, 60, 'Shift = 10× step');
    key(sep, 'Home');
    assert.equal(el.value, 20);
    key(sep, 'End');
    assert.equal(el.value, 80);
    key(sep, 'PageDown');
    assert.equal(el.value, 60, 'PgDn = -10× step');
    assert.equal(sep.getAttribute('aria-valuenow'), '60');
    assert.ok(resizes.length >= 5 && changes.length >= 5);
    assert.deepEqual(changes.at(-1), { value: 60, collapsed: null });
  });

  test('collapsible: Enter colapsa/restaura com aria-expanded e eventos', async () => {
    const el = mount(PANE('collapsible'));
    await tick();
    const collapses = collect(el, 'aet-collapse');
    const expands = collect(el, 'aet-expand');
    const sep = shadow(el, '[role="separator"]');
    assert.equal(sep.getAttribute('aria-expanded'), 'true');
    key(sep, 'Enter');
    await tick();
    assert.equal(el.collapsed, 'start');
    assert.equal(sep.getAttribute('aria-expanded'), 'false');
    assert.equal(sep.getAttribute('aria-valuenow'), '0',
      'valor acessível é o tamanho real do painel start');
    assert.deepEqual(collapses, [{ panel: 'start' }]);
    key(sep, 'Enter');
    assert.equal(el.collapsed, null);
    assert.equal(el.value, 40, 'restaura o valor anterior');
    assert.deepEqual(expands, [{ panel: 'start' }]);

    el.collapse('end');
    assert.equal(el.collapsed, 'end');
    assert.equal(sep.getAttribute('aria-valuenow'), '100');
    el.expand();
    assert.equal(el.collapsed, null);
  });

  test('vertical inverte orientação/setas; dblclick volta ao default; disabled trava', async () => {
    const el = mount(`<aet-split-pane orientation="vertical" value="60"
      default-value="50" min="10" max="90">
      <div slot="start">A</div><div slot="end">B</div>
    </aet-split-pane>`);
    await tick();
    const sep = shadow(el, '[role="separator"]');
    assert.equal(sep.getAttribute('aria-orientation'), 'horizontal');
    key(sep, 'ArrowDown');
    assert.equal(el.value, 61);
    key(sep, 'ArrowUp');
    assert.equal(el.value, 60);
    sep.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
    assert.equal(el.value, 50, 'sem collapsible, dblclick volta ao default');

    el.setAttribute('disabled', '');
    await tick();
    assert.equal(sep.tabIndex, -1);
    assert.equal(sep.getAttribute('aria-disabled'), 'true');
    key(sep, 'ArrowDown');
    assert.equal(el.value, 50, 'disabled ignora teclado');
  });

  test('persist restaura value/collapsed do localStorage e salva ao mudar', async () => {
    localStorage.clear();
    localStorage.setItem('editor-layout',
      JSON.stringify({ value: 33, collapsed: 'start' }));
    const el = mount(`<aet-split-pane persist="editor-layout" value="50" collapsible>
      <div slot="start">A</div><div slot="end">B</div>
    </aet-split-pane>`);
    await tick();
    assert.equal(el.value, 33, 'persistido vence o atributo value');
    assert.equal(el.collapsed, 'start');
    el.expand();
    assert.deepEqual(JSON.parse(localStorage.getItem('editor-layout')),
      { value: 33, collapsed: null });
    localStorage.clear();
  });
});

describe('aet-scroll-area', () => {
  test('viewport focável; label vira região nomeada', async () => {
    const el = mount('<aet-scroll-area label="Histórico da ordem"><p>linha</p></aet-scroll-area>');
    await tick();
    assert.equal(el.viewport, shadow(el, '.viewport'));
    assert.equal(el.viewport.tabIndex, 0);
    assert.equal(el.viewport.getAttribute('role'), 'region');
    assert.equal(el.viewport.getAttribute('aria-label'), 'Histórico da ordem');
    el.focus();
    assert.equal(el.shadowRoot.activeElement, el.viewport);

    const plain = mount('<aet-scroll-area><p>x</p></aet-scroll-area>');
    await tick();
    assert.equal(plain.viewport.hasAttribute('role'), false);
    assert.equal(plain.viewport.hasAttribute('aria-label'), false);
  });

  test('scroll emite aet-scroll com métricas; scrollTop/scrollTo delegam', async () => {
    const el = mount('<aet-scroll-area label="Histórico"><p>x</p></aet-scroll-area>');
    await tick();
    const events = collect(el, 'aet-scroll');
    el.viewport.scrollTop = 50;
    el.viewport.dispatchEvent(new Event('scroll'));
    await sleep(50);
    assert.equal(events.length, 1);
    assert.equal(events[0].scrollTop, 50);
    assert.ok('scrollHeight' in events[0] && 'clientHeight' in events[0]);
    assert.equal(el.scrollTop, 50);
    el.scrollTo({ top: 10 });
    assert.equal(el.viewport.scrollTop, 10);
    el.scrollTop = 5;
    assert.equal(el.viewport.scrollTop, 5);
  });

  test('fade marca bordas com conteúdo escondido (data-can-scroll-*)', async () => {
    const el = mount('<aet-scroll-area label="Histórico" fade><p>x</p></aet-scroll-area>');
    await tick();
    Object.defineProperties(el.viewport, {
      scrollHeight: { value: 500, configurable: true },
      clientHeight: { value: 100, configurable: true },
    });
    el.viewport.scrollTop = 0;
    el.viewport.dispatchEvent(new Event('scroll'));
    await sleep(30);
    assert.equal(el.hasAttribute('data-can-scroll-start'), false);
    assert.equal(el.hasAttribute('data-can-scroll-end'), true);
    el.viewport.scrollTop = 450;
    el.viewport.dispatchEvent(new Event('scroll'));
    await sleep(30);
    assert.equal(el.hasAttribute('data-can-scroll-start'), true);
    assert.equal(el.hasAttribute('data-can-scroll-end'), false);
    assert.ok(shadowAll(el, '.fade').every(
      (fade) => fade.getAttribute('aria-hidden') === 'true'));
  });
});

describe('aet-divider', () => {
  test('sem label é decorativo (aria-hidden, sem role)', async () => {
    const el = mount('<aet-divider></aet-divider>');
    await tick();
    const box = shadow(el, '.divider');
    assert.equal(box.hasAttribute('role'), false);
    assert.equal(box.getAttribute('aria-hidden'), 'true');
    assert.equal(shadow(el, '.label').textContent, '');
  });

  test('com label vira separator nomeado horizontal', async () => {
    const el = mount('<aet-divider label="ou"></aet-divider>');
    await tick();
    const box = shadow(el, '.divider');
    assert.equal(box.getAttribute('role'), 'separator');
    assert.equal(box.getAttribute('aria-orientation'), 'horizontal');
    assert.equal(box.getAttribute('aria-label'), 'ou');
    assert.equal(shadow(el, '.label').textContent, 'ou');
  });

  test('vertical carrega estrutura mesmo sem label', async () => {
    const el = mount('<aet-divider orientation="vertical"></aet-divider>');
    await tick();
    const box = shadow(el, '.divider');
    assert.equal(box.getAttribute('role'), 'separator');
    assert.equal(box.getAttribute('aria-orientation'), 'vertical');
    assert.equal(box.hasAttribute('aria-label'), false);
  });
});

describe('aet-stepper (+ aet-step)', () => {
  const STEPPER = (attrs = '') => `<aet-stepper label="Progresso" ${attrs}>
    <aet-step label="Recebido" state="complete" description="09:12"></aet-step>
    <aet-step label="Reparo" state="current"></aet-step>
    <aet-step label="Entrega" state="upcoming"></aet-step>
  </aet-stepper>`;

  test('lista com aria-current, marcadores por estado e texto sr-only', async () => {
    const el = mount(STEPPER());
    await tick();
    const box = shadow(el, '.stepper');
    assert.equal(box.getAttribute('role'), 'list');
    assert.equal(box.getAttribute('aria-label'), 'Progresso');
    const steps = [...el.children];
    assert.ok(steps.every((s) => s.getAttribute('role') === 'listitem'));
    assert.equal(steps[1].getAttribute('aria-current'), 'step');
    assert.equal(steps[0].hasAttribute('aria-current'), false);
    assert.equal(shadow(steps[0], '.marker').textContent, '✓');
    assert.equal(shadow(steps[1], '.marker').textContent, '2');
    assert.equal(shadow(steps[2], '.marker').textContent, '3');
    assert.equal(shadow(steps[0], '.state-text').textContent, '(complete)');
    assert.equal(shadow(steps[0], '.description').textContent, '09:12');
    assert.equal(shadow(steps[0], '.step').tagName, 'DIV',
      'sem clickable não é botão');
  });

  test('clickable emite aet-step-select; step disabled não emite', async () => {
    const el = mount(`<aet-stepper label="Progresso" clickable>
      <aet-step label="Recebido" state="complete"></aet-step>
      <aet-step label="Reparo" state="error"></aet-step>
      <aet-step label="Entrega" disabled></aet-step>
    </aet-stepper>`);
    await tick();
    const selects = collect(el, 'aet-step-select');
    const steps = [...el.children];
    assert.equal(shadow(steps[1], '.marker').textContent, '!');
    assert.equal(shadow(steps[1], '.step').tagName, 'BUTTON');
    shadow(steps[1], '.step').click();
    assert.deepEqual(selects, [{ index: 1, label: 'Reparo' }]);
    const disabledButton = shadow(steps[2], '.step');
    assert.equal(disabledButton.disabled, true);
    disabledButton.click();
    assert.equal(selects.length, 1);
  });

  test('clickable dinâmico vira botão; mudar state move o aria-current', async () => {
    const el = mount(STEPPER());
    await tick();
    const steps = [...el.children];
    const selects = collect(el, 'aet-step-select');
    shadow(steps[2], '.step').click();
    assert.equal(selects.length, 0, 'sem clickable clique não emite');

    el.setAttribute('clickable', '');
    await tick();
    assert.equal(shadow(steps[2], '.step').tagName, 'BUTTON');
    shadow(steps[2], '.step').click();
    assert.deepEqual(selects, [{ index: 2, label: 'Entrega' }]);

    steps[1].setAttribute('state', 'complete');
    steps[2].setAttribute('state', 'current');
    await tick();
    assert.equal(steps[1].hasAttribute('aria-current'), false);
    assert.equal(steps[2].getAttribute('aria-current'), 'step');
    assert.equal(steps[2].state, 'current');
  });
});

/* ============================= NAVIGATION ============================= */

describe('aet-nav', () => {
  test('nav nomeada com links reais e aria-current do autor preservado', async () => {
    const el = mount(`<aet-nav layout="sidebar" label="Principal">
      <a href="/" aria-current="page">Início</a>
      <a href="/os">Ordens de serviço</a>
    </aet-nav>`);
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Principal');
    assert.equal(el.getAttribute('layout'), 'sidebar');
    const links = [...el.querySelectorAll('a')];
    assert.equal(links[0].getAttribute('aria-current'), 'page');
    assert.equal(links[1].hasAttribute('aria-current'), false,
      'componente não adivinha rota');
    assert.deepEqual(shadow(el, 'slot').assignedNodes()
      .filter((n) => n.tagName === 'A').length, 2);
  });

  test('sem label usa "Navegação"; label dinâmico atualiza o aria-label', async () => {
    const el = mount('<aet-nav layout="topbar"><a href="/">Início</a></aet-nav>');
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Navegação');
    el.setAttribute('label', 'Rodapé');
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Rodapé');
    el.removeAttribute('label');
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Navegação');
  });
});

describe('aet-bottom-navigation', () => {
  test('nav nomeada e clique emite aet-change {index, href}', async () => {
    const el = mount(`<aet-bottom-navigation label="Principal">
      <a href="/" aria-current="page">Início</a>
      <a href="/os">Ordens</a>
    </aet-bottom-navigation>`);
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Principal');
    assert.equal(el.children[0].getAttribute('aria-current'), 'page');
    const changes = [];
    el.addEventListener('aet-change', (event) => {
      changes.push(event.detail);
      event.preventDefault(); // não navega no teste
    });
    el.children[1].click();
    assert.deepEqual(changes, [{ index: 1, href: '/os' }]);
    el.children[0].click();
    assert.deepEqual(changes.at(-1), { index: 0, href: '/' });
  });

  test('item botão emite href vazio; clique fora de item não emite', async () => {
    const el = mount(`<aet-bottom-navigation>
      <button type="button">Buscar</button><a href="/os">Ordens</a><span>·</span>
    </aet-bottom-navigation>`);
    await tick();
    assert.equal(shadow(el, 'nav').hasAttribute('aria-label'), false);
    const changes = collect(el, 'aet-change');
    el.children[0].click();
    assert.deepEqual(changes, [{ index: 0, href: '' }]);
    el.querySelector('span').click();
    assert.equal(changes.length, 1);
  });
});

describe('aet-breadcrumb', () => {
  test('nav rotulada e aria-current automático no último link', async () => {
    const el = mount(`<aet-breadcrumb><ol>
      <li><a href="/">Início</a></li>
      <li><a href="/oficinas">Oficinas</a></li>
      <li><a href="/oficinas/1">Oficina Demo</a></li>
    </ol></aet-breadcrumb>`);
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Breadcrumb');
    const links = [...el.querySelectorAll('a')];
    assert.deepEqual(links.map((a) => a.getAttribute('aria-current')),
      [null, null, 'page']);
  });

  test('label customizado e aria-current existente é preservado', async () => {
    const el = mount(`<aet-breadcrumb label="Você está aqui"><ol>
      <li><a href="/" aria-current="page">Início</a></li>
      <li><a href="/x">X</a></li>
    </ol></aet-breadcrumb>`);
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Você está aqui');
    assert.deepEqual([...el.querySelectorAll('a')]
      .map((a) => a.getAttribute('aria-current')), ['page', null],
    'não duplica aria-current quando o autor já marcou');
  });
});

describe('aet-pagination', () => {
  test('janela com reticências: primeira/última sempre visíveis', async () => {
    const el = mount('<aet-pagination total="20" current="10" label="Páginas"></aet-pagination>');
    await tick();
    assert.equal(shadow(el, 'nav').getAttribute('aria-label'), 'Páginas');
    const pages = shadowAll(el, 'button[data-page]')
      .map((b) => b.dataset.page);
    assert.deepEqual(pages, ['9', '1', '9', '10', '11', '20', '11'],
      'anterior, 1 … 9 10 11 … 20, próxima');
    assert.equal(shadowAll(el, '.ellipsis').length, 2);
    const current = shadow(el, 'button[aria-current="page"]');
    assert.equal(current.dataset.page, '10');
    assert.equal(current.getAttribute('aria-label'), 'Página 10');
    assert.equal(el.total, 20);
    assert.equal(el.current, 10);
  });

  test('clique emite aet-page-change e atualiza; atual não emite; extremos travam', async () => {
    const el = mount('<aet-pagination total="5" current="1"></aet-pagination>');
    await tick();
    const changes = collect(el, 'aet-page-change');
    const prev = shadow(el, 'button[aria-label="Página anterior"]');
    assert.equal(prev.disabled, true, 'anterior desabilitado na primeira');
    shadow(el, 'button[data-page="2"]').click();
    assert.deepEqual(changes, [{ page: 2 }]);
    assert.equal(el.current, 2);
    assert.equal(shadow(el, 'button[aria-current="page"]').dataset.page, '2');

    shadow(el, 'button[aria-current="page"]').click();
    assert.equal(changes.length, 1, 'clicar na página atual não emite');

    el.current = 5;
    await tick();
    assert.equal(shadow(el, 'button[aria-label="Próxima página"]').disabled, true);
    shadow(el, 'button[aria-label="Página anterior"]').click();
    assert.deepEqual(changes.at(-1), { page: 4 });
  });

  test('current fora do alcance é clampado na leitura', async () => {
    const el = mount('<aet-pagination total="3" current="99"></aet-pagination>');
    await tick();
    assert.equal(el.current, 3);
    assert.equal(shadow(el, 'button[aria-current="page"]').dataset.page, '3');
    el.current = 0;
    await tick();
    assert.equal(el.current, 1);
    el.total = 1;
    await tick();
    assert.equal(el.current, 1);
    assert.equal(shadow(el, 'button[aria-label="Próxima página"]').disabled, true);
  });
});

describe('aet-tabs (+ aet-tab)', () => {
  const TABS = (attrs = '') => `<aet-tabs label="Ordem 1042" ${attrs}>
    <aet-tab label="Visão geral">Resumo</aet-tab>
    <aet-tab label="Peças" disabled>Peças</aet-tab>
    <aet-tab label="Histórico">Histórico</aet-tab>
  </aet-tabs>`;

  test('tablist/painéis APG com selected inicial e roving tabindex', async () => {
    const el = mount(TABS('selected="2"'));
    await tick();
    assert.equal(el.selected, 2);
    const tablist = shadow(el, '[role="tablist"]');
    assert.equal(tablist.getAttribute('aria-label'), 'Ordem 1042');
    const buttons = shadowAll(el, '[role="tab"]');
    assert.deepEqual(buttons.map((b) => b.textContent.trim()),
      ['Visão geral', 'Peças', 'Histórico']);
    assert.deepEqual(buttons.map((b) => b.getAttribute('aria-selected')),
      ['false', 'false', 'true']);
    assert.deepEqual(buttons.map((b) => b.tabIndex), [-1, -1, 0]);
    assert.equal(buttons[1].disabled, true);
    const panels = [...el.children];
    assert.ok(panels.every((p) => p.getAttribute('role') === 'tabpanel'));
    assert.equal(panels[2].getAttribute('aria-label'), 'Histórico');
    assert.deepEqual(panels.map((p) => p.hidden), [true, true, false]);
  });

  test('clique troca e emite aet-tab-change; aba disabled não seleciona', async () => {
    const el = mount(TABS());
    await tick();
    assert.equal(el.selected, 0);
    const changes = collect(el, 'aet-tab-change');
    const buttons = shadowAll(el, '[role="tab"]');
    buttons[2].click();
    await tick();
    assert.equal(el.selected, 2);
    assert.equal(el.getAttribute('selected'), '2');
    assert.deepEqual(changes, [{ index: 2, label: 'Histórico' }]);
    assert.equal(el.children[2].hidden, false);
    assert.equal(el.children[0].hidden, true);

    buttons[1].click();
    assert.equal(el.selected, 2, 'disabled não seleciona');
    el.select(1);
    assert.equal(el.selected, 2, 'select() ignora disabled');
    assert.equal(changes.length, 1);
  });

  test('teclado ←/→ pula disabled e dá a volta; Home/End; foco acompanha', async () => {
    const el = mount(TABS());
    await tick();
    const buttons = () => shadowAll(el, '[role="tab"]');
    buttons()[0].focus();
    key(buttons()[0], 'ArrowRight');
    await tick();
    assert.equal(el.selected, 2, '→ pula a aba disabled');
    assert.equal(el.shadowRoot.activeElement, buttons()[2]);
    key(buttons()[2], 'ArrowRight');
    assert.equal(el.selected, 0, '→ no fim dá a volta');
    key(buttons()[0], 'ArrowLeft');
    assert.equal(el.selected, 2, '← no início dá a volta');
    key(buttons()[2], 'Home');
    assert.equal(el.selected, 0);
    key(buttons()[0], 'End');
    assert.equal(el.selected, 2, 'End vai à última habilitada');
    assert.equal(el.shadowRoot.activeElement, buttons()[2]);
  });
});

describe('aet-menu', () => {
  const MENU = `<aet-menu label="Ações da ordem">
    <button value="editar">Editar</button>
    <button value="excluir" disabled>Excluir</button>
    <hr>
    <button value="imprimir">Imprimir</button>
  </aet-menu>`;

  test('role menu/menuitem/separator e roving tabindex', async () => {
    const el = mount(MENU);
    await tick();
    const menu = shadow(el, '.menu');
    assert.equal(menu.getAttribute('role'), 'menu');
    assert.equal(menu.getAttribute('aria-label'), 'Ações da ordem');
    const items = [...el.querySelectorAll('button')];
    assert.ok(items.every((i) => i.getAttribute('role') === 'menuitem'));
    assert.equal(el.querySelector('hr').getAttribute('role'), 'separator');
    assert.deepEqual(items.map((i) => i.tabIndex), [0, -1, -1]);
  });

  test('teclado ↑/↓ pula disabled e dá a volta; Home/End; typeahead', async () => {
    const el = mount(MENU);
    await tick();
    const [editar, , imprimir] = el.querySelectorAll('button');
    editar.focus();
    key(editar, 'ArrowDown');
    assert.equal(document.activeElement, imprimir, '↓ pula o disabled');
    assert.equal(imprimir.tabIndex, 0);
    assert.equal(editar.tabIndex, -1);
    key(imprimir, 'ArrowDown');
    assert.equal(document.activeElement, editar, '↓ no fim dá a volta');
    key(editar, 'End');
    assert.equal(document.activeElement, imprimir);
    key(imprimir, 'Home');
    assert.equal(document.activeElement, editar);
    key(editar, 'i');
    assert.equal(document.activeElement, imprimir, 'typeahead por letra');
    el.focusFirst();
    assert.equal(document.activeElement, editar);
    el.focusLast();
    assert.equal(document.activeElement, imprimir);
  });

  test('ativar item emite aet-select {value, label, index}; disabled não', async () => {
    const el = mount(MENU);
    await tick();
    const selects = collect(el, 'aet-select');
    const [editar, excluir, imprimir] = el.querySelectorAll('button');
    // Enter/Espaço num <button> nativo viram click no browser (o happy-dom
    // não simula a ativação); o contrato do menu é o click resultante.
    imprimir.click();
    assert.deepEqual(selects, [{ value: 'imprimir', label: 'Imprimir', index: 2 }]);
    excluir.click();
    assert.equal(selects.length, 1, 'disabled não emite');
    editar.click();
    assert.deepEqual(selects.at(-1), { value: 'editar', label: 'Editar', index: 0 });
  });
});

describe('aet-dropdown-menu', () => {
  const DROPDOWN = (attrs = '') => `<aet-dropdown-menu label="Ações" ${attrs}>
    <button slot="trigger" type="button">Ações</button>
    <button value="editar">Editar</button>
    <button value="excluir">Excluir</button>
  </aet-dropdown-menu>`;

  test('gatilho aria-haspopup/controls/expanded; clique abre focando o primeiro', async () => {
    const el = mount(DROPDOWN());
    await tick();
    const trigger = el.querySelector('[slot="trigger"]');
    assert.equal(trigger.getAttribute('aria-haspopup'), 'menu');
    assert.ok(trigger.getAttribute('aria-controls'));
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(shadow(el, '.panel').hidden, true);
    assert.equal(el.open, false);

    const opens = collect(el, 'aet-open');
    trigger.click();
    await tick();
    assert.equal(el.open, true);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(shadow(el, '.panel').hidden, false);
    assert.equal(opens.length, 1);
    assert.equal(el.shadowRoot.activeElement.textContent, 'Editar',
      'abre focando o primeiro item');
    trigger.click();
    assert.equal(el.open, false, 'clique de novo fecha');
  });

  test('↓ abre no primeiro, ↑ no último; setas navegam; Esc fecha e devolve foco', async () => {
    const el = mount(DROPDOWN());
    await tick();
    const trigger = el.querySelector('[slot="trigger"]');
    const closes = collect(el, 'aet-close');
    trigger.focus();
    key(trigger, 'ArrowUp');
    await tick();
    assert.equal(el.open, true);
    assert.equal(el.shadowRoot.activeElement.textContent, 'Excluir',
      '↑ abre focando o último');
    key(el.shadowRoot.activeElement, 'ArrowUp');
    assert.equal(el.shadowRoot.activeElement.textContent, 'Editar');
    key(el.shadowRoot.activeElement, 'ArrowDown');
    assert.equal(el.shadowRoot.activeElement.textContent, 'Excluir');

    key(el.shadowRoot.activeElement, 'Escape');
    await tick();
    assert.equal(el.open, false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, trigger, 'Esc devolve o foco ao gatilho');
    assert.equal(closes.length, 1);

    key(trigger, 'ArrowDown');
    await tick();
    assert.equal(el.shadowRoot.activeElement.textContent, 'Editar');
    key(el.shadowRoot.activeElement, 'Tab');
    assert.equal(el.open, false, 'Tab fecha');
  });

  test('selecionar emite uma vez, fecha e devolve foco; clique fora fecha', async () => {
    const el = mount(DROPDOWN());
    await tick();
    const trigger = el.querySelector('[slot="trigger"]');
    const selects = collect(el, 'aet-select');
    trigger.click();
    await tick();
    shadow(el, 'aet-menu').querySelector('[value="excluir"]').click();
    await tick();
    assert.deepEqual(selects, [{ value: 'excluir', label: 'Excluir', index: 1 }]);
    assert.equal(el.open, false);
    assert.equal(document.activeElement, trigger);

    el.show();
    assert.equal(el.open, true);
    document.body.dispatchEvent(new MouseEvent('pointerdown', {
      bubbles: true, composed: true,
    }));
    await tick();
    assert.equal(el.open, false, 'pointerdown fora fecha');
  });

  test('disabled não abre por clique, teclado nem show()', async () => {
    const el = mount(DROPDOWN('disabled'));
    await tick();
    const trigger = el.querySelector('[slot="trigger"]');
    trigger.click();
    assert.equal(el.open, false);
    key(trigger, 'ArrowDown');
    assert.equal(el.open, false);
    el.show();
    assert.equal(el.open, false);
    assert.equal(shadow(el, '.panel').hidden, true);
  });
});

describe('aet-context-menu', () => {
  const CONTEXT = (attrs = '') => `<aet-context-menu label="Ações do arquivo" ${attrs}>
    <div slot="target" tabindex="0">arquivo.pdf</div>
    <button value="abrir">Abrir</button>
    <button value="renomear">Renomear</button>
    <hr>
    <button value="excluir">Excluir</button>
  </aet-context-menu>`;

  test('botão direito abre no ponto do clique, focando o primeiro item', async () => {
    const el = mount(CONTEXT());
    await tick();
    const target = el.querySelector('[slot="target"]');
    assert.equal(target.getAttribute('aria-haspopup'), 'menu');
    assert.ok(target.getAttribute('aria-controls'));
    assert.equal(target.getAttribute('aria-expanded'), 'false');
    assert.equal(shadow(el, '.panel').hidden, true);

    const opens = collect(el, 'aet-open');
    const event = new MouseEvent('contextmenu', {
      bubbles: true, composed: true, cancelable: true, clientX: 10, clientY: 20,
    });
    target.dispatchEvent(event);
    await tick();
    assert.equal(event.defaultPrevented, true, 'menu nativo suprimido');
    assert.equal(el.open, true);
    assert.equal(target.getAttribute('aria-expanded'), 'true');
    assert.equal(shadow(el, '.panel').hidden, false);
    assert.equal(shadow(el, '.panel').style.left, '10px');
    assert.equal(shadow(el, '.panel').style.top, '20px');
    assert.deepEqual(opens, [{ x: 10, y: 20 }]);
    assert.equal(el.shadowRoot.activeElement.textContent, 'Abrir');
  });

  test('teclado: Shift+F10 abre, setas navegam, Esc fecha devolvendo foco', async () => {
    const el = mount(CONTEXT());
    await tick();
    const target = el.querySelector('[slot="target"]');
    const closes = collect(el, 'aet-close');
    target.focus();
    key(target, 'F10', { shiftKey: true });
    await tick();
    assert.equal(el.open, true);
    assert.equal(el.shadowRoot.activeElement.textContent, 'Abrir');
    key(el.shadowRoot.activeElement, 'ArrowDown');
    assert.equal(el.shadowRoot.activeElement.textContent, 'Renomear');
    key(el.shadowRoot.activeElement, 'End');
    assert.equal(el.shadowRoot.activeElement.textContent, 'Excluir');
    key(el.shadowRoot.activeElement, 'Escape');
    await tick();
    assert.equal(el.open, false);
    assert.equal(target.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, target, 'foco volta ao alvo');
    assert.equal(closes.length, 1);

    key(target, 'ContextMenu');
    await tick();
    assert.equal(el.open, true, 'tecla Menu também abre');
    key(el.shadowRoot.activeElement, 'Tab');
    assert.equal(el.open, false, 'Tab fecha');
  });

  test('selecionar emite e fecha; show/close/toggle públicos; disabled não abre', async () => {
    const el = mount(CONTEXT());
    await tick();
    const selects = collect(el, 'aet-select');
    el.show(5, 5, { focus: 'first' });
    await tick();
    assert.equal(el.open, true);
    shadow(el, 'aet-menu').querySelector('[value="renomear"]').click();
    await tick();
    assert.deepEqual(selects, [{ value: 'renomear', label: 'Renomear', index: 1 }]);
    assert.equal(el.open, false);

    el.toggle();
    assert.equal(el.open, true);
    el.toggle();
    assert.equal(el.open, false);
    el.open = true;
    assert.equal(el.open, true);
    el.close();
    assert.equal(el.open, false);

    const disabled = mount(CONTEXT('disabled'));
    await tick();
    const target = disabled.querySelector('[slot="target"]');
    target.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true, composed: true, cancelable: true,
    }));
    assert.equal(disabled.open, false);
    disabled.show(0, 0);
    assert.equal(disabled.open, false);
  });
});

describe('aet-command-palette', () => {
  const PALETTE = (attrs = '') => `<aet-command-palette label="Comandos"
    placeholder="Digite um comando" ${attrs}>
    <button value="nova-os" data-keywords="criar ordem">Nova ordem</button>
    <button value="estoque" disabled>Estoque</button>
    <button value="clientes">Clientes</button>
  </aet-command-palette>`;

  test('show() abre combobox/listbox com ativo e activedescendant', async () => {
    const el = mount(PALETTE());
    await tick();
    assert.equal(el.open, false);
    const opens = collect(el, 'aet-open');
    el.show();
    await tick();
    assert.equal(el.open, true);
    assert.equal(opens.length, 1);
    assert.equal(shadow(el, 'dialog').getAttribute('aria-label'), 'Comandos');
    const input = shadow(el, 'input');
    assert.equal(input.getAttribute('role'), 'combobox');
    assert.equal(input.getAttribute('aria-expanded'), 'true');
    assert.equal(input.getAttribute('placeholder'), 'Digite um comando');
    const listbox = shadow(el, '[role="listbox"]');
    assert.equal(input.getAttribute('aria-controls'), listbox.id);
    const options = shadowAll(el, '.option');
    assert.deepEqual(options.map((o) => o.textContent),
      ['Nova ordem', 'Estoque', 'Clientes']);
    assert.deepEqual(options.map((o) => o.getAttribute('aria-selected')),
      ['true', 'false', 'false']);
    assert.equal(options[1].getAttribute('aria-disabled'), 'true');
    assert.equal(input.getAttribute('aria-activedescendant'), options[0].id);
    assert.equal(el.shadowRoot.activeElement, input, 'foco vai ao campo');
  });

  test('filtro por texto/keywords, setas pulam disabled, Enter executa e fecha', async () => {
    const el = mount(PALETTE());
    await tick();
    el.show();
    const input = shadow(el, 'input');
    const selects = collect(el, 'aet-select');

    key(input, 'ArrowDown');
    let options = shadowAll(el, '.option');
    assert.equal(input.getAttribute('aria-activedescendant'), options[2].id,
      '↓ pula o comando disabled');
    key(input, 'ArrowUp');
    assert.equal(input.getAttribute('aria-activedescendant'), options[0].id);
    key(input, 'End');
    assert.equal(input.getAttribute('aria-activedescendant'), options[2].id);
    key(input, 'Home');
    assert.equal(input.getAttribute('aria-activedescendant'), options[0].id);

    input.value = 'criar';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await tick();
    options = shadowAll(el, '.option');
    assert.equal(options.length, 1, 'filtra por data-keywords');
    assert.equal(options[0].textContent, 'Nova ordem');

    key(input, 'Enter');
    await tick();
    assert.deepEqual(selects, [{ value: 'nova-os', label: 'Nova ordem' }]);
    assert.equal(el.open, false, 'Enter fecha após executar');
  });

  test('sem resultado mostra empty-label e Enter não emite', async () => {
    const el = mount(PALETTE('empty-label="Nada encontrado"'));
    await tick();
    el.show();
    const input = shadow(el, 'input');
    const selects = collect(el, 'aet-select');
    input.value = 'xyz';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await tick();
    assert.equal(shadow(el, '.empty').textContent, 'Nada encontrado');
    assert.equal(shadowAll(el, '.option').length, 0);
    assert.equal(input.hasAttribute('aria-activedescendant'), false);
    key(input, 'Enter');
    assert.equal(selects.length, 0);
    assert.equal(el.open, true, 'sem seleção a paleta continua aberta');
    el.close();
    assert.equal(el.open, false);
  });

  test('shortcut mod+k alterna; sem shortcut Ctrl+K não abre; close nativo emite aet-close', async () => {
    const plain = mount(PALETTE());
    await tick();
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k', ctrlKey: true, bubbles: true, cancelable: true,
    }));
    await tick();
    assert.equal(plain.open, false, 'shortcut é opt-in');

    document.body.innerHTML = '<button id="abrir">Abrir</button>';
    const opener = document.querySelector('#abrir');
    opener.focus();
    const host = document.createElement('aet-command-palette');
    host.setAttribute('label', 'Comandos');
    host.setAttribute('shortcut', 'mod+k');
    host.innerHTML = '<button value="nova-os">Nova ordem</button>';
    document.body.append(host);
    await tick();
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k', ctrlKey: true, bubbles: true, cancelable: true,
    }));
    await tick();
    assert.equal(host.open, true, 'Ctrl+K abre');
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k', metaKey: true, bubbles: true, cancelable: true,
    }));
    await tick();
    assert.equal(host.open, false, 'Cmd+K fecha (toggle)');

    // Esc é do <dialog> modal nativo (happy-dom não simula): o close
    // resultante emite aet-close e devolve o foco.
    const closes = collect(host, 'aet-close');
    host.show();
    shadow(host, 'dialog').close();
    await tick();
    assert.equal(host.open, false);
    assert.equal(host.hasAttribute('open'), false);
    assert.equal(closes.length, 1);
    assert.equal(document.activeElement, opener, 'foco retorna a quem abriu');
  });
});
