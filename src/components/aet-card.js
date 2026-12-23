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
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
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
  /* Hover interativo é assinatura: vidro levanta e o especular acende,
     bloco desliza contra a sombra dura que cresce, tonal sobe 1px,
     Minimal não se move (só o fio escurece). */
  :host([interactive]) .card:hover,
  :host([interactive]) .card:focus-within {
    ${glassSurface('--aet-color-surface', '--aet-effect-surface-opacity',
      '--aet-effect-highlight-hover-opacity')}
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-hover);
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
  }
  :host([elevated][interactive]) .card:hover,
  :host([elevated][interactive]) .card:focus-within {
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity',
      '--aet-effect-highlight-hover-opacity')}
  }
  .header, .body, .footer {
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
  }
  .header { padding-bottom: 0; font-family: var(--aet-font-display); }
  .footer {
    padding-top: 0;
    display: flex; gap: var(--aet-space-2); flex-wrap: wrap;
    align-items: center;
  }
  .header:empty, .footer:empty { display: none; }
  ::slotted(h1), ::slotted(h2), ::slotted(h3), ::slotted(h4) {
    margin: 0; font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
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
