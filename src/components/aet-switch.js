/**
 * <aet-switch label="Notificações" name="notif" checked disabled></aet-switch>
 * Interruptor liga/desliga: input checkbox interno com role="switch"
 * (aria-checked segue o estado). Form-associated como o checkbox.
 */
import { AetFormElement, define } from '../base.js';
import { toggleTemplate, syncToggleLabel } from './aet-checkbox.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .row {
    display: inline-flex; align-items: center; gap: var(--aet-space-2);
    cursor: pointer; min-height: var(--aet-control-height-sm);
  }
  :host([disabled]) .row { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  input {
    appearance: none; -webkit-appearance: none;
    flex: none; margin: 0; cursor: inherit; position: relative;
    width: 2.75rem; height: 1.5rem;
    background: var(--aet-color-surface-sunken);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-switch);
    box-shadow: var(--aet-shadow-inset);
    transition: background-color var(--aet-duration-normal) var(--aet-ease-out),
      border-color var(--aet-duration-normal) var(--aet-ease-out),
      box-shadow var(--aet-duration-normal) var(--aet-ease-out);
  }
  input::before {
    content: ""; position: absolute; top: 50%; left: var(--aet-space-1);
    width: 1rem; height: 1rem;
    border-radius: max(0px, calc(var(--aet-radius-switch) - 2px));
    background: var(--aet-color-text-muted);
    box-shadow: var(--aet-shadow-sm);
    transform: translateY(-50%);
    transition: transform var(--aet-duration-normal) var(--aet-ease-spring),
      background-color var(--aet-duration-normal) var(--aet-ease-out);
  }
  input:checked {
    background: var(--aet-color-accent);
    border-color: var(--aet-color-accent);
  }
  input:checked::before {
    background: var(--aet-color-on-accent);
    transform: translate(1.25rem, -50%);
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
    input:checked { background: Highlight; }
    input::before { background: CanvasText; }
    input:checked::before { background: HighlightText; }
  }
`;

export class AetSwitch extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'checked', 'disabled', 'required'];

  constructor() { super(styles); }

  get checked() { return this._input?.checked ?? this.hasAttribute('checked'); }
  set checked(value) {
    this.toggleAttribute('checked', Boolean(value));
    if (this._input) this._input.checked = Boolean(value);
    this._publish();
  }

  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(value) { this.setAttribute('value', value); }

  render() {
    this._appendHtml(toggleTemplate(this, 'checkbox', 'role="switch"'));
    this._input = this.$('input');
    const onEvent = () => {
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
    syncToggleLabel(this);
    this._publish();
  }

  _resetToAttribute() { this.checked = this._initialChecked ?? this.hasAttribute('checked'); }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
}

define('aet-switch', AetSwitch);
