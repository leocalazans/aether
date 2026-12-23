/**
 * <aet-toggle-group label="Formatação" name="fmt" multiple value="bold,italic">
 *   <button value="bold" aria-label="Negrito">B</button>
 *   <button value="italic" aria-label="Itálico">I</button>
 * </aet-toggle-group>
 * Grupo de toggles (aria-pressed). Sem `multiple`, seleção única (clicar no
 * ativo desmarca). Roving tabindex com ←/→/Home/End; form-associated
 * (valor único ou lista separada por vírgula). Emite `aet-change`
 * { value, values } + input/change nativos.
 */
import { AetFormElement, define, esc, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label:empty { display: none; }
  .group {
    display: inline-flex;
    ${glassSurface('--aet-color-surface', '--aet-effect-surface-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    overflow: hidden;
  }
  ::slotted(button) {
    appearance: none; border: none; cursor: pointer;
    min-width: var(--aet-control-height-md); min-height: var(--aet-control-height-md);
    padding: var(--aet-space-2) var(--aet-space-3);
    background: transparent; color: var(--aet-color-text-muted);
    font: inherit; font-weight: var(--aet-weight-medium); white-space: nowrap;
    border-inline-end: var(--aet-border-width) solid var(--aet-color-border);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out);
  }
  ::slotted(button:last-child) { border-inline-end: none; }
  :host([size="sm"]) ::slotted(button) {
    min-width: var(--aet-control-height-sm); min-height: var(--aet-control-height-sm);
    font-size: var(--aet-size-sm);
  }
  ::slotted(button:hover:not(:disabled)) {
    color: var(--aet-color-text); background: var(--aet-color-accent-soft);
  }
  ::slotted(button[aria-pressed="true"]) {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    font-weight: var(--aet-weight-semibold);
  }
  ::slotted(button:disabled) { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  ::slotted(button:focus-visible) {
    outline: 2px solid var(--aet-color-focus); outline-offset: -2px;
  }
  @media (forced-colors: active) {
    .group { border-color: CanvasText; }
    ::slotted(button[aria-pressed="true"]) { background: Highlight; color: HighlightText; }
  }
`;

export class AetToggleGroup extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'multiple', 'size', 'disabled'];
  constructor() { super(styles); this._values = null; }

  get multiple() { return this.hasAttribute('multiple'); }
  get values() {
    if (this._values) return [...this._values];
    const raw = this.getAttribute('value') || '';
    return raw ? raw.split(',').map((v) => v.trim()).filter(Boolean) : [];
  }
  set values(list) {
    this._values = [...(list || [])].map(String);
    this._paint(); this._publish();
  }
  get value() { return this.values.join(','); }
  set value(v) { this.values = v ? String(v).split(',') : []; }

  _options() { return [...this.querySelectorAll(':scope > button')]; }
  _optionValue(btn) { return btn.getAttribute('value') ?? btn.textContent.trim(); }

  render() {
    const id = nextId('aet-toggle-group');
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="group" part="group" role="group" aria-labelledby="${id}-label">
          <slot></slot>
        </div>
      </div>`);
    this._group = this.$('.group');
    this.$('slot').addEventListener('slotchange', () => this._paint());
    this.addEventListener('click', (event) => {
      const btn = event.target.closest?.('button');
      if (btn && btn.parentElement === this && !btn.disabled) this._toggle(btn);
    });
    this.addEventListener('keydown', (event) => this._onKeydown(event));
  }

  _paint() {
    const options = this._options();
    const blocked = this.disabled || Boolean(this._formDisabled);
    const active = new Set(this.values);
    options.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(active.has(this._optionValue(btn))));
      if (blocked && !btn.disabled) { btn.disabled = true; btn.dataset.aetHostDisabled = '1'; }
      else if (!blocked && btn.dataset.aetHostDisabled) {
        btn.disabled = false; delete btn.dataset.aetHostDisabled;
      }
      btn.tabIndex = i === 0 && !btn.disabled ? 0 : -1;
    });
    if (options.length && options[0].disabled) {
      const first = options.find((b) => !b.disabled);
      if (first) first.tabIndex = 0;
    }
  }

  _toggle(btn) {
    if (this.disabled || this._formDisabled) return;
    const v = this._optionValue(btn);
    let next;
    if (this.multiple) {
      next = this.values.includes(v)
        ? this.values.filter((x) => x !== v) : [...this.values, v];
    } else {
      next = this.values.includes(v) ? [] : [v];
    }
    this.values = next;
    this._setRoving(btn);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: this.value, values: this.values });
  }

  _setRoving(btn) {
    for (const option of this._options()) option.tabIndex = option === btn ? 0 : -1;
  }

  _onKeydown(event) {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const options = this._options().filter((b) => !b.disabled);
    if (!options.length) return;
    event.preventDefault();
    const currentEl = event.target.closest?.('button') || document.activeElement;
    const current = Math.max(0, options.indexOf(currentEl));
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % options.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    this._setRoving(options[next]);
    options[next].focus();
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
  }

  sync() {
    if (!this._group) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = esc(label);
    if (!label) this._group.setAttribute('aria-label',
      this.getAttribute('aria-label') || 'Toggle group');
    else this._group.removeAttribute('aria-label');
    this._paint();
    this._publish();
  }

  _resetToAttribute() { this._values = null; this._paint(); this._publish(); }
  focus(options) {
    const target = this._options().find((b) => b.tabIndex === 0) || this._options()[0];
    target?.focus(options);
  }
}

define('aet-toggle-group', AetToggleGroup);
