/**
 * <aet-otp-input label="Verification code" name="code" length="6"
 *                type="numeric|alphanumeric" value="123456"
 *                hint="..." error="..." required disabled readonly
 *                digit-label="Digit {index} of {length}"
 *                incomplete-label="Please enter the complete code.">
 * </aet-otp-input>
 * Código de uso único em caixas individuais (grupo rotulado, uma caixa por
 * caractere): digitar avança, Backspace volta apagando, ←/→/↑/↓/Home/End
 * navegam, colar distribui os caracteres e o autofill de SMS
 * (autocomplete="one-time-code" na primeira caixa) preenche tudo.
 * Form-associated; `required` exige o código completo. Emite `aet-input`
 * { value, complete } a cada mudança, `aet-change` { value, complete } e
 * `aet-complete` { value } ao completar, além de input/change nativos.
 */
import { AetFormElement, define, esc, nextId } from '../base.js';
import { fieldStyles, syncField } from './aet-input.js';

const styles = /* css */ `
  ${fieldStyles}
  .boxes { display: flex; flex-wrap: wrap; gap: var(--aet-space-2); }
  .box {
    width: var(--aet-space-12);
    min-height: var(--aet-control-height-lg);
    padding: var(--aet-control-padding-y) 0;
    text-align: center;
    font-family: var(--aet-font-mono);
    font-size: var(--aet-size-lg);
    font-weight: var(--aet-weight-semibold);
  }
  .box.filled { border-color: var(--aet-color-accent); }
  :host([disabled]) .boxes { opacity: var(--aet-opacity-disabled); }
  @media (forced-colors: active) {
    .box.filled { border-color: Highlight; }
  }
`;

