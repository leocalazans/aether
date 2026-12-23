/**
 * Testes unitários de comportamento — Forms, Actions e Feedback (aet-*).
 * node:test + happy-dom, mesmo padrão de tests/components.test.mjs.
 * Rodar: node --test --test-concurrency=1 tests/unit-forms-actions-feedback.test.mjs
 *
 * Nota de ambiente: o happy-dom não implementa ElementInternals
 * (attachInternals retorna null), então FormData(form) não enxerga os
 * controles aqui. O contrato form-associated é verificado pelo
 * `static formAssociated` do construtor, pela propriedade `value`/`checked`
 * publicada no host e por `formResetCallback()` (o callback que o browser
 * chama no reset do form).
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
  'FormData', 'File', 'ResizeObserver', 'Image',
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

before(async () => {
  await import('../src/index.js');
});

function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const key = (el, k, opts = {}) => el.dispatchEvent(
  new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, ...opts }));
const fire = (el, type) => el.dispatchEvent(
  new Event(type, { bubbles: true, composed: true }));

/* ================================ Forms ================================ */

describe('Forms', () => {
  describe('form-associated (contrato)', () => {
    test('controles de formulário declaram formAssociated; chip/form-field não', () => {
      const formControls = [
        'aet-input', 'aet-textarea', 'aet-select', 'aet-checkbox',
        'aet-switch', 'aet-radio', 'aet-slider', 'aet-number-input',
        'aet-combobox', 'aet-date-picker', 'aet-time-picker', 'aet-calendar',
        'aet-color-picker', 'aet-file-upload', 'aet-rating',
        'aet-segmented-control', 'aet-toggle-group', 'aet-rich-text',
        'aet-signature-pad', 'aet-button', 'aet-icon-button',
      ];
      for (const name of formControls) {
        assert.equal(customElements.get(name).formAssociated, true,
          `${name} deveria ser form-associated`);
      }
      // Chip é toggle de filtro e form-field é wrapper: nenhum dos dois
      // publica valor próprio no form.
      assert.notEqual(customElements.get('aet-chip').formAssociated, true);
      assert.notEqual(customElements.get('aet-form-field').formAssociated, true);
    });
  });

  describe('aet-input', () => {
    test('type/error/hint refletem no input interno; required vazio é inválido', () => {
      const el = mount('<aet-input label="Email" name="email" type="email" '
        + 'hint="Use o da nota" error="Email inválido" required></aet-input>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.type, 'email');
      assert.equal(input.getAttribute('aria-invalid'), 'true');
      const describedBy = input.getAttribute('aria-describedby').split(' ');
      assert.equal(describedBy.length, 2, 'hint + error no aria-describedby');
      assert.equal(el.shadowRoot.getElementById(describedBy[0]).textContent,
        'Use o da nota');
      assert.equal(el.shadowRoot.getElementById(describedBy[1]).textContent,
        'Email inválido');
      assert.equal(el.checkValidity(), false, 'required vazio não valida');
      el.value = 'leo@oficina.com.br';
      assert.equal(el.checkValidity(), true);
    });

    test('digitar sincroniza host.value, emite input e reset volta ao atributo', () => {
      const el = mount('<aet-input label="Nome" name="nome" value="Leo"></aet-input>');
      const input = el.shadowRoot.querySelector('input');
      let inputs = 0;
      el.addEventListener('input', () => { inputs += 1; });
      input.value = 'Leonardo';
      fire(input, 'input');
      assert.equal(el.value, 'Leonardo');
      assert.equal(inputs, 1);
      el.formResetCallback();
      assert.equal(el.value, 'Leo');
      assert.equal(input.value, 'Leo');
    });

    test('disabled e readonly chegam ao controle interno', () => {
      const el = mount('<aet-input label="Código" value="X1" disabled readonly></aet-input>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.disabled, true);
      assert.equal(input.readOnly, true);
      el.removeAttribute('disabled');
      assert.equal(input.disabled, false);
    });
  });

  describe('aet-textarea', () => {
    test('rows/maxlength/readonly/error e evento input no host', () => {
      const el = mount('<aet-textarea label="Obs" name="obs" value="oi" rows="3" '
        + 'maxlength="10" readonly error="Curto demais"></aet-textarea>');
      const ta = el.shadowRoot.querySelector('textarea');
      assert.equal(Number(ta.rows), 3); // happy-dom devolve string
      assert.equal(ta.maxLength, 10);
      assert.equal(ta.readOnly, true);
      assert.equal(ta.getAttribute('aria-invalid'), 'true');
      assert.equal(el.value, 'oi');
      let seen = false;
      el.addEventListener('input', () => { seen = true; });
      ta.value = 'novo texto';
      fire(ta, 'input');
      assert.equal(el.value, 'novo texto');
      assert.equal(seen, true);
    });

    test('reset volta ao value do atributo; disabled desabilita', () => {
      const el = mount('<aet-textarea label="Obs" value="inicial" disabled></aet-textarea>');
      const ta = el.shadowRoot.querySelector('textarea');
      assert.equal(ta.disabled, true);
      el.value = 'alterado';
      el.formResetCallback();
      assert.equal(el.value, 'inicial');
      assert.equal(ta.value, 'inicial');
    });
  });

  describe('aet-select', () => {
    test('optgroup, multiple e error são refletidos no select interno', async () => {
      const el = mount('<aet-select label="UF" name="uf" multiple error="Escolha">'
        + '<optgroup label="Sul"><option value="PR">Paraná</option></optgroup>'
        + '<option value="SP" selected>São Paulo</option></aet-select>');
      await tick();
      const select = el.shadowRoot.querySelector('select');
      assert.equal(select.multiple, true);
      assert.equal(select.querySelector('optgroup').label, 'Sul');
      assert.equal(select.options.length, 2);
      assert.equal(el.value, 'SP', 'value vem do option selected');
      assert.equal(select.getAttribute('aria-invalid'), 'true');
    });

    test('change sincroniza value; opção adicionada depois aparece; reset restaura', async () => {
      const el = mount('<aet-select label="UF" name="uf" value="SP">'
        + '<option value="SP">São Paulo</option>'
        + '<option value="RJ">Rio de Janeiro</option></aet-select>');
      await tick();
      const select = el.shadowRoot.querySelector('select');
      let changes = 0;
      el.addEventListener('change', () => { changes += 1; });
      select.value = 'RJ';
      fire(select, 'change');
      assert.equal(el.value, 'RJ');
      assert.equal(changes, 1);

      const extra = document.createElement('option');
      extra.value = 'MG';
      extra.textContent = 'Minas Gerais';
      el.append(extra);
      await tick();
      assert.equal(select.options.length, 3, 'MutationObserver sincroniza opções');

      el.formResetCallback();
      assert.equal(el.value, 'SP');
    });

    test('disabled desabilita o select interno', async () => {
      const el = mount('<aet-select label="UF" disabled>'
        + '<option value="SP">SP</option></aet-select>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('select').disabled, true);
    });
  });

  describe('aet-checkbox', () => {
    test('clique alterna checked, emite change e value padrão é "on"', () => {
      const el = mount('<aet-checkbox label="Aceito" name="aceite"></aet-checkbox>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(el.value, 'on');
      assert.equal(el.checked, false);
      let changes = 0;
      el.addEventListener('change', () => { changes += 1; });
      input.click();
      assert.equal(el.checked, true);
      // No browser o change nativo é composed e chega ao host; o
      // happy-dom dispara o do clique sem composed, então simulamos.
      fire(input, 'change');
      assert.equal(changes, 1);
      input.click();
      assert.equal(el.checked, false);
    });

    test('indeterminate, value customizado, required e disabled', () => {
      const el = mount('<aet-checkbox label="Todos" name="todos" value="sim" '
        + 'indeterminate required disabled></aet-checkbox>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(el.value, 'sim');
      assert.equal(input.value, 'sim');
      assert.equal(el.indeterminate, true);
      assert.equal(input.indeterminate, true);
      assert.equal(input.required, true);
      assert.equal(input.disabled, true);
      el.indeterminate = false;
      assert.equal(input.indeterminate, false);
    });
  });

  describe('aet-switch', () => {
    test('role=switch, clique alterna checked e emite change', () => {
      const el = mount('<aet-switch label="Notificações" name="notif" value="ativo"></aet-switch>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.getAttribute('role'), 'switch');
      assert.equal(el.value, 'ativo');
      let changes = 0;
      el.addEventListener('change', () => { changes += 1; });
      input.click();
      assert.equal(el.checked, true);
      fire(input, 'change'); // composed, como no browser (ver checkbox)
      assert.equal(changes, 1);
      el.checked = false;
      assert.equal(input.checked, false);
      assert.equal(el.hasAttribute('checked'), false);
    });

    test('checked inicial e disabled', () => {
      const el = mount('<aet-switch label="Wi-Fi" checked disabled></aet-switch>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(el.checked, true);
      assert.equal(input.checked, true);
      assert.equal(input.disabled, true);
    });
  });

  describe('aet-radio', () => {
    test('teclado: setas movem seleção pulando disabled, Home/End extremos', () => {
      mount('<div>'
        + '<aet-radio name="plano" value="basico" label="Básico" checked></aet-radio>'
        + '<aet-radio name="plano" value="pro" label="Pro"></aet-radio>'
        + '<aet-radio name="plano" value="max" label="Max" disabled></aet-radio>'
        + '</div>');
      const [basico, pro, max] = document.querySelectorAll('aet-radio');
      const changes = [];
      pro.addEventListener('change', (e) => changes.push(e.detail?.value));
      key(basico.shadowRoot.querySelector('input'), 'ArrowDown');
      assert.equal(pro.checked, true);
      assert.equal(basico.checked, false);
      assert.deepEqual(changes, ['pro']);
      // Roving tabindex: só o marcado é alcançável por Tab.
      assert.equal(pro.shadowRoot.querySelector('input').tabIndex, 0);
      assert.equal(basico.shadowRoot.querySelector('input').tabIndex, -1);
      // ArrowDown de novo pula o disabled e volta ao primeiro.
      key(pro.shadowRoot.querySelector('input'), 'ArrowDown');
      assert.equal(basico.checked, true);
      assert.equal(max.checked, false);
      key(basico.shadowRoot.querySelector('input'), 'End');
      assert.equal(pro.checked, true, 'End vai ao último habilitado');
      key(pro.shadowRoot.querySelector('input'), 'Home');
      assert.equal(basico.checked, true);
    });

    test('marcar via propriedade desmarca o grupo; value publicado é o do marcado', () => {
      mount('<div>'
        + '<aet-radio name="cor" value="azul" label="Azul" checked></aet-radio>'
        + '<aet-radio name="cor" value="verde" label="Verde"></aet-radio>'
        + '</div>');
      const [azul, verde] = document.querySelectorAll('aet-radio');
      verde.checked = true;
      assert.equal(azul.checked, false);
      assert.equal(verde.value, 'verde');
      assert.equal(verde.shadowRoot.querySelector('input').value, 'verde');
    });

    // TODO(bug): reset de checkbox/switch/radio não restaura o estado
    // inicial. O clique alterna o atributo `checked` no host
    // (aet-checkbox.js onEvent / setter), e _resetToAttribute lê
    // `this.hasAttribute('checked')` — ou seja, lê o estado já alterado.
    // Evidência (happy-dom, 2026-12-23): checkbox com `checked`, clique
    // desmarca, formResetCallback() mantém checked=false (esperado: true);
    // idem switch (marcado pelo clique continua true após reset) e radio
    // (grupo trocado por teclado não volta ao marcado inicial).
    // Correção sugerida: guardar o checked inicial no connect e restaurar
    // esse valor no _resetToAttribute, sem depender do atributo mutável.
    test('regressão: reset restaura checked inicial de checkbox/switch/radio',
      () => {
        const cb = mount('<aet-checkbox label="Aceito" checked></aet-checkbox>');
        cb.shadowRoot.querySelector('input').click();
        cb.formResetCallback();
        assert.equal(cb.checked, true);

        const sw = mount('<aet-switch label="Notificações"></aet-switch>');
        sw.shadowRoot.querySelector('input').click();
        sw.formResetCallback();
        assert.equal(sw.checked, false);

        mount('<div>'
          + '<aet-radio name="p" value="a" label="A" checked></aet-radio>'
          + '<aet-radio name="p" value="b" label="B"></aet-radio></div>');
        const [a, b] = document.querySelectorAll('aet-radio');
        b.checked = true;
        a.formResetCallback();
        b.formResetCallback();
        assert.equal(a.checked, true);
        assert.equal(b.checked, false);
      });
  });

  describe('aet-slider', () => {
    test('range nativo com min/max/step (teclado nativo) e disabled', () => {
      // O teclado (setas/Home/End/PgUp/PgDn) é o do <input type=range>
      // nativo; o happy-dom não implementa o passo por seta, então o
      // contrato verificável aqui é o controle focável com min/max/step.
      const el = mount('<aet-slider label="Desconto" name="desc" value="10" '
        + 'min="0" max="50" step="5" unit="%" show-value disabled></aet-slider>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.type, 'range');
      assert.equal(input.min, '0');
      assert.equal(input.max, '50');
      assert.equal(input.step, '5');
      assert.equal(input.disabled, true);
      assert.equal(el.shadowRoot.querySelector('output').textContent, '10%');
      assert.equal(input.getAttribute('aria-valuetext'), '10%');
    });

    test('input sincroniza value/output e reset volta ao atributo', () => {
      const el = mount('<aet-slider label="Volume" value="10" min="0" max="50" '
        + 'step="5" unit="%" show-value></aet-slider>');
      const input = el.shadowRoot.querySelector('input');
      let inputs = 0;
      el.addEventListener('input', () => { inputs += 1; });
      input.value = '35';
      fire(input, 'input');
      assert.equal(el.value, '35');
      assert.equal(el.shadowRoot.querySelector('output').textContent, '35%');
      assert.equal(inputs, 1);
      el.formResetCallback();
      assert.equal(el.value, '10');
    });
  });

  describe('aet-number-input', () => {
    test('steppers com aria-label, fora do tab, emitem input/change', () => {
      const el = mount('<aet-number-input label="Qtd" name="qtd" value="1" '
        + 'min="0" max="3" decrement-label="Diminuir" '
        + 'increment-label="Aumentar"></aet-number-input>');
      const dec = el.shadowRoot.querySelector('.dec');
      const inc = el.shadowRoot.querySelector('.inc');
      assert.equal(dec.getAttribute('aria-label'), 'Diminuir');
      assert.equal(inc.getAttribute('aria-label'), 'Aumentar');
      assert.equal(dec.tabIndex, -1);
      assert.equal(inc.tabIndex, -1);
      const events = [];
      el.addEventListener('input', () => events.push('input'));
      el.addEventListener('change', () => events.push('change'));
      inc.click();
      assert.equal(el.value, '2');
      assert.equal(el.valueAsNumber, 2);
      assert.deepEqual(events, ['input', 'change']);
      inc.click();
      assert.equal(el.value, '3');
      assert.equal(inc.disabled, true, 'no max o + desabilita');
    });

    test('clamp no change, readonly trava steppers, error e reset', () => {
      const el = mount('<aet-number-input label="Qtd" value="2" min="0" max="9" '
        + 'error="Fora do estoque"></aet-number-input>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.getAttribute('aria-invalid'), 'true');
      input.value = '99';
      fire(input, 'change');
      assert.equal(el.value, '9', 'valor acima do max é clampado');
      el.formResetCallback();
      assert.equal(el.value, '2');

      const ro = mount('<aet-number-input label="Qtd" value="2" readonly></aet-number-input>');
      assert.equal(ro.shadowRoot.querySelector('input').readOnly, true);
      assert.equal(ro.shadowRoot.querySelector('.inc').disabled, true);
      assert.equal(ro.shadowRoot.querySelector('.dec').disabled, true);
    });
  });

  describe('aet-combobox', () => {
    test('teclado: ArrowDown abre, End/Enter selecionam pulando disabled, Esc fecha', async () => {
      const el = mount('<aet-combobox label="Peça" name="peca">'
        + '<option value="pastilha">Pastilha de freio</option>'
        + '<option value="disco" disabled>Disco de freio</option>'
        + '<option value="vela">Vela de ignição</option></aet-combobox>');
      await tick();
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.getAttribute('role'), 'combobox');
      assert.equal(input.getAttribute('aria-expanded'), 'false');
      key(input, 'ArrowDown');
      assert.equal(el.open, true);
      assert.equal(input.getAttribute('aria-expanded'), 'true');
      const options = el.shadowRoot.querySelectorAll('.option');
      assert.equal(options.length, 3);
      assert.equal(options[1].getAttribute('aria-disabled'), 'true');
      assert.ok(input.getAttribute('aria-activedescendant'),
        'opção ativa anunciada via aria-activedescendant');

      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail));
      key(input, 'End');
      key(input, 'Enter');
      assert.equal(el.value, 'vela');
      assert.equal(input.value, 'Vela de ignição');
      assert.equal(el.open, false);
      assert.deepEqual(changes, [{ value: 'vela', label: 'Vela de ignição' }]);

      key(input, 'ArrowDown');
      assert.equal(el.open, true);
      key(input, 'Escape');
      assert.equal(el.open, false);
      assert.equal(input.getAttribute('aria-expanded'), 'false');
    });

    test('filtra por texto, empty-label sem resultado e blur restaura seleção', async () => {
      const el = mount('<aet-combobox label="Peça" value="pastilha" '
        + 'empty-label="Nada encontrado">'
        + '<option value="pastilha">Pastilha de freio</option>'
        + '<option value="vela">Vela de ignição</option></aet-combobox>');
      await tick();
      const input = el.shadowRoot.querySelector('input');
      assert.equal(el.value, 'pastilha');
      el.value = 'pastilha'; // propriedade sincroniza o rótulo (ver TODO abaixo)
      assert.equal(input.value, 'Pastilha de freio');
      input.value = 'xyz';
      fire(input, 'input');
      assert.equal(el.shadowRoot.querySelectorAll('.option').length, 0);
      assert.equal(el.shadowRoot.querySelector('.empty').textContent,
        'Nada encontrado');
      // Sem `free`, texto que não casa volta ao rótulo selecionado no blur.
      fire(input, 'blur');
      assert.equal(input.value, 'Pastilha de freio');
      assert.equal(el.value, 'pastilha');
    });

    // TODO(bug): value declarativo não mostra o rótulo da opção.
    // render() aplica o atributo value antes de os <option> filhos
    // existirem (parser) e sync() nunca copia o rótulo para o input;
    // idem ao trocar `options` depois do value. Evidência: mount com
    // value="pastilha" + options, após tick input.value === '' (esperado
    // 'Pastilha de freio'); só a atribuição via propriedade corrige.
    test('regressão: value declarativo exibe o rótulo da opção selecionada',
      async () => {
        const el = mount('<aet-combobox label="Peça" value="pastilha">'
          + '<option value="pastilha">Pastilha de freio</option></aet-combobox>');
        await tick();
        assert.equal(el.shadowRoot.querySelector('input').value,
          'Pastilha de freio');
      });

    test('free aceita texto livre; options via propriedade; reset; disabled/error', async () => {
      const el = mount('<aet-combobox label="Peça" name="peca" free></aet-combobox>');
      await tick();
      el.options = [
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta', disabled: true },
      ];
      assert.deepEqual(el.options.map((o) => o.value), ['a', 'b']);
      const input = el.shadowRoot.querySelector('input');
      input.value = 'texto livre';
      fire(input, 'input');
      assert.equal(el.value, 'texto livre', 'free publica o texto digitado');
      el.value = 'a';
      assert.equal(input.value, 'Alpha');
      el.formResetCallback();
      assert.equal(el.value, '');

      const blocked = mount('<aet-combobox label="Peça" error="Obrigatório" disabled>'
        + '<option value="a">Alpha</option></aet-combobox>');
      await tick();
      const blockedInput = blocked.shadowRoot.querySelector('input');
      assert.equal(blockedInput.disabled, true);
      assert.equal(blockedInput.getAttribute('aria-invalid'), 'true');
      key(blockedInput, 'ArrowDown');
      assert.equal(blocked.open, false, 'disabled não abre a lista');
    });
  });

  describe('aet-date-picker', () => {
    test('valor ISO exibido no formato local; parse DD/MM/AAAA emite aet-change', async () => {
      const el = mount('<aet-date-picker label="Data" name="data" '
        + 'value="2026-12-23" locale="pt-BR"></aet-date-picker>');
      await tick();
      const input = el.shadowRoot.querySelector('input');
      assert.equal(el.value, '2026-12-23');
      assert.equal(input.value, '23/12/2026');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
      input.value = '05/01/2027';
      fire(input, 'change');
      assert.equal(el.value, '2027-01-05');
      assert.deepEqual(changes, ['2027-01-05']);
      el.formResetCallback();
      assert.equal(el.value, '2026-12-23');
      assert.equal(input.value, '23/12/2026');
    });

    test('data inválida reverte e marca aria-invalid; painel abre/fecha com Esc', async () => {
      const el = mount('<aet-date-picker label="Data" value="2026-12-23" '
        + 'locale="pt-BR" min="2026-12-01" max="2026-12-31"></aet-date-picker>');
      await tick();
      const input = el.shadowRoot.querySelector('input');
      input.value = '99/99/2026';
      fire(input, 'change');
      assert.equal(el.value, '2026-12-23', 'inválida não troca o valor');
      assert.equal(input.value, '23/12/2026');
      assert.equal(input.getAttribute('aria-invalid'), 'true');

      el.showPicker();
      assert.equal(el.open, true);
      assert.equal(el.shadowRoot.querySelector('.panel').hidden, false);
      const calendar = el.shadowRoot.querySelector('aet-calendar');
      assert.equal(calendar.getAttribute('min'), '2026-12-01');
      assert.equal(calendar.getAttribute('max'), '2026-12-31');
      key(el.shadowRoot.querySelector('.panel'), 'Escape');
      assert.equal(el.open, false);
    });

    test('disabled trava input e botão do calendário', async () => {
      const el = mount('<aet-date-picker label="Data" value="2026-12-23" disabled></aet-date-picker>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('input').disabled, true);
      assert.equal(el.shadowRoot.querySelector('.toggle').disabled, true);
      el.showPicker();
      assert.equal(el.open, false);
    });
  });

  describe('aet-time-picker', () => {
    test('input type=time com min/max/step; change e reset', () => {
      const el = mount('<aet-time-picker label="Horário" name="hora" value="09:30" '
        + 'min="08:00" max="18:00" step="900"></aet-time-picker>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.type, 'time');
      assert.equal(input.min, '08:00');
      assert.equal(input.max, '18:00');
      assert.equal(input.step, '900');
      assert.equal(el.value, '09:30');
      let changes = 0;
      el.addEventListener('change', () => { changes += 1; });
      input.value = '10:15';
      fire(input, 'change');
      assert.equal(el.value, '10:15');
      assert.equal(changes, 1);
      el.formResetCallback();
      assert.equal(el.value, '09:30');
    });

    test('disabled e error refletem no input', () => {
      const el = mount('<aet-time-picker label="Horário" value="09:30" '
        + 'error="Fora do expediente" disabled></aet-time-picker>');
      const input = el.shadowRoot.querySelector('input');
      assert.equal(input.disabled, true);
      assert.equal(input.getAttribute('aria-invalid'), 'true');
      assert.equal(el.shadowRoot.querySelector('.error').textContent,
        'Fora do expediente');
    });
  });

  describe('aet-calendar', () => {
    test('grade mensal, min/max desabilitam dias e navegação de mês', async () => {
      const el = mount('<aet-calendar label="Data" name="data" value="2026-12-15" '
        + 'locale="pt-BR" min="2026-12-10" max="2026-12-20"></aet-calendar>');
      await tick();
      assert.match(el.shadowRoot.querySelector('.title').textContent,
        /dezembro de 2026/);
      assert.equal(el.shadowRoot.querySelectorAll('.day').length, 42,
        'grade de 6 semanas');
      assert.equal(
        el.shadowRoot.querySelector('[data-date="2026-12-09"]').disabled, true,
        'antes do min');
      assert.equal(
        el.shadowRoot.querySelector('[data-date="2026-12-21"]').disabled, true,
        'depois do max');
      const selected = el.shadowRoot.querySelector('[data-date="2026-12-15"]');
      assert.equal(selected.closest('td').getAttribute('aria-selected'), 'true');
      el.shadowRoot.querySelector('.next').click();
      assert.match(el.shadowRoot.querySelector('.title').textContent,
        /janeiro de 2027/);
      el.shadowRoot.querySelector('.prev').click();
      assert.match(el.shadowRoot.querySelector('.title').textContent,
        /dezembro de 2026/);
    });

    test('teclado: setas movem o foco sem selecionar, Enter seleciona', async () => {
      const el = mount('<aet-calendar label="Data" value="2026-12-15" '
        + 'locale="pt-BR"></aet-calendar>');
      await tick();
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
      const day15 = el.shadowRoot.querySelector('[data-date="2026-12-15"]');
      key(day15, 'ArrowRight');
      assert.equal(el.value, '2026-12-15', 'seta só move o foco');
      assert.equal(el.shadowRoot.activeElement.dataset.date, '2026-12-16');
      key(el.shadowRoot.activeElement, 'ArrowDown');
      assert.equal(el.shadowRoot.activeElement.dataset.date, '2026-12-23',
        'ArrowDown pula uma semana');
      key(el.shadowRoot.activeElement, 'Enter');
      assert.equal(el.value, '2026-12-23');
      assert.deepEqual(changes, ['2026-12-23']);
      el.formResetCallback();
      assert.equal(el.value, '2026-12-15');
    });

    test('disabled bloqueia navegação e seleção', async () => {
      const el = mount('<aet-calendar label="Data" value="2026-12-15" '
        + 'locale="pt-BR" disabled></aet-calendar>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('.prev').disabled, true);
      assert.equal(el.shadowRoot.querySelector('.next').disabled, true);
      const day = el.shadowRoot.querySelector('[data-date="2026-12-16"]');
      assert.equal(day.disabled, true);
      day.click();
      assert.equal(el.value, '2026-12-15');
    });
  });

  describe('aet-color-picker', () => {
    test('valor canônico, swatch marcado, hsl/contraste e aet-change', async () => {
      const el = mount('<aet-color-picker label="Cor da marca" name="brand" '
        + 'value="#2563EB" palette="Azul:#2563eb,Verde:#16a34a"></aet-color-picker>');
      await tick();
      assert.equal(el.value, '#2563eb', 'hex canônico minúsculo');
      const swatches = el.shadowRoot.querySelectorAll('.swatch');
      assert.equal(swatches.length, 2);
      assert.equal(swatches[0].getAttribute('aria-checked'), 'true');
      assert.equal(swatches[1].getAttribute('aria-checked'), 'false');
      assert.deepEqual(el.hsl, { h: 221, s: 83, l: 53 });
      assert.ok(el.contrast.onLight > 4.5, 'contraste AA sobre claro');
      assert.match(el.shadowRoot.querySelector('.contrast').textContent, /AA/);

      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
      swatches[1].click();
      assert.equal(el.value, '#16a34a');
      assert.deepEqual(changes, ['#16a34a']);
      el.formResetCallback();
      assert.equal(el.value, '#2563eb');
    });

    test('hex inválido marca erro sem trocar valor; hex curto normaliza', async () => {
      const el = mount('<aet-color-picker label="Cor" value="#2563eb" '
        + 'palette="Azul:#2563eb" invalid-label="Cor inválida"></aet-color-picker>');
      await tick();
      const hex = el.shadowRoot.querySelector('.hex input');
      hex.value = 'xyz';
      fire(hex, 'input');
      assert.equal(el.value, '#2563eb', 'inválido não troca o valor');
      assert.equal(hex.getAttribute('aria-invalid'), 'true');
      assert.equal(el.shadowRoot.querySelector('.error').textContent,
        'Cor inválida');
      hex.value = '0f0';
      fire(hex, 'input');
      assert.equal(el.value, '#00ff00');
      assert.equal(hex.getAttribute('aria-invalid'), 'false');
    });

    test('teclado nos swatches e readonly/disabled bloqueiam', async () => {
      const el = mount('<aet-color-picker label="Cor" value="#111111" '
        + 'palette="Um:#111111,Dois:#222222,Três:#333333"></aet-color-picker>');
      await tick();
      const swatches = el.shadowRoot.querySelectorAll('.swatch');
      swatches[0].focus();
      key(swatches[0], 'ArrowRight');
      assert.equal(el.value, '#222222');
      key(el.shadowRoot.activeElement, 'End');
      assert.equal(el.value, '#333333');

      const ro = mount('<aet-color-picker label="Cor" value="#111111" '
        + 'palette="Um:#111111" readonly></aet-color-picker>');
      await tick();
      assert.equal(ro.shadowRoot.querySelector('.swatch').disabled, true);
      assert.equal(ro.shadowRoot.querySelector('.hex input').disabled, true);
    });
  });

  describe('aet-file-upload', () => {
    test('accept/multiple, lista com remover e aet-change', async () => {
      const el = mount('<aet-file-upload label="Fotos" name="fotos" '
        + 'accept="image/*" multiple></aet-file-upload>');
      await tick();
      const input = el.shadowRoot.querySelector('input[type="file"]');
      assert.equal(input.accept, 'image/*');
      assert.equal(input.multiple, true);
      assert.equal(el.multiple, true);
      const changes = [];
      el.addEventListener('aet-change',
        (e) => changes.push(e.detail.files.map((f) => f.name)));
      el.files = [new File(['12345'], 'frente.jpg', { type: 'image/jpeg' })];
      assert.equal(el.files.length, 1);
      assert.match(el.shadowRoot.querySelector('.files').textContent, /frente\.jpg/);
      el.shadowRoot.querySelector('.remove').click();
      assert.equal(el.files.length, 0);
      assert.deepEqual(changes, [[]], 'remover emite aet-change');
    });

    test('drop sem multiple fica com um arquivo; max-size rejeita; reset limpa', async () => {
      const el = mount('<aet-file-upload label="Foto" name="foto" max-size="10" '
        + 'too-large-label="Grande demais: {name}"></aet-file-upload>');
      await tick();
      const drop = (files) => {
        const event = new Event('drop', { bubbles: true, composed: true });
        event.dataTransfer = { files };
        el.shadowRoot.querySelector('.dropzone').dispatchEvent(event);
      };
      drop([new File(['a'], 'a.jpg'), new File(['b'], 'b.jpg')]);
      assert.deepEqual(el.files.map((f) => f.name), ['a.jpg'],
        'sem multiple, só o primeiro');
      el.formResetCallback();
      assert.equal(el.files.length, 0);
      drop([new File(['12345678901'], 'grande.jpg')]);
      assert.deepEqual(el.files, [], 'acima do max-size é rejeitado');
      assert.match(el.shadowRoot.querySelector('.error').textContent,
        /Grande demais: grande\.jpg/);
    });

    // TODO(bug): sem `multiple`, dropar arquivo rejeitado pelo max-size
    // apaga o arquivo atual. _addFiles faz accepted.slice(0, 1) — com
    // todos rejeitados, next=[] substitui a seleção. Evidência: drop
    // a.jpg (ok), drop grande.jpg (rejeitado) => files === [] (esperado
    // ['a.jpg']). Com multiple não acontece (concatena).
    test('regressão: arquivo rejeitado não apaga a seleção atual (single)',
      async () => {
        const el = mount('<aet-file-upload label="Foto" max-size="10"></aet-file-upload>');
        await tick();
        const drop = (files) => {
          const event = new Event('drop', { bubbles: true, composed: true });
          event.dataTransfer = { files };
          el.shadowRoot.querySelector('.dropzone').dispatchEvent(event);
        };
        drop([new File(['a'], 'a.jpg')]);
        drop([new File(['12345678901'], 'grande.jpg')]);
        assert.deepEqual(el.files.map((f) => f.name), ['a.jpg']);
      });

    test('disabled trava browse e input de arquivo', async () => {
      const el = mount('<aet-file-upload label="Fotos" disabled></aet-file-upload>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('.browse').disabled, true);
      assert.equal(el.shadowRoot.querySelector('input[type="file"]').disabled, true);
    });
  });

  describe('aet-rating', () => {
    test('radiogroup com aria-checked, value-label e clique emite aet-change', () => {
      const el = mount('<aet-rating label="Avaliação" name="nota" value="3" max="5" '
        + 'value-label="{value} de {max} estrelas"></aet-rating>');
      const stars = el.shadowRoot.querySelectorAll('.star');
      assert.equal(stars.length, 5);
      assert.equal(el.shadowRoot.querySelector('.stars').getAttribute('role'),
        'radiogroup');
      assert.equal(stars[2].getAttribute('aria-checked'), 'true');
      assert.equal(stars[2].getAttribute('aria-label'), '3 de 5 estrelas');
      assert.equal(stars[2].tabIndex, 0, 'roving tabindex no valor atual');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
      stars[4].click();
      assert.equal(el.value, 5);
      assert.deepEqual(changes, [5]);
      el.formResetCallback();
      assert.equal(el.value, 3);
    });

    test('teclado: setas/Home/End com clamp; readonly e disabled não mudam', () => {
      const el = mount('<aet-rating label="Nota" value="2" max="5"></aet-rating>');
      const group = el.shadowRoot.querySelector('.stars');
      key(group, 'ArrowRight');
      assert.equal(el.value, 3);
      key(group, 'ArrowLeft');
      assert.equal(el.value, 2);
      key(group, 'End');
      assert.equal(el.value, 5);
      key(group, 'ArrowRight');
      assert.equal(el.value, 5, 'clamp no max');
      key(group, 'Home');
      assert.equal(el.value, 1);

      const ro = mount('<aet-rating label="Nota" value="3" readonly></aet-rating>');
      assert.equal(ro.shadowRoot.querySelector('.stars')
        .getAttribute('aria-readonly'), 'true');
      assert.ok([...ro.shadowRoot.querySelectorAll('.star')]
        .every((star) => star.disabled));
      ro.shadowRoot.querySelectorAll('.star')[4].click();
      assert.equal(ro.value, 3);

      const dis = mount('<aet-rating label="Nota" value="3" disabled error="Avalie"></aet-rating>');
      assert.ok([...dis.shadowRoot.querySelectorAll('.star')]
        .every((star) => star.disabled));
      assert.equal(dis.shadowRoot.querySelector('.stars')
        .getAttribute('aria-invalid'), 'true');
    });
  });

  describe('aet-segmented-control', () => {
    test('radio nos filhos, clique e aet-change', async () => {
      const el = mount('<aet-segmented-control label="Período" name="periodo" value="dia">'
        + '<button value="dia">Dia</button><button value="mes">Mês</button>'
        + '<button value="ano">Ano</button></aet-segmented-control>');
      await tick();
      assert.equal(el.children[0].getAttribute('role'), 'radio');
      assert.equal(el.children[0].getAttribute('aria-checked'), 'true');
      assert.equal(el.children[1].getAttribute('aria-checked'), 'false');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail.value));
      el.children[1].click();
      assert.equal(el.value, 'mes');
      assert.equal(el.children[1].getAttribute('aria-checked'), 'true');
      assert.deepEqual(changes, ['mes']);
      el.formResetCallback();
      assert.equal(el.value, 'dia');
    });

    test('teclado pula opção disabled; disabled do host trava tudo', async () => {
      const el = mount('<aet-segmented-control label="Período" value="dia">'
        + '<button value="dia">Dia</button>'
        + '<button value="mes" disabled>Mês</button>'
        + '<button value="ano">Ano</button></aet-segmented-control>');
      await tick();
      key(el.children[0], 'ArrowRight');
      assert.equal(el.value, 'ano', 'seta pula a opção desabilitada');
      key(el.children[2], 'Home');
      assert.equal(el.value, 'dia');

      const blocked = mount('<aet-segmented-control label="Período" value="dia" disabled>'
        + '<button value="dia">Dia</button><button value="mes">Mês</button>'
        + '</aet-segmented-control>');
      await tick();
      assert.ok([...blocked.children].every((btn) => btn.disabled));
      blocked.children[1].click();
      assert.equal(blocked.value, 'dia');
    });
  });

  describe('aet-toggle-group', () => {
    test('multiple: value é lista separada por vírgula, aria-pressed acompanha', async () => {
      const el = mount('<aet-toggle-group label="Formatação" name="fmt" multiple value="bold">'
        + '<button value="bold" aria-label="Negrito">B</button>'
        + '<button value="italic" aria-label="Itálico">I</button></aet-toggle-group>');
      await tick();
      assert.deepEqual(el.values, ['bold']);
      assert.equal(el.children[0].getAttribute('aria-pressed'), 'true');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail));
      el.children[1].click();
      assert.deepEqual(el.values, ['bold', 'italic']);
      assert.equal(el.value, 'bold,italic');
      assert.deepEqual(changes, [{ value: 'bold,italic', values: ['bold', 'italic'] }]);
      el.formResetCallback();
      assert.deepEqual(el.values, ['bold']);
    });

    test('single desmarca ao clicar no ativo; teclado move o foco (roving)', async () => {
      const el = mount('<aet-toggle-group label="Alinhar" name="align">'
        + '<button value="left">Esquerda</button>'
        + '<button value="center">Centro</button></aet-toggle-group>');
      await tick();
      el.children[0].click();
      el.children[1].click();
      assert.deepEqual(el.values, ['center'], 'single mantém um só');
      el.children[1].click();
      assert.deepEqual(el.values, [], 'clicar no ativo desmarca');
      key(el.children[0], 'ArrowRight');
      assert.equal(document.activeElement, el.children[1]);
      assert.equal(el.children[1].tabIndex, 0);
      assert.equal(el.children[0].tabIndex, -1);
      key(el.children[1], 'Home');
      assert.equal(document.activeElement, el.children[0]);
    });
  });

  describe('aet-chip', () => {
    test('toggle com aria-pressed e aet-change {value, selected}', async () => {
      const el = mount('<aet-chip value="abs">ABS</aet-chip>');
      await tick();
      const btn = el.shadowRoot.querySelector('.chip');
      assert.equal(btn.getAttribute('aria-pressed'), 'false');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail));
      btn.click();
      assert.equal(el.selected, true);
      assert.equal(btn.getAttribute('aria-pressed'), 'true');
      btn.click();
      assert.equal(el.selected, false);
      assert.deepEqual(changes, [
        { value: 'abs', selected: true },
        { value: 'abs', selected: false },
      ]);
    });

    test('removable emite aet-remove cancelável; disabled bloqueia', async () => {
      const el = mount('<aet-chip removable value="abs">ABS</aet-chip>');
      await tick();
      const remove = el.shadowRoot.querySelector('.remove');
      assert.equal(remove.hidden, false);
      assert.equal(remove.getAttribute('aria-label'), 'Remove: ABS');
      el.addEventListener('aet-remove', (e) => e.preventDefault());
      remove.click();
      assert.equal(el.isConnected, true, 'preventDefault mantém o chip');

      const plain = mount('<aet-chip value="abs">ABS</aet-chip>');
      await tick();
      assert.equal(plain.shadowRoot.querySelector('.remove').hidden, true,
        'sem removable o × some');

      const dis = mount('<aet-chip disabled removable value="abs">ABS</aet-chip>');
      await tick();
      dis.shadowRoot.querySelector('.chip').click();
      assert.equal(dis.selected, false);
      assert.equal(dis.shadowRoot.querySelector('.chip').disabled, true);
      dis.shadowRoot.querySelector('.remove').click();
      assert.equal(dis.isConnected, true);
    });
  });

  describe('aet-form-field', () => {
    test('controle nativo: for/id, aria-invalid, descrição e required', async () => {
      const el = mount('<aet-form-field label="Nome" hint="Como aparece na nota" '
        + 'error="Campo obrigatório" required><input name="nome"></aet-form-field>');
      await tick();
      const input = el.querySelector('input');
      assert.ok(input.id, 'gera id para o controle');
      assert.equal(el.shadowRoot.querySelector('label').getAttribute('for'),
        input.id);
      assert.equal(input.getAttribute('aria-invalid'), 'true');
      assert.equal(input.getAttribute('aria-description'),
        'Como aparece na nota. Campo obrigatório');
      assert.equal(input.required, true);
      assert.equal(el.shadowRoot.querySelector('.error').hidden, false);
      el.removeAttribute('error');
      await tick();
      assert.equal(input.hasAttribute('aria-invalid'), false);
      assert.equal(input.getAttribute('aria-description'),
        'Como aparece na nota');
    });

    test('disabled do wrapper desabilita e reabilita; custom element recebe aria-label', async () => {
      const el = mount('<aet-form-field label="Nome" disabled>'
        + '<input name="nome"></aet-form-field>');
      await tick();
      const input = el.querySelector('input');
      assert.equal(input.disabled, true);
      el.removeAttribute('disabled');
      await tick();
      assert.equal(input.disabled, false);

      const custom = mount('<aet-form-field label="Quantidade" required>'
        + '<aet-number-input name="qtd"></aet-number-input></aet-form-field>');
      await tick();
      const control = custom.querySelector('aet-number-input');
      assert.equal(control.getAttribute('aria-label'), 'Quantidade');
      assert.equal(control.hasAttribute('required'), true);
    });
  });

  describe('aet-rich-text', () => {
    test('value é HTML sanitizado; contador e reset', async () => {
      const el = mount('<aet-rich-text lang="pt-BR" label="Descrição" name="desc" '
        + 'value="<p>Oi <strong>mundo</strong></p><script>alert(1)</script>" '
        + 'show-counter maxlength="20"></aet-rich-text>');
      await tick();
      assert.equal(el.value, '<p>Oi <strong>mundo</strong></p>');
      const editor = el.shadowRoot.querySelector('.editor');
      assert.equal(editor.getAttribute('role'), 'textbox');
      assert.equal(editor.getAttribute('aria-multiline'), 'true');
      assert.ok(el.shadowRoot.getElementById(
        editor.getAttribute('aria-labelledby')), 'label associada existe');
      assert.equal(el.shadowRoot.querySelector('.counter').textContent,
        '8 de 20 caracteres');
      el.value = '<p onclick="x()">Novo</p>';
      assert.equal(el.value, '<p>Novo</p>', 'setter sanitiza');
      el.formResetCallback();
      assert.equal(el.value, '<p>Oi <strong>mundo</strong></p>');
    });

    test('toolbar com roving tabindex; disabled/readonly travam editor e botões', async () => {
      const el = mount('<aet-rich-text lang="pt-BR" label="Descrição" '
        + 'value="<p>Oi</p>"></aet-rich-text>');
      await tick();
      const toolbar = el.shadowRoot.querySelector('.toolbar');
      assert.equal(toolbar.getAttribute('role'), 'toolbar');
      assert.equal(toolbar.getAttribute('aria-label'), 'Formatação');
      const buttons = [...toolbar.querySelectorAll('button')];
      assert.equal(buttons[0].dataset.cmd, 'bold');
      assert.equal(buttons[0].getAttribute('aria-label'), 'Negrito');
      assert.equal(buttons[0].tabIndex, 0);
      assert.ok(buttons.slice(1).every((btn) => btn.tabIndex === -1));
      buttons[0].focus();
      key(buttons[0], 'ArrowRight');
      assert.equal(el.shadowRoot.activeElement.dataset.cmd, 'italic');
      assert.equal(buttons[1].tabIndex, 0);

      const dis = mount('<aet-rich-text label="Descrição" value="<p>Oi</p>" disabled></aet-rich-text>');
      await tick();
      assert.equal(dis.shadowRoot.querySelector('.editor').contentEditable,
        'false');
      assert.ok([...dis.shadowRoot.querySelectorAll('.toolbar button')]
        .every((btn) => btn.disabled));

      const ro = mount('<aet-rich-text label="Descrição" value="<p>Oi</p>" readonly></aet-rich-text>');
      await tick();
      const roEditor = ro.shadowRoot.querySelector('.editor');
      assert.equal(roEditor.contentEditable, 'false');
      assert.equal(roEditor.getAttribute('aria-readonly'), 'true');
    });
  });

  describe('aet-signature-pad', () => {
    test('vazio: isEmpty/mode/status; typed assina, emite aet-change e clear limpa', async () => {
      const el = mount('<aet-signature-pad label="Assinatura" name="assinatura" '
        + 'typed required signed-label="Assinado" '
        + 'empty-label="Sem assinatura"></aet-signature-pad>');
      await tick();
      assert.equal(el.isEmpty, true);
      assert.equal(el.mode, '');
      assert.equal(el.value, '');
      assert.equal(el.shadowRoot.querySelector('.status').textContent,
        'Sem assinatura');
      assert.equal(el.shadowRoot.querySelector('.clear').disabled, true);
      assert.equal(el.shadowRoot.querySelector('.typed').hidden, false);

      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail));
      const typed = el.shadowRoot.querySelector('.typed input');
      typed.value = 'Leo Calazans';
      fire(typed, 'input');
      assert.equal(el.isEmpty, false);
      assert.equal(el.mode, 'typed');
      assert.equal(el.typedValue, 'Leo Calazans');
      assert.equal(el.shadowRoot.querySelector('.status').textContent,
        '✓ Assinado');
      assert.equal(changes.at(-1).mode, 'typed');
      assert.equal(changes.at(-1).empty, false);
      // Nota: o PNG (value) depende de canvas 2d, ausente no happy-dom;
      // aqui o contrato verificável é mode/typedValue/status/evento.

      el.clear();
      assert.equal(el.isEmpty, true);
      assert.equal(el.mode, '');
      assert.equal(el.typedValue, '');
      assert.equal(typed.value, '');
    });

    test('value com data URL vira mode=image; reset volta ao vazio; disabled trava', async () => {
      const el = mount('<aet-signature-pad label="Assinatura" typed></aet-signature-pad>');
      await tick();
      el.value = 'data:image/png;base64,AAAA';
      assert.equal(el.value, 'data:image/png;base64,AAAA');
      assert.equal(el.mode, 'image');
      assert.equal(el.isEmpty, false);
      el.formResetCallback();
      assert.equal(el.value, '');
      assert.equal(el.isEmpty, true);

      const dis = mount('<aet-signature-pad label="Assinatura" typed disabled></aet-signature-pad>');
      await tick();
      assert.equal(dis.shadowRoot.querySelector('.typed input').disabled, true);
      const canvas = dis.shadowRoot.querySelector('canvas');
      assert.equal(canvas.tabIndex, -1);
      assert.equal(canvas.getAttribute('aria-disabled'), 'true');
      assert.equal(dis.shadowRoot.querySelector('.undo').disabled, true);
    });
  });
});

/* =============================== Actions =============================== */

describe('Actions', () => {
  describe('aet-button', () => {
    test('type/value publicados; clique normal atravessa o host', () => {
      const el = mount('<aet-button type="submit" value="salvar">Salvar</aet-button>');
      assert.equal(el.type, 'submit');
      assert.equal(el.value, 'salvar');
      let clicks = 0;
      el.addEventListener('click', () => { clicks += 1; });
      el.click();
      assert.equal(clicks, 1);
      el.type = 'reset';
      assert.equal(el.getAttribute('type'), 'reset');
    });

    test('loading mostra aria-busy e bloqueia; disabled idem', () => {
      const el = mount('<aet-button loading>Salvando</aet-button>');
      const btn = el.shadowRoot.querySelector('button');
      assert.equal(el.loading, true);
      assert.equal(el.getAttribute('aria-busy'), 'true');
      assert.equal(btn.disabled, true);
      assert.equal(btn.getAttribute('aria-disabled'), 'true');
      let clicks = 0;
      el.addEventListener('click', () => { clicks += 1; });
      el.click();
      btn.click();
      assert.equal(clicks, 0);
      el.loading = false;
      assert.equal(el.hasAttribute('aria-busy'), false);
      assert.equal(btn.disabled, false);
      el.click();
      assert.equal(clicks, 1);

      const dis = mount('<aet-button disabled>Salvar</aet-button>');
      assert.equal(dis.shadowRoot.querySelector('button').disabled, true);
      dis.addEventListener('click', () => { clicks += 1; });
      dis.click();
      assert.equal(clicks, 1, 'disabled não emite clique');
    });
  });

  describe('aet-icon-button', () => {
    test('label vira aria-label; sem pressed não é toggle', () => {
      const el = mount('<aet-icon-button label="Fechar">×</aet-icon-button>');
      const btn = el.shadowRoot.querySelector('button');
      assert.equal(btn.getAttribute('aria-label'), 'Fechar');
      assert.equal(btn.hasAttribute('aria-pressed'), false);
      let changes = 0;
      el.addEventListener('aet-change', () => { changes += 1; });
      btn.click();
      assert.equal(changes, 0, 'sem pressed, clique não alterna nada');
      el.label = 'Voltar';
      assert.equal(btn.getAttribute('aria-label'), 'Voltar');
    });

    test('pressed alterna com aet-change; loading/disabled bloqueiam', () => {
      const el = mount('<aet-icon-button label="Favoritar" pressed>★</aet-icon-button>');
      const btn = el.shadowRoot.querySelector('button');
      assert.equal(el.pressed, true);
      assert.equal(btn.getAttribute('aria-pressed'), 'true');
      const changes = [];
      el.addEventListener('aet-change', (e) => changes.push(e.detail));
      btn.click();
      assert.equal(el.pressed, false);
      assert.equal(btn.getAttribute('aria-pressed'), 'false');
      assert.deepEqual(changes, [{ pressed: false }]);

      const loading = mount('<aet-icon-button label="Fechar" loading>×</aet-icon-button>');
      assert.equal(loading.getAttribute('aria-busy'), 'true');
      assert.equal(loading.shadowRoot.querySelector('button').disabled, true);
      loading.click();
      assert.equal(loading.loading, true);

      const dis = mount('<aet-icon-button label="Fechar" disabled pressed>×</aet-icon-button>');
      dis.shadowRoot.querySelector('button').click();
      assert.equal(dis.pressed, true, 'disabled não alterna');
    });

    // TODO(bug): toggle pressed é de mão única. O clique faz
    // toggleAttribute('pressed', !pressed): ao desligar, o atributo some
    // e o próximo clique cai no ramo "sem pressed = não é toggle" — nunca
    // religa, e o aria-pressed desaparece em vez de virar "false".
    // Evidência: pressed -> clique -> pressed=false/aria-pressed ausente
    // -> clique -> continua false (esperado: volta a true).
    test('regressão: pressed alterna nos dois sentidos',
      () => {
        const el = mount('<aet-icon-button label="Favoritar" pressed>★</aet-icon-button>');
        const btn = el.shadowRoot.querySelector('button');
        btn.click();
        assert.equal(btn.getAttribute('aria-pressed'), 'false');
        btn.click();
        assert.equal(el.pressed, true);
        assert.equal(btn.getAttribute('aria-pressed'), 'true');
      });
  });

  describe('aet-link', () => {
    test('_blank ganha rel seguro, external avisa e current marca aria-current', async () => {
      const el = mount('<aet-link href="https://example.com" target="_blank" '
        + 'external current>Documentação</aet-link>');
      await tick();
      const a = el.shadowRoot.querySelector('a');
      assert.equal(a.getAttribute('href'), 'https://example.com');
      assert.ok(a.getAttribute('rel').includes('noopener'));
      assert.ok(a.getAttribute('rel').includes('noreferrer'));
      assert.equal(a.getAttribute('aria-current'), 'page');
      assert.match(el.shadowRoot.querySelector('.sr-only').textContent,
        /opens in new tab/);
      el.current = false;
      assert.equal(a.hasAttribute('aria-current'), false);
    });

    test('esquema perigoso é recusado e disabled remove href/foco', async () => {
      const dangerous = mount('<aet-link href="javascript:alert(1)">Clique</aet-link>');
      await tick();
      assert.equal(dangerous.shadowRoot.querySelector('a').hasAttribute('href'),
        false);

      const dis = mount('<aet-link href="https://example.com" disabled>Docs</aet-link>');
      await tick();
      const a = dis.shadowRoot.querySelector('a');
      assert.equal(a.hasAttribute('href'), false);
      assert.equal(a.getAttribute('aria-disabled'), 'true');
      assert.equal(a.getAttribute('tabindex'), '-1');
      dis.removeAttribute('disabled');
      await tick();
      assert.equal(a.getAttribute('href'), 'https://example.com');
      assert.equal(a.hasAttribute('aria-disabled'), false);
    });
  });

  describe('aet-tag', () => {
    test('value do atributo ou do texto; removable com aria-label', async () => {
      const el = mount('<aet-tag variant="success" removable value="freio">Freio</aet-tag>');
      await tick();
      assert.equal(el.value, 'freio');
      const remove = el.shadowRoot.querySelector('.remove');
      assert.equal(remove.hidden, false);
      assert.equal(remove.getAttribute('aria-label'), 'Remove: Freio');

      const plain = mount('<aet-tag>Óleo</aet-tag>');
      await tick();
      assert.equal(plain.value, 'Óleo', 'sem value, usa o texto');
      assert.equal(plain.shadowRoot.querySelector('.remove').hidden, true);
    });

    test('aet-remove cancelável; sem cancelar remove; disabled bloqueia', async () => {
      const el = mount('<aet-tag removable value="freio">Freio</aet-tag>');
      await tick();
      const removed = [];
      el.addEventListener('aet-remove', (e) => {
        removed.push(e.detail);
        e.preventDefault();
      });
      el.shadowRoot.querySelector('.remove').click();
      assert.deepEqual(removed, [{ value: 'freio' }]);
      assert.equal(el.isConnected, true, 'preventDefault mantém a tag');

      const gone = mount('<aet-tag removable value="oleo">Óleo</aet-tag>');
      await tick();
      gone.shadowRoot.querySelector('.remove').click();
      assert.equal(gone.isConnected, false);

      const dis = mount('<aet-tag removable disabled value="freio">Freio</aet-tag>');
      await tick();
      assert.equal(dis.shadowRoot.querySelector('.remove').disabled, true);
      dis.shadowRoot.querySelector('.remove').click();
      assert.equal(dis.isConnected, true);
    });
  });
});

/* =============================== Feedback ============================== */

describe('Feedback', () => {
  describe('aet-alert', () => {
    test('role por variante, título e ícone; variant muda o role', () => {
      const el = mount('<aet-alert variant="info" title="Aviso" dismissible>Mensagem</aet-alert>');
      const box = el.shadowRoot.querySelector('.alert');
      assert.equal(box.getAttribute('role'), 'status');
      assert.equal(el.shadowRoot.querySelector('.title').textContent, 'Aviso');
      assert.ok(el.shadowRoot.querySelector('.icon').innerHTML.length > 0,
        'ícone sempre presente (nunca só cor)');
      assert.equal(el.shadowRoot.querySelector('.close')
        .getAttribute('aria-label'), 'Fechar alerta');
      el.variant = 'danger';
      assert.equal(box.getAttribute('role'), 'alert');
      assert.equal(el.variant, 'danger');
    });

    test('dismiss emite aet-close cancelável e remove sem cancelar', () => {
      const el = mount('<aet-alert variant="warning" title="Atenção" dismissible>Cuidado</aet-alert>');
      const closes = [];
      el.addEventListener('aet-close', (e) => {
        closes.push(e.detail);
        e.preventDefault();
      });
      el.dismiss();
      assert.deepEqual(closes, [{ variant: 'warning' }]);
      assert.equal(el.isConnected, true, 'preventDefault mantém o alerta');

      const gone = mount('<aet-alert variant="success" dismissible>Salvo</aet-alert>');
      gone.shadowRoot.querySelector('.close').click();
      assert.equal(gone.isConnected, false);
    });
  });

  describe('aet-banner', () => {
    test('role por variante, título e close-label customizado', async () => {
      const el = mount('<aet-banner variant="danger" title="Erro" dismissible '
        + 'close-label="Fechar aviso">Algo falhou</aet-banner>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('.banner').getAttribute('role'),
        'alert');
      assert.equal(el.shadowRoot.querySelector('.title').textContent, 'Erro');
      assert.equal(el.shadowRoot.querySelector('.close')
        .getAttribute('aria-label'), 'Fechar aviso');
      assert.equal(el.variant, 'danger');

      const info = mount('<aet-banner>Oi</aet-banner>');
      await tick();
      assert.equal(info.shadowRoot.querySelector('.banner')
        .getAttribute('role'), 'status');
    });

    test('aet-close cancelável; slot action preservado', async () => {
      const el = mount('<aet-banner variant="warning" title="Aviso" dismissible>'
        + '<span>Texto</span><button slot="action">Agir</button></aet-banner>');
      await tick();
      assert.equal(el.querySelector('[slot="action"]').textContent, 'Agir');
      const closes = [];
      el.addEventListener('aet-close', (e) => {
        closes.push(e.detail);
        e.preventDefault();
      });
      el.shadowRoot.querySelector('.close').click();
      assert.deepEqual(closes, [{ variant: 'warning' }]);
      assert.equal(el.isConnected, true);

      const gone = mount('<aet-banner dismissible>Msg</aet-banner>');
      await tick();
      gone.shadowRoot.querySelector('.close').click();
      assert.equal(gone.isConnected, false);
    });
  });

  describe('aet-badge', () => {
    test('texto é o significado; dot é decorativo', async () => {
      const el = mount('<aet-badge variant="success" dot>Ativo</aet-badge>');
      await tick();
      assert.equal(el.textContent, 'Ativo');
      assert.equal(el.getAttribute('variant'), 'success');
      const dot = el.shadowRoot.querySelector('.dot');
      assert.ok(dot);
      assert.equal(dot.getAttribute('aria-hidden'), 'true');
      const slot = el.shadowRoot.querySelector('slot');
      assert.equal(slot.assignedNodes()[0].textContent, 'Ativo');
    });

    test('sem dot o marcador continua decorativo e variant troca', async () => {
      const el = mount('<aet-badge variant="neutral">Pendente</aet-badge>');
      await tick();
      assert.equal(el.hasAttribute('dot'), false);
      assert.equal(el.shadowRoot.querySelector('.dot')
        .getAttribute('aria-hidden'), 'true');
      el.setAttribute('variant', 'danger');
      assert.equal(el.getAttribute('variant'), 'danger');
      assert.equal(el.textContent, 'Pendente');
    });
  });

  describe('aet-toast', () => {
    test('show cria item com role por variante e região aria-live', async () => {
      const el = mount('<aet-toast></aet-toast>');
      await tick();
      assert.equal(el.getAttribute('aria-live'), 'polite');
      const danger = el.show('Falha ao salvar', 'danger', { duration: 0 });
      assert.equal(danger.getAttribute('role'), 'alert');
      assert.match(danger.textContent, /Falha ao salvar/);
      const info = el.show('Ordem salva', 'success', { duration: 0 });
      assert.equal(info.getAttribute('role'), 'status');
      assert.equal(el.shadowRoot.querySelectorAll('.toast').length, 2);
      el.clear();
      await sleep(280);
      assert.equal(el.shadowRoot.querySelectorAll('.toast').length, 0,
        'clear fecha todos (após a transição de saída)');
    });

    test('fechar emite aet-toast-close e remove; uso declarativo mostra o texto', async () => {
      const el = mount('<aet-toast></aet-toast>');
      await tick();
      const item = el.show('Oi', 'info', { duration: 0 });
      const closes = [];
      el.addEventListener('aet-toast-close', (e) => closes.push(e.detail));
      item.querySelector('.close').click();
      assert.deepEqual(closes, [{ message: 'Oi', variant: 'info' }]);
      await sleep(280);
      assert.equal(el.shadowRoot.contains(item), false);

      const declarative = mount('<aet-toast variant="success">Salvo!</aet-toast>');
      await tick();
      const shown = declarative.shadowRoot.querySelector('.toast');
      assert.ok(shown, 'texto declarativo vira toast');
      assert.match(shown.textContent, /Salvo!/);
      shown.dismiss();
      await sleep(280);
    });
  });

  describe('aet-progress', () => {
    test('aria do progressbar, percentual e clamp de value', () => {
      const el = mount('<aet-progress value="30" max="60" label="Importando"></aet-progress>');
      const bar = el.shadowRoot.querySelector('[role="progressbar"]');
      assert.equal(bar.getAttribute('aria-valuemin'), '0');
      assert.equal(bar.getAttribute('aria-valuemax'), '60');
      assert.equal(bar.getAttribute('aria-valuenow'), '30');
      assert.equal(bar.getAttribute('aria-valuetext'), '50%');
      assert.equal(bar.getAttribute('aria-label'), 'Importando');
      assert.equal(el.shadowRoot.querySelector('.bar').style.width, '50%');
      assert.equal(el.shadowRoot.querySelector('.value').textContent, '50%');

      el.value = 150;
      assert.equal(el.value, 60, 'value é clampado no max');
      assert.equal(bar.getAttribute('aria-valuetext'), '100%');
    });

    test('indeterminate omite aria-valuenow e volta ao sair', () => {
      const el = mount('<aet-progress value="40" label="Carregando"></aet-progress>');
      const bar = el.shadowRoot.querySelector('[role="progressbar"]');
      assert.equal(bar.getAttribute('aria-valuenow'), '40');
      el.indeterminate = true;
      assert.equal(el.indeterminate, true);
      assert.equal(bar.hasAttribute('aria-valuenow'), false);
      assert.equal(bar.hasAttribute('aria-valuetext'), false);
      el.indeterminate = false;
      assert.equal(bar.getAttribute('aria-valuenow'), '40');
    });
  });

  describe('aet-spinner', () => {
    test('role=status com aria-label; giro decorativo', () => {
      const el = mount('<aet-spinner label="Carregando ordens"></aet-spinner>');
      assert.equal(el.getAttribute('role'), 'status');
      assert.equal(el.getAttribute('aria-label'), 'Carregando ordens');
      assert.equal(el.shadowRoot.querySelector('.spinner')
        .getAttribute('aria-hidden'), 'true');
    });

    test('label muda via propriedade e tem padrão', () => {
      const el = mount('<aet-spinner></aet-spinner>');
      assert.equal(el.label, 'Loading');
      assert.equal(el.getAttribute('aria-label'), 'Loading');
      el.label = 'Aguarde';
      assert.equal(el.getAttribute('aria-label'), 'Aguarde');
      el.setAttribute('size', 'lg');
      assert.equal(el.getAttribute('size'), 'lg');
    });
  });

  describe('aet-skeleton', () => {
    test('aria-hidden e linhas com clamp em 20', () => {
      const el = mount('<aet-skeleton variant="text" lines="3"></aet-skeleton>');
      assert.equal(el.getAttribute('aria-hidden'), 'true',
        'quem anuncia é o pai com aria-busy');
      assert.equal(el.shadowRoot.querySelectorAll('.bone.text').length, 3);
      el.setAttribute('lines', '99');
      assert.equal(el.shadowRoot.querySelectorAll('.bone').length, 20);
      el.setAttribute('lines', '0');
      assert.equal(el.shadowRoot.querySelectorAll('.bone').length, 1);
    });

    test('variantes circle/rect com width/height', () => {
      const el = mount('<aet-skeleton variant="circle"></aet-skeleton>');
      assert.equal(el.shadowRoot.querySelector('.bone').className, 'bone circle');
      el.setAttribute('variant', 'rect');
      el.setAttribute('width', '100%');
      el.setAttribute('height', '8rem');
      const bone = el.shadowRoot.querySelector('.bone');
      assert.equal(bone.className, 'bone rect');
      assert.match(bone.getAttribute('style'), /width:100%/);
      assert.match(bone.getAttribute('style'), /height:8rem/);
    });
  });

  describe('aet-empty-state', () => {
    test('title/description por atributo e ação no slot', async () => {
      const el = mount('<aet-empty-state title="Nenhuma ordem ainda" '
        + 'description="Crie a primeira ordem para começar.">'
        + '<button slot="action">Nova ordem</button></aet-empty-state>');
      await tick();
      assert.equal(el.shadowRoot.querySelector('.title').textContent,
        'Nenhuma ordem ainda');
      assert.match(el.shadowRoot.querySelector('.description').textContent,
        /Crie a primeira ordem/);
      assert.notEqual(el.shadowRoot.querySelector('.action').style.display,
        'none');
      assert.equal(el.querySelector('[slot="action"]').textContent, 'Nova ordem');
    });

    test('descrição por slot substitui o atributo; sem ação o bloco some', async () => {
      const el = mount('<aet-empty-state title="Vazio" description="Do atributo">'
        + 'Descrição do slot</aet-empty-state>');
      await tick();
      const slot = el.shadowRoot.querySelector('.description slot');
      assert.equal(slot.assignedNodes()[0].textContent, 'Descrição do slot');
      assert.equal(el.shadowRoot.querySelector('.attr-description'), null,
        'atributo não duplica quando há slot');
      assert.equal(el.shadowRoot.querySelector('.action').style.display, 'none');
      assert.equal(el.shadowRoot.querySelector('.icon').style.display, 'none');
    });
  });

  describe('aet-tooltip', () => {
    test('aria-describedby preserva o existente e liga a dica', async () => {
      const el = mount('<aet-tooltip text="Salvar (Ctrl+S)">'
        + '<button type="button" aria-describedby="ajuda">Salvar</button></aet-tooltip>');
      await tick();
      const trigger = el.querySelector('button');
      const tip = el.shadowRoot.querySelector('[role="tooltip"]');
      assert.equal(tip.textContent, 'Salvar (Ctrl+S)');
      const describedBy = trigger.getAttribute('aria-describedby').split(' ');
      assert.ok(describedBy.includes('ajuda'), 'preserva o anterior');
      assert.ok(describedBy.includes(tip.id), 'liga a dica');
    });

    test('hover e foco mostram; mouseleave e Esc escondem', async () => {
      const el = mount('<aet-tooltip text="Dica"><button type="button">?</button></aet-tooltip>');
      await tick();
      const trigger = el.querySelector('button');
      assert.equal(el.open, false);
      el.dispatchEvent(new Event('mouseenter'));
      assert.equal(el.open, true);
      el.dispatchEvent(new Event('mouseleave'));
      assert.equal(el.open, false);
      trigger.dispatchEvent(new Event('focusin', { bubbles: true, composed: true }));
      assert.equal(el.open, true);
      key(trigger, 'Escape');
      assert.equal(el.open, false);
      el.show();
      assert.equal(el.open, true);
      el.hide();
      assert.equal(el.open, false);
    });
  });

  describe('aet-popover', () => {
    test('gatilho com aria-haspopup/expanded, painel dialog rotulado, eventos', async () => {
      const el = mount('<aet-popover label="Detalhes">'
        + '<button slot="trigger">Detalhes</button>Conteúdo do painel</aet-popover>');
      await tick();
      const trigger = el.querySelector('[slot="trigger"]');
      const panel = el.shadowRoot.querySelector('.panel');
      assert.equal(trigger.getAttribute('aria-haspopup'), 'dialog');
      assert.equal(trigger.getAttribute('aria-expanded'), 'false');
      assert.equal(panel.getAttribute('role'), 'dialog');
      assert.equal(panel.getAttribute('aria-label'), 'Detalhes');
      assert.equal(panel.hidden, true);
      assert.equal(trigger.getAttribute('aria-controls'), panel.id);

      const events = [];
      el.addEventListener('aet-open', () => events.push('open'));
      el.addEventListener('aet-close', () => events.push('close'));
      trigger.click();
      assert.equal(el.open, true);
      assert.equal(panel.hidden, false);
      assert.equal(trigger.getAttribute('aria-expanded'), 'true');
      trigger.click();
      assert.equal(el.open, false);
      assert.deepEqual(events, ['open', 'close']);
    });

    test('Esc fecha devolvendo foco, clique fora fecha, show/close idempotentes', async () => {
      const el = mount('<aet-popover label="Detalhes">'
        + '<button slot="trigger">Abrir</button>Conteúdo</aet-popover>');
      await tick();
      const trigger = el.querySelector('[slot="trigger"]');
      const events = [];
      el.addEventListener('aet-open', () => events.push('open'));
      el.addEventListener('aet-close', () => events.push('close'));
      el.show();
      el.show();
      assert.deepEqual(events, ['open'], 'show repetido não reemite');
      key(el, 'Escape');
      assert.equal(el.open, false);
      assert.equal(document.activeElement, trigger, 'foco volta ao gatilho');

      el.toggle();
      assert.equal(el.open, true);
      document.body.dispatchEvent(
        new Event('pointerdown', { bubbles: true, composed: true }));
      assert.equal(el.open, false, 'clique fora fecha');
      el.close();
      assert.deepEqual(events, ['open', 'close', 'open', 'close'],
        'close repetido não reemite');
    });
  });
});
