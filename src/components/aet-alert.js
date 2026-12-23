/**
 * <aet-alert variant="info|success|warning|danger" title="..." dismissible>
 *   Mensagem…
 * </aet-alert>
 * Ícone + título/texto sempre (nunca só cor). `danger` usa role="alert",
 * os demais role="status". Fechar emite `aet-close` (cancelável: se o
 * listener chamar preventDefault, o alerta não some).
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

const ICONS = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5"/>',
  warning: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4"/><path d="M12 17.5h.01"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
};
const CLOSE = '<path d="m6 6 12 12M18 6 6 18"/>';

function svg(paths, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const styles = /* css */ `
  :host { display: block; }
  .alert {
    ${glassSurface('--aet-color-info-soft')}
    display: flex; gap: var(--aet-space-3); align-items: flex-start;
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    border: var(--aet-border-width) solid var(--aet-color-info);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-sm);
    color: var(--aet-color-text);
  }
  .icon { flex: none; display: inline-flex; color: var(--aet-color-info); }
  :host([variant="success"]) .alert {
    border-color: var(--aet-color-success);
    ${glassSurface('--aet-color-success-soft')}
  }
  :host([variant="success"]) .icon { color: var(--aet-color-success); }
  :host([variant="warning"]) .alert {
    border-color: var(--aet-color-warning);
    ${glassSurface('--aet-color-warning-soft')}
  }
  :host([variant="warning"]) .icon { color: var(--aet-color-warning); }
  :host([variant="danger"]) .alert {
    border-color: var(--aet-color-danger);
    ${glassSurface('--aet-color-danger-soft')}
  }
  :host([variant="danger"]) .icon { color: var(--aet-color-danger); }
  .content { flex: 1; min-width: 0; }
  .title {
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight); margin-bottom: var(--aet-space-1);
  }
  .title:empty { display: none; }
  .close {
    flex: none; display: none; align-items: center; justify-content: center;
    width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    padding: 0; border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: var(--aet-color-text-muted); cursor: pointer;
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .close:hover {
    color: var(--aet-color-text);
    background: var(--aet-color-state-hover);
  }
  :host([dismissible]) .close { display: inline-flex; }
  @media (forced-colors: active) {
    .alert { border-color: CanvasText; }
    .icon { color: CanvasText; }
  }
`;

export class AetAlert extends AetElement {
  static observedAttributes = ['variant', 'title', 'dismissible'];
  constructor() { super(styles); }

  get variant() { return this.getAttribute('variant') || 'info'; }
  set variant(value) { this.setAttribute('variant', value); }

  render() {
    this._appendHtml(`
      <div class="alert" part="alert">
        <span class="icon"></span>
        <div class="content">
          <div class="title" part="title"></div>
          <slot></slot>
        </div>
        <button class="close" type="button" aria-label="Fechar alerta">${svg(CLOSE, 16)}</button>
      </div>`);
    this.$('.close').addEventListener('click', () => this.dismiss());
  }

  sync() {
    const box = this.$('.alert');
    if (!box) return;
    const variant = ICONS[this.variant] ? this.variant : 'info';
    box.setAttribute('role', variant === 'danger' ? 'alert' : 'status');
    this.$('.icon').innerHTML = svg(ICONS[variant]);
    this.$('.title').innerHTML = esc(this.getAttribute('title') || '');
  }

  /** Fecha o alerta (respeita preventDefault em `aet-close`). */
  dismiss() {
    if (this._emit('aet-close', { variant: this.variant })) this.remove();
  }
}

define('aet-alert', AetAlert);
