/**
 * <aet-badge variant="neutral|accent|success|warning|danger|info" dot>
 *   Ativo
 * </aet-badge>
 * O significado vai no texto — a cor é só reforço (nunca o único sinal).
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .badge {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    padding: var(--aet-space-1) var(--aet-space-2);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm);
    background: var(--aet-color-surface-raised);
    box-shadow: var(--aet-shadow-sm);
    color: var(--aet-color-text);
    font-family: var(--aet-font-display);
    font-size: var(--aet-size-xs); font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-type-label-tracking);
    text-transform: var(--aet-type-label-transform);
    line-height: var(--aet-leading-tight); white-space: nowrap;
  }
  .dot {
    display: none; width: 0.5rem; height: 0.5rem; flex: none;
    border-radius: var(--aet-radius-sm); background: currentColor;
  }
  :host([dot]) .dot { display: inline-block; }
  :host([variant="accent"]) .badge {
    background: var(--aet-color-accent-soft); color: var(--aet-color-accent);
    border-color: var(--aet-color-accent);
  }
  :host([variant="success"]) .badge {
    background: var(--aet-color-success-soft); color: var(--aet-color-success);
    border-color: var(--aet-color-success);
  }
  :host([variant="warning"]) .badge {
    background: var(--aet-color-warning-soft); color: var(--aet-color-warning);
    border-color: var(--aet-color-warning);
  }
  :host([variant="danger"]) .badge {
    background: var(--aet-color-danger-soft); color: var(--aet-color-danger);
    border-color: var(--aet-color-danger);
  }
  :host([variant="info"]) .badge {
    background: var(--aet-color-info-soft); color: var(--aet-color-info);
    border-color: var(--aet-color-info);
  }
  @media (forced-colors: active) {
    .badge { border-color: CanvasText; }
  }
`;

export class AetBadge extends AetElement {
  static observedAttributes = ['variant', 'dot'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <span class="badge" part="badge">
        <span class="dot" aria-hidden="true"></span><slot></slot>
      </span>`);
  }
}

define('aet-badge', AetBadge);
