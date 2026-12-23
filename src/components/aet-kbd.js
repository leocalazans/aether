/**
 * <aet-kbd size="sm|md|lg">Ctrl</aet-kbd> + <aet-kbd>K</aet-kbd>
 * Tecla de teclado em texto corrido. Conteúdo é texto real (lido como está);
 * para atalhos, combine vários aet-kbd com "+" fora do componente.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  kbd {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: 1.75em; padding: var(--aet-space-1) var(--aet-space-2);
    font-family: var(--aet-font-mono); font-size: var(--aet-size-xs);
    font-weight: var(--aet-weight-semibold); line-height: var(--aet-leading-tight);
    color: var(--aet-color-text);
    background: var(--aet-color-surface-raised);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-bottom-width: 3px;
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-sm);
    white-space: nowrap; user-select: none;
  }
  :host([size="sm"]) kbd { min-width: 1.5em; padding: 0 var(--aet-space-1); }
  :host([size="lg"]) kbd {
    min-width: 2.25em; font-size: var(--aet-size-sm);
    padding: var(--aet-space-2) var(--aet-space-3);
    border-radius: var(--aet-radius-md);
  }
  @media (forced-colors: active) { kbd { border-color: CanvasText; } }
`;

export class AetKbd extends AetElement {
  static observedAttributes = ['size'];
  constructor() { super(styles); }
  render() { this._appendHtml('<kbd part="kbd"><slot></slot></kbd>'); }
}

define('aet-kbd', AetKbd);
