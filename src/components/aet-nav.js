/**
 * <aet-nav layout="sidebar|topbar" label="Principal">
 *   <a href="/" aria-current="page">Início</a>
 *   <a href="/os">Ordens de serviço</a>
 * </aet-nav>
 *
 * Links são filhos reais (light DOM); o estilo deles vive em
 * src/components.css. Marque a página atual com aria-current="page" no link
 * — o componente não adivinha rota. `label` vira o aria-label do <nav>
 * (obrigatório quando há mais de um nav na página).
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  nav {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    padding: var(--aet-space-3);
    display: flex; flex-direction: column; gap: var(--aet-space-1);
  }
  :host([layout="topbar"]) nav {
    flex-direction: row; align-items: center; flex-wrap: wrap;
    border-radius: var(--aet-radius-md);
    padding: var(--aet-space-2) var(--aet-space-4);
  }
  @media (forced-colors: active) {
    nav { border-color: CanvasText; box-shadow: none; }
  }
`;

export class AetNav extends AetElement {
  static observedAttributes = ['layout', 'label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<nav part="nav"><slot></slot></nav>');
  }

  sync() {
    const nav = this.$('nav');
    if (!nav) return;
    nav.setAttribute('aria-label', this.getAttribute('label') || 'Navegação');
  }
}

define('aet-nav', AetNav);
