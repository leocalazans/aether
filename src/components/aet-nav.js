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
  /* O menu é onde a linguagem mais aparece — e cada uma tem o seu, via
     tokens nav/layout/shadow/color, sem ramo por linguagem:
     Glass = cápsula de vidro flutuante (translúcida, rim especular, sem
     barra lateral); Fun = bloco com traço grosso e sombra dura; MDL =
     contêiner tonal sem borda, item atual em pílula tonal; Minimal = sem
     caixa nenhuma, só fio e espaço. Os links (light DOM) vivem em
     src/components.css e consomem os mesmos tokens. */
  nav {
    ${glassSurface('--aet-color-nav-bg', '--aet-effect-nav-opacity')}
    border: var(--aet-nav-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-nav-radius);
    box-shadow: var(--aet-shadow-nav);
    padding: var(--aet-layout-nav-pad);
    display: flex; flex-direction: column; gap: var(--aet-layout-nav-gap);
    transition: box-shadow var(--aet-duration-normal) var(--aet-ease-out);
  }
  :host([layout="topbar"]) nav {
    flex-direction: row; align-items: center; flex-wrap: wrap;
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
