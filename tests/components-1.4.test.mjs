/**
 * Testes dos componentes da rodada 1.4 (fechamento de catálogo: 15 novos
 * + aet-heading/aet-kanban-column/aet-kanban-card). node:test + happy-dom.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });
for (const key of [
  'window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements',
  'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent', 'MutationObserver',
  'DocumentFragment', 'HTMLInputElement', 'HTMLSelectElement',
  'HTMLTextAreaElement', 'HTMLButtonElement', 'HTMLDialogElement',
  'FormData', 'File', 'ResizeObserver',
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
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
}

let AET_COMPONENTS;
before(async () => {
  ({ AET_COMPONENTS } = await import('../src/index.js'));
});

function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const NEW = [
  'aet-chart', 'aet-code-block', 'aet-color-picker', 'aet-context-menu',
  'aet-data-grid', 'aet-form-field', 'aet-image', 'aet-kanban', 'aet-link',
  'aet-qr-code', 'aet-rich-text', 'aet-scroll-area', 'aet-signature-pad',
  'aet-split-pane', 'aet-text',
];
const CHILDREN = ['aet-heading', 'aet-kanban-column', 'aet-kanban-card'];

test('registra os 15 componentes novos + 3 filhos (68 no manifesto)', () => {
  assert.equal(NEW.length, 15);
  for (const name of [...NEW, ...CHILDREN]) {
    assert.ok(customElements.get(name), `${name} não registrado`);
    assert.ok(AET_COMPONENTS.includes(name), `${name} fora de AET_COMPONENTS`);
  }
});

test('rich-text: sanitização remove XSS e mantém allowlist', async () => {
  const { sanitizeRichText } = await import('../src/components/aet-rich-text.js');
  assert.equal(
    sanitizeRichText('<p onclick="x()">Oi <strong>mundo</strong></p><script>alert(1)</script>'),
    '<p>Oi <strong>mundo</strong></p>');
  assert.ok(!sanitizeRichText('<a href="javascript:alert(1)">x</a>').includes('javascript:'));
  assert.ok(!sanitizeRichText('<a href="&#106;avascript:alert(1)">x</a>').includes('javascript'));
  assert.ok(!sanitizeRichText('<img src=x onerror=alert(1)>').includes('onerror'));
  assert.equal(sanitizeRichText('<b>negrito</b> e <i>itálico</i>'),
    '<strong>negrito</strong> e <em>itálico</em>');
});

test('qr-code: encoder próprio gera matriz válida e recusa overflow', async () => {
  const { encodeQrCode } = await import('../src/components/aet-qr-code.js');
  const qr = encodeQrCode('HELLO WORLD', { level: 'M' });
  assert.equal(qr.version, 1);
  assert.equal(qr.size, 21);
  // finder pattern superior esquerdo
  assert.equal(qr.modules[0][0], true);
  assert.equal(qr.modules[0][6], true);
  assert.equal(qr.modules[1][1], false);
  assert.throws(() => encodeQrCode('x'.repeat(300), { level: 'M' }), RangeError);
  const el = mount('<aet-qr-code value="https://example.com" label="Exemplo"></aet-qr-code>');
  await tick();
  assert.ok(el.shadowRoot.querySelector('svg[role="img"]'), 'svg acessível');
});

test('color-picker: matemática de contraste e valor canônico', async () => {
  const { contrastRatio, parseHex } = await import('../src/components/aet-color-picker.js');
  const black = parseHex('#000000'); const white = parseHex('#ffffff');
  assert.ok(Math.abs(contrastRatio(black, white) - 21) < 0.01);
  const el = mount('<aet-color-picker label="Cor" name="cor" value="#2563EB"></aet-color-picker>');
  await tick();
  assert.equal(el.value, '#2563eb');
});

test('link: esquemas perigosos recusados, _blank ganha rel seguro', async () => {
  const { safeHref } = await import('../src/components/aet-link.js');
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('https://example.com'), 'https://example.com');
  const el = mount('<aet-link href="https://example.com" target="_blank">Docs</aet-link>');
  await tick();
  const a = el.shadowRoot.querySelector('a');
  assert.ok(a.getAttribute('rel').includes('noopener'));
});

test('data-grid: ordenação, filtro e seleção via API', async () => {
  const el = mount('<aet-data-grid label="Ordens" selection="multiple" filterable page-size="2"></aet-data-grid>');
  el.columns = [{ key: 'id', label: 'OS' }, { key: 'customer', label: 'Cliente' }];
  el.data = [
    { id: 3, customer: 'Carlos' }, { id: 1, customer: 'Ana' },
    { id: 2, customer: 'Bruno' },
  ];
  await tick();
  assert.equal(el.shadowRoot.querySelector('[role="grid"]').getAttribute('aria-rowcount'), '4');
  el.sort = { key: 'id', direction: 'asc' };
  await tick();
  const firstCell = [...el.shadowRoot.querySelectorAll('[role="gridcell"]')].find((c) => c.textContent.trim());
  assert.ok(firstCell.textContent.includes('1'), 'ordenado asc começa em 1');
  el.filter = 'ana';
  await tick();
  assert.equal(el.shadowRoot.querySelector('[role="grid"]').getAttribute('aria-rowcount'), '2');
});

test('chart: barras focáveis e tabela de dados alternativa', async () => {
  const el = mount('<aet-chart type="bar" label="Ordens por mês" show-table></aet-chart>');
  el.data = [{ label: 'Jan', value: 10 }, { label: 'Fev', value: 20 }];
  await tick();
  assert.ok(el.shadowRoot.querySelector('svg[role="img"]'));
  assert.ok(el.shadowRoot.querySelector('table'), 'tabela alternativa presente');
});

test('split-pane: separator com aria e teclado', async () => {
  const el = mount('<aet-split-pane label="Painéis" value="40" min="20" max="80"><div slot="start">A</div><div slot="end">B</div></aet-split-pane>');
  await tick();
  const sep = el.shadowRoot.querySelector('[role="separator"]');
  assert.ok(sep, 'separator existe');
  assert.equal(sep.getAttribute('aria-valuenow'), '40');
  sep.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
  await tick();
  const sep2 = el.shadowRoot.querySelector('[role="separator"]');
  assert.ok(Number(sep2.getAttribute('aria-valuenow')) > 40, 'seta aumenta');
});

test('kanban: teclado pega, move entre colunas e emite aet-move', async () => {
  const el = mount(`<aet-kanban label="Ordens">
    <aet-kanban-column label="Espera" value="waiting"><aet-kanban-card label="OS 1" value="1">OS 1</aet-kanban-card></aet-kanban-column>
    <aet-kanban-column label="Pronto" value="done"></aet-kanban-column>
  </aet-kanban>`);
  await tick();
  const card = el.querySelector('aet-kanban-card');
  let moved = null;
  el.addEventListener('aet-move', (e) => { moved = e.detail; });
  const key = (k) => card.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }));
  card.focus?.();
  key(' ');
  key('ArrowRight');
  key(' ');
  await tick();
  assert.ok(moved, 'aet-move emitido');
  assert.equal(moved.to.value, 'done');
});

test('signature-pad: estado vazio e alternativa digitada', async () => {
  const el = mount('<aet-signature-pad label="Assinatura" name="sig" typed></aet-signature-pad>');
  await tick();
  assert.equal(el.isEmpty, true);
  assert.equal(el.value, '');
});

test('text/heading: semântica de nível', async () => {
  const el = mount('<aet-heading level="3">Título</aet-heading>');
  await tick();
  assert.ok(el.shadowRoot.querySelector('h3'), 'h3 semântico');
});
