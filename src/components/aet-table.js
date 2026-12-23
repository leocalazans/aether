/**
 * <aet-table>
 *   <table>
 *     <caption>Ordens de serviço</caption>
 *     <thead><tr><th scope="col">Placa</th>…</tr></thead>
 *     <tbody><tr><td>ABC1D23</td>…</tr></tbody>
 *   </table>
 * </aet-table>
 *
 * Decisão: slot de <table> semântica REAL (caption/scope/headers do autor),
 * não API de dados — acessibilidade e SEO vêm de graça. O host só dá a
 * moldura com scroll horizontal; o estilo das células vive em
 * src/components.css (light DOM, pois ::slotted não alcança descendentes).
 * Atributos: `striped` (linhas zebradas), `compact` (densidade menor).
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .wrap {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    overflow-x: auto;
  }
  ::slotted(table) { width: 100%; }
  @media (forced-colors: active) {
    .wrap { border-color: CanvasText; box-shadow: none; }
  }
`;

export class AetTable extends AetElement {
  static observedAttributes = ['striped', 'compact', 'label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<div class="wrap" part="wrap" tabindex="0"><slot></slot></div>');
  }

  sync() {
    const wrap = this.$('.wrap');
    if (!wrap) return;
    // Região rolável precisa de nome acessível quando rotulada.
    const label = this.getAttribute('label');
    if (label) {
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', label);
    } else {
      wrap.removeAttribute('role');
      wrap.removeAttribute('aria-label');
    }
  }
}

define('aet-table', AetTable);
