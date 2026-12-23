/**
 * <aet-spinner label="Carregando" size="sm|md|lg"
 *              variant="accent|neutral|success|warning|danger"></aet-spinner>
 * Indicador de carregamento indeterminado: role="status" + aria-label
 * (o texto é o que o leitor de tela anuncia; o giro é decorativo).
 * Com reduced-motion a animação para (base) e o status continua anunciado.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; line-height: 0; }
  .spinner {
    display: inline-block; width: 1.5rem; height: 1.5rem;
    border-radius: var(--aet-radius-pill);
    border: 3px solid var(--aet-color-accent-soft);
    border-top-color: var(--aet-color-accent);
    animation: aet-spin var(--aet-duration-slow) linear infinite;
  }
  :host([size="sm"]) .spinner { width: 1rem; height: 1rem; border-width: 2px; }
  :host([size="lg"]) .spinner { width: 2.5rem; height: 2.5rem; border-width: 4px; }
  :host([variant="neutral"]) .spinner {
    border-color: var(--aet-color-border); border-top-color: var(--aet-color-text-muted);
  }
  :host([variant="success"]) .spinner {
    border-color: var(--aet-color-success-soft); border-top-color: var(--aet-color-success);
  }
  :host([variant="warning"]) .spinner {
    border-color: var(--aet-color-warning-soft); border-top-color: var(--aet-color-warning);
  }
  :host([variant="danger"]) .spinner {
    border-color: var(--aet-color-danger-soft); border-top-color: var(--aet-color-danger);
  }
  @keyframes aet-spin { to { transform: rotate(360deg); } }
  @media (forced-colors: active) {
    .spinner { border-color: CanvasText; border-top-color: Highlight; }
  }
`;

export class AetSpinner extends AetElement {
  static observedAttributes = ['label', 'size', 'variant'];
  constructor() { super(styles); }

  get label() { return this.getAttribute('label') || 'Loading'; }
  set label(value) { this.setAttribute('label', value); }

  render() {
    this._appendHtml('<span class="spinner" part="spinner" aria-hidden="true"></span>');
  }

  sync() {
    this.setAttribute('role', 'status');
    this.setAttribute('aria-label', this.label);
  }
}

define('aet-spinner', AetSpinner);
