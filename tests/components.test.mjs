/**
 * Testes dos Web Components aet-* — node:test + happy-dom.
 * Rodar: node --test tests/components.test.mjs
 * (happy-dom é devDependency; sem ela a suíte falha na importação.)
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });

// Globals que os componentes esperam (precisam existir ANTES do import).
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
let toast;

before(async () => {
  ({ AET_COMPONENTS, toast } = await import('../src/index.js'));
});

function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('registra todos os componentes + itens filhos', () => {
  assert.equal(AET_COMPONENTS.length, 77);
  for (const name of AET_COMPONENTS) {
    assert.ok(customElements.get(name), `${name} não registrado`);
  }
});

test('importar de novo é idempotente', async () => {
  await import('../src/index.js?again=1').catch(() => import('../src/index.js'));
  assert.ok(customElements.get('aet-button'));
});

test('renderiza cada componente sem erro', () => {
  const samples = {
    'aet-button': '<aet-button>Salvar</aet-button>',
    'aet-input': '<aet-input label="Nome" placeholder="Seu nome"></aet-input>',
    'aet-textarea': '<aet-textarea label="Obs" rows="3"></aet-textarea>',
    'aet-select': '<aet-select label="UF"><option value="SP">SP</option></aet-select>',
    'aet-checkbox': '<aet-checkbox label="Aceito"></aet-checkbox>',
    'aet-switch': '<aet-switch label="Notificações" checked></aet-switch>',
    'aet-radio': '<aet-radio name="p" value="a" label="A"></aet-radio>',
    'aet-card': '<aet-card><h3 slot="header">T</h3>Corpo</aet-card>',
    'aet-badge': '<aet-badge variant="success" dot>Ativo</aet-badge>',
    'aet-alert': '<aet-alert variant="warning" title="Atenção" dismissible>Cuidado</aet-alert>',
    'aet-dialog': '<aet-dialog label="Teste"><p>Oi</p></aet-dialog>',
    'aet-tabs': '<aet-tabs><aet-tab label="Um">1</aet-tab><aet-tab label="Dois">2</aet-tab></aet-tabs>',
    'aet-table': '<aet-table><table><caption>C</caption><tbody><tr><td>1</td></tr></tbody></table></aet-table>',
    'aet-nav': '<aet-nav label="Principal"><a href="/" aria-current="page">Início</a></aet-nav>',
    'aet-breadcrumb': '<aet-breadcrumb><ol><li><a href="/">Início</a></li><li><a href="/x">X</a></li></ol></aet-breadcrumb>',
    'aet-pagination': '<aet-pagination total="5" current="2"></aet-pagination>',
    'aet-progress': '<aet-progress value="40" label="Importando"></aet-progress>',
    'aet-skeleton': '<aet-skeleton variant="text" lines="3"></aet-skeleton>',
    'aet-avatar': '<aet-avatar name="Leonardo Calazans"></aet-avatar>',
    'aet-tooltip': '<aet-tooltip text="Dica"><button type="button">?</button></aet-tooltip>',
    'aet-toast': '<aet-toast></aet-toast>',
    'aet-divider': '<aet-divider label="ou"></aet-divider>',
    'aet-empty-state': '<aet-empty-state title="Vazio" description="Nada aqui"></aet-empty-state>',
  };
  assert.equal(Object.keys(samples).length, 23);
  for (const [name, html] of Object.entries(samples)) {
    const el = mount(html);
    assert.equal(el.tagName.toLowerCase(), name);
    assert.ok(el.shadowRoot, `${name} sem shadow root`);
    assert.ok(el.shadowRoot.innerHTML.length > 0, `${name} shadow vazio`);
  }
});

test('aet-button: disabled e loading bloqueiam clique', () => {
  const disabled = mount('<aet-button disabled>Salvar</aet-button>');
  let clicks = 0;
  disabled.addEventListener('click', () => { clicks += 1; });
  assert.equal(disabled.shadowRoot.querySelector('button').disabled, true);
  disabled.click();
  disabled.shadowRoot.querySelector('button').click();
  assert.equal(clicks, 0);

  const loading = mount('<aet-button loading>Salvando</aet-button>');
  assert.equal(loading.getAttribute('aria-busy'), 'true');
  assert.equal(loading.shadowRoot.querySelector('button').disabled, true);
  loading.addEventListener('click', () => { clicks += 1; });
  loading.click();
  assert.equal(clicks, 0);

  const enabled = mount('<aet-button>OK</aet-button>');
  enabled.addEventListener('click', () => { clicks += 1; });
  enabled.click();
  assert.equal(clicks, 1);
});

test('aet-input: value, label associado e evento input no host', () => {
  const el = mount('<aet-input label="Nome" name="nome" value="Leo" required></aet-input>');
  const input = el.shadowRoot.querySelector('input');
  const label = el.shadowRoot.querySelector('label');
  assert.equal(el.value, 'Leo');
  assert.equal(label.getAttribute('for'), input.id);
  assert.match(label.textContent, /Nome/);
  assert.equal(input.required, true);

  let seen = null;
  el.addEventListener('input', (event) => { seen = event; });
  input.value = 'Leonardo';
  input.dispatchEvent(new window.Event('input', { bubbles: true, composed: true }));
  assert.equal(el.value, 'Leonardo');
  assert.ok(seen, 'host não recebeu input');
  // No browser o target é retargetado para o host; o happy-dom mantém o
  // input interno. O contrato é: evento chega ao host com value sincronizado.
  assert.ok(seen.target === el || seen.target === input);

  el.value = 'Calazans';
  assert.equal(input.value, 'Calazans');
});

test('aet-select: lê <option> filhos e sincroniza value', async () => {
  const el = mount(`<aet-select label="UF" value="RJ">
    <option value="SP">São Paulo</option>
    <option value="RJ">Rio de Janeiro</option>
  </aet-select>`);
  await sleep(0); // filhos chegam após o connect no parser do happy-dom
  const select = el.shadowRoot.querySelector('select');
  assert.equal(select.options.length, 2);
  assert.equal(el.value, 'RJ');
  select.value = 'SP';
  select.dispatchEvent(new window.Event('change', { bubbles: true, composed: true }));
  assert.equal(el.value, 'SP');
});

test('aet-checkbox / aet-switch: checked reflete e alterna', () => {
  const checkbox = mount('<aet-checkbox label="Aceito" checked></aet-checkbox>');
  assert.equal(checkbox.checked, true);
  checkbox.checked = false;
  assert.equal(checkbox.shadowRoot.querySelector('input').checked, false);
  assert.equal(checkbox.hasAttribute('checked'), false);

  const sw = mount('<aet-switch label="Notificações"></aet-switch>');
  const input = sw.shadowRoot.querySelector('input');
  assert.equal(input.getAttribute('role'), 'switch');
  input.checked = true;
  input.dispatchEvent(new window.Event('change', { bubbles: true, composed: true }));
  assert.equal(sw.checked, true);
});

test('aet-radio: grupo por name desmarca os outros', () => {
  mount(`<div>
    <aet-radio name="plano" value="basico" label="Básico" checked></aet-radio>
    <aet-radio name="plano" value="pro" label="Pro"></aet-radio>
  </div>`);
  const [basico, pro] = document.querySelectorAll('aet-radio');
  assert.equal(basico.checked, true);
  pro.checked = true;
  assert.equal(pro.checked, true);
  assert.equal(basico.checked, false);
});

test('aet-dialog: show()/close() com evento close', () => {
  const el = mount('<aet-dialog label="Confirmar"><p>Tem certeza?</p></aet-dialog>');
  const dialog = el.shadowRoot.querySelector('dialog');
  // happy-dom pode ou não ter showModal; o componente degrada p/ open.
  el.show();
  assert.equal(el.open, true);
  assert.equal(el.hasAttribute('open'), true);

  let closed = null;
  el.addEventListener('close', (event) => { closed = event; });
  el.close('ok');
  assert.equal(el.open, false);
  assert.equal(el.hasAttribute('open'), false);
  assert.ok(closed, 'evento close não disparou');
  assert.equal(dialog.open, false);
});

test('aet-tabs: troca por clique e por teclado', async () => {
  const el = mount(`<aet-tabs>
    <aet-tab label="Um">1</aet-tab>
    <aet-tab label="Dois">2</aet-tab>
    <aet-tab label="Três" disabled>3</aet-tab>
  </aet-tabs>`);
  await sleep(0);
  const buttons = el.shadowRoot.querySelectorAll('[role="tab"]');
  assert.equal(buttons.length, 3);
  assert.equal(buttons[0].getAttribute('aria-selected'), 'true');
  assert.equal(el.querySelectorAll('aet-tab')[1].hidden, true);

  let change = null;
  el.addEventListener('aet-tab-change', (event) => { change = event.detail; });
  buttons[1].click();
  assert.equal(el.selected, 1);
  assert.equal(buttons[1].getAttribute('aria-selected'), 'true');
  assert.equal(el.querySelectorAll('aet-tab')[1].hidden, false);
  assert.deepEqual(change, { index: 1, label: 'Dois' });

  // ArrowRight a partir da aba 2 pula a desabilitada e volta para a 1.
  buttons[1].dispatchEvent(new window.KeyboardEvent('keydown', {
    key: 'ArrowRight', bubbles: true, composed: true,
  }));
  assert.equal(el.selected, 0);
  buttons[0].dispatchEvent(new window.KeyboardEvent('keydown', {
    key: 'End', bubbles: true, composed: true,
  }));
  assert.equal(el.selected, 1);
});

test('aet-pagination: emite aet-page-change e atualiza current', () => {
  const el = mount('<aet-pagination total="10" current="1"></aet-pagination>');
  let detail = null;
  el.addEventListener('aet-page-change', (event) => { detail = event.detail; });
  const page2 = el.shadowRoot.querySelector('button[data-page="2"]');
  assert.ok(page2);
  assert.equal(page2.getAttribute('aria-label'), 'Página 2');
  page2.click();
  assert.deepEqual(detail, { page: 2 });
  assert.equal(el.current, 2);
  assert.equal(
    el.shadowRoot.querySelector('button[aria-current="page"]').dataset.page, '2');
  // Anterior na primeira página fica desabilitado.
  el.current = 1;
  const prev = el.shadowRoot.querySelector('button[aria-label="Página anterior"]');
  assert.equal(prev.disabled, true);
});

test('toast(): cria singleton, mostra e remove sozinho', async () => {
  document.body.innerHTML = '';
  const item = toast('Ordem salva', 'success', { duration: 20 });
  const region = document.querySelector('aet-toast');
  assert.ok(region, 'singleton não criado');
  assert.equal(region.getAttribute('aria-live'), 'polite');
  assert.match(item.textContent, /Ordem salva/);
  assert.ok(region.shadowRoot.contains(item));

  const again = toast('Outra', 'info', { duration: 0 });
  assert.equal(document.querySelectorAll('aet-toast').length, 1);
  again.dismiss();

  await sleep(400); // 20ms de duração + transição de saída
  assert.equal(region.shadowRoot.contains(item), false);
});

test('aet-alert: dismissível emite aet-close e remove', () => {
  const el = mount('<aet-alert variant="danger" title="Erro" dismissible>Falhou</aet-alert>');
  assert.equal(el.shadowRoot.querySelector('.alert').getAttribute('role'), 'alert');
  let closed = false;
  el.addEventListener('aet-close', () => { closed = true; });
  el.shadowRoot.querySelector('.close').click();
  assert.equal(closed, true);
  assert.equal(el.isConnected, false);
});

test('aet-progress: aria-valuenow e indeterminado', () => {
  const el = mount('<aet-progress value="30" max="60" label="Importando"></aet-progress>');
  const bar = el.shadowRoot.querySelector('[role="progressbar"]');
  assert.equal(bar.getAttribute('aria-valuenow'), '30');
  assert.equal(bar.getAttribute('aria-valuemax'), '60');
  assert.equal(bar.getAttribute('aria-valuetext'), '50%');
  el.setAttribute('indeterminate', '');
  assert.equal(bar.hasAttribute('aria-valuenow'), false);
});

test('aet-tooltip: foco mostra, Esc fecha, aria-describedby ligado', async () => {
  const el = mount('<aet-tooltip text="Salvar (Ctrl+S)"><button type="button">Salvar</button></aet-tooltip>');
  await sleep(0);
  const trigger = el.querySelector('button');
  const tip = el.shadowRoot.querySelector('[role="tooltip"]');
  assert.equal(tip.textContent, 'Salvar (Ctrl+S)');
  assert.ok((trigger.getAttribute('aria-describedby') || '').includes(tip.id));
  trigger.dispatchEvent(new window.Event('focusin', { bubbles: true, composed: true }));
  assert.equal(el.open, true);
  trigger.dispatchEvent(new window.KeyboardEvent('keydown', {
    key: 'Escape', bubbles: true, composed: true,
  }));
  assert.equal(el.open, false);
});

test('aet-breadcrumb: aria-current automático no último link', async () => {
  const el = mount(`<aet-breadcrumb><ol>
    <li><a href="/">Início</a></li>
    <li><a href="/oficinas">Oficinas</a></li>
  </ol></aet-breadcrumb>`);
  await sleep(0);
  const links = el.querySelectorAll('a');
  assert.equal(links[1].getAttribute('aria-current'), 'page');
  assert.equal(el.shadowRoot.querySelector('nav').getAttribute('aria-label'), 'Breadcrumb');
});

test('aet-avatar: iniciais sem imagem', () => {
  const el = mount('<aet-avatar name="Leonardo Calazans"></aet-avatar>');
  assert.equal(el.shadowRoot.querySelector('.avatar').textContent, 'LC');
});
