/**
 * <aet-card elevated interactive>
 *   <h3 slot="header">Título</h3>
 *   Conteúdo…
 *   <div slot="footer"><aet-button>OK</aet-button></div>
 * </aet-card>
 * `interactive` = hover/focus-within destacados (para card com link/botão
 * dentro; o alvo clicável continua sendo o elemento interno, acessível).
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .card {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    overflow: hidden;
    transition: border-color var(--aet-duration-normal) var(--aet-ease-out),
      box-shadow var(--aet-duration-normal) var(--aet-ease-out),
      transform var(--aet-duration-normal) var(--aet-ease-spring);
  }
  :host([elevated]) .card {
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    box-shadow: var(--aet-shadow-md);
  }
  :host([interactive]) .card:hover,
  :host([interactive]) .card:focus-within {
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-md);
    transform: translateY(-2px);
  }
  .header, .body, .footer { padding: var(--aet-space-4) var(--aet-space-6); }
  .header { padding-bottom: 0; font-family: var(--aet-font-display); }
  .footer {
    padding-top: 0;
    display: flex; gap: var(--aet-space-2); flex-wrap: wrap;
    align-items: center;
  }
  .header:empty, .footer:empty { display: none; }
  ::slotted(h1), ::slotted(h2), ::slotted(h3), ::slotted(h4) {
    margin: 0; font-family: var(--aet-font-display);
    font-size: var(--aet-size-lg); line-height: var(--aet-leading-tight);
  }
  @media (forced-colors: active) {
    .card { border-color: CanvasText; box-shadow: none; }
  }
`;

export class AetCard extends AetElement {
  static observedAttributes = ['elevated', 'interactive'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <section class="card" part="card">
        <div class="header" part="header"><slot name="header"></slot></div>
        <div class="body" part="body"><slot></slot></div>
        <div class="footer" part="footer"><slot name="footer"></slot></div>
      </section>`);
    // Esconde regiões sem conteúdo atribuído (padding fantasma).
    for (const slot of this.shadowRoot.querySelectorAll('slot[name]')) {
      const update = () => {
        slot.parentElement.style.display =
          slot.assignedNodes({ flatten: true }).length ? '' : 'none';
      };
      slot.addEventListener('slotchange', update);
      update();
    }
  }
}

define('aet-card', AetCard);
