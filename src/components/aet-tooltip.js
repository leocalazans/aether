/**
 * <aet-tooltip text="Salvar ordem (Ctrl+S)" placement="top|bottom">
 *   <aet-button>Salvar</aet-button>
 * </aet-tooltip>
 *
 * Aparece em hover E foco (focusin), some em mouseleave/focusout/Esc.
 * role="tooltip" ligado ao gatilho via aria-describedby (preserva um
 * aria-describedby que o gatilho já tenha). Não ponha conteúdo interativo
 * dentro da dica — tooltip é só texto complementar, nunca essencial.
 */
import { AetElement, define, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { position: relative; display: inline-block; }
  .tip {
    position: absolute; left: 50%; z-index: var(--aet-z-dropdown);
    transform: translate(-50%, var(--aet-space-1));
    bottom: calc(100% + var(--aet-space-2));
    max-width: 16rem; width: max-content;
    padding: var(--aet-space-1) var(--aet-space-2);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-md);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    font-size: var(--aet-size-sm); line-height: var(--aet-leading-tight);
    opacity: 0; visibility: hidden; pointer-events: none;
    transition: opacity var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-out),
      visibility var(--aet-duration-fast);
  }
  :host([placement="bottom"]) .tip {
    bottom: auto; top: calc(100% + var(--aet-space-2));
    transform: translate(-50%, calc(var(--aet-space-1) * -1));
  }
  :host([data-open]) .tip {
    opacity: 1; visibility: visible;
    transform: translate(-50%, 0);
  }
  @media (forced-colors: active) {
    .tip { border-color: CanvasText; }
  }
`;

export class AetTooltip extends AetElement {
  static observedAttributes = ['text', 'placement'];
  constructor() { super(styles); this._tipId = nextId('aet-tooltip'); }

  render() {
    this._appendHtml(`
      <slot></slot>
      <span class="tip" part="tooltip" role="tooltip" id="${this._tipId}"></span>`);
    const show = () => this.show();
    const hide = () => this.hide();
    this.addEventListener('mouseenter', show);
    this.addEventListener('mouseleave', hide);
    this.addEventListener('focusin', show);
    this.addEventListener('focusout', hide);
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.hide();
    });
    this.$('slot').addEventListener('slotchange', () => this._wireTrigger());
    this._wireTrigger();
  }

  _wireTrigger() {
    const trigger = this.firstElementChild;
    if (!trigger) return;
    const existing = (trigger.getAttribute('aria-describedby') || '')
      .split(/\s+/).filter(Boolean);
    if (!existing.includes(this._tipId)) {
      trigger.setAttribute('aria-describedby', [...existing, this._tipId].join(' '));
    }
  }

  sync() {
    const tip = this.$('.tip');
    if (tip) tip.textContent = this.getAttribute('text') || '';
  }

  show() { if (this.getAttribute('text')) this.setAttribute('data-open', ''); }
  hide() { this.removeAttribute('data-open'); }
  get open() { return this.hasAttribute('data-open'); }
}

define('aet-tooltip', AetTooltip);
