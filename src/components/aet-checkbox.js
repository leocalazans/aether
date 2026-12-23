/**
 * <aet-checkbox label="Aceito os termos" name="aceite" value="sim"
 *               checked required disabled></aet-checkbox>
 * Rótulo: atributo `label` ou conteúdo (slot). Form-associated: envia
 * `value` (padrão "on") só quando marcado, como o checkbox nativo.
 * Eventos input/change nativos (composed) no host.
 */
import { AetFormElement, define, esc, nextId } from '../base.js';

export const toggleStyles = /* css */ `
  :host { display: inline-block; }
  .row {
    display: inline-flex; align-items: center; gap: var(--aet-space-2);
    cursor: pointer; min-height: var(--aet-control-height-sm);
  }
  :host([disabled]) .row { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  input {
    appearance: none; -webkit-appearance: none;
    flex: none; margin: 0; cursor: inherit;
    width: 1.25rem; height: 1.25rem;
    background: var(--aet-color-input-bg);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-sm);
    display: inline-grid; place-content: center;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .row:active input:not(:disabled) {
    transform: translate(var(--aet-motion-press-x), var(--aet-motion-press-y))
      scale(var(--aet-motion-press-scale));
    box-shadow: var(--aet-shadow-pressed);
  }
  input::before {
    content: ""; width: 0.75rem; height: 0.75rem;
    transform: scale(0);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring);
    background: var(--aet-color-on-accent);
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
  }
  input:checked, input:indeterminate {
    background: var(--aet-color-accent);
    border-color: var(--aet-color-accent);
  }
  input:checked::before { transform: scale(1); }
  input:indeterminate::before {
    transform: scale(1);
    clip-path: polygon(0 40%, 100% 40%, 100% 60%, 0 60%);
  }
  input:hover:not(:disabled) {
    border-color: var(--aet-color-accent);
    background-image: linear-gradient(var(--aet-color-state-hover), var(--aet-color-state-hover));
  }
  input:disabled {
    background: var(--aet-color-disabled-bg);
    border-color: var(--aet-color-border);
  }
  .text { font-size: var(--aet-size-md); }
  @media (forced-colors: active) {
    input { border-color: CanvasText; forced-color-adjust: none; }
    input:checked, input:indeterminate { background: Highlight; }
    input::before { background: HighlightText; }
  }
`;

/** Markup compartilhado de checkbox/switch/radio. */
export function toggleTemplate(host, type, extraAttrs = '') {
  const id = nextId('aet-toggle');
  host._toggleId = id;
  return `
    <label class="row" part="label">
      <input type="${type}" id="${id}" ${extraAttrs}>
      <span class="text"><span class="label-text"></span><slot></slot></span>
    </label>`;
}

export function syncToggleLabel(host) {
  const labelText = host.getAttribute('label') || '';
  host.$('.label-text').textContent = labelText ? `${labelText}` : '';
}

export class AetCheckbox extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'checked', 'disabled',
    'required', 'indeterminate'];

  constructor() { super(toggleStyles); }

  get checked() { return this._input?.checked ?? this.hasAttribute('checked'); }
  set checked(value) {
    this.toggleAttribute('checked', Boolean(value));
    if (this._input) this._input.checked = Boolean(value);
    this._publish();
  }

  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(value) { this.setAttribute('value', value); }

  get indeterminate() { return this._input?.indeterminate ?? this.hasAttribute('indeterminate'); }
  set indeterminate(value) {
    this.toggleAttribute('indeterminate', Boolean(value));
    if (this._input) this._input.indeterminate = Boolean(value);
  }

  render() {
    this._appendHtml(toggleTemplate(this, 'checkbox'));
    this._input = this.$('input');
    const onEvent = () => {
      // Reflete no atributo sem disparar loop (sync lê o input).
      if (this._input.checked !== this.hasAttribute('checked')) {
        this.toggleAttribute('checked', this._input.checked);
      }
      this._publish();
    };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', onEvent);
  }

  _publish() {
    this._setFormValue(this.checked ? this.value : null);
    if (this._input) this._mirrorValidity(this._input);
  }

  sync() {
    if (!this._input) return;
    // Estado inicial p/ reset: capturado no 1º sync, antes de interação
    // (o clique alterna o atributo, então reler o atributo no reset falha).
    if (this._initialChecked === undefined) this._initialChecked = this.hasAttribute('checked');
    const input = this._input;
    input.name = this.name;
    input.value = this.value;
    input.required = this.required;
    input.disabled = this.disabled || Boolean(this._formDisabled);
    if (input.checked !== this.hasAttribute('checked')) {
      input.checked = this.hasAttribute('checked');
    }
    input.indeterminate = this.hasAttribute('indeterminate');
    syncToggleLabel(this);
    this._publish();
  }

  _resetToAttribute() { this.checked = this._initialChecked ?? this.hasAttribute('checked'); }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
  checkValidity() { return this._input?.checkValidity() ?? true; }
  reportValidity() { return this._input?.reportValidity() ?? true; }
}

define('aet-checkbox', AetCheckbox);
