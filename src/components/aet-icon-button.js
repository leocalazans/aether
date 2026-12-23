/**
 * <aet-icon-button label="Fechar" variant="primary|secondary|ghost|danger"
 *                  size="sm|md|lg" disabled loading pressed>✕</aet-icon-button>
 * Botão só de ícone: `label` é obrigatório (vira o aria-label — ícone sozinho
 * não tem nome acessível). `pressed` presente vira toggle (aria-pressed).
 * `loading` mostra spinner e bloqueia. Form-associated como aet-button
 * (type="submit|reset" funciona).
 */
import { AetFormElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  button {
    display: inline-flex; align-items: center; justify-content: center;
    width: var(--aet-control-height-md); height: var(--aet-control-height-md);
    padding: 0; cursor: pointer; user-select: none;
    border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    font-size: var(--aet-size-lg); line-height: 1;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  button:active:not(:disabled) { transform: translateY(1px); }
  :host([size="sm"]) button {
    width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    font-size: var(--aet-size-md); border-radius: var(--aet-radius-sm);
  }
  :host([size="lg"]) button {
    width: var(--aet-control-height-lg); height: var(--aet-control-height-lg);
    font-size: var(--aet-size-xl); border-radius: var(--aet-radius-lg);
  }
  button:hover:not(:disabled) { background: var(--aet-color-accent-hover); }
  :host([variant="secondary"]) button {
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    border-color: var(--aet-color-border-strong); box-shadow: var(--aet-shadow-sm);
  }
  :host([variant="secondary"]) button:hover:not(:disabled) {
    border-color: var(--aet-color-accent); color: var(--aet-color-accent);
  }
  :host([variant="ghost"]) button { background: transparent; color: var(--aet-color-accent); }
  :host([variant="ghost"]) button:hover:not(:disabled) { background: var(--aet-color-accent-soft); }
  :host([variant="danger"]) button {
    background: var(--aet-color-danger); color: var(--aet-color-on-danger);
  }
  button[aria-pressed="true"] {
    background: var(--aet-color-accent-soft); color: var(--aet-color-accent);
    border-color: var(--aet-color-accent);
  }
  button:disabled {
    background: var(--aet-color-disabled-bg); color: var(--aet-color-disabled-text);
    border-color: transparent; box-shadow: none;
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .spinner {
    display: none; width: 1em; height: 1em; flex: none;
    border-radius: var(--aet-radius-pill);
    border: 2px solid currentColor; border-top-color: transparent;
    animation: aet-spin var(--aet-duration-slow) linear infinite;
  }
  :host([loading]) .spinner { display: inline-block; }
  :host([loading]) .icon { display: none; }
  @keyframes aet-spin { to { transform: rotate(360deg); } }
  @media (forced-colors: active) {
    button { border-color: ButtonText; }
    button:disabled { color: GrayText; border-color: GrayText; }
    button[aria-pressed="true"] { background: Highlight; color: HighlightText; }
  }
`;

export class AetIconButton extends AetFormElement {
  static observedAttributes = ['label', 'variant', 'size', 'disabled', 'loading', 'pressed', 'type'];

  constructor() { super(styles); }

  get label() { return this.getAttribute('label') || ''; }
  set label(value) { this.setAttribute('label', value); }
  get loading() { return this.hasAttribute('loading'); }
  set loading(value) { this.toggleAttribute('loading', Boolean(value)); }
  get pressed() { return this.hasAttribute('pressed') && this.getAttribute('pressed') !== 'false'; }
  set pressed(value) { this.setAttribute('pressed', String(Boolean(value))); }
  get type() { return this.getAttribute('type') || 'button'; }
  set type(value) { this.setAttribute('type', value); }
  get value() { return this.getAttribute('value') ?? ''; }
  set value(value) { this.setAttribute('value', value); }

  render() {
    this._appendHtml(`
      <button part="button" type="button">
        <span class="spinner" aria-hidden="true"></span>
        <span class="icon" aria-hidden="true"><slot></slot></span>
      </button>`);
    this._btn = this.$('button');
    this._btn.addEventListener('click', (event) => {
      if (this.disabled || this.loading || this._formDisabled) {
        event.preventDefault(); event.stopPropagation(); return;
      }
      // Toggle: só alterna se o atributo pressed já existe (opt-in).
      if (this.hasAttribute('pressed')) {
        this.setAttribute('pressed', String(!this.pressed));
        this._emit('aet-change', { pressed: this.pressed });
      }
      const form = this._internals?.form;
      if (!form) return;
      if (this.type === 'submit') {
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.submit?.();
      } else if (this.type === 'reset') form.reset?.();
    });
  }

  sync() {
    if (!this._btn) return;
    const blocked = this.disabled || this.loading || Boolean(this._formDisabled);
    this._btn.disabled = blocked;
    const label = this.label || this.getAttribute('aria-label') || '';
    if (label) this._btn.setAttribute('aria-label', label);
    else this._btn.removeAttribute('aria-label');
    if (this.hasAttribute('pressed')) {
      this._btn.setAttribute('aria-pressed', String(this.pressed));
    } else this._btn.removeAttribute('aria-pressed');
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
    this._setFormValue(this.value);
  }

  focus(options) { this._btn?.focus(options); }
  blur() { this._btn?.blur(); }
  click() { if (!this.disabled && !this.loading) this._btn?.click(); }
}

define('aet-icon-button', AetIconButton);
