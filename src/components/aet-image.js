/**
 * <aet-image src="foto.jpg" alt="Fachada da oficina" ratio="16/9"
 *            fit="cover|contain|fill|none|scale-down" position="center"
 *            radius="sm|md|lg|pill|none" loading="lazy|eager"
 *            srcset="…" sizes="…" width="800" height="450"
 *            fallback-src="reserva.jpg">
 *   <span slot="fallback">Sem imagem</span>
 *   <span slot="caption">Legenda</span>
 * </aet-image>
 *
 * Imagem com contrato: `alt` é obrigatório (ausente = aviso no console;
 * `alt=""` declara decorativa). Lazy nativo por padrão, skeleton
 * tokenizado enquanto carrega (sem animação em reduced-motion, via
 * baseStyles), `aria-busy` no host até load/error. Em erro: tenta
 * `fallback-src` uma vez; depois mostra o slot `fallback` ou um
 * placeholder tokenizado com ícone + alt. Emite `aet-load`/`aet-error`
 * { src }. Com slot `caption`, vira <figure>/<figcaption> semântico.
 */
import { AetElement, define } from '../base.js';

const IMAGE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"'
  + ' stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/>'
  + '<circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>';

const styles = /* css */ `
  :host { display: block; }
  figure { margin: 0; }
  .frame {
    position: relative; overflow: hidden;
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-sunken);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
  }
  :host([radius="sm"]) .frame { border-radius: var(--aet-radius-sm); }
  :host([radius="lg"]) .frame { border-radius: var(--aet-radius-lg); }
  :host([radius="pill"]) .frame { border-radius: var(--aet-radius-pill); }
  :host([radius="none"]) .frame { border-radius: 0; }
  img {
    display: block; width: 100%; height: auto;
    object-fit: cover; opacity: 0;
    transition: opacity var(--aet-duration-normal) var(--aet-ease-out);
  }
  :host([fit="contain"]) img { object-fit: contain; }
  :host([fit="fill"]) img { object-fit: fill; }
  :host([fit="none"]) img { object-fit: none; }
  :host([fit="scale-down"]) img { object-fit: scale-down; }
  .frame[data-ratio] img { height: 100%; }
  .frame[data-state="loaded"] img { opacity: 1; }
  .skeleton {
    position: absolute; inset: 0; display: none;
    background: var(--aet-color-surface-sunken);
    background-image: linear-gradient(100deg, transparent 30%,
      var(--aet-color-state-hover) 50%, transparent 70%);
    animation: aet-image-pulse calc(var(--aet-duration-slow) * 3)
      var(--aet-ease-out) infinite alternate;
  }
  .frame[data-state="loading"] .skeleton { display: block; }
  @keyframes aet-image-pulse { from { opacity: 0.45; } to { opacity: 1; } }
  .fallback {
    position: absolute; inset: 0; display: none;
    flex-direction: column; align-items: center; justify-content: center;
    gap: var(--aet-space-2); padding: var(--aet-space-4);
    text-align: center; color: var(--aet-color-text-muted);
    font-size: var(--aet-size-sm);
  }
  .frame[data-state="error"] .fallback { display: flex; }
  .frame[data-state="error"] img { display: none; }
  .fallback .icon { line-height: 0; color: var(--aet-color-border-strong); }
  .fallback .icon svg { width: 2rem; height: 2rem; }
  .fallback .alt:empty { display: none; }
  ::slotted([slot="fallback"]) { max-width: 100%; }
  figcaption {
    margin-top: var(--aet-space-2);
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  figcaption[hidden] { display: none; }
  @media (forced-colors: active) {
    .frame { border-color: CanvasText; }
    .skeleton { animation: none; }
  }
`;

export class AetImage extends AetElement {
  static observedAttributes = ['src', 'alt', 'srcset', 'sizes', 'width',
    'height', 'ratio', 'fit', 'position', 'radius', 'loading', 'decoding',
    'fallback-src', 'referrerpolicy', 'crossorigin'];

  constructor() {
    super(styles);
    this._state = 'loading';
    this._triedFallback = false;
    this._warnedAlt = false;
  }

