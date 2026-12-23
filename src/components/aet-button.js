/**
 * <aet-button variant="primary|secondary|ghost|danger" size="sm|md|lg"
 *             type="button|submit|reset" disabled loading>
 *   Rótulo
 * </aet-button>
 *
 * - `loading`: spinner + aria-busy, bloqueia clique e submit.
 * - `type=submit|reset` integra com <form> via ElementInternals
 *   (formAssociated); sem suporte, degrada para botão comum.
 */
import { AetFormElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  button {
    display: inline-flex; align-items: center; justify-content: center;
    gap: var(--aet-space-2);
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-md);
    font-weight: var(--aet-weight-semibold);
    line-height: var(--aet-leading-tight);
    cursor: pointer; user-select: none; white-space: nowrap;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  button:active:not(:disabled) { transform: translateY(1px); }
  :host([size="sm"]) button {
    min-height: var(--aet-control-height-sm);
    font-size: var(--aet-size-sm); border-radius: var(--aet-radius-sm);
  }
  :host([size="lg"]) button {
    min-height: var(--aet-control-height-lg);
    font-size: var(--aet-size-lg); border-radius: var(--aet-radius-lg);
  }
  /* primary (padrão) */
  button { background: var(--aet-color-accent); color: var(--aet-color-on-accent); }
  button:hover:not(:disabled) { background: var(--aet-color-accent-hover); }
  button:active:not(:disabled) { background: var(--aet-color-accent-active); }
  :host([variant="secondary"]) button {
    background: var(--aet-color-surface-raised);
    color: var(--aet-color-text);
    border-color: var(--aet-color-border-strong);
    box-shadow: var(--aet-shadow-sm);
  }
  :host([variant="secondary"]) button:hover:not(:disabled) {
    border-color: var(--aet-color-accent); color: var(--aet-color-accent);
  }
  :host([variant="ghost"]) button {
    background: transparent; color: var(--aet-color-accent);
  }
  :host([variant="ghost"]) button:hover:not(:disabled) {
    background: var(--aet-color-accent-soft);
  }
  :host([variant="danger"]) button {
    background: var(--aet-color-danger); color: var(--aet-color-on-danger);
  }
  :host([variant="danger"]) button:hover:not(:disabled) {
    background: var(--aet-color-danger);
    box-shadow: var(--aet-shadow-md);
  }
  button:disabled {
    background: var(--aet-color-disabled-bg);
    color: var(--aet-color-disabled-text);
    border-color: transparent; box-shadow: none;
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .spinner {
    display: none; flex: none;
    width: 1em; height: 1em; border-radius: var(--aet-radius-pill);
    border: 2px solid currentColor; border-top-color: transparent;
    animation: aet-spin var(--aet-duration-slow) linear infinite;
  }
  :host([loading]) .spinner { display: inline-block; }
  @keyframes aet-spin { to { transform: rotate(360deg); } }
  @media (forced-colors: active) {
    button { border-color: ButtonText; forced-color-adjust: none; }
    button:disabled { color: GrayText; border-color: GrayText; }
  }
`;

export class AetButton extends AetFormElement {
  static observedAttributes = ['disabled', 'loading', 'type', 'variant', 'size'];

  constructor() { super(styles); }

  get loading() { return this.hasAttribute('loading'); }
  set loading(value) { this.toggleAttribute('loading', Boolean(value)); }

  get type() { return this.getAttribute('type') || 'button'; }
  set type(value) { this.setAttribute('type', value); }

  get value() { return this.getAttribute('value') ?? ''; }
  set value(value) { this.setAttribute('value', value); }

  render() {
    this._appendHtml(`
      <button part="button" type="button">
        <span class="spinner" aria-hidden="true"></span>
        <slot></slot>
      </button>`);
    this._btn = this.$('button');
    this._btn.addEventListener('click', (event) => {
      if (this.disabled || this.loading || this._formDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const form = this._internals?.form;
      if (!form) return;
      if (this.type === 'submit') {
        // requestSubmit dispara validação + evento submit como um botão nativo.
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.submit?.();
      } else if (this.type === 'reset') {
        form.reset?.();
      }
    });
  }

  sync() {
    if (!this._btn) return;
    const blocked = this.disabled || this.loading || Boolean(this._formDisabled);
    this._btn.disabled = blocked;
    this._btn.setAttribute('aria-disabled', String(blocked));
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
    this._setFormValue(this.value);
  }

  /** Foco vai para o botão interno (host não é focável por si). */
  focus(options) { this._btn?.focus(options); }
  blur() { this._btn?.blur(); }
  click() { if (!this.disabled && !this.loading) this._btn?.click(); }
}

define('aet-button', AetButton);
