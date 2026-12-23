/**
 * <aet-divider></aet-divider>
 * <aet-divider label="ou"></aet-divider>
 * <aet-divider orientation="vertical"></aet-divider>
 * Sem label, é um separador decorativo (role="separator" só com label ou
 * orientação vertical, quando ele carrega estrutura).
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .divider {
    display: flex; align-items: center; gap: var(--aet-space-3);
    color: var(--aet-color-text-muted);
    font-family: var(--aet-font-display);
    font-size: var(--aet-size-xs); font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-type-label-tracking);
    text-transform: var(--aet-type-label-transform);
  }
  .line {
    flex: 1; border: none; margin: 0;
    border-top: var(--aet-border-width) solid var(--aet-color-border);
  }
  .label:empty { display: none; }
  :host([orientation="vertical"]) { display: inline-block; align-self: stretch; }
  :host([orientation="vertical"]) .divider {
    flex-direction: column; height: 100%; min-height: 1rem;
  }
  :host([orientation="vertical"]) .line {
    border-top: none;
    border-left: var(--aet-border-width) solid var(--aet-color-border);
    width: 0;
  }
  @media (forced-colors: active) {
    .line { border-color: CanvasText; }
  }
`;

export class AetDivider extends AetElement {
  static observedAttributes = ['label', 'orientation'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <div class="divider" part="divider">
        <hr class="line"><span class="label"></span><hr class="line">
      </div>`);
  }

  sync() {
    const box = this.$('.divider');
    if (!box) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').textContent = label;
    const vertical = this.getAttribute('orientation') === 'vertical';
    if (label || vertical) {
      box.removeAttribute('aria-hidden');
      box.setAttribute('role', 'separator');
      box.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
      if (label) box.setAttribute('aria-label', label);
      else box.removeAttribute('aria-label');
    } else {
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
      box.removeAttribute('aria-orientation');
      box.setAttribute('aria-hidden', 'true');
    }
  }
}

define('aet-divider', AetDivider);
