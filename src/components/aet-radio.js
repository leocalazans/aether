/**
 * Grupo por `name` (mesmo form/documento):
 * <aet-radio name="plano" value="basico" label="Básico" checked></aet-radio>
 * <aet-radio name="plano" value="pro" label="Pro"></aet-radio>
 *
 * - Marcar um desmarca os outros do grupo; só o marcado envia valor ao form.
 * - Teclado: setas (↑↓←→) movem foco+seleção dentro do grupo, Home/End vão
 *   ao primeiro/último — como o radio nativo. Tab entra no grupo pelo
 *   marcado (ou pelo primeiro, se nenhum marcado).
 * - Agrupe com <fieldset><legend> no light DOM para o rótulo do grupo.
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
    flex: none; margin: 0; cursor: inherit;
    width: 1.25rem; height: 1.25rem; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-input-bg);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    box-shadow: var(--aet-shadow-sm);
    display: inline-grid; place-content: center;
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .row:active input:not(:disabled) {
    transform: translate(var(--aet-motion-press-x), var(--aet-motion-press-y))
      scale(var(--aet-motion-press-scale));
    box-shadow: var(--aet-shadow-pressed);
  }
  input::before {
    content: ""; width: 0.625rem; height: 0.625rem;
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent);
    transform: scale(0);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  input:checked { border-color: var(--aet-color-accent); }
  input:checked::before { transform: scale(1); }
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
    input::before { background: Highlight; }
  }
`;

export class AetRadio extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'checked', 'disabled', 'required'];

  constructor() { super(styles); }

  get checked() { return this._input?.checked ?? this.hasAttribute('checked'); }
  set checked(value) {
    const on = Boolean(value);
    if (on) this._uncheckSiblings();
    this.toggleAttribute('checked', on);
    if (this._input) this._input.checked = on;
    this._publish();
    this._syncTabStops();
  }

  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(value) { this.setAttribute('value', value); }

  /** Radios do mesmo grupo: mesmo name, mesmo form (ou mesmo documento). */
  _group() {
    if (!this.name) return [this];
    const root = this.getRootNode?.() ?? document;
    const scope = root.querySelectorAll ? root : document;
    return [...scope.querySelectorAll('aet-radio')]
      .filter((el) => el.name === this.name && el.form === this.form);
  }

  _uncheckSiblings() {
    for (const peer of this._group()) {
      if (peer !== this && peer.checked) {
        peer.removeAttribute('checked');
        if (peer._input) peer._input.checked = false;
        peer._publish();
      }
    }
  }

  /** Roving tabindex: só um radio do grupo é alcançável por Tab. */
  _syncTabStops() {
    const group = this._group().filter((el) => !el.disabled);
    const tabbable = group.find((el) => el.checked) ?? group[0];
    for (const peer of this._group()) {
      if (peer._input) peer._input.tabIndex = peer === tabbable ? 0 : -1;
    }
  }

  render() {
    this._appendHtml(toggleTemplate(this, 'radio'));
    this._input = this.$('input');
    const onEvent = () => {
      if (this._input.checked) {
        this._uncheckSiblings();
        if (!this.hasAttribute('checked')) this.setAttribute('checked', '');
      }
      this._publish();
      this._syncTabStops();
    };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', onEvent);
    this._input.addEventListener('keydown', (event) => this._onKeydown(event));
  }

  _onKeydown(event) {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const group = this._group().filter((el) => !el.disabled);
    if (group.length < 2) return;
    event.preventDefault();
    const index = group.indexOf(this);
    let next;
    if (event.key === 'Home') next = group[0];
    else if (event.key === 'End') next = group[group.length - 1];
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = group[(index + 1) % group.length];
    } else {
      next = group[(index - 1 + group.length) % group.length];
    }
    next.checked = true;
    next.focus();
    next._emit('change', { value: next.value });
    next._emit('input', { value: next.value });
  }

  _publish() {
    this._setFormValue(this.checked ? this.value : null);
    if (this._input) this._mirrorValidity(this._input);
  }

  sync() {
    if (!this._input) return;
    if (this._initialChecked === undefined) this._initialChecked = this.hasAttribute('checked');
    const input = this._input;
    input.name = this.name;
    input.value = this.value;
    input.required = this.required;
    input.disabled = this.disabled || Boolean(this._formDisabled);
    if (this.hasAttribute('checked') && !input.checked) {
      this._uncheckSiblings();
      input.checked = true;
    } else if (!this.hasAttribute('checked') && input.checked) {
      input.checked = false;
    }
    syncToggleLabel(this);
    this._publish();
    this._syncTabStops();
  }

  _resetToAttribute() { this.checked = this._initialChecked ?? this.hasAttribute('checked'); }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
}

define('aet-radio', AetRadio);
