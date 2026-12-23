/**
 * <aet-scroll-area label="Histórico da ordem" orientation="vertical|horizontal|both" fade>
 *   …conteúdo longo…
 * </aet-scroll-area>
 * Região de scroll com a scrollbar NATIVA vestida por tokens da
 * linguagem (thumb/track/raio) — sem thumb falso: scroll por roda,
 * toque, teclado e tecnologia assistiva continuam os do browser.
 * O viewport é focável (setas/PgUp/PgDn/Home/End nativos); com `label`
 * vira role=region nomeada. `fade` mostra véus decorativos
 * (aria-hidden) nas bordas que ainda têm conteúdo escondido.
 * Defina a altura/largura no host (ex.: style="height:…"); sem altura,
 * o conteúdo define o tamanho e não há scroll.
 * Evento: `aet-scroll` { scrollTop, scrollLeft, scrollHeight,
 * scrollWidth, clientHeight, clientWidth } (um por frame).
 * Método scrollTo() delega ao viewport.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; position: relative; }
  .viewport {
    height: 100%; max-height: inherit; max-width: inherit;
    overflow-y: auto; overflow-x: hidden;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--aet-color-border-strong) transparent;
  }
  :host([orientation="horizontal"]) .viewport { overflow-x: auto; overflow-y: hidden; }
  :host([orientation="both"]) .viewport { overflow: auto; }
  .viewport::-webkit-scrollbar { width: var(--aet-space-2); height: var(--aet-space-2); }
  .viewport::-webkit-scrollbar-track { background: transparent; }
  .viewport::-webkit-scrollbar-thumb {
    background: var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    border: var(--aet-border-width) solid transparent;
    background-clip: padding-box;
  }
  .viewport::-webkit-scrollbar-thumb:hover { background: var(--aet-color-accent); background-clip: padding-box; }
  .viewport::-webkit-scrollbar-corner { background: transparent; }
  .fade {
    position: absolute; z-index: 1; pointer-events: none;
    opacity: 0;
    transition: opacity var(--aet-duration-fast) var(--aet-ease-out);
  }
  .fade-start, .fade-end { inset-inline: 0; height: var(--aet-space-6); }
  .fade-start { top: 0; background: linear-gradient(to bottom, var(--aet-color-surface), transparent); }
  .fade-end { bottom: 0; background: linear-gradient(to top, var(--aet-color-surface), transparent); }
  :host([orientation="horizontal"]) .fade-start,
  :host([orientation="horizontal"]) .fade-end {
    inset-inline: auto; top: 0; bottom: 0; height: auto; width: var(--aet-space-6);
  }
  :host([orientation="horizontal"]) .fade-start {
    inset-inline-start: 0;
    background: linear-gradient(to inline-end, var(--aet-color-surface), transparent);
  }
  :host([orientation="horizontal"]) .fade-end {
    inset-inline-end: 0;
    background: linear-gradient(to inline-start, var(--aet-color-surface), transparent);
  }
  :host([fade][data-can-scroll-start]) .fade-start,
  :host([fade][data-can-scroll-end]) .fade-end { opacity: 1; }
  @media (forced-colors: active) {
    .viewport { scrollbar-color: auto; }
    .fade { display: none; }
  }
`;

export class AetScrollArea extends AetElement {
  static observedAttributes = ['label', 'orientation', 'fade'];
  constructor() {
    super(styles);
    this._scrollFrame = null;
  }

  get viewport() { return this._viewport ?? null; }
  get scrollTop() { return this._viewport?.scrollTop ?? 0; }
  set scrollTop(value) { if (this._viewport) this._viewport.scrollTop = value; }
  get scrollLeft() { return this._viewport?.scrollLeft ?? 0; }
  set scrollLeft(value) { if (this._viewport) this._viewport.scrollLeft = value; }

  render() {
    this._appendHtml(`
      <div class="viewport" part="viewport" tabindex="0"><slot></slot></div>
      <div class="fade fade-start" part="fade-start" aria-hidden="true"></div>
      <div class="fade fade-end" part="fade-end" aria-hidden="true"></div>`);
    this._viewport = this.$('.viewport');
    this._viewport.addEventListener('scroll', () => this._onScroll(), { passive: true });
    this.$('slot').addEventListener('slotchange', () => this._paintFade());
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._paintFade());
      this._resizeObserver.observe(this._viewport);
    }
    this._paintFade();
  }

  disconnectedCallback() {
    this._resizeObserver?.disconnect();
    if (this._scrollFrame != null) cancelAnimationFrame(this._scrollFrame);
  }

  _onScroll() {
    this._paintFade();
    if (this._scrollFrame != null) return;
    const emit = () => {
      this._scrollFrame = null;
      const v = this._viewport;
      if (!v) return;
      this._emit('aet-scroll', {
        scrollTop: v.scrollTop, scrollLeft: v.scrollLeft,
        scrollHeight: v.scrollHeight, scrollWidth: v.scrollWidth,
        clientHeight: v.clientHeight, clientWidth: v.clientWidth,
      });
    };
    if (typeof requestAnimationFrame === 'function') {
      this._scrollFrame = requestAnimationFrame(emit);
    } else {
      emit();
    }
  }

  /** Véus só nas bordas com conteúdo ainda escondido (eixo principal). */
  _paintFade() {
    const v = this._viewport;
    if (!v) return;
    const horizontal = this.getAttribute('orientation') === 'horizontal';
    const pos = horizontal ? Math.abs(v.scrollLeft) : v.scrollTop;
    const size = horizontal ? v.scrollWidth : v.scrollHeight;
    const client = horizontal ? v.clientWidth : v.clientHeight;
    this.toggleAttribute('data-can-scroll-start', pos > 1);
    this.toggleAttribute('data-can-scroll-end', pos + client < size - 1);
  }

  scrollTo(options) {
    this._viewport?.scrollTo?.(options);
  }

  sync() {
    if (!this._viewport) return;
    const label = this.getAttribute('label');
    if (label) {
      this._viewport.setAttribute('role', 'region');
      this._viewport.setAttribute('aria-label', label);
    } else {
      this._viewport.removeAttribute('role');
      this._viewport.removeAttribute('aria-label');
    }
    this._paintFade();
  }

  focus(options) { this._viewport?.focus(options); }
}

define('aet-scroll-area', AetScrollArea);
