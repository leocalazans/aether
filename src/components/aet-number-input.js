/**
 * <aet-number-input label="Quantidade" name="qtd" value="1" min="0" max="99"
 *                   step="1" hint="..." error="..." required disabled>
 * </aet-number-input>
 * Campo numérico form-associated com botões −/+ (aria-labels próprios,
 * fora da ordem de tabulação — o teclado usa ↑/↓ no campo, nativo).
 * Eventos input/change nativos chegam ao host com host.value sincronizado.
 * Valor fora de min/max é clampado ao sair do campo (change).
 */
import { AetFormElement, define } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

const styles = /* css */ `
  ${fieldStyles}
  .wrap { display: flex; align-items: stretch; gap: var(--aet-space-1); }
  .wrap .control { flex: 1; min-width: 0; text-align: center; }
  .step-btn {
    flex: none; width: var(--aet-control-height-md);
    display: inline-flex; align-items: center; justify-content: center;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    cursor: pointer; font-size: var(--aet-size-lg); line-height: 1;
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .step-btn:hover:not(:disabled) {
    border-color: var(--aet-color-accent); background: var(--aet-color-accent-soft);
  }
  .step-btn:disabled {
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
    background: var(--aet-color-disabled-bg); color: var(--aet-color-disabled-text);
  }
  @media (forced-colors: active) { .step-btn { border-color: ButtonText; } }
`;

export class AetNumberInput extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'min', 'max', 'step', 'placeholder', 'readonly',
    'decrement-label', 'increment-label'];

  constructor() { super(styles); this._value = null; }

  get value() { return this._input?.value ?? this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    if (this._input) this._input.value = this._value;
    this._publish();
  }
  get valueAsNumber() { return this.value === '' ? NaN : Number(this.value); }

  _num(attr, fallback) {
    const n = Number(this.getAttribute(attr));
    return Number.isFinite(n) && this.hasAttribute(attr) ? n : fallback;
  }

  render() {
    this._appendHtml(fieldTemplate(this, `
      <div class="wrap">
        <button class="step-btn dec" type="button" tabindex="-1" part="decrement">
          <span aria-hidden="true">−</span>
        </button>
        <input class="control" part="input" id="__ID__" type="number" inputmode="decimal">
        <button class="step-btn inc" type="button" tabindex="-1" part="increment">
          <span aria-hidden="true">+</span>
        </button>
      </div>`));
    this._input = this.$('input');
    const onEvent = () => { this._value = this._input.value; this._publish(); };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', () => { this._clamp(); onEvent(); });
    this.$('.dec').addEventListener('click', () => this._stepBy(-1));
    this.$('.inc').addEventListener('click', () => this._stepBy(1));
  }

  _clamp() {
    if (this._input.value === '') return;
    let n = Number(this._input.value);
    if (!Number.isFinite(n)) return;
    const min = this._num('min', -Infinity);
    const max = this._num('max', Infinity);
    n = Math.min(max, Math.max(min, n));
    this._input.value = String(n);
  }

  _stepBy(direction) {
    if (this.disabled || this._formDisabled || this.hasAttribute('readonly')) return;
    const step = this._num('step', 1) || 1;
    const current = Number.isFinite(this.valueAsNumber) ? this.valueAsNumber : 0;
    const decimals = (String(step).split('.')[1] || '').length;
    let next = Number((current + direction * step).toFixed(decimals));
    next = Math.min(this._num('max', Infinity), Math.max(this._num('min', -Infinity), next));
    this.value = String(next);
    this._input.focus();
    this._input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this._input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._input) this._mirrorValidity(this._input);
    this._syncButtons();
  }

  _syncButtons() {
    if (!this._input) return;
    const blocked = this.disabled || Boolean(this._formDisabled)
      || this.hasAttribute('readonly');
    const n = this.valueAsNumber;
    this.$('.dec').disabled = blocked || (Number.isFinite(n) && n <= this._num('min', -Infinity));
    this.$('.inc').disabled = blocked || (Number.isFinite(n) && n >= this._num('max', Infinity));
    this.$('.dec').setAttribute('aria-label',
      this.getAttribute('decrement-label') || 'Decrease');
    this.$('.inc').setAttribute('aria-label',
      this.getAttribute('increment-label') || 'Increase');
  }

  sync() {
    if (!this._input) return;
    const input = this._input;
    for (const attr of ['min', 'max', 'step', 'placeholder']) {
      const v = this.getAttribute(attr);
      if (v == null) input.removeAttribute(attr); else input.setAttribute(attr, v);
    }
    input.name = this.name;
    input.required = this.required;
    input.readOnly = this.hasAttribute('readonly');
    input.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && input.value !== this._value) input.value = this._value;
    syncField(this, input);
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
}

define('aet-number-input', AetNumberInput);
