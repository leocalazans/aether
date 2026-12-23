/**
 * <aet-segmented-control label="Período" name="periodo" value="mes" size="sm|md|lg">
 *   <button value="dia">Dia</button><button value="mes">Mês</button>
 * </aet-segmented-control>
 * Escolha única em pílula segmentada: role=radiogroup/radio nos botões
 * filhos, roving tabindex, ←/→/Home/End. Form-associated; emite
 * `aet-change` { value } + input/change nativos.
 */
import { AetFormElement, define, esc, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label:empty { display: none; }
  .group {
    display: inline-flex; gap: var(--aet-space-1);
    padding: var(--aet-space-1);
    ${glassSurface('--aet-color-surface', '--aet-effect-surface-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
  }
  ::slotted(button) {
    appearance: none; border: none; cursor: pointer;
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-4);
    border-radius: var(--aet-radius-md);
    background: transparent; color: var(--aet-color-text-muted);
    font: inherit; font-size: var(--aet-size-sm);
    font-weight: var(--aet-weight-medium); white-space: nowrap;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([size="lg"]) ::slotted(button) {
    min-height: var(--aet-control-height-md); font-size: var(--aet-size-md);
    padding: var(--aet-space-2) var(--aet-space-6);
  }
  ::slotted(button:hover:not(:disabled)) { color: var(--aet-color-text); }
  ::slotted(button[aria-checked="true"]) {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    font-weight: var(--aet-weight-semibold); box-shadow: var(--aet-shadow-sm);
  }
  ::slotted(button:disabled) { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  ::slotted(button:focus-visible) {
    outline: 2px solid var(--aet-color-focus); outline-offset: 2px;
  }
  @media (forced-colors: active) {
    .group { border-color: CanvasText; }
    ::slotted(button[aria-checked="true"]) { background: Highlight; color: HighlightText; }
  }
`;

export class AetSegmentedControl extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'size', 'disabled', 'required'];
  constructor() { super(styles); this._value = null; }

  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) { this._value = v == null ? '' : String(v); this._paint(); this._publish(); }

  _options() { return [...this.querySelectorAll(':scope > button')]; }

  render() {
    const id = nextId('aet-segmented');
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="group" part="group" role="radiogroup" aria-labelledby="${id}-label">
          <slot></slot>
        </div>
      </div>`);
    this._group = this.$('.group');
    this.$('slot').addEventListener('slotchange', () => this._paint());
    this.addEventListener('click', (event) => {
      const btn = event.target.closest?.('button');
      if (btn && btn.parentElement === this && !btn.disabled) {
        this._select(btn.getAttribute('value') ?? btn.textContent.trim(), btn);
      }
    });
    this.addEventListener('keydown', (event) => this._onKeydown(event));
  }

  _paint() {
    const options = this._options();
    const blocked = this.disabled || Boolean(this._formDisabled);
    let focusAssigned = false;
    for (const btn of options) {
      const v = btn.getAttribute('value') ?? btn.textContent.trim();
      const checked = v === this.value;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(checked));
      if (blocked && !btn.disabled) { btn.disabled = true; btn.dataset.aetHostDisabled = '1'; }
      else if (!blocked && btn.dataset.aetHostDisabled) {
        btn.disabled = false; delete btn.dataset.aetHostDisabled;
      }
      btn.tabIndex = checked && !btn.disabled ? 0 : -1;
      if (checked && !btn.disabled) focusAssigned = true;
    }
    if (!focusAssigned) {
      const first = options.find((b) => !b.disabled);
      if (first) first.tabIndex = 0;
    }
  }

  _select(value, btn) {
    if (this.disabled || this._formDisabled) return;
    const changed = value !== this.value;
    this.value = value;
    btn?.focus();
    if (changed) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      this._emit('aet-change', { value: this.value });
    }
  }

  _onKeydown(event) {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const options = this._options().filter((b) => !b.disabled);
    if (!options.length) return;
    event.preventDefault();
    const current = Math.max(0, options.findIndex(
      (b) => (b.getAttribute('value') ?? b.textContent.trim()) === this.value));
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % options.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    const btn = options[next];
    this._select(btn.getAttribute('value') ?? btn.textContent.trim(), btn);
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._internals?.setValidity) {
      try {
        if (this.required && this.value === '') {
          this._internals.setValidity({ valueMissing: true },
            'Please select an option.', this._options()[0]);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._group) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = esc(label);
    if (!label) this._group.setAttribute('aria-label',
      this.getAttribute('aria-label') || 'Options');
    else this._group.removeAttribute('aria-label');
    this._paint();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) {
    const target = this._options().find((b) => b.tabIndex === 0) || this._options()[0];
    target?.focus(options);
  }
}

define('aet-segmented-control', AetSegmentedControl);
