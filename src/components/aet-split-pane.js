/**
 * <aet-split-pane label="Redimensionar painéis" value="35" min="20" max="80"
 *                 orientation="horizontal|vertical" collapsible
 *                 collapsed="start|end" persist="editor-layout">
 *   <section slot="start">Lista</section>
 *   <section slot="end">Detalhe</section>
 * </aet-split-pane>
 * Dois painéis com divisor (window splitter APG): arrastar com pointer
 * (capture, touch incluso) e teclado completo no divisor focável —
 * setas movem `step`% (Shift = 10×), Home/End vão a min/max,
 * PgUp/PgDn movem 10×step, Enter colapsa/restaura (com `collapsible`).
 * `orientation="horizontal"` = painéis lado a lado (divisor vertical);
 * `"vertical"` = empilhados (divisor horizontal). `value` é o percentual
 * do painel start, clampado em [min, max]. Duplo clique colapsa/restaura
 * (ou volta a `default-value` sem `collapsible`).
 * `persist="chave"` guarda value+collapsed no localStorage e restaura
 * na conexão (o persistido vence o atributo `value`).
 * Eventos: `aet-resize` { value, collapsed } contínuo durante o arraste/
 * teclado; `aet-change` idem ao soltar/confirmar; `aet-collapse` /
 * `aet-expand` { panel }.
 */
import { AetElement, define, computedStyle } from '../base.js';

