/**
 * <aet-slider label="Desconto" name="desconto" value="10" min="0" max="50"
 *             step="5" unit="%" show-value hint="..." disabled></aet-slider>
 * Slider form-associated sobre <input type=range> nativo (teclado ↑↓←→,
 * Home/End, PgUp/PgDn de graça). `show-value` mostra o valor em <output>;
 * aria-valuetext inclui a unidade. Eventos input/change nativos no host.
 */
import { AetFormElement, define, nextId } from '../base.js';
import { syncField } from './aet-input.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--aet-space-3); }
  label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  label .req { color: var(--aet-color-danger); }
  label:empty { display: none; }
  output {
    display: none; font-variant-numeric: tabular-nums;
    font-weight: var(--aet-weight-semibold); color: var(--aet-color-accent);
  }
  :host([show-value]) output { display: inline; }
  input[type="range"] {
    -webkit-appearance: none; appearance: none;
    width: 100%; height: var(--aet-control-height-md); margin: 0;
    background: transparent; cursor: pointer;
  }
  input[type="range"]::-webkit-slider-runnable-track {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: linear-gradient(to right,
      var(--aet-color-accent) 0, var(--aet-color-accent) var(--aet-fill, 0%),
      var(--aet-color-border) var(--aet-fill, 0%), var(--aet-color-border) 100%);
  }
  input[type="range"]::-moz-range-track {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-border);
  }
  input[type="range"]::-moz-range-progress {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent);
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 1.375rem; height: 1.375rem; margin-top: -8px;
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised);
    border: 2px solid var(--aet-color-accent);
    box-shadow: var(--aet-shadow-sm);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  input[type="range"]::-moz-range-thumb {
    width: 1.25rem; height: 1.25rem; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised);
    border: 2px solid var(--aet-color-accent); box-shadow: var(--aet-shadow-sm);
  }
  input[type="range"]:hover:not(:disabled)::-webkit-slider-thumb { transform: scale(1.12); }
  input[type="range"]:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  @media (forced-colors: active) {
    input[type="range"]::-webkit-slider-thumb { border-color: ButtonText; background: Canvas; }
    input[type="range"]::-moz-range-thumb { border-color: ButtonText; background: Canvas; }
  }
`;

export class AetSlider extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'min', 'max', 'step', 'unit', 'show-value'];

  constructor() { super(styles); this._value = null; }

  get value() { return this._input?.value ?? this._value ?? this.getAttribute('value') ?? this._min(); }
  set value(v) {
    this._value = String(v ?? '');
    if (this._input) this._input.value = this._value;
    this._publish();
  }
  _min() { return this.getAttribute('min') ?? '0'; }
  _max() { return this.getAttribute('max') ?? '100'; }

  render() {
    const id = nextId('aet-field');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <div class="head">
          <label part="label" for="${id}"></label>
          <output part="output" for="${id}"></output>
        </div>
        <input type="range" part="input" id="${id}">
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._input = this.$('input');
    const onEvent = () => { this._value = this._input.value; this._publish(); };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', onEvent);
  }

  _publish() {
    if (!this._input) return;
    const unit = this.getAttribute('unit') || '';
    const text = `${this._input.value}${unit}`;
    this.$('output').textContent = text;
    this._input.setAttribute('aria-valuetext', text);
    const min = Number(this._min()); const max = Number(this._max());
    const pct = max > min ? ((Number(this._input.value) - min) / (max - min)) * 100 : 0;
    this._input.style.setProperty('--aet-fill', `${Math.min(100, Math.max(0, pct))}%`);
    this._setFormValue(this._input.value);
    this._mirrorValidity(this._input);
  }

  sync() {
    if (!this._input) return;
    const input = this._input;
    input.min = this._min();
    input.max = this._max();
    input.step = this.getAttribute('step') || '1';
    input.name = this.name;
    input.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && input.value !== this._value) input.value = this._value;
    syncField(this, input);
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? this._min(); }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
}

define('aet-slider', AetSlider);
