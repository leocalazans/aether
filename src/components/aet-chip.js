/**
 * <aet-chip variant="neutral|accent|success|warning|danger|info"
 *           selected disabled removable value="abs">ABS</aet-chip>
 * Chip interativo (filtro/opção): é um botão toggle — clique alterna
 * `selected` (aria-pressed) e emite `aet-change` { value, selected }.
 * `removable` adiciona botão × separado que emite `aet-remove` cancelável.
 * Ícone opcional no slot "icon".
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .wrap { display: inline-flex; align-items: center; gap: var(--aet-space-1); }
  .chip {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-3);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')} color: var(--aet-color-text);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
    line-height: var(--aet-leading-tight); white-space: nowrap;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out);
  }
  button.chip { cursor: pointer; }
  button.chip:hover:not(:disabled) { border-color: var(--aet-color-accent); }
  :host([selected]) .chip {
    ${glassSurface('--aet-color-accent', '--aet-effect-accent-opacity')} color: var(--aet-color-on-accent);
    border-color: var(--aet-color-accent);
  }
  :host([variant="success"][selected]) .chip {
    background: var(--aet-color-success); color: var(--aet-color-on-success);
    border-color: var(--aet-color-success);
  }
  :host([variant="warning"][selected]) .chip {
    background: var(--aet-color-warning); color: var(--aet-color-on-warning);
    border-color: var(--aet-color-warning);
  }
  :host([variant="danger"][selected]) .chip {
    background: var(--aet-color-danger); color: var(--aet-color-on-danger);
    border-color: var(--aet-color-danger);
  }
  :host([variant="info"][selected]) .chip {
    background: var(--aet-color-info); color: var(--aet-color-on-info);
    border-color: var(--aet-color-info);
  }
  .check { display: none; font-weight: var(--aet-weight-bold); }
  :host([selected]) .check { display: inline; }
  .remove {
    display: none; align-items: center; justify-content: center;
    width: 1.25rem; height: 1.25rem; padding: 0;
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: inherit; cursor: pointer; line-height: 1;
  }
  :host([removable]) .remove { display: inline-flex; }
  .remove:hover:not(:disabled) { background: var(--aet-color-accent-soft); }
  :host([selected]) .remove:hover:not(:disabled) { background: var(--aet-color-accent-hover); }
  .chip:disabled, .remove:disabled {
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  @media (forced-colors: active) {
    .chip { border-color: ButtonText; }
    :host([selected]) .chip { background: Highlight; color: HighlightText; }
  }
`;

export class AetChip extends AetElement {
  static observedAttributes = ['variant', 'selected', 'disabled', 'removable', 'value', 'remove-label'];
  constructor() { super(styles); }

  get selected() { return this.hasAttribute('selected'); }
  set selected(v) { this.toggleAttribute('selected', Boolean(v)); }
  get value() { return this.getAttribute('value') ?? this.textContent.trim(); }
  set value(v) { this.setAttribute('value', v); }

  render() {
    this._appendHtml(`
      <span class="wrap">
        <button class="chip" part="chip" type="button" aria-pressed="false">
          <span class="check" aria-hidden="true">✓</span>
          <slot name="icon"></slot><slot></slot>
        </button>
        <button class="remove" part="remove" type="button">
          <span aria-hidden="true">×</span>
        </button>
      </span>`);
    this._btn = this.$('.chip');
    this._remove = this.$('.remove');
    this._btn.addEventListener('click', () => {
      if (this.disabled) return;
      this.selected = !this.selected;
      this._emit('aet-change', { value: this.value, selected: this.selected });
    });
    this._remove.addEventListener('click', () => {
      if (this.disabled) return;
      if (this._emit('aet-remove', { value: this.value })) this.remove();
    });
  }

  sync() {
    if (!this._btn) return;
    this._btn.disabled = this.disabled;
    this._btn.setAttribute('aria-pressed', String(this.selected));
    this._remove.disabled = this.disabled;
    this._remove.hidden = !this.hasAttribute('removable');
    const base = this.getAttribute('remove-label') || 'Remove';
    this._remove.setAttribute('aria-label', `${base}: ${this.textContent.trim()}`);
  }

  focus(options) { this._btn?.focus(options); }
}

define('aet-chip', AetChip);
