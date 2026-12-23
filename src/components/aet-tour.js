/**
 * <aet-tour steps='[{"target":"#new-order","title":"New order",
 *   "body":"Start a work order here."},{"title":"Done","body":"That is it."}]'>
 * </aet-tour>
 * <button onclick="document.querySelector('aet-tour').start()">Take the tour</button>
 *
 * Tour guiado: spotlight sobre o alvo (seletor CSS em `target`; sem alvo
 * ou alvo não encontrado, o passo é centralizado) + card posicionado
 * perto dele com fallback dentro da viewport. `steps` aceita JSON no
 * atributo ou array na propriedade (.steps). Métodos: start(index?),
 * next(), prev(), goTo(index), stop(). role=dialog aria-modal=false,
 * foco preso no card, Esc fecha, ←/→ navegam, progresso via
 * progress-label ("{current} of {total}"). Botões personalizáveis:
 * next-label, back-label, done-label, skip-label; nome acessível via
 * `label`. Emite `aet-tour-change` { index, step, total } a cada passo
 * e `aet-tour-end` { index, total, completed, reason } ao terminar
 * (reason: done | skip | escape | stop). Respeita reduced-motion
 * (sem transição nem rolagem suave).
 */
import { AetElement, define, glassSurface, nextId, stateLayer } from '../base.js';

const styles = /* css */ `
  :host { display: contents; }
  .layer[hidden] { display: none; }
  .blocker {
    position: fixed; inset: 0;
    z-index: calc(var(--aet-z-toast) + 10);
  }
  .spot {
    position: fixed; pointer-events: none;
    z-index: calc(var(--aet-z-toast) + 11);
    border-radius: var(--aet-radius-lg);
    box-shadow: 0 0 0 9999px var(--aet-color-overlay);
    outline: var(--aet-border-width-strong, var(--aet-border-width)) solid var(--aet-color-accent);
    outline-offset: var(--aet-border-focus-offset, 2px);
    transition: top var(--aet-duration-normal) var(--aet-ease-out),
      left var(--aet-duration-normal) var(--aet-ease-out),
      width var(--aet-duration-normal) var(--aet-ease-out),
      height var(--aet-duration-normal) var(--aet-ease-out);
  }
  .spot.centered { display: none; }
  .dim {
    position: fixed; inset: 0; pointer-events: none;
    z-index: calc(var(--aet-z-toast) + 10);
    background: var(--aet-color-overlay);
  }
  .dim[hidden] { display: none; }
  .card {
    position: fixed;
    z-index: calc(var(--aet-z-toast) + 12);
    width: min(22rem, calc(100vw - var(--aet-space-8)));
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    display: flex; flex-direction: column; gap: var(--aet-space-3);
    transition: top var(--aet-duration-normal) var(--aet-ease-out),
      left var(--aet-duration-normal) var(--aet-ease-out);
  }
  .card:focus { outline: none; }
  .card:focus-visible {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset, 2px);
  }
  .title {
    margin: 0; font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
  }
  .title:empty { display: none; }
  .body { margin: 0; color: var(--aet-color-text-muted); }
  .body:empty { display: none; }
  .progress-row { display: flex; align-items: center; gap: var(--aet-space-3); }
  .progress {
    flex: 1; height: var(--aet-layout-progress-height, var(--aet-space-1));
    background: var(--aet-color-surface-sunken);
    border-radius: var(--aet-radius-pill); overflow: hidden;
  }
  .progress-fill {
    height: 100%; background: var(--aet-color-accent);
    border-radius: var(--aet-radius-pill);
    transition: width var(--aet-duration-normal) var(--aet-ease-out);
  }
  .progress-text { font-size: var(--aet-size-xs); color: var(--aet-color-text-muted); white-space: nowrap; }
  .actions { display: flex; align-items: center; gap: var(--aet-space-2); }
  .spacer { flex: 1; }
  .btn {
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-3);
    border-radius: var(--aet-radius-md); cursor: pointer;
    font-size: var(--aet-size-sm);
    font-weight: var(--aet-type-button-weight);
    letter-spacing: var(--aet-type-button-tracking);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .btn[hidden] { display: none; }
  .btn-ghost {
    background: transparent; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) solid transparent;
  }
  .btn-ghost:hover { background-image: ${stateLayer()}; color: var(--aet-color-text); }
  .btn-secondary {
    ${glassSurface('--aet-color-surface', '--aet-effect-surface-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
  }
  .btn-secondary:hover:not(:disabled) { background-image: ${stateLayer()}; border-color: var(--aet-color-accent); }
  .btn-primary {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    border: var(--aet-border-width) solid var(--aet-color-accent);
  }
  .btn-primary:hover { background: var(--aet-color-accent-hover); }
  .btn:disabled {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  @media (forced-colors: active) {
    .card, .btn-secondary { border-color: CanvasText; }
    .spot { box-shadow: none; outline-color: Highlight; }
    .dim { background: Canvas; opacity: var(--aet-opacity-disabled); }
    .progress-fill { background: Highlight; }
    .btn-primary { background: Highlight; color: HighlightText; border-color: Highlight; }
  }
`;

