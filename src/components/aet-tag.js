/**
 * <aet-tag variant="neutral|accent|success|warning|danger|info" removable
 *          value="freio">Freio</aet-tag>
 * Rótulo de classificação (categoria/filtro aplicado). `removable` mostra o
 * botão de remover (aria-label inclui o texto) e emite `aet-remove`
 * cancelável — preventDefault() mantém a tag; sem cancelar, ela se remove.
 * Para ação selecionável use aet-chip; para status, aet-badge.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .tag {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    padding: var(--aet-space-1) var(--aet-space-2);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
    line-height: var(--aet-leading-tight); white-space: nowrap;
  }
  :host([variant="accent"]) .tag {
    background: var(--aet-color-accent-soft); color: var(--aet-color-accent);
    border-color: var(--aet-color-accent);
  }
  :host([variant="success"]) .tag {
    background: var(--aet-color-success-soft); color: var(--aet-color-success);
    border-color: var(--aet-color-success);
  }
  :host([variant="warning"]) .tag {
    background: var(--aet-color-warning-soft); color: var(--aet-color-warning);
    border-color: var(--aet-color-warning);
  }
  :host([variant="danger"]) .tag {
    background: var(--aet-color-danger-soft); color: var(--aet-color-danger);
    border-color: var(--aet-color-danger);
  }
  :host([variant="info"]) .tag {
    background: var(--aet-color-info-soft); color: var(--aet-color-info);
    border-color: var(--aet-color-info);
  }
  .remove {
    display: none; align-items: center; justify-content: center;
    width: 1.25rem; height: 1.25rem; padding: 0; margin-inline-end: calc(var(--aet-space-1) * -1);
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: inherit; cursor: pointer;
    font-size: var(--aet-size-sm); line-height: 1;
  }
  :host([removable]) .remove { display: inline-flex; }
  .remove:hover { background: var(--aet-color-accent-soft); }
  :host([disabled]) .tag { opacity: var(--aet-opacity-disabled); }
  :host([disabled]) .remove { cursor: not-allowed; }
  @media (forced-colors: active) { .tag { border-color: CanvasText; } }
`;

export class AetTag extends AetElement {
  static observedAttributes = ['variant', 'removable', 'disabled', 'value', 'remove-label'];
  constructor() { super(styles); }

  get value() { return this.getAttribute('value') ?? this.textContent.trim(); }
  set value(v) { this.setAttribute('value', v); }

  render() {
    this._appendHtml(`
      <span class="tag" part="tag">
        <slot></slot>
        <button class="remove" part="remove" type="button">
          <span aria-hidden="true">×</span>
        </button>
      </span>`);
    this._remove = this.$('.remove');
    this._remove.addEventListener('click', () => {
      if (this.disabled) return;
      const proceed = this._emit('aet-remove', { value: this.value });
      if (proceed) this.remove();
    });
  }

  sync() {
    if (!this._remove) return;
    this._remove.disabled = this.disabled;
    const base = this.getAttribute('remove-label') || 'Remove';
    this._remove.setAttribute('aria-label', `${base}: ${this.textContent.trim()}`);
    this._remove.hidden = !this.hasAttribute('removable');
  }
}

define('aet-tag', AetTag);
