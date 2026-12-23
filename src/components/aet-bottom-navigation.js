/**
 * <aet-bottom-navigation label="Principal">
 *   <a href="/" aria-current="page"><span aria-hidden="true">⌂</span>Início</a>
 *   <a href="/os"><span aria-hidden="true">▤</span>Ordens</a>
 * </aet-bottom-navigation>
 * Barra de navegação inferior (mobile): links reais em light DOM, alvo de
 * toque mínimo, item atual via aria-current="page". Clique emite
 * `aet-change` { index, href } (não cancela a navegação).
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  nav {
    display: flex; align-items: stretch;
    background: var(--aet-color-surface);
    background: color-mix(in srgb,
      var(--aet-color-surface) calc(var(--aet-effect-surface-opacity, 1) * 100%),
      transparent);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    border-top: var(--aet-border-width) solid var(--aet-color-border);
    box-shadow: var(--aet-shadow-md);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  ::slotted(a), ::slotted(button) {
    flex: 1; display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: var(--aet-space-1);
    min-height: var(--aet-control-height-lg);
    padding: var(--aet-space-2) var(--aet-space-1);
    color: var(--aet-color-text-muted); text-decoration: none;
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-medium);
    line-height: var(--aet-leading-tight); text-align: center;
    background: transparent; border: none; cursor: pointer; font-family: inherit;
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  ::slotted(a:hover), ::slotted(button:hover) {
    color: var(--aet-color-text); background: var(--aet-color-accent-soft);
  }
  ::slotted(a[aria-current="page"]), ::slotted(button[aria-current="page"]) {
    color: var(--aet-color-accent); font-weight: var(--aet-weight-semibold);
    box-shadow: inset 0 2px 0 var(--aet-color-accent);
  }
  ::slotted(a:focus-visible), ::slotted(button:focus-visible) {
    outline: 2px solid var(--aet-color-focus); outline-offset: -2px;
  }
  @media (forced-colors: active) {
    nav { border-top-color: CanvasText; }
    ::slotted(a[aria-current="page"]) { box-shadow: inset 0 2px 0 Highlight; }
  }
`;

export class AetBottomNavigation extends AetElement {
  static observedAttributes = ['label'];
  constructor() { super(styles); }

  _items() { return [...this.querySelectorAll(':scope > a, :scope > button')]; }

  render() {
    this._appendHtml('<nav part="nav"><slot></slot></nav>');
    this.addEventListener('click', (event) => {
      const item = event.target.closest?.('a, button');
      if (!item || item.parentElement !== this) return;
      const index = this._items().indexOf(item);
      this._emit('aet-change', { index, href: item.getAttribute('href') || '' });
    });
  }

  sync() {
    const nav = this.$('nav');
    if (!nav) return;
    const label = this.getAttribute('label');
    if (label) nav.setAttribute('aria-label', label);
    else nav.removeAttribute('aria-label');
  }
}

define('aet-bottom-navigation', AetBottomNavigation);