export class AetOtpInput extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'length', 'type', 'readonly', 'digit-label',
    'incomplete-label'];

  constructor() { super(styles); this._value = null; this._boxes = []; }

  get length() {
    const n = Number(this.getAttribute('length'));
    return Number.isInteger(n) && n > 0 ? Math.min(n, 12) : 6;
  }
  get type() {
    return this.getAttribute('type') === 'alphanumeric' ? 'alphanumeric' : 'numeric';
  }
  get readonly() { return this.hasAttribute('readonly'); }
  get complete() { return this.value.length === this.length; }

  /** Valor posicional interno: espaços marcam caixas vazias no meio. */
  _raw() {
    const raw = this._value ?? this.getAttribute('value') ?? '';
    return [...String(raw)]
      .filter((char) => char === ' ' || this._filter(char))
      .join('').slice(0, this.length);
  }
  get value() { return this._filter(this._raw()).slice(0, this.length); }
  set value(v) {
    this._value = this._filter(v ?? '').slice(0, this.length);
    this._paint();
    this._publish();
  }

  _filter(text) {
    const pattern = this.type === 'numeric' ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
    return String(text).replace(pattern, '');
  }

  render() {
    const id = nextId('aet-otp');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <label part="label" id="${id}-label"></label>
        <div class="boxes" part="boxes" role="group" aria-labelledby="${id}-label"></div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._group = this.$('.boxes');
    this._group.addEventListener('input', (event) => this._onInput(event));
    this._group.addEventListener('keydown', (event) => this._onKeydown(event));
    this._group.addEventListener('paste', (event) => this._onPaste(event));
    this._group.addEventListener('focusin', (event) => event.target.select?.());
    this._build();
  }

  _build() {
    const template = this.getAttribute('digit-label') || 'Digit {index} of {length}';
    this._group.innerHTML = Array.from({ length: this.length }, (_, i) => {
      const text = template
        .replaceAll('{index}', String(i + 1))
        .replaceAll('{length}', String(this.length))
        .replaceAll('{total}', String(this.length));
      return `<input class="control box" part="box" type="text"
        data-index="${i}" aria-label="${esc(text)}" autocapitalize="off"
        autocorrect="off" spellcheck="false"
        inputmode="${this.type === 'numeric' ? 'numeric' : 'text'}"
        autocomplete="${i === 0 ? 'one-time-code' : 'off'}">`;
    }).join('');
    this._boxes = [...this._group.querySelectorAll('.box')];
    this._paint();
  }

  _paint() {
    if (!this._boxes.length) return;
    const value = this._raw();
    const blocked = this.disabled || Boolean(this._formDisabled);
    this._boxes.forEach((box, i) => {
      const char = value[i] === ' ' ? '' : (value[i] ?? '');
      if (box.value !== char) box.value = char;
      box.classList.toggle('filled', Boolean(char));
      box.disabled = blocked;
      box.readOnly = this.readonly;
      box.setAttribute('aria-invalid', String(Boolean(this.getAttribute('error'))));
    });
  }

  /** Aplica novo valor vindo do usuário e publica eventos. */
  _commit(next, { nativeInput = false } = {}) {
    const wasComplete = this.complete;
    this._value = [...String(next)]
      .filter((char) => char === ' ' || this._filter(char))
      .join('').slice(0, this.length);
    this._paint();
    this._publish();
    if (nativeInput) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
    this._emit('aet-input', { value: this.value, complete: this.complete });
    this._emit('aet-change', { value: this.value, complete: this.complete });
    if (!wasComplete && this.complete) this._emit('aet-complete', { value: this.value });
  }

  _onInput(event) {
    const box = event.target.closest?.('.box');
    if (!box || box.disabled || this.readonly) return;
    const index = Number(box.dataset.index);
    const chars = this._filter(box.value);
    if (!chars) {
      // Apagou o conteúdo da caixa (ex.: Delete): limpa só esta posição.
      const next = [...this._raw().padEnd(this.length, ' ')];
      next[index] = ' ';
      this._commit(next.join(''));
      return;
    }
    if (chars.length === 1) {
      const next = [...this._raw().padEnd(this.length, ' ')];
      next[index] = chars;
      this._commit(next.join(''));
      this._boxes[index + 1]?.focus();
      return;
    }
    // Autofill (one-time-code) ou digitação múltipla: distribui a partir
    // do início se couber o código inteiro, senão a partir da caixa atual.
    const start = chars.length >= this.length ? 0 : index;
    this._distribute(chars, start);
  }

  _distribute(chars, start) {
    const next = [...this._raw().padEnd(this.length, ' ')];
    [...chars].forEach((char, offset) => {
      if (start + offset < this.length) next[start + offset] = char;
    });
    this._commit(next.join(''), { nativeInput: true });
    const focusIndex = Math.min(start + chars.length, this.length - 1);
    this._boxes[focusIndex]?.focus();
  }

  _onPaste(event) {
    const box = event.target.closest?.('.box');
    if (!box || box.disabled || this.readonly) return;
    const text = this._filter(event.clipboardData?.getData('text') ?? '');
    if (!text) return;
    event.preventDefault();
    const index = Number(box.dataset.index);
    this._distribute(text, text.length >= this.length ? 0 : index);
  }

  _onKeydown(event) {
    const box = event.target.closest?.('.box');
    if (!box || box.disabled) return;
    const index = Number(box.dataset.index);
    const editable = !this.readonly;
    switch (event.key) {
      case 'Backspace': {
        if (!editable) return;
        event.preventDefault();
        const next = [...this._raw().padEnd(this.length, ' ')];
        if (next[index] !== ' ') {
          next[index] = ' ';
          this._commit(next.join(''), { nativeInput: true });
        } else if (index > 0) {
          next[index - 1] = ' ';
          this._commit(next.join(''), { nativeInput: true });
          this._boxes[index - 1]?.focus();
        }
        break;
      }
      case 'Delete': {
        if (!editable) return;
        event.preventDefault();
        const next = [...this._raw().padEnd(this.length, ' ')];
        next[index] = ' ';
        this._commit(next.join(''), { nativeInput: true });
        break;
      }
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        this._boxes[Math.max(0, index - 1)]?.focus();
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        this._boxes[Math.min(this.length - 1, index + 1)]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        this._boxes[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        this._boxes[this.length - 1]?.focus();
        break;
      default:
        break;
    }
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._internals?.setValidity) {
      try {
        if (this.required && !this.complete) {
          this._internals.setValidity({ valueMissing: true },
            this.getAttribute('incomplete-label')
              || 'Please enter the complete code.',
            this._boxes.find((box) => !box.value) ?? this._boxes[0]);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._group) return;
    if (this._boxes.length !== this.length) this._build();
    else {
      // Rótulos/inputmode podem ter mudado sem mudar o tamanho.
      const template = this.getAttribute('digit-label') || 'Digit {index} of {length}';
      this._boxes.forEach((box, i) => {
        box.setAttribute('aria-label', template
          .replaceAll('{index}', String(i + 1))
          .replaceAll('{length}', String(this.length))
          .replaceAll('{total}', String(this.length)));
        box.setAttribute('inputmode', this.type === 'numeric' ? 'numeric' : 'text');
      });
    }
    syncField(this, this._group);
    this._paint();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) {
    const target = this._boxes.find((box) => !box.value) ?? this._boxes[0];
    target?.focus(options);
  }
  blur() { this.shadowRoot.activeElement?.blur?.(); }
  checkValidity() { return !this.required || this.complete; }
  reportValidity() {
    const valid = this.checkValidity();
    if (!valid) this.focus();
    return valid;
  }
}

define('aet-otp-input', AetOtpInput);
