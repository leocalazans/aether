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
import { AetFormElement, define, glassSurface, stateLayer } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  button {
    display: inline-flex; align-items: center; justify-content: center;
    gap: var(--aet-space-2);
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-md);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-button-weight);
    letter-spacing: var(--aet-type-button-tracking);
    text-transform: var(--aet-type-button-transform);
    line-height: var(--aet-leading-tight);
    cursor: pointer; user-select: none; white-space: nowrap;
    box-shadow: var(--aet-shadow-sm);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  /* Press é assinatura: o bloco do Fun afunda na sombra dura que colapsa,
     o vidro comprime (scale), o MDL só escurece o state layer, o Minimal
     não se move. Quem decide são os tokens de motion/shadow. */
  button:hover:not(:disabled) {
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
    box-shadow: var(--aet-shadow-hover);
  }
  button:active:not(:disabled) {
    transform: translate(var(--aet-motion-press-x), var(--aet-motion-press-y))
      scale(var(--aet-motion-press-scale));
    box-shadow: var(--aet-shadow-pressed);
  }
  :host([size="sm"]) button {
    min-height: var(--aet-control-height-sm);
    font-size: var(--aet-size-sm); border-radius: var(--aet-radius-sm);
  }
  :host([size="lg"]) button {
    min-height: var(--aet-control-height-lg);
    font-size: var(--aet-size-lg); border-radius: var(--aet-radius-lg);
  }
  /* primary (padrão): acento como material da linguagem — no Glass é
     vidro colorido translúcido com sheen especular (accent-opacity +
     highlight; Aero bem mais transparente e azul que o Liquid mint),
     nas demais accent-opacity=1/highlight=0 e degrada para sólido. */
  button {
    ${glassSurface('--aet-color-accent', '--aet-effect-accent-opacity')}
    color: var(--aet-color-on-accent);
    border-color: var(--aet-color-button-border);
  }
  button:hover:not(:disabled) {
    ${glassSurface('--aet-color-accent-hover', '--aet-effect-accent-opacity',
      '--aet-effect-highlight-hover-opacity')}
  }
  button:active:not(:disabled) {
    ${glassSurface('--aet-color-accent-active', '--aet-effect-accent-opacity',
      '--aet-effect-highlight-hover-opacity')}
  }
  /* secondary: superfície material (vidro translúcido no Glass, bloco no
     Fun, tonal no MDL, fio no Minimal) */
  :host([variant="secondary"]) button {
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    color: var(--aet-color-text);
    border-color: var(--aet-color-border-strong);
  }
  :host([variant="secondary"]) button:hover:not(:disabled) {
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity',
      '--aet-effect-highlight-hover-opacity')}
    border-color: var(--aet-color-accent); color: var(--aet-color-accent);
  }
  :host([variant="secondary"]) button:active:not(:disabled) {
    background-image: ${stateLayer('--aet-color-state-pressed')};
  }
  :host([variant="ghost"]) button {
    background: transparent; color: var(--aet-color-accent);
    border-color: transparent; box-shadow: none;
  }
  /* Ghost: accent sobre accent-soft é o par provado AA — sem state layer
     por cima (o véu derrubaria o contraste em vários modos). */
  :host([variant="ghost"]) button:hover:not(:disabled) {
    background: var(--aet-color-accent-soft);
    box-shadow: none; transform: none;
  }
  :host([variant="ghost"]) button:active:not(:disabled) {
    background: var(--aet-color-accent-soft);
    box-shadow: none;
  }
  /* danger fica sólido: diluir o vermelho derruba o AA do on-danger no
     vidro escuro — perigo não se dilui. */
  :host([variant="danger"]) button {
    background: var(--aet-color-danger); color: var(--aet-color-on-danger);
    border-color: var(--aet-color-button-border);
  }
  :host([variant="danger"]) button:hover:not(:disabled) {
    background-color: var(--aet-color-danger);
    background-image: ${stateLayer('--aet-color-state-hover')};
  }
  button:disabled {
    background: var(--aet-color-disabled-bg);
    background-image: none;
    color: var(--aet-color-disabled-text);
    border-color: transparent; box-shadow: none;
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
    transform: none;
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
    button { border-color: ButtonText; forced-color-adjust: none; box-shadow: none; }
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