  get src() { return this.getAttribute('src') || ''; }
  set src(value) { this.setAttribute('src', value); }
  get alt() { return this.getAttribute('alt'); }
  set alt(value) { this.setAttribute('alt', value); }
  get fit() { return this.getAttribute('fit') || 'cover'; }
  set fit(value) { this.setAttribute('fit', value); }
  get ratio() { return this.getAttribute('ratio') || ''; }
  set ratio(value) { this.setAttribute('ratio', value); }
  get loading() { return this.getAttribute('loading') || 'lazy'; }
  set loading(value) { this.setAttribute('loading', value); }
  /** loading | loaded | error */
  get state() { return this._state; }

  render() {
    this._appendHtml(`
      <figure part="figure">
        <div class="frame" part="frame" data-state="loading">
          <img part="img" alt="">
          <span class="skeleton" aria-hidden="true"></span>
          <span class="fallback" part="fallback">
            <slot name="fallback">
              <span class="icon">${IMAGE_ICON}</span>
              <span class="alt"></span>
            </slot>
          </span>
        </div>
        <figcaption part="caption" hidden><slot name="caption"></slot></figcaption>
      </figure>`);
    this._frame = this.$('.frame');
    this._img = this.$('img');
    this._img.addEventListener('load', () => this._onLoad());
    this._img.addEventListener('error', () => this._onError());
    this.$('slot[name="caption"]').addEventListener('slotchange', () => {
      const has = this.$('slot[name="caption"]').assignedNodes().length > 0;
      this.$('figcaption').hidden = !has;
    });
  }

  _setState(state) {
    this._state = state;
    this._frame.dataset.state = state;
    if (state === 'loading') this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  _onLoad() {
    if (!this._img.getAttribute('src')) return;
    this._setState('loaded');
    this._emit('aet-load', { src: this._img.currentSrc || this.src });
  }

  _onError() {
    const fallbackSrc = this.getAttribute('fallback-src');
    if (fallbackSrc && !this._triedFallback
      && this._img.getAttribute('src') !== fallbackSrc) {
      this._triedFallback = true;
      this._img.src = fallbackSrc;
      return;
    }
    this._setState('error');
    this._emit('aet-error', { src: this.src });
  }

  sync() {
    if (!this._img) return;
    const img = this._img;

    if (!this.hasAttribute('alt') && !this._warnedAlt) {
      this._warnedAlt = true;
      console.warn('[aet-image] `alt` é obrigatório: descreva a imagem ou '
        + 'use alt="" se ela for decorativa.');
    }
    const alt = this.getAttribute('alt') ?? '';
    img.alt = alt;
    this.$('.fallback .alt').textContent = alt;

    const ratio = this.getAttribute('ratio');
    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    if (ratio && /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(ratio)) {
      this._frame.style.aspectRatio = ratio.replace(/\s+/g, '');
      this._frame.dataset.ratio = '';
    } else if (width && height) {
      this._frame.style.aspectRatio = `${width} / ${height}`;
      this._frame.dataset.ratio = '';
    } else {
      this._frame.style.removeProperty('aspect-ratio');
      delete this._frame.dataset.ratio;
    }
    if (width) img.setAttribute('width', width); else img.removeAttribute('width');
    if (height) img.setAttribute('height', height); else img.removeAttribute('height');

    img.loading = this.getAttribute('loading') === 'eager' ? 'eager' : 'lazy';
    img.decoding = this.getAttribute('decoding') || 'async';
    const position = this.getAttribute('position');
    if (position) img.style.objectPosition = position;
    else img.style.removeProperty('object-position');
    for (const attr of ['srcset', 'sizes', 'referrerpolicy', 'crossorigin']) {
      const value = this.getAttribute(attr);
      if (value == null) img.removeAttribute(attr);
      else img.setAttribute(attr, value);
    }

    const src = this.getAttribute('src');
    if (src && img.getAttribute('src') !== src) {
      this._triedFallback = false;
      this._setState('loading');
      img.src = src;
      // Imagem em cache pode já estar completa antes do listener valer.
      if (img.complete && img.naturalWidth > 0) this._onLoad();
      else if (img.complete && src) this._onError();
    } else if (!src) {
      img.removeAttribute('src');
      this._setState('error');
    }
  }
}

define('aet-image', AetImage);