const normalizeSteps = (list) => (list || []).map((s) => ({
  target: s.target ? String(s.target) : null,
  title: String(s.title ?? ''),
  body: String(s.body ?? ''),
}));

export class AetTour extends AetElement {
  static observedAttributes = ['steps', 'label', 'next-label', 'back-label',
    'done-label', 'skip-label', 'progress-label'];

  constructor() {
    super(styles);
    this._steps = null;
    this._index = -1;
    this._active = false;
    this._returnFocusTo = null;
    this._raf = null;
    this._onReposition = () => {
      if (!this._active || this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        this._position();
      });
    };
    this._onFocusIn = (event) => {
      if (!this._active) return;
      if (!event.composedPath?.().includes(this)) this._card?.focus();
    };
  }

  get steps() { return this._allSteps().map((s) => ({ ...s })); }
  set steps(list) {
    this._steps = normalizeSteps(list);
    if (this._active) this._show(this._index);
  }

  get active() { return this._active; }
  get currentIndex() { return this._index; }
  get total() { return this._allSteps().length; }

  _allSteps() {
    if (this._steps) return this._steps;
    try {
      const parsed = JSON.parse(this.getAttribute('steps') || '[]');
      return normalizeSteps(Array.isArray(parsed) ? parsed : []);
    } catch { return []; }
  }

  render() {
    const id = nextId('aet-tour');
    this._fieldId = id;
    this._appendHtml(`
      <div class="layer" hidden>
        <div class="blocker" aria-hidden="true"></div>
        <div class="dim" aria-hidden="true" hidden></div>
        <div class="spot" part="spotlight" aria-hidden="true"></div>
        <div class="card" part="card" role="dialog" aria-modal="false"
             tabindex="-1" aria-labelledby="${id}-title"
             aria-describedby="${id}-body">
          <h2 class="title" id="${id}-title"></h2>
          <p class="body" id="${id}-body"></p>
          <div class="progress-row">
            <div class="progress" role="progressbar" aria-valuemin="1">
              <div class="progress-fill"></div>
            </div>
            <span class="progress-text"></span>
          </div>
          <div class="actions">
            <button class="btn btn-ghost" type="button" data-action="skip"></button>
            <span class="spacer"></span>
            <button class="btn btn-secondary" type="button" data-action="back"></button>
            <button class="btn btn-primary" type="button" data-action="next"></button>
          </div>
        </div>
      </div>`);
    this._layer = this.$('.layer');
    this._dim = this.$('.dim');
    this._spot = this.$('.spot');
    this._card = this.$('.card');
    for (const button of this.shadowRoot.querySelectorAll('[data-action]')) {
      button.addEventListener('click', () => {
        if (button.dataset.action === 'next') this.next();
        else if (button.dataset.action === 'back') this.prev();
        else this._end({ completed: false, reason: 'skip' });
      });
    }
    this._card.addEventListener('keydown', (event) => this._onKeydown(event));
  }

  disconnectedCallback() {
    if (this._active) this._teardown();
  }

  /** Abre o tour (no passo `index`, padrão o primeiro). */
  start(index = 0) {
    if (!this._card || !this.total) return;
    if (!this._active) {
      this._returnFocusTo = document.activeElement;
      this._active = true;
      this._layer.hidden = false;
      globalThis.addEventListener?.('resize', this._onReposition);
      document.addEventListener('scroll', this._onReposition, { capture: true, passive: true });
      document.addEventListener('focusin', this._onFocusIn);
    }
    this._show(index);
  }

  next() {
    if (!this._active) return;
    if (this._index >= this.total - 1) this._end({ completed: true, reason: 'done' });
    else this._show(this._index + 1);
  }

  prev() {
    if (this._active && this._index > 0) this._show(this._index - 1);
  }

  goTo(index) {
    if (this._active) this._show(index);
  }

  stop() {
    if (this._active) this._end({ completed: false, reason: 'stop' });
  }

  _show(index, { emit = true, focus = true } = {}) {
    const steps = this._allSteps();
    if (!steps.length) return;
    this._index = Math.min(steps.length - 1, Math.max(0, index));
    const step = steps[this._index];
    this.$('.title').textContent = step.title;
    this.$('.body').textContent = step.body;
    const template = this.getAttribute('progress-label') || '{current} of {total}';
    const progressText = template
      .replace('{current}', String(this._index + 1))
      .replace('{total}', String(steps.length));
    this.$('.progress-text').textContent = progressText;
    const bar = this.$('.progress');
    bar.setAttribute('aria-valuemax', String(steps.length));
    bar.setAttribute('aria-valuenow', String(this._index + 1));
    bar.setAttribute('aria-valuetext', progressText);
    bar.setAttribute('aria-label', this.getAttribute('label') || 'Tour');
    this.$('.progress-fill').style.width = `${((this._index + 1) / steps.length) * 100}%`;
    const last = this._index === steps.length - 1;
    const skip = this.$('[data-action="skip"]');
    const back = this.$('[data-action="back"]');
    const next = this.$('[data-action="next"]');
    skip.textContent = this.getAttribute('skip-label') || 'Skip';
    skip.hidden = last;
    back.textContent = this.getAttribute('back-label') || 'Back';
    back.hidden = this._index === 0;
    next.textContent = last
      ? (this.getAttribute('done-label') || 'Done')
      : (this.getAttribute('next-label') || 'Next');
    if (step.title) {
      this._card.setAttribute('aria-labelledby', `${this._fieldId}-title`);
      this._card.removeAttribute('aria-label');
    } else {
      this._card.removeAttribute('aria-labelledby');
      this._card.setAttribute('aria-label', this.getAttribute('label') || 'Tour');
    }
    const target = this._targetEl(step);
    if (target?.scrollIntoView) {
      const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }
    this._position();
    if (focus) this._card.focus();
    if (emit) {
      this._emit('aet-tour-change', {
        index: this._index, step: { ...step }, total: steps.length,
      });
    }
  }

  _targetEl(step) {
    if (!step?.target) return null;
    try { return document.querySelector(step.target); } catch { return null; }
  }

  _position() {
    if (!this._active || !this._card) return;
    const step = this._allSteps()[this._index];
    const target = this._targetEl(step);
    const vw = globalThis.innerWidth || 0;
    const vh = globalThis.innerHeight || 0;
    const margin = 16;
    const gap = 12;
    const cardW = this._card.offsetWidth || 352;
    const cardH = this._card.offsetHeight || 200;
    const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));
    const rect = target?.getBoundingClientRect?.();
    if (!rect || (!rect.width && !rect.height)) {
      // Sem alvo: passo centralizado, fundo escurecido por inteiro.
      this._spot.classList.add('centered');
      this._dim.hidden = false;
      this._card.style.left = `${clamp((vw - cardW) / 2, margin, vw - cardW - margin)}px`;
      this._card.style.top = `${clamp((vh - cardH) / 2, margin, vh - cardH - margin)}px`;
      return;
    }
    this._spot.classList.remove('centered');
    this._dim.hidden = true;
    const pad = 8;
    this._spot.style.left = `${rect.left - pad}px`;
    this._spot.style.top = `${rect.top - pad}px`;
    this._spot.style.width = `${rect.width + pad * 2}px`;
    this._spot.style.height = `${rect.height + pad * 2}px`;
    // Abaixo > acima > direita > esquerda; sempre preso à viewport.
    let left;
    let top;
    if (rect.bottom + gap + cardH <= vh - margin) {
      top = rect.bottom + gap;
      left = clamp(rect.left, margin, vw - cardW - margin);
    } else if (rect.top - gap - cardH >= margin) {
      top = rect.top - gap - cardH;
      left = clamp(rect.left, margin, vw - cardW - margin);
    } else if (rect.right + gap + cardW <= vw - margin) {
      left = rect.right + gap;
      top = clamp(rect.top, margin, vh - cardH - margin);
    } else if (rect.left - gap - cardW >= margin) {
      left = rect.left - gap - cardW;
      top = clamp(rect.top, margin, vh - cardH - margin);
    } else {
      top = clamp(rect.bottom + gap, margin, vh - cardH - margin);
      left = clamp(rect.left, margin, vw - cardW - margin);
    }
    this._card.style.left = `${left}px`;
    this._card.style.top = `${top}px`;
  }

  _onKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this._end({ completed: false, reason: 'escape' });
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'Tab') {
      // Foco preso no card: circula entre os botões visíveis.
      const buttons = [...this.shadowRoot.querySelectorAll('[data-action]')]
        .filter((b) => !b.hidden && !b.disabled);
      if (!buttons.length) return;
      const current = buttons.indexOf(this.shadowRoot.activeElement);
      const nextIndex = event.shiftKey
        ? (current <= 0 ? buttons.length - 1 : current - 1)
        : (current === buttons.length - 1 ? 0 : current + 1);
      // current === -1 (foco no card): Tab vai ao primeiro, Shift+Tab ao último.
      event.preventDefault();
      buttons[nextIndex].focus();
    }
  }

  _teardown() {
    this._active = false;
    if (this._layer) this._layer.hidden = true;
    globalThis.removeEventListener?.('resize', this._onReposition);
    document.removeEventListener('scroll', this._onReposition, { capture: true });
    document.removeEventListener('focusin', this._onFocusIn);
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _end({ completed, reason }) {
    const index = this._index;
    const total = this.total;
    this._teardown();
    this._index = -1;
    if (this._returnFocusTo?.isConnected) this._returnFocusTo.focus?.();
    this._returnFocusTo = null;
    this._emit('aet-tour-end', { index, total, completed, reason });
  }

  sync() {
    const stepsAttr = this.getAttribute('steps');
    if (stepsAttr !== this._lastStepsAttr) {
      this._lastStepsAttr = stepsAttr;
      if (stepsAttr != null) this._steps = null;
    }
    // Labels mudaram no meio do tour: repinta o passo atual sem emitir.
    if (this._active && this._card) this._show(this._index, { emit: false, focus: false });
  }
}

define('aet-tour', AetTour);
