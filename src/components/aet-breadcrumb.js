/**
 * <aet-breadcrumb label="Você está aqui">
 *   <ol>
 *     <li><a href="/">Início</a></li>
 *     <li><a href="/oficinas">Oficinas</a></li>
 *     <li><a href="/oficinas/1" aria-current="page">Oficina Demo</a></li>
 *   </ol>
 * </aet-breadcrumb>
 *
 * Estrutura semântica do autor (nav > ol > li); separadores são decorativos
 * via CSS em src/components.css (pseudo-elemento, fora da árvore de
 * acessibilidade). Se o último link não tiver aria-current, o componente
 * aplica aria-current="page" nele.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; font-size: var(--aet-size-sm); }
`;

export class AetBreadcrumb extends AetElement {
  static observedAttributes = ['label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<nav part="nav"><slot></slot></nav>');
  }

  sync() {
    const nav = this.$('nav');
    if (!nav) return;
    nav.setAttribute('aria-label', this.getAttribute('label') || 'Breadcrumb');
    const links = this.querySelectorAll('a');
    const last = links[links.length - 1];
    if (last && !this.querySelector('[aria-current]')) {
      last.setAttribute('aria-current', 'page');
    }
  }
}

define('aet-breadcrumb', AetBreadcrumb);
