/**
 * <aet-carousel label="Fotos do veículo" loop autoplay="5000">
 *   <figure>...</figure><figure>...</figure>
 * </aet-carousel>
 * Carrossel APG: role=region aria-roledescription=carousel, slides com
 * aria-roledescription=slide + "N de M". Botões anterior/próximo, pontos de
 * navegação, ←/→ quando focado. Sem autoplay por padrão; com `autoplay`
 * (ms), pausa em hover/foco e respeita reduced-motion (não inicia).
 * Emite `aet-change` { index }.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .carousel { position: relative; }
  .viewport {
    overflow: hidden; border-radius: var(--aet-radius-lg);
    border: var(--aet-border-width) solid var(--aet-color-border);
    background: var(--aet-color-surface);
  }
  .track {
    display: flex;
    transition: transform var(--aet-duration-normal) var(--aet-ease-out);
  }
  ::slotted(*) { flex: 0 0 100%; min-width: 0; margin: 0; }
  .controls {
    display: flex; align-items: center; justify-content: space-between;
    gap: var(--aet-space-3); margin-top: var(--aet-space-3);
  }
  .nav-btn {
    flex: none; width: var(--aet-control-height-md); height: var(--aet-control-height-md);
    display: inline-flex; align-items: center; justify-content: center;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    cursor: pointer; font-size: var(--aet-size-lg); line-height: 1;
    box-shadow: var(--aet-shadow-sm);
  }
  .nav-btn:hover:not(:disabled) { border-color: var(--aet-color-accent); color: var(--aet-color-accent); }
  .nav-btn:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .dots { display: flex; gap: var(--aet-space-2); align-items: center; }
  .dot {
    width: 0.625rem; height: 0.625rem; padding: 0;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised); cursor: pointer;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .dot[aria-current="true"] {
    background: var(--aet-color-accent); border-color: var(--aet-color-accent);
    transform: scale(1.3);
  }
  .status {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .viewport, .nav-btn, .dot { border-color: CanvasText; }
    .dot[aria-current="true"] { background: Highlight; }
  }
`;

export class AetCarousel extends AetElement {
  static observedAttributes = ['label', 'index', 'loop', 'autoplay',
    'previous-label', 'next-label', 'slide-label'];
  constructor() { super(styles); this._index = 0; this._timer = null; }

  get index() { return this._index; }
  set index(i) { this.goTo(Number(i) || 0); }
  get loop() { return this.hasAttribute('loop'); }
  _slides() { return [...this.children]; }

  render() {
    this._appendHtml(`
      <div class="carousel" part="carousel" role="region" aria-roledescription="carousel">
        <div class="viewport" part="viewport">
          <div class="track" part="track"><slot></slot></div>
        </div>
        <div class="controls">
          <button class="nav-btn prev" part="previous" type="button">
            <span aria-hidden="true">‹</span>
          </button>
          <div class="dots" part="dots"></div>
          <button class="nav-btn next" part="next" type="button">
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <span class="status" aria-live="polite"></span>
      </div>`);
    this._track = this.$('.track');
    this.$('.prev').addEventListener('click', () => this.previous());
    this.$('.next').addEventListener('click', () => this.next());
    this.$('.dots').addEventListener('click', (event) => {
      const dot = event.target.closest?.('.dot');
      if (dot) this.goTo(Number(dot.dataset.index));
    });
    this.$('slot').addEventListener('slotchange', () => this._paint());
    this.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.previous(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); this.next(); }
    });
    this.addEventListener('pointerenter', () => this._stopAutoplay());
    this.addEventListener('pointerleave', () => this._startAutoplay());
    this.addEventListener('focusin', () => this._stopAutoplay());
    this.addEventListener('focusout', () => this._startAutoplay());
    const initial = Number(this.getAttribute('index'));
    if (Number.isInteger(initial)) this._index = initial;
    this._paint();
    this._startAutoplay();
  }

  disconnectedCallback() { this._stopAutoplay(); }

  goTo(index) {
    const count = this._slides().length;
    if (!count) return;
    let next = index;
    if (this.loop) next = ((index % count) + count) % count;
    else next = Math.min(count - 1, Math.max(0, index));
    const changed = next !== this._index;
    this._index = next;
    // Reflete no atributo: sync() relê o atributo e não pode voltar atrás.
    if (this.getAttribute('index') !== String(next)) this.setAttribute('index', String(next));
    this._paint();
    if (changed) this._emit('aet-change', { index: next });
  }

  next() { this.goTo(this._index + 1); }
  previous() { this.goTo(this._index - 1); }

  _startAutoplay() {
    this._stopAutoplay();
    const ms = Number(this.getAttribute('autoplay'));
    if (!Number.isFinite(ms) || ms <= 0) return;
    if (typeof matchMedia === 'function'
      && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this._timer = setInterval(() => {
      if (!this.loop && this._index >= this._slides().length - 1) {
        this._stopAutoplay();
        return;
      }
      this.next();
    }, ms);
  }

  _stopAutoplay() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  _paint() {
    if (!this._track) return;
    const slides = this._slides();
    const count = slides.length;
    this._index = count ? Math.min(count - 1, Math.max(0, this._index)) : 0;
    this._track.style.transform = `translateX(${-100 * this._index}%)`;
    const template = this.getAttribute('slide-label') || '{index} of {count}';
    slides.forEach((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', template
        .replace('{index}', String(i + 1)).replace('{count}', String(count)));
      if (i === this._index) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
      // Slides fora de vista saem da ordem de tabulação.
      slide.querySelectorAll('a, button, input, select, textarea, [tabindex]')
        .forEach((el) => {
          if (i === this._index) {
            if (el.dataset.aetTabindex != null) {
              el.tabIndex = Number(el.dataset.aetTabindex);
              delete el.dataset.aetTabindex;
            }
          } else if (el.dataset.aetTabindex == null) {
            el.dataset.aetTabindex = String(el.tabIndex);
            el.tabIndex = -1;
          }
        });
    });
    this.$('.prev').disabled = !this.loop && this._index === 0;
    this.$('.next').disabled = !this.loop && this._index >= count - 1;
    this.$('.prev').setAttribute('aria-label',
      this.getAttribute('previous-label') || 'Previous slide');
    this.$('.next').setAttribute('aria-label',
      this.getAttribute('next-label') || 'Next slide');
    this.$('.dots').innerHTML = slides.map((_, i) => `
      <button class="dot" type="button" data-index="${i}"
        aria-label="${template.replace('{index}', String(i + 1)).replace('{count}', String(count))}"
        ${i === this._index ? 'aria-current="true"' : ''}></button>`).join('');
    this.$('.status').textContent = count
      ? template.replace('{index}', String(this._index + 1)).replace('{count}', String(count))
      : '';
  }

  sync() {
    const el = this.$('.carousel');
    if (!el) return;
    const label = this.getAttribute('label');
    if (label) el.setAttribute('aria-label', label);
    else el.removeAttribute('aria-label');
    const attrIndex = Number(this.getAttribute('index'));
    if (Number.isInteger(attrIndex) && attrIndex !== this._index
      && this.hasAttribute('index')) {
      this._index = attrIndex;
    }
    this._paint();
  }
}

define('aet-carousel', AetCarousel);
