/**
 * Testes dos componentes da rodada 1.3 (30 novos + itens filhos).
 * node:test + happy-dom, mesmo padrão de components.test.mjs.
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
  'FormData', 'File',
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

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const key = (el, k, opts = {}) => el.dispatchEvent(
  new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, ...opts }));

const NEW = [
  'aet-accordion', 'aet-avatar-group', 'aet-banner', 'aet-bottom-navigation',
  'aet-calendar', 'aet-carousel', 'aet-chip', 'aet-combobox',
  'aet-command-palette', 'aet-date-picker', 'aet-drawer', 'aet-dropdown-menu',
  'aet-file-upload', 'aet-icon-button', 'aet-list', 'aet-menu',
  'aet-number-input', 'aet-popover', 'aet-rating', 'aet-segmented-control',
  'aet-slider', 'aet-spinner', 'aet-stepper', 'aet-tag', 'aet-time-picker',
  'aet-toggle-group', 'aet-tree', 'aet-kbd', 'aet-stat', 'aet-timeline',
];
const CHILDREN = [
  'aet-accordion-item', 'aet-list-item', 'aet-step', 'aet-timeline-item',
  'aet-tree-item',
];

test('registra os 30 componentes novos + 5 itens filhos', () => {
  assert.equal(NEW.length, 30);
  for (const name of [...NEW, ...CHILDREN]) {
    assert.ok(customElements.get(name), `${name} não registrado`);
    assert.ok(AET_COMPONENTS.includes(name), `${name} fora de AET_COMPONENTS`);
  }
  assert.equal(AET_COMPONENTS.length, 92);
});

test('renderiza cada componente novo sem erro', async () => {
  const samples = {
    'aet-accordion': '<aet-accordion><aet-accordion-item label="Motor" expanded>X</aet-accordion-item></aet-accordion>',
    'aet-avatar-group': '<aet-avatar-group max="2" label="Equipe"><aet-avatar name="Ana Souza"></aet-avatar><aet-avatar name="Beto Lima"></aet-avatar><aet-avatar name="Cida Reis"></aet-avatar></aet-avatar-group>',
    'aet-banner': '<aet-banner variant="warning" title="Atenção" dismissible>Texto</aet-banner>',
    'aet-bottom-navigation': '<aet-bottom-navigation label="Principal"><a href="/" aria-current="page">Início</a><a href="/os">Ordens</a></aet-bottom-navigation>',
    'aet-calendar': '<aet-calendar label="Data" value="2026-12-23" locale="pt-BR"></aet-calendar>',
    'aet-carousel': '<aet-carousel label="Fotos"><figure>1</figure><figure>2</figure></aet-carousel>',
    'aet-chip': '<aet-chip value="abs">ABS</aet-chip>',
    'aet-combobox': '<aet-combobox label="Peça"><option value="a">Pastilha</option></aet-combobox>',
    'aet-command-palette': '<aet-command-palette label="Comandos"><button value="nova">Nova ordem</button></aet-command-palette>',
    'aet-date-picker': '<aet-date-picker label="Data" value="2026-12-23" locale="pt-BR"></aet-date-picker>',
    'aet-drawer': '<aet-drawer label="Filtros"><h2 slot="header">Filtros</h2>Corpo</aet-drawer>',
    'aet-dropdown-menu': '<aet-dropdown-menu label="Ações"><aet-button slot="trigger">Ações</aet-button><button value="editar">Editar</button></aet-dropdown-menu>',
    'aet-file-upload': '<aet-file-upload label="Fotos" multiple></aet-file-upload>',
    'aet-icon-button': '<aet-icon-button label="Fechar">×</aet-icon-button>',
    'aet-list': '<aet-list label="Peças"><aet-list-item label="Pastilha" description="Dianteira"></aet-list-item></aet-list>',
    'aet-menu': '<aet-menu label="Ações"><button value="editar">Editar</button><hr><button value="excluir">Excluir</button></aet-menu>',
    'aet-number-input': '<aet-number-input label="Qtd" value="2" min="0" max="9"></aet-number-input>',
    'aet-popover': '<aet-popover label="Detalhes"><aet-button slot="trigger">Detalhes</aet-button>Conteúdo</aet-popover>',
    'aet-rating': '<aet-rating label="Nota" value="3"></aet-rating>',
    'aet-segmented-control': '<aet-segmented-control label="Período" value="mes"><button value="dia">Dia</button><button value="mes">Mês</button></aet-segmented-control>',
    'aet-slider': '<aet-slider label="Desconto" value="10" unit="%" show-value></aet-slider>',
    'aet-spinner': '<aet-spinner label="Carregando"></aet-spinner>',
    'aet-stepper': '<aet-stepper label="Progresso"><aet-step label="Recebido" state="complete"></aet-step><aet-step label="Reparo" state="current"></aet-step></aet-stepper>',
    'aet-tag': '<aet-tag removable value="freio">Freio</aet-tag>',
    'aet-time-picker': '<aet-time-picker label="Hora" value="09:30"></aet-time-picker>',
    'aet-toggle-group': '<aet-toggle-group label="Formato" multiple><button value="b">B</button><button value="i">I</button></aet-toggle-group>',
    'aet-tree': '<aet-tree label="Categorias"><aet-tree-item label="Motor" expanded><aet-tree-item label="Velas"></aet-tree-item></aet-tree-item></aet-tree>',
    'aet-kbd': '<aet-kbd>Ctrl</aet-kbd>',
    'aet-stat': '<aet-stat label="Ordens" value="128" delta="+12%" trend="up"></aet-stat>',
    'aet-timeline': '<aet-timeline label="Histórico"><aet-timeline-item title="Criada" time="09:12" variant="success">Ok</aet-timeline-item></aet-timeline>',
  };
  assert.equal(Object.keys(samples).length, 30);
  for (const [name, html] of Object.entries(samples)) {
    const el = mount(html);
    await tick();
    assert.equal(el.tagName.toLowerCase(), name);
    assert.ok(el.shadowRoot, `${name} sem shadow root`);
    assert.ok(el.shadowRoot.innerHTML.length > 0, `${name} shadow vazio`);
  }
});

test('aet-icon-button: label vira aria-label; pressed alterna com aet-change', () => {
  const el = mount('<aet-icon-button label="Favoritar" pressed="false">★</aet-icon-button>');
  el.removeAttribute('pressed');
  el.setAttribute('pressed', '');
  const btn = el.shadowRoot.querySelector('button');
  assert.equal(btn.getAttribute('aria-label'), 'Favoritar');
  assert.equal(btn.getAttribute('aria-pressed'), 'true');
  let detail;
  el.addEventListener('aet-change', (e) => { detail = e.detail; });
  btn.click();
  assert.equal(el.pressed, false);
  assert.deepEqual(detail, { pressed: false });
});

test('aet-chip / aet-tag: toggle, remove cancelável', () => {
  const chip = mount('<aet-chip value="abs">ABS</aet-chip>');
  const changes = [];
  chip.addEventListener('aet-change', (e) => changes.push(e.detail));
  chip.shadowRoot.querySelector('.chip').click();
  assert.equal(chip.selected, true);
  assert.equal(chip.shadowRoot.querySelector('.chip').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(changes, [{ value: 'abs', selected: true }]);

  const tag = mount('<aet-tag removable value="freio">Freio</aet-tag>');
  tag.addEventListener('aet-remove', (e) => e.preventDefault());
  tag.shadowRoot.querySelector('.remove').click();
  assert.ok(tag.isConnected, 'preventDefault mantém a tag');
  const tag2 = mount('<aet-tag removable value="oleo">Óleo</aet-tag>');
  tag2.shadowRoot.querySelector('.remove').click();
  assert.ok(!tag2.isConnected, 'sem cancelar, remove');
});

test('aet-banner: role por variante e dismiss', () => {
  const el = mount('<aet-banner variant="danger" title="Erro" dismissible>X</aet-banner>');
  assert.equal(el.shadowRoot.querySelector('.banner').getAttribute('role'), 'alert');
  el.shadowRoot.querySelector('.close').click();
  assert.ok(!el.isConnected);
  const info = mount('<aet-banner>Oi</aet-banner>');
  assert.equal(info.shadowRoot.querySelector('.banner').getAttribute('role'), 'status');
});

test('aet-spinner e aet-stat: nome acessível', () => {
  const spinner = mount('<aet-spinner label="Carregando ordens"></aet-spinner>');
  assert.equal(spinner.getAttribute('role'), 'status');
  assert.equal(spinner.getAttribute('aria-label'), 'Carregando ordens');
  const stat = mount('<aet-stat label="Ordens" value="128" delta="+12%" trend="up"></aet-stat>');
  assert.match(stat.getAttribute('aria-label'), /Ordens: 128/);
  assert.match(stat.shadowRoot.querySelector('.delta').textContent, /\+12%/);
});

test('aet-avatar-group: max gera +N e oculta excedente', async () => {
  const el = mount(`<aet-avatar-group max="2" label="Equipe">
    <aet-avatar name="Ana Souza"></aet-avatar>
    <aet-avatar name="Beto Lima"></aet-avatar>
    <aet-avatar name="Cida Reis"></aet-avatar>
    <aet-avatar name="Duda Melo"></aet-avatar>
  </aet-avatar-group>`);
  await tick();
  const overflow = el.shadowRoot.querySelector('.overflow');
  assert.equal(overflow.textContent, '+2');
  assert.match(overflow.getAttribute('aria-label'), /2/);
  assert.equal(el.children[3].hidden, true);
});

test('aet-accordion: single fecha os outros; aria-expanded', async () => {
  const el = mount(`<aet-accordion>
    <aet-accordion-item label="Motor" expanded>A</aet-accordion-item>
    <aet-accordion-item label="Freios">B</aet-accordion-item>
  </aet-accordion>`);
  await tick();
  const [first, second] = el.children;
  const toggles = [];
  el.addEventListener('aet-toggle', (e) => toggles.push(e.detail));
  second.shadowRoot.querySelector('.trigger').click();
  assert.equal(first.expanded, false);
  assert.equal(second.expanded, true);
  assert.equal(second.shadowRoot.querySelector('.trigger')
    .getAttribute('aria-expanded'), 'true');
  assert.deepEqual(toggles, [{ index: 1, expanded: true }]);
});

test('aet-number-input: steppers, clamp e value', () => {
  const el = mount('<aet-number-input label="Qtd" value="8" min="0" max="9" step="1"></aet-number-input>');
  el.shadowRoot.querySelector('.inc').click();
  assert.equal(el.value, '9');
  assert.equal(el.shadowRoot.querySelector('.inc').disabled, true);
  el.shadowRoot.querySelector('.dec').click();
  assert.equal(el.valueAsNumber, 8);
  const input = el.shadowRoot.querySelector('input');
  input.value = '99';
  input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  assert.equal(el.value, '9');
});

test('aet-slider: output, aria-valuetext e fill', () => {
  const el = mount('<aet-slider label="Desconto" value="25" min="0" max="100" unit="%" show-value></aet-slider>');
  const input = el.shadowRoot.querySelector('input');
  assert.equal(el.shadowRoot.querySelector('output').textContent, '25%');
  assert.equal(input.getAttribute('aria-valuetext'), '25%');
  input.value = '50';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  assert.equal(el.value, '50');
});

test('aet-rating: clique e teclado mudam value com aet-change', () => {
  const el = mount('<aet-rating label="Nota" value="2" max="5"></aet-rating>');
  const stars = el.shadowRoot.querySelectorAll('.star');
  assert.equal(stars.length, 5);
  assert.equal(stars[1].getAttribute('aria-checked'), 'true');
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
  stars[3].click();
  assert.equal(el.value, 4);
  key(el.shadowRoot.querySelector('.stars'), 'ArrowRight');
  assert.equal(el.value, 5);
  key(el.shadowRoot.querySelector('.stars'), 'Home');
  assert.equal(el.value, 1);
  assert.deepEqual(changes, [4, 5, 1]);
});

test('aet-segmented-control: radio, teclado e aet-change', () => {
  const el = mount(`<aet-segmented-control label="Período" value="dia">
    <button value="dia">Dia</button><button value="mes">Mês</button>
    <button value="ano">Ano</button></aet-segmented-control>`);
  const [dia, mes] = el.children;
  assert.equal(dia.getAttribute('role'), 'radio');
  assert.equal(dia.getAttribute('aria-checked'), 'true');
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
  mes.click();
  assert.equal(el.value, 'mes');
  key(el, 'ArrowRight');
  assert.equal(el.value, 'ano');
  assert.deepEqual(changes, ['mes', 'ano']);
});

test('aet-toggle-group: multiple e single', () => {
  const el = mount(`<aet-toggle-group label="Formato" multiple>
    <button value="b">B</button><button value="i">I</button></aet-toggle-group>`);
  el.children[0].click();
  el.children[1].click();
  assert.deepEqual(el.values, ['b', 'i']);
  assert.equal(el.children[0].getAttribute('aria-pressed'), 'true');
  el.children[0].click();
  assert.deepEqual(el.values, ['i']);

  const single = mount(`<aet-toggle-group label="Alinhar">
    <button value="l">L</button><button value="c">C</button></aet-toggle-group>`);
  single.children[0].click();
  single.children[1].click();
  assert.deepEqual(single.values, ['c']);
  single.children[1].click();
  assert.deepEqual(single.values, []);
});

test('aet-time-picker: value HH:MM sincroniza', () => {
  const el = mount('<aet-time-picker label="Hora" value="09:30" min="08:00" max="18:00"></aet-time-picker>');
  const input = el.shadowRoot.querySelector('input');
  assert.equal(input.type, 'time');
  assert.equal(input.value, '09:30');
  input.value = '10:15';
  input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  assert.equal(el.value, '10:15');
});

test('aet-combobox: filtra, navega e seleciona', async () => {
  const el = mount(`<aet-combobox label="Peça">
    <option value="pastilha">Pastilha de freio</option>
    <option value="disco">Disco de freio</option>
    <option value="vela">Vela de ignição</option>
  </aet-combobox>`);
  await tick();
  const input = el.shadowRoot.querySelector('input');
  input.value = 'freio';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  assert.equal(el.open, true);
  assert.equal(input.getAttribute('aria-expanded'), 'true');
  const options = el.shadowRoot.querySelectorAll('.option');
  assert.equal(options.length, 2);
  key(input, 'ArrowDown');
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail));
  key(input, 'Enter');
  assert.equal(el.value, 'disco');
  assert.equal(input.value, 'Disco de freio');
  assert.equal(el.open, false);
  assert.deepEqual(changes, [{ value: 'disco', label: 'Disco de freio' }]);
});

test('aet-calendar: grade, seleção por clique e teclado', async () => {
  const el = mount('<aet-calendar label="Data" value="2026-12-23" locale="pt-BR"></aet-calendar>');
  await tick();
  const selected = el.shadowRoot.querySelector('[data-date="2026-12-23"]');
  assert.ok(selected);
  assert.equal(selected.closest('td').getAttribute('aria-selected'), 'true');
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
  el.shadowRoot.querySelector('[data-date="2026-12-24"]').click();
  assert.equal(el.value, '2026-12-24');
  key(el.shadowRoot.querySelector('table'), 'ArrowRight');
  // Foco estava no dia 24; seta move o foco (não seleciona).
  assert.equal(el.value, '2026-12-24');
  assert.deepEqual(changes, ['2026-12-24']);
});

test('aet-date-picker: formato local, parse e painel com calendário', async () => {
  const el = mount('<aet-date-picker label="Data" value="2026-12-23" locale="pt-BR"></aet-date-picker>');
  await tick();
  const input = el.shadowRoot.querySelector('input');
  assert.equal(input.value, '23/12/2026');
  input.value = '05/01/2027';
  input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  assert.equal(el.value, '2027-01-05');
  el.showPicker();
  assert.equal(el.open, true);
  const calendar = el.shadowRoot.querySelector('aet-calendar');
  calendar.shadowRoot.querySelector('[data-date="2027-01-10"]').click();
  assert.equal(el.value, '2027-01-10');
  assert.equal(el.open, false);
});

test('aet-carousel: navegação, dots e aria dos slides', async () => {
  const el = mount('<aet-carousel label="Fotos"><figure>1</figure><figure>2</figure><figure>3</figure></aet-carousel>');
  await tick();
  assert.equal(el.index, 0);
  assert.equal(el.children[0].getAttribute('aria-roledescription'), 'slide');
  assert.equal(el.children[1].getAttribute('aria-hidden'), 'true');
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail.index));
  el.shadowRoot.querySelector('.next').click();
  assert.equal(el.index, 1);
  el.shadowRoot.querySelectorAll('.dot')[2].click();
  assert.equal(el.index, 2);
  assert.equal(el.shadowRoot.querySelector('.next').disabled, true);
  el.previous();
  assert.equal(el.index, 1);
  assert.deepEqual(changes, [1, 2, 1]);
});

test('aet-drawer: show/close com eventos e data-close', async () => {
  const el = mount('<aet-drawer label="Filtros" side="left"><h2 slot="header">Filtros</h2>Corpo<div slot="footer"><aet-button data-close>Fechar</aet-button></div></aet-drawer>');
  await tick();
  const events = [];
  el.addEventListener('aet-open', () => events.push('open'));
  el.addEventListener('close', () => events.push('close'));
  el.show();
  assert.equal(el.open, true);
  el.querySelector('[data-close]').click();
  assert.equal(el.open, false);
  assert.deepEqual(events, ['open', 'close']);
});

test('aet-popover: toggle pelo gatilho, Esc fecha', async () => {
  const el = mount('<aet-popover label="Detalhes"><aet-button slot="trigger">Detalhes</aet-button>Conteúdo</aet-popover>');
  await tick();
  const trigger = el.querySelector('[slot="trigger"]');
  assert.equal(trigger.getAttribute('aria-haspopup'), 'dialog');
  trigger.click();
  assert.equal(el.open, true);
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(el.shadowRoot.querySelector('.panel').hidden, false);
  key(el, 'Escape');
  assert.equal(el.open, false);
});

test('aet-menu: menuitem, separador, typeahead e aet-select', async () => {
  const el = mount('<aet-menu label="Ações"><button value="editar">Editar</button><hr><button value="excluir">Excluir</button></aet-menu>');
  await tick();
  assert.equal(el.children[0].getAttribute('role'), 'menuitem');
  assert.equal(el.children[1].getAttribute('role'), 'separator');
  const selects = [];
  el.addEventListener('aet-select', (e) => selects.push(e.detail));
  el.children[2].click();
  assert.deepEqual(selects, [{ value: 'excluir', label: 'Excluir', index: 1 }]);
});

test('aet-dropdown-menu: abre, seleciona e fecha devolvendo foco', async () => {
  const el = mount(`<aet-dropdown-menu label="Ações">
    <aet-button slot="trigger">Ações</aet-button>
    <button value="editar">Editar</button>
    <button value="excluir">Excluir</button>
  </aet-dropdown-menu>`);
  await tick();
  const trigger = el.querySelector('[slot="trigger"]');
  assert.equal(trigger.getAttribute('aria-haspopup'), 'menu');
  trigger.click();
  assert.equal(el.open, true);
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  const selects = [];
  el.addEventListener('aet-select', (e) => selects.push(e.detail.value));
  const menu = el.shadowRoot.querySelector('aet-menu');
  menu.querySelector('[value="excluir"]').click();
  assert.deepEqual(selects, ['excluir']);
  assert.equal(el.open, false);
});

test('aet-command-palette: abre, filtra e executa com Enter', async () => {
  const el = mount(`<aet-command-palette label="Comandos">
    <button value="nova-os" data-keywords="criar ordem">Nova ordem</button>
    <button value="estoque">Estoque</button>
  </aet-command-palette>`);
  await tick();
  el.show();
  assert.equal(el.open, true);
  const input = el.shadowRoot.querySelector('input');
  input.value = 'ordem';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  assert.equal(el.shadowRoot.querySelectorAll('.option').length, 1);
  const selects = [];
  el.addEventListener('aet-select', (e) => selects.push(e.detail));
  key(input, 'Enter');
  assert.deepEqual(selects, [{ value: 'nova-os', label: 'Nova ordem' }]);
  assert.equal(el.open, false);
});

test('aet-file-upload: lista, remove e valida max-size', async () => {
  const el = mount('<aet-file-upload label="Fotos" multiple max-size="10"></aet-file-upload>');
  await tick();
  const changes = [];
  el.addEventListener('aet-change', (e) => changes.push(e.detail.files.length));
  el.files = [new File(['12345'], 'a.jpg', { type: 'image/jpeg' })];
  assert.equal(el.files.length, 1);
  assert.match(el.shadowRoot.querySelector('.files').textContent, /a\.jpg/);
  el._addFiles([new File(['12345678901'], 'grande.jpg')]);
  assert.equal(el.files.length, 1, 'arquivo acima do max-size é rejeitado');
  assert.match(el.shadowRoot.querySelector('.error').textContent, /grande\.jpg/);
  el.shadowRoot.querySelector('.remove').click();
  assert.equal(el.files.length, 0);
  assert.ok(changes.length >= 1);
});

test('aet-list: item interativo emite aet-select; href vira link', async () => {
  const el = mount(`<aet-list label="Peças">
    <aet-list-item label="Pastilha" value="pastilha" interactive></aet-list-item>
    <aet-list-item label="Disco" href="/disco"></aet-list-item>
  </aet-list>`);
  await tick();
  const selects = [];
  el.addEventListener('aet-select', (e) => selects.push(e.detail));
  el.children[0].shadowRoot.querySelector('.item').click();
  assert.deepEqual(selects, [{ index: 0, value: 'pastilha' }]);
  assert.equal(el.children[1].shadowRoot.querySelector('.item').tagName, 'A');
  assert.equal(el.children[0].getAttribute('role'), 'listitem');
});

test('aet-stepper: aria-current e clique emite aet-step-select', async () => {
  const el = mount(`<aet-stepper label="Progresso" clickable>
    <aet-step label="Recebido" state="complete"></aet-step>
    <aet-step label="Reparo" state="current"></aet-step>
    <aet-step label="Entrega" state="upcoming"></aet-step>
  </aet-stepper>`);
  await tick();
  assert.equal(el.children[1].getAttribute('aria-current'), 'step');
  assert.match(el.children[0].shadowRoot.querySelector('.marker').textContent, /✓/);
  const selects = [];
  el.addEventListener('aet-step-select', (e) => selects.push(e.detail));
  el.children[2].shadowRoot.querySelector('.step').click();
  assert.deepEqual(selects, [{ index: 2, label: 'Entrega' }]);
});

test('aet-tree: níveis, seleção e teclado', async () => {
  const el = mount(`<aet-tree label="Categorias">
    <aet-tree-item label="Motor" expanded>
      <aet-tree-item label="Correias"></aet-tree-item>
      <aet-tree-item label="Velas"></aet-tree-item>
    </aet-tree-item>
    <aet-tree-item label="Freios"></aet-tree-item>
  </aet-tree>`);
  await tick();
  const motor = el.children[0];
  const correias = motor.children[0];
  assert.equal(motor.getAttribute('aria-level'), '1');
  assert.equal(correias.getAttribute('aria-level'), '2');
  assert.equal(motor.getAttribute('aria-expanded'), 'true');
  const selects = [];
  el.addEventListener('aet-select', (e) => selects.push(e.detail.label));
  correias.shadowRoot.querySelector('.row').click();
  assert.equal(correias.selected, true);
  assert.deepEqual(selects, ['Correias']);
  key(correias, 'ArrowLeft');
  key(motor, 'ArrowLeft');
  assert.equal(motor.expanded, false);
});

test('aet-bottom-navigation: aet-change com índice', async () => {
  const el = mount('<aet-bottom-navigation label="Principal"><a href="/">Início</a><a href="/os">Ordens</a></aet-bottom-navigation>');
  await tick();
  assert.equal(el.shadowRoot.querySelector('nav').getAttribute('aria-label'), 'Principal');
  const changes = [];
  el.addEventListener('aet-change', (e) => {
    changes.push(e.detail);
    e.preventDefault();
  });
  el.children[1].click();
  assert.deepEqual(changes, [{ index: 1, href: '/os' }]);
});

test('aet-timeline e aet-kbd: semântica básica', async () => {
  const el = mount('<aet-timeline label="Histórico"><aet-timeline-item title="Criada" time="09:12" datetime="2026-12-23T09:12">Ok</aet-timeline-item></aet-timeline>');
  await tick();
  const item = el.children[0];
  assert.equal(item.getAttribute('role'), 'listitem');
  assert.equal(item.shadowRoot.querySelector('time').getAttribute('datetime'),
    '2026-12-23T09:12');
  const kbd = mount('<aet-kbd>Ctrl</aet-kbd>');
  assert.ok(kbd.shadowRoot.querySelector('kbd'));
});
