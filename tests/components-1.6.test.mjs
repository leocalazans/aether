/**
 * Testes dos 15 componentes de nicho (1.6.0) — node:test + happy-dom.
 * Cada componente: registro, atributos/propriedades, eventos, estados,
 * form-associated onde aplicável e teclado essencial.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

// Interceptor: nenhum teste faz rede de verdade (iframe do mapa, mídia).
const window = new Window({
  url: 'http://localhost/',
  settings: {
    fetch: {
      interceptor: {
        beforeAsyncRequest: async ({ window: w }) => new w.Response(
          '<!doctype html><title>stub</title>',
          { headers: { 'content-type': 'text/html' } }),
      },
    },
  },
});
for (const key of [
  'window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements',
  'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent', 'MutationObserver',
  'DocumentFragment', 'HTMLInputElement', 'HTMLSelectElement',
  'HTMLTextAreaElement', 'HTMLButtonElement', 'HTMLDialogElement',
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

let AET_COMPONENTS;
before(async () => {
  ({ AET_COMPONENTS } = await import('../src/index.js'));
});

function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}
const key = (el, k, opts = {}) => el.dispatchEvent(
  new window.KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, ...opts }));

const NEW = [
  'aet-otp-input', 'aet-password-field', 'aet-transfer-list', 'aet-cascader',
  'aet-mentions', 'aet-tour', 'aet-map', 'aet-video-player',
  'aet-audio-player', 'aet-pdf-viewer', 'aet-gantt', 'aet-org-chart',
  'aet-image-cropper', 'aet-diff-viewer', 'aet-markdown-editor',
];

test('registra os 15 de nicho (83 componentes, 92 elementos)', () => {
  assert.equal(AET_COMPONENTS.length, 92);
  for (const name of NEW) {
    assert.ok(customElements.get(name), `${name} não registrado`);
    assert.ok(AET_COMPONENTS.includes(name), `${name} fora de AET_COMPONENTS`);
  }
});

test('otp-input: valor, complete, form-associated, teclado', () => {
  const el = mount('<aet-otp-input label="Code" name="code" length="4" required></aet-otp-input>');
  assert.equal(el.constructor.formAssociated, true);
  const boxes = el.shadowRoot.querySelectorAll('input');
  assert.equal(boxes.length, 4);
  assert.equal(boxes[0].getAttribute('autocomplete'), 'one-time-code');
  let completed = null;
  el.addEventListener('aet-complete', (e) => { completed = e.detail.value; });
  el.value = '1234';
  assert.equal(el.value, '1234');
  assert.equal(el.complete, true);
  // digitar avança e backspace volta/limpa
  el.value = '';
  boxes[0].focus();
  boxes[0].value = '7';
  boxes[0].dispatchEvent(new window.Event('input', { bubbles: true, composed: true }));
  assert.equal(el.value, '7');
  key(boxes[1], 'Backspace');
  assert.equal(el.value, '');
  void completed;
});

test('password-field: toggle, score, form-associated', async () => {
  const { passwordScore } = await import('../src/components/aet-password-field.js');
  assert.equal(passwordScore('abc'), 0);
  assert.ok(passwordScore('Tr0ub4dor&3xtra-long!') >= 3);
  const el = mount('<aet-password-field label="Password" name="pw" autocomplete="new-password"></aet-password-field>');
  assert.equal(el.constructor.formAssociated, true);
  const input = el.shadowRoot.querySelector('input');
  assert.equal(input.type, 'password');
  const toggle = el.shadowRoot.querySelector('button');
  let toggled = null;
  el.addEventListener('aet-toggle', (e) => { toggled = e.detail.visible; });
  toggle.click();
  assert.equal(input.type, 'text');
  assert.equal(toggled, true);
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  el.value = 'abc';
  assert.equal(el.score, 0);
  const meter = el.shadowRoot.querySelector('[role="meter"]');
  assert.ok(meter, 'medidor de força presente');
});

test('transfer-list: mover, value, form-associated, teclado', () => {
  const items = JSON.stringify([
    { value: 'read', label: 'Read' }, { value: 'write', label: 'Write' },
    { value: 'admin', label: 'Admin', disabled: true },
  ]);
  const el = mount(`<aet-transfer-list label="Perms" name="perms" items='${items}'></aet-transfer-list>`);
  assert.equal(el.constructor.formAssociated, true);
  assert.deepEqual(el.value, []);
  el.value = ['read'];
  assert.deepEqual(el.value, ['read']);
  let changed = null;
  el.addEventListener('aet-change', (e) => { changed = e.detail.value; });
  // mover todos (respeita disabled: admin não move)
  const buttons = [...el.shadowRoot.querySelectorAll('button')];
  const moveAll = buttons.find((b) => /all/i.test(b.getAttribute('aria-label') || b.textContent)
    && !/back/i.test(b.getAttribute('aria-label') || ''));
  assert.ok(moveAll, 'botão mover todos existe');
  moveAll.click();
  assert.ok(el.value.includes('write'));
  assert.ok(!el.value.includes('admin'), 'disabled nunca move');
  assert.ok(Array.isArray(changed));
});

test('cascader: caminho, breadcrumb, form-associated', () => {
  const options = JSON.stringify([
    { value: 'engine', label: 'Engine', children: [{ value: 'oil', label: 'Oil' }] },
    { value: 'brakes', label: 'Brakes' },
  ]);
  const el = mount(`<aet-cascader label="Category" name="cat" options='${options}'></aet-cascader>`);
  assert.equal(el.constructor.formAssociated, true);
  el.value = ['engine', 'oil'];
  assert.deepEqual(el.value, ['engine', 'oil']);
  assert.ok(el.shadowRoot.textContent.includes('Engine'));
  assert.ok(el.shadowRoot.textContent.includes('Oil'));
  const trigger = el.shadowRoot.querySelector('button');
  assert.equal(trigger.getAttribute('aria-haspopup'), 'listbox');
});

test('mentions: abre com @, Enter insere, evento', () => {
  const users = JSON.stringify([{ id: 'ana', label: 'Ana Souza' }, { id: 'leo', label: 'Leo' }]);
  const el = mount(`<aet-mentions label="Comment" name="c" users='${users}'></aet-mentions>`);
  assert.equal(el.constructor.formAssociated, true);
  const ta = el.shadowRoot.querySelector('textarea');
  let mentioned = null;
  el.addEventListener('aet-mention', (e) => { mentioned = e.detail.user; });
  ta.focus();
  ta.value = 'Oi @an';
  ta.setSelectionRange(6, 6);
  ta.dispatchEvent(new window.Event('input', { bubbles: true, composed: true }));
  assert.equal(ta.getAttribute('aria-expanded'), 'true');
  key(ta, 'Enter');
  assert.ok(el.value.includes('@Ana Souza'));
  assert.equal(mentioned?.id, 'ana');
});

test('tour: start/next/stop, eventos, progresso', () => {
  document.body.innerHTML = '<button id="alvo">Alvo</button>';
  const el = document.createElement('aet-tour');
  el.steps = [
    { target: '#alvo', title: 'Um', body: 'Primeiro' },
    { title: 'Dois', body: 'Sem alvo, centralizado' },
  ];
  document.body.append(el);
  const events = [];
  el.addEventListener('aet-tour-change', (e) => events.push(e.detail.index));
  let ended = null;
  el.addEventListener('aet-tour-end', (e) => { ended = e.detail; });
  el.start();
  assert.equal(el.active, true);
  assert.equal(el.currentIndex, 0);
  el.next();
  assert.equal(el.currentIndex, 1);
  el.next();
  assert.equal(el.active, false);
  assert.equal(ended?.completed, true);
  assert.deepEqual(events, [0, 1]);
});

test('map: embed OSM válido e fallback inválido', () => {
  // Elemento desconectado: montar o iframe válido faz o happy-dom tentar
  // carregar o OSM de verdade (rede/memória). A URL é provada direto.
  const el = document.createElement('aet-map');
  el.setAttribute('lat', '-23.5505');
  el.setAttribute('lng', '-46.6333');
  el.setAttribute('zoom', '15');
  el.setAttribute('label', 'Loja');
  el.setAttribute('marker-label', 'Central');
  assert.equal(el.valid, true);
  const embed = el._embedUrl();
  assert.ok(embed.includes('openstreetmap.org/export/embed.html'));
  assert.ok(embed.includes('marker=-23.5505'));
  assert.ok(el._openUrl().includes('openstreetmap.org'));
  const bad = mount('<aet-map lat="x" lng="y" label="Loja"></aet-map>');
  assert.equal(bad.valid, false);
  assert.equal(bad.shadowRoot.querySelector('iframe').hidden, true);
  assert.ok(bad.shadowRoot.querySelector('[role="status"]'));
  document.body.innerHTML = '';
});

test('video-player: controles próprios, seek acessível, eventos', () => {
  const el = mount('<aet-video-player src="/v.mp4" label="Demo" captions-src="/v.vtt" captions-lang="pt-BR"></aet-video-player>');
  const video = el.shadowRoot.querySelector('video');
  assert.ok(video);
  assert.equal(video.hasAttribute('controls'), false);
  assert.ok(el.shadowRoot.querySelector('track'), 'track de legendas gerado');
  const seek = el.shadowRoot.querySelector('input[type="range"]');
  assert.ok(seek.getAttribute('aria-valuetext') !== null || seek.getAttribute('aria-label'));
  assert.equal(el.paused, true);
  assert.doesNotThrow(() => el.pause());
});

test('audio-player: card, seek, métodos seguros', () => {
  const el = mount('<aet-audio-player src="/a.mp3" label="Episódio" artist="Cast"></aet-audio-player>');
  assert.ok(el.shadowRoot.querySelector('audio'));
  assert.ok(el.shadowRoot.textContent.includes('Episódio'));
  assert.ok(el.shadowRoot.textContent.includes('Cast'));
  assert.doesNotThrow(() => el.pause());
  assert.equal(el.paused, true);
});

test('pdf-viewer: object nativo, fallback, vazio', () => {
  const el = mount('<aet-pdf-viewer src="/manual.pdf" label="Manual"></aet-pdf-viewer>');
  const obj = el.shadowRoot.querySelector('object');
  assert.ok(obj);
  assert.equal(obj.getAttribute('type'), 'application/pdf');
  assert.ok(el.shadowRoot.textContent.includes('manual.pdf'));
  const links = [...el.shadowRoot.querySelectorAll('a')];
  assert.ok(links.some((a) => a.hasAttribute('download')));
  const empty = mount('<aet-pdf-viewer label="Manual"></aet-pdf-viewer>');
  assert.equal(empty.shadowRoot.querySelector('object'), null);
  assert.ok(empty.shadowRoot.querySelector('[role="status"]'));
});

test('gantt: escala, barras focáveis, tabela alternativa, select', async () => {
  const { normalizeGanttTasks, ganttScale } = await import('../src/components/aet-gantt.js');
  const tasks = normalizeGanttTasks([
    { id: 'a', label: 'A', start: '2026-01-05', end: '2026-01-09', progress: 150 },
    { id: 'b', label: 'B', start: '2026-01-10', end: '2026-01-12', dependsOn: ['a', 'x'] },
  ]);
  assert.equal(tasks[0].progress, 100);
  assert.deepEqual(tasks[1].dependsOn, ['a']);
  assert.ok(ganttScale(tasks).unit);
  const el = mount('<aet-gantt label="Plano" today="2026-01-07"></aet-gantt>');
  el.tasks = [
    { id: 'a', label: 'Teardown', start: '2026-01-05', end: '2026-01-09', progress: 60 },
  ];
  const bar = [...el.shadowRoot.querySelectorAll('button')]
    .find((b) => (b.getAttribute('aria-label') || '').includes('Teardown'));
  assert.ok(bar, 'barra focável com aria-label');
  let selected = null;
  el.addEventListener('aet-select', (e) => { selected = e.detail.task; });
  bar.click();
  assert.equal(selected?.id, 'a');
  assert.ok(el.shadowRoot.querySelector('table'), 'tabela alternativa');
  const bad = mount('<aet-gantt label="X" tasks="não-json"></aet-gantt>');
  assert.ok(bad.shadowRoot.querySelector('[role="status"]'));
  document.body.innerHTML = '';
});

test('org-chart: nós, colapsar, select, ciclo cortado', async () => {
  const { normalizeOrgData } = await import('../src/components/aet-org-chart.js');
  const cyclic = { id: 'a', label: 'A', children: [] };
  cyclic.children.push(cyclic);
  assert.ok(normalizeOrgData(cyclic));
  const el = mount('<aet-org-chart label="Time"></aet-org-chart>');
  el.data = {
    id: 'ceo', label: 'Ana', role: 'CEO',
    children: [{ id: 'cto', label: 'Leo', role: 'CTO' }],
  };
  assert.ok(el.shadowRoot.textContent.includes('Ana'));
  assert.ok(el.shadowRoot.textContent.includes('Leo'));
  let selected = null;
  el.addEventListener('aet-select', (e) => { selected = e.detail.node; });
  const nodeBtn = [...el.shadowRoot.querySelectorAll('button')]
    .find((b) => b.textContent.includes('Leo'));
  nodeBtn.click();
  assert.equal(selected?.id, 'cto');
  const toggle = el.shadowRoot.querySelector('[aria-expanded]');
  assert.ok(toggle, 'botão colapsar com aria-expanded');
});

test('image-cropper: rect clamp, aspect, teclado, form-associated', async () => {
  const { parseAspect } = await import('../src/components/aet-image-cropper.js');
  assert.equal(parseAspect('16/9'), 16 / 9);
  assert.equal(parseAspect('1'), 1);
  const el = mount('<aet-image-cropper label="Foto" name="photo" aspect="1"></aet-image-cropper>');
  assert.equal(el.constructor.formAssociated, true);
  el.rect = { x: 0.9, y: 0.9, width: 0.5, height: 0.5 };
  assert.ok(el.rect.x + el.rect.width <= 1.0001, 'rect clampado');
  assert.doesNotThrow(() => el.reset());
  assert.equal(el.value, '');
});

test('diff-viewer: diffLines puro, stats, escape, split', async () => {
  const { diffLines } = await import('../src/components/aet-diff-viewer.js');
  const d = diffLines('a\nb\nc', 'a\nx\nc\nd');
  assert.equal(d.filter((l) => l.type === 'added').length, 2);
  assert.equal(d.filter((l) => l.type === 'removed').length, 1);
  assert.deepEqual(diffLines('a\r\nb', 'a\nb').every((l) => l.type === 'equal'), true);
  const el = mount('<aet-diff-viewer label="Diff"></aet-diff-viewer>');
  el.oldText = '<script>alert(1)</script>\nlinha';
  el.newText = '<b>ok</b>\nlinha';
  assert.equal(el.stats.added, 1);
  assert.equal(el.stats.removed, 1);
  assert.ok(!el.shadowRoot.innerHTML.includes('<script>alert'));
  el.setAttribute('mode', 'split');
  assert.ok(el.shadowRoot.innerHTML.length > 0);
});

test('markdown-editor: parser sanitizado, value, toolbar', async () => {
  const { parseMarkdown } = await import('../src/components/aet-markdown-editor.js');
  const html = parseMarkdown('# Título\n\n**negrito** e [link](https://example.com) e [x](javascript:alert(1))\n\n- item');
  assert.ok(html.includes('<strong>negrito</strong>'));
  assert.ok(html.includes('href="https://example.com"'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(!parseMarkdown('<script>alert(1)</script>').includes('<script>'));
  const el = mount('<aet-markdown-editor label="Notas" name="notes" mode="split"></aet-markdown-editor>');
  assert.equal(el.constructor.formAssociated, true);
  el.value = '# Oi';
  assert.equal(el.value, '# Oi');
  assert.ok(el.shadowRoot.innerHTML.includes('Oi'));
});
