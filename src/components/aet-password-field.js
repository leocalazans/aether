/**
 * <aet-password-field label="Password" name="password"
 *                     autocomplete="new-password|current-password"
 *                     minlength="8" placeholder="..." hint="..." error="..."
 *                     required disabled readonly visible no-strength
 *                     show-label="Show password" hide-label="Hide password"
 *                     strength-label="Password strength"
 *                     strength-labels="Very weak,Weak,Fair,Strong,Very strong">
 * </aet-password-field>
 * Senha com botão mostrar/ocultar (aria-pressed + rótulos personalizáveis)
 * e medidor de força 0–4 (comprimento, classes de caracteres e entropia
 * estimada; role=meter com texto — nunca só cor). O medidor some com
 * `no-strength`. Form-associated; validade espelhada do input interno
 * (required/minlength). Emite `aet-input`/`aet-change` { value, score } e
 * `aet-toggle` { visible }, além de input/change nativos.
 * Propriedade `score` (0–4) e `visible` refletem o estado atual.
 */
import { AetFormElement, define, stateLayer } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"'
  + ' stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7'
  + '-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"'
  + ' stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.2A9.8 9.8 0'
  + ' 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.9 3.7M6.6 6.9A16.9 16.9 0 0 0'
  + ' 2 12s3.5 7 10 7c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

const DEFAULT_LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];

const styles = /* css */ `
  ${fieldStyles}
  .wrap { position: relative; }
  .control { padding-inline-end: var(--aet-space-12); }
  .toggle {
    position: absolute; inset-inline-end: var(--aet-space-1); top: 50%;
    transform: translateY(-50%);
    display: inline-flex; align-items: center; justify-content: center;
    width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    padding: 0; border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: var(--aet-color-text-muted);
    cursor: pointer; line-height: 0;
    transition: color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .toggle svg { width: 1.25rem; height: 1.25rem; }
  .toggle:hover:not(:disabled) {
    color: var(--aet-color-text);
    background-image: ${stateLayer('--aet-color-state-hover')};
  }
  .toggle:active:not(:disabled) {
    background-image: ${stateLayer('--aet-color-state-pressed')};
  }
  .toggle:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .strength {
    display: flex; align-items: center; gap: var(--aet-space-2);
  }
  .strength[hidden] { display: none; }
  .segments { display: flex; flex: 1; gap: var(--aet-space-1); }
  .segment {
    flex: 1; height: var(--aet-layout-progress-height);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-sunken);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .strength[data-score="0"] .segment.on,
  .strength[data-score="1"] .segment.on { background: var(--aet-color-danger); }
  .strength[data-score="2"] .segment.on { background: var(--aet-color-warning); }
  .strength[data-score="3"] .segment.on,
  .strength[data-score="4"] .segment.on { background: var(--aet-color-success); }
  .strength-text {
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
    min-width: 5rem; text-align: end;
  }
  @media (forced-colors: active) {
    .segment { border: var(--aet-border-width) solid CanvasText; }
    .segment.on { background: Highlight; }
    .toggle { color: CanvasText; }
    .toggle:disabled { color: GrayText; }
  }
`;

/**
 * Força 0–4: entropia estimada (comprimento × log2 do alfabeto das classes
 * presentes), com desconto para repetições e sequências óbvias.
 */
export function passwordScore(password) {
  const value = String(password ?? '');
  if (!value) return 0;
  let pool = 0;
  if (/[a-z]/.test(value)) pool += 26;
  if (/[A-Z]/.test(value)) pool += 26;
  if (/[0-9]/.test(value)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(value)) pool += 33;
  let entropy = value.length * Math.log2(Math.max(pool, 2));
  const unique = new Set(value).size;
  if (unique <= 2) entropy *= 0.4;
  else if (unique < value.length / 2) entropy *= 0.7;
  if (/(012|123|234|345|456|567|678|789|abc|bcd|cde|qwe|asd|zxc)/i.test(value)) {
    entropy *= 0.8;
  }
  if (entropy < 28) return 0;
  if (entropy < 40) return 1;
  if (entropy < 60) return 2;
  if (entropy < 80) return 3;
  return 4;
}

