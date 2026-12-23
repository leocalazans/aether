/**
 * <aet-banner variant="info|success|warning|danger|neutral" title="..." dismissible>
 *   Mensagem. <aet-button slot="action">Agir</aet-button>
 * </aet-banner>
 * Faixa de aviso em nível de página/seção (acima do conteúdo), mais larga e
 * persistente que aet-alert. `danger` usa role="alert", demais role="status".
 * `dismissible` emite `aet-close` cancelável e remove ao fechar.
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

const ICONS = { info: 'ℹ', success: '✓', warning: '⚠', danger: '✕', neutral: '●' };

const styles = /* css */ `
  :host { display: block; }
  .banner {
    display: flex; align-items: flex-start; gap: var(--aet-space-3);
    padding: var(--aet-space-3) var(--aet-space-4);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-inline-start: 4px solid var(--aet-color-info);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-sm);
  }
  :host([variant="success"]) .banner { border-inline-start-color: var(--aet-color-success); }
  :host([variant="warning"]) .banner { border-inline-start-color: var(--aet-color-warning); }
  :host([variant="danger"]) .banner { border-inline-start-color: var(--aet-color-danger); }
  :host([variant="neutral"]) .banner { border-inline-start-color: var(--aet-color-border-strong); }
  .icon {
    flex: none; display: inline-flex; align-items: center; justify-content: center;
    width: 1.5rem; height: 1.5rem; border-radius: var(--aet-radius-md);
    background: var(--aet-color-info-soft); color: var(--aet-color-info);
    font-weight: var(--aet-weight-bold); font-size: var(--aet-size-sm);
  }
  :host([variant="success"]) .icon { background: var(--aet-color-success-soft); color: var(--aet-color-success); }
  :host([variant="warning"]) .icon { background: var(--aet-color-warning-soft); color: var(--aet-color-warning); }
  :host([variant="danger"]) .icon { background: var(--aet-color-danger-soft); color: var(--aet-color-danger); }
  :host([variant="neutral"]) .icon { background: var(--aet-color-surface); color: var(--aet-color-text-muted); }
  .content { flex: 1; min-width: 0; }
  .title { font-weight: var(--aet-weight-semibold); line-height: var(--aet-leading-tight); }
  .title:empty { display: none; }
  .body { color: var(--aet-color-text-muted); font-size: var(--aet-size-sm); }
  .actions { display: flex; gap: var(--aet-space-2); align-items: center; flex: none; }
  .close {
    display: none; flex: none; width: 2rem; height: 2rem; padding: 0;
    border: none; border-radius: var(--aet-radius-md);
    background: transparent; color: var(--aet-color-text-muted);
    cursor: pointer; font-size: var(--aet-size-md); line-height: 1;
  }
  :host([dismissible]) .close { display: inline-flex; align-items: center; justify-content: center; }
  .close:hover { background: var(--aet-color-accent-soft); color: var(--aet-color-text); }
  @media (forced-colors: active) {
    .banner { border-color: CanvasText; }
    .icon { border: var(--aet-border-width) solid CanvasText; }
  }
`;

export class AetBanner extends AetElement {
  static observedAttributes = ['variant', 'title', 'dismissible', 'close-label'];
  constructor() { super(styles); }

  get variant() { return this.getAttribute('variant') || 'info'; }

  render() {
    this._appendHtml(`
      <div class="banner" part="banner">
        <span class="icon" aria-hidden="true"></span>
        <div class="content">
          <div class="title" part="title"></div>
          <div class="body"><slot></slot></div>
        </div>
        <div class="actions"><slot name="action"></slot></div>
        <button class="close" part="close" type="button">
          <span aria-hidden="true">×</span>
        </button>
      </div>`);
    this._banner = this.$('.banner');
    this.$('.close').addEventListener('click', () => {
      if (this._emit('aet-close', { variant: this.variant })) this.remove();
    });
  }

  sync() {
    if (!this._banner) return;
    this._banner.setAttribute('role', this.variant === 'danger' ? 'alert' : 'status');
    this.$('.icon').textContent = ICONS[this.variant] || ICONS.info;
    this.$('.title').innerHTML = esc(this.getAttribute('title') || '');
    this.$('.close').setAttribute('aria-label',
      this.getAttribute('close-label') || 'Dismiss');
  }
}

define('aet-banner', AetBanner);