const styles = /* css */ `
  :host { display: flex; flex-direction: row; min-height: 0; }
  :host([orientation="vertical"]) { flex-direction: column; }
  .pane {
    min-width: 0; min-height: 0; overflow: auto;
  }
  .pane-start { flex: 0 0 calc(var(--_aet-split, 50%) - var(--aet-space-1)); }
  .pane-end { flex: 1 1 0; }
  :host([collapsed="start"]) .pane-start,
  :host([collapsed="end"]) .pane-end { display: none; }
  .divider {
    flex: 0 0 auto; position: relative; z-index: 1;
    display: flex; align-items: center; justify-content: center;
    width: var(--aet-space-2); cursor: col-resize; touch-action: none;
    background: transparent;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([orientation="vertical"]) .divider {
    width: auto; height: var(--aet-space-2); cursor: row-resize;
  }
  .divider::before {
    content: ""; position: absolute; inset: 0 auto;
    width: var(--aet-border-width-strong);
    background: var(--aet-color-border);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([orientation="vertical"]) .divider::before {
    inset: auto 0; width: auto; height: var(--aet-border-width-strong);
  }
  .grip {
    position: relative;
    width: var(--aet-space-1); height: var(--aet-space-6);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-border-strong);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  :host([orientation="vertical"]) .grip {
    width: var(--aet-space-6); height: var(--aet-space-1);
  }
  .divider:hover:not([aria-disabled="true"]),
  .divider:focus-visible { background: var(--aet-color-accent-soft); }
  .divider:hover:not([aria-disabled="true"])::before,
  .divider:focus-visible::before,
  :host([data-dragging]) .divider::before { background: var(--aet-color-accent); }
  .divider:hover:not([aria-disabled="true"]) .grip,
  .divider:focus-visible .grip,
  :host([data-dragging]) .grip {
    background: var(--aet-color-accent);
    transform: scale(1.15);
  }
  :host([data-dragging]) { user-select: none; }
  :host([data-dragging]) .pane { pointer-events: none; }
  .divider[aria-disabled="true"] { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  @media (forced-colors: active) {
    .divider::before, .grip { background: CanvasText; }
    .divider:focus-visible { background: Highlight; }
    .divider:focus-visible .grip { background: HighlightText; }
  }
`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const num = (value, fallback) => {
  if (value == null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export class AetSplitPane extends AetElement {
  static observedAttributes = ['label', 'orientation', 'value', 'default-value',
    'min', 'max', 'step', 'collapsible', 'collapsed', 'persist', 'disabled'];

  constructor() {
    super(styles);
    this._value = null;
    this._dragging = false;
    this._restored = false;
  }

  get _vertical() { return this.getAttribute('orientation') === 'vertical'; }
  get _min() { return clamp(num(this.getAttribute('min'), 0), 0, 100); }
  get _max() { return clamp(num(this.getAttribute('max'), 100), this._min, 100); }
  get _step() { return Math.max(0.1, num(this.getAttribute('step'), 1)); }
  get collapsed() {
    const value = this.getAttribute('collapsed');
    return value === 'start' || value === 'end' ? value : null;
  }
  attributeChangedCallback(name, oldValue, newValue) {
    // Atributo value novo manda sobre o estado interno (tecla/propriedade).
    if (name === 'value' && oldValue !== newValue) this._value = null;
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  get value() {
    return clamp(this._value ?? num(this.getAttribute('value'), 50), this._min, this._max);
  }
  set value(next) { this._setValue(next, { commit: true }); }

  render() {
    this._appendHtml(`
      <div class="pane pane-start" part="start"><slot name="start"></slot></div>
      <div class="divider" part="divider" role="separator" tabindex="0">
        <span class="grip" part="grip" aria-hidden="true"></span>
      </div>
      <div class="pane pane-end" part="end"><slot name="end"></slot></div>`);
    this._divider = this.$('.divider');
    this._divider.addEventListener('keydown', (event) => this._onKeydown(event));
    this._divider.addEventListener('pointerdown', (event) => this._onPointerDown(event));
    this._divider.addEventListener('dblclick', () => {
      if (this.disabled) return;
      if (this.hasAttribute('collapsible')) this.toggleCollapse();
      else this._setValue(num(this.getAttribute('default-value'), 50), { commit: true });
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this._restore();
  }

  _persistKey() {
    if (!this.hasAttribute('persist')) return null;
    return this.getAttribute('persist') || this.id || 'aet-split-pane';
  }

  _restore() {
    if (this._restored) return;
    this._restored = true;
    const key = this._persistKey();
    if (!key) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (!saved) return;
      if (Number.isFinite(saved.value)) this._value = saved.value;
      if (saved.collapsed === 'start' || saved.collapsed === 'end') {
        this.setAttribute('collapsed', saved.collapsed);
      }
      this.sync();
    } catch { /* localStorage indisponível/corrompido: segue com atributos */ }
  }

  _save() {
    const key = this._persistKey();
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify({
        value: this.value, collapsed: this.collapsed,
      }));
    } catch { /* quota/modo privado: persistência é best-effort */ }
  }

  _detail() { return { value: this.value, collapsed: this.collapsed }; }

  _setValue(next, { commit = false } = {}) {
    const value = clamp(num(next, this.value), this._min, this._max);
    const changed = value !== this.value;
    this._value = value;
    // Arrastar a partir de colapsado reabre o painel.
    if (changed && this.collapsed) this.removeAttribute('collapsed');
    this.sync();
    if (changed) this._emit('aet-resize', this._detail());
    if (commit) {
      this._save();
      this._emit('aet-change', this._detail());
    }
  }

  collapse(panel = 'start') {
    if (!this.hasAttribute('collapsible') || this.disabled) return;
    const target = panel === 'end' ? 'end' : 'start';
    if (this.collapsed === target) return;
    this.setAttribute('collapsed', target);
    this.sync();
    this._save();
    this._emit('aet-collapse', { panel: target });
    this._emit('aet-resize', this._detail());
    this._emit('aet-change', this._detail());
  }

  expand() {
    if (!this.collapsed) return;
    const panel = this.collapsed;
    this.removeAttribute('collapsed');
    this.sync();
    this._save();
    this._emit('aet-expand', { panel });
    this._emit('aet-resize', this._detail());
    this._emit('aet-change', this._detail());
  }

  toggleCollapse(panel) {
    if (this.collapsed) this.expand();
    else this.collapse(panel ?? 'start');
  }

  _onKeydown(event) {
    if (this.disabled) return;
    const rtl = computedStyle(this).direction === 'rtl';
    const big = this._step * 10;
    const move = event.shiftKey ? big : this._step;
    let next = null;
    switch (event.key) {
      case 'ArrowLeft': next = this.value + (rtl ? move : -move); break;
      case 'ArrowRight': next = this.value + (rtl ? -move : move); break;
      case 'ArrowUp': next = this.value - move; break;
      case 'ArrowDown': next = this.value + move; break;
      case 'Home': next = this._min; break;
      case 'End': next = this._max; break;
      case 'PageUp': next = this.value + big; break;
      case 'PageDown': next = this.value - big; break;
      case 'Enter':
        if (this.hasAttribute('collapsible')) {
          event.preventDefault();
          this.toggleCollapse();
        }
        return;
      default: return;
    }
    event.preventDefault();
    // Sair do colapsado pela seta que aponta para dentro reabre em min/max.
    if (this.collapsed) this.removeAttribute('collapsed');
    this._setValue(next, { commit: true });
  }

  _onPointerDown(event) {
    if (this.disabled || event.button > 0) return;
    event.preventDefault();
    this._divider.focus();
    this._dragging = true;
    this.setAttribute('data-dragging', '');
    this._divider.setPointerCapture?.(event.pointerId);
    const move = (moveEvent) => {
      if (!this._dragging) return;
      const rect = this.getBoundingClientRect?.();
      if (!rect || (!rect.width && !rect.height)) return;
      const rtl = computedStyle(this).direction === 'rtl';
      let ratio;
      if (this._vertical) ratio = (moveEvent.clientY - rect.top) / rect.height;
      else if (rtl) ratio = (rect.right - moveEvent.clientX) / rect.width;
      else ratio = (moveEvent.clientX - rect.left) / rect.width;
      this._setValue(ratio * 100);
    };
    const up = () => {
      this._dragging = false;
      this.removeAttribute('data-dragging');
      this._divider.removeEventListener('pointermove', move);
      this._divider.removeEventListener('pointerup', up);
      this._divider.removeEventListener('pointercancel', up);
      this._save();
      this._emit('aet-change', this._detail());
    };
    this._divider.addEventListener('pointermove', move);
    this._divider.addEventListener('pointerup', up);
    this._divider.addEventListener('pointercancel', up);
    move(event);
  }

  sync() {
    if (!this._divider) return;
    const value = this.value;
    this.style.setProperty('--_aet-split', `${value}%`);
    const divider = this._divider;
    divider.setAttribute('aria-orientation', this._vertical ? 'horizontal' : 'vertical');
    divider.setAttribute('aria-label', this.getAttribute('label') || 'Resize panels');
    divider.setAttribute('aria-valuemin', String(this._min));
    divider.setAttribute('aria-valuemax', String(this._max));
    // Colapsado: o valor acessível é o tamanho real do painel start.
    const now = this.collapsed === 'start' ? 0
      : this.collapsed === 'end' ? 100 : value;
    divider.setAttribute('aria-valuenow', String(Math.round(now)));
    divider.setAttribute('aria-valuetext', `${Math.round(now)}%`);
    if (this.hasAttribute('collapsible')) {
      divider.setAttribute('aria-expanded', String(!this.collapsed));
    } else {
      divider.removeAttribute('aria-expanded');
    }
    divider.tabIndex = this.disabled ? -1 : 0;
    if (this.disabled) divider.setAttribute('aria-disabled', 'true');
    else divider.removeAttribute('aria-disabled');
  }

  focus(options) { this._divider?.focus(options); }
}

define('aet-split-pane', AetSplitPane);