export class AetPasswordField extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'placeholder', 'autocomplete', 'minlength', 'maxlength',
    'readonly', 'visible', 'no-strength', 'show-label', 'hide-label',
    'strength-label', 'strength-labels'];

  constructor() { super(styles); this._value = null; }

  get value() {
    return this._input?.value ?? this._value ?? this.getAttribute('value') ?? '';
  }
  set value(v) {
    this._value = String(v ?? '');
    if (this._input) this._input.value = this._value;
    this._publish();
    this._paintStrength();
  }
  get visible() { return this.hasAttribute('visible'); }
  set visible(v) { this.toggleAttribute('visible', Boolean(v)); }
  get score() { return passwordScore(this.value); }
  get autocomplete() {
    const value = this.getAttribute('autocomplete');
    return ['new-password', 'current-password', 'off'].includes(value)
      ? value : 'current-password';
  }

  render() {
    this._appendHtml(fieldTemplate(this, `
      <div class="wrap">
        <input class="control" part="input" id="__ID__" type="password">
        <button class="toggle" part="toggle" type="button" aria-pressed="false"></button>
      </div>
      <div class="strength" part="strength" role="meter" aria-valuemin="0"
           aria-valuemax="4" aria-valuenow="0" data-score="0">
        <span class="segments" aria-hidden="true">
          <span class="segment"></span><span class="segment"></span>
          <span class="segment"></span><span class="segment"></span>
        </span>
        <span class="strength-text" aria-hidden="true"></span>
      </div>`));
    this._input = this.$('input');
    this._toggle = this.$('.toggle');
    this._strength = this.$('.strength');
    this._toggle.setAttribute('aria-controls', this._input.id);
    this._toggle.addEventListener('click', () => {
      if (this.disabled || this._formDisabled) return;
      this.visible = !this.visible;
      this._emit('aet-toggle', { visible: this.visible });
    });
    this._input.addEventListener('input', () => {
      this._value = this._input.value;
      this._publish();
      this._paintStrength();
      this._emit('aet-input', { value: this.value, score: this.score });
    });
    this._input.addEventListener('change', () => {
      this._value = this._input.value;
      this._publish();
      this._emit('aet-change', { value: this.value, score: this.score });
    });
  }

  _labels() {
    const custom = (this.getAttribute('strength-labels') || '')
      .split(',').map((label) => label.trim());
    return DEFAULT_LABELS.map((fallback, i) => custom[i] || fallback);
  }

  _paintStrength() {
    if (!this._strength) return;
    const score = this.score;
    const label = this.value ? this._labels()[score] : '';
    this._strength.hidden = this.hasAttribute('no-strength');
    this._strength.dataset.score = String(score);
    this._strength.setAttribute('aria-valuenow', String(score));
    this._strength.setAttribute('aria-label',
      this.getAttribute('strength-label') || 'Password strength');
    if (label) this._strength.setAttribute('aria-valuetext', label);
    else this._strength.removeAttribute('aria-valuetext');
    this._strength.querySelectorAll('.segment').forEach((segment, i) => {
      segment.classList.toggle('on', Boolean(this.value) && i < Math.max(score, 1));
    });
    this.$('.strength-text').textContent = label;
  }

  _paintToggle() {
    if (!this._toggle) return;
    const visible = this.visible;
    this._input.type = visible ? 'text' : 'password';
    this._toggle.setAttribute('aria-pressed', String(visible));
    this._toggle.setAttribute('aria-label', visible
      ? (this.getAttribute('hide-label') || 'Hide password')
      : (this.getAttribute('show-label') || 'Show password'));
    this._toggle.innerHTML = visible ? EYE_OFF : EYE;
    this._toggle.disabled = this.disabled || Boolean(this._formDisabled);
  }

  _publish() {
    this._setFormValue(this.value);
    if (this._input) this._mirrorValidity(this._input);
  }

  sync() {
    if (!this._input) return;
    const input = this._input;
    for (const attr of ['placeholder', 'minlength', 'maxlength']) {
      const value = this.getAttribute(attr);
      if (value == null) input.removeAttribute(attr);
      else input.setAttribute(attr, value);
    }
    input.setAttribute('autocomplete', this.autocomplete);
    input.name = this.name;
    input.required = this.required;
    input.readOnly = this.hasAttribute('readonly');
    input.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && input.value !== this._value) input.value = this._value;
    syncField(this, input);
    this._paintToggle();
    this._paintStrength();
    this._publish();
  }

  _resetToAttribute() {
    this.visible = false;
    this.value = this.getAttribute('value') ?? '';
  }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
  checkValidity() { return this._input?.checkValidity() ?? true; }
  reportValidity() { return this._input?.reportValidity() ?? true; }
}

define('aet-password-field', AetPasswordField);
