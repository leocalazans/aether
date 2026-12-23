/**
 * <aet-signature-pad label="Assinatura do cliente" name="assinatura"
 *   hint="Assine dentro da área" height="180" stroke-width="2.5"
 *   typed clear-label="Limpar" undo-label="Desfazer"
 *   signed-label="Assinado" empty-label="Sem assinatura"
 *   typed-label="Assinar digitando o nome" required disabled readonly>
 * </aet-signature-pad>
 *
 * Assinatura manuscrita em <canvas> com Pointer Events (mouse, toque e
 * caneta; pressão modula a espessura quando o dispositivo a reporta) e
 * traço suavizado por curvas quadráticas pelos pontos médios.
 *
 * Form-associated: `value` é um data URL PNG (fundo --aet-color-surface +
 * tinta --aet-color-text, resolvidos em runtime — nenhum literal de cor;
 * o par fundo/tinta garante contraste no PNG exportado em qualquer tema)
 * e string vazia quando limpo. Participa de <form> via setFormValue,
 * validação `required` (valueMissing) e reset (volta ao atributo value).
 * Atribuir `value` (propriedade ou atributo) com um data URL o exibe como
 * imagem de fundo; desenhar por cima adiciona traços, limpar remove tudo.
 *
 * Alternativa acessível: com o atributo `typed`, um campo de texto
 * "assinar digitando" renderiza o nome digitado no pad e gera o mesmo
 * PNG (propriedades `mode`: 'drawn' | 'typed' | 'image' | '' e
 * `typedValue`). Desenhar limpa o texto e digitar limpa os traços — são
 * duas formas da mesma assinatura, nunca as duas somadas. Sem `typed`, o
 * canvas expõe label + estado + instruções via aria-label/aria-describedby
 * e os botões Limpar/Desfazer são botões reais; Ctrl/Cmd+Z desfaz.
 *
 * Resize: os traços vivem em coordenadas normalizadas (0..1) numa pilha;
 * mudar o tamanho (ResizeObserver) ou o devicePixelRatio redesenha da
 * pilha sem perder nada. Trocar linguagem/tema redesenha com a tinta nova.
 *
 * Eventos: input/change nativos no host + `aet-change`
 * { value, empty, mode } ao fim de cada traço, desfazer, limpar e digitar.
 * Métodos: clear(), undo(), focus(). Propriedades: value, isEmpty, mode,
 * typedValue.
 */
import { AetFormElement, define, esc, glassSurface, nextId, computedStyle } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .pad {
    position: relative;
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
    overflow: hidden;
  }
  :host([error]) .pad { border-color: var(--aet-color-danger); }
  :host([disabled]) .pad { opacity: var(--aet-opacity-disabled); }
  canvas {
    display: block; width: 100%; height: 100%;
    touch-action: none;
    cursor: crosshair;
  }
  :host([disabled]) canvas, :host([readonly]) canvas { cursor: default; }
  canvas:focus-visible {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: calc(var(--aet-border-focus-offset, 2px) * -1);
  }
  .placeholder {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    padding: var(--aet-space-4); text-align: center;
    color: var(--aet-color-text-muted); pointer-events: none;
  }
  .placeholder[hidden] { display: none; }
  .typed { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .typed[hidden] { display: none; }
  .typed label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .typed input {
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-input-bg); color: var(--aet-color-text);
  }
  .typed input:disabled { opacity: var(--aet-opacity-disabled); cursor: not-allowed; }
  .actions {
    display: flex; align-items: center; gap: var(--aet-space-2); flex-wrap: wrap;
  }
  .status {
    margin-inline-end: auto;
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  .status.signed { color: var(--aet-color-success); font-weight: var(--aet-weight-medium); }
  .action {
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-4);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    font: inherit; font-size: var(--aet-size-sm);
    font-weight: var(--aet-weight-semibold); cursor: pointer;
    box-shadow: var(--aet-shadow-sm);
  }
  .action:hover:not(:disabled) { border-color: var(--aet-color-accent); color: var(--aet-color-accent); }
  .action:disabled { opacity: var(--aet-opacity-disabled); cursor: not-allowed; }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .pad, .typed input { border-color: CanvasText; }
    .action { border-color: ButtonText; }
  }
`;

const clamp01 = (n) => Math.min(1, Math.max(0, n));

export class AetSignaturePad extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'readonly',
    'required', 'name', 'value', 'height', 'stroke-width', 'typed',
    'clear-label', 'undo-label', 'signed-label', 'empty-label',
    'typed-label', 'typed-placeholder', 'placeholder', 'instructions',
    'required-label'];

  constructor() {
    super(styles);
    this._strokes = [];        // pilha de traços (coordenadas normalizadas)
    this._current = null;      // traço em andamento
    this._typed = '';
    this._backdrop = null;     // HTMLImageElement vindo de `value`
    this._value = '';          // cache do data URL exportado
    this._appliedAttr = null;  // último atributo value já aplicado
    this._size = { w: 0, h: 0 };
    this._ink = null;          // cores resolvidas dos tokens (runtime)
  }

  get isEmpty() { return !this._strokes.length && !this._typed && !this._backdrop; }
  get mode() {
    if (this._strokes.length) return 'drawn';
    if (this._typed) return 'typed';
    if (this._backdrop) return 'image';
    return '';
  }
  get typedValue() { return this._typed; }
  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(value) { this.toggleAttribute('readonly', Boolean(value)); }

  get value() { return this._value; }
  set value(next) { this._applyValue(String(next ?? ''), { emit: false }); }

  get _locked() { return this.disabled || this.readonly || Boolean(this._formDisabled); }
  get _height() {
    const h = Number(this.getAttribute('height'));
    return Number.isFinite(h) && h > 0 ? Math.min(480, Math.max(80, h)) : 180;
  }
  get _strokeWidth() {
    const w = Number(this.getAttribute('stroke-width'));
    return Number.isFinite(w) && w > 0 ? Math.min(12, Math.max(0.5, w)) : 2.5;
  }

  render() {
    const id = nextId('aet-signature');
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="pad" part="pad">
          <canvas part="canvas" role="img" tabindex="0"
            aria-describedby="${id}-instructions ${id}-hint"></canvas>
          <span class="placeholder" aria-hidden="true"></span>
        </div>
        <div class="typed" part="typed" hidden>
          <label for="${id}-typed"></label>
          <input id="${id}-typed" part="typed-input" type="text"
            autocomplete="name" autocapitalize="words">
        </div>
        <div class="actions" part="actions">
          <span class="status" part="status" role="status"></span>
          <button class="action undo" part="undo" type="button"></button>
          <button class="action clear" part="clear" type="button"></button>
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
        <span class="sr-only" id="${id}-instructions"></span>
      </div>`);
    this._pad = this.$('.pad');
    this._canvas = this.$('canvas');
    this._typedInput = this.$('.typed input');
    this.$('.label').addEventListener('click', () => this.focus());
    this.$('.undo').addEventListener('click', () => this.undo());
    this.$('.clear').addEventListener('click', () => this.clear());
    this._canvas.addEventListener('pointerdown', (e) => this._onDown(e));
    this._canvas.addEventListener('pointermove', (e) => this._onMove(e));
    this._canvas.addEventListener('pointerup', (e) => this._onUp(e));
    this._canvas.addEventListener('pointercancel', (e) => this._onUp(e));
    this._canvas.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        this.undo();
      }
    });
    // Digitar é a alternativa ao desenho: limpa os traços e o PNG passa a
    // ser o nome renderizado. input/change nativos sobem (composed) e são
    // retargetados para o host; aqui só sincronizamos valor + aet-change.
    this._typedInput.addEventListener('input', () => {
      if (this._locked) return;
      this._typed = this._typedInput.value.trim();
      if (this._typed) { this._strokes = []; this._backdrop = null; }
      this._redraw();
      this._publish();
      this._syncChrome();
      this._emit('aet-change', { value: this._value, empty: this.isEmpty, mode: this.mode });
    });
  }

  connectedCallback() {
    super.connectedCallback();
    // Resize sem perder traços: redesenha da pilha normalizada.
    if (typeof ResizeObserver === 'function' && this._pad && !this._ro) {
      this._ro = new ResizeObserver(() => this._resize());
      this._ro.observe(this._pad);
    }
    // Trocar linguagem/tema muda a tinta: redesenha com o token novo.
    if (typeof MutationObserver === 'function' && !this._mo
        && typeof document !== 'undefined' && document.documentElement) {
      this._mo = new MutationObserver(() => { this._ink = null; this._redraw(); });
      this._mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-aether-theme', 'data-aether-language',
          'data-aether-mode', 'class', 'style'],
      });
    }
    this._resize();
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    this._ro = null;
    this._mo?.disconnect();
    this._mo = null;
  }

  // --- desenho -----------------------------------------------------------

  /** Resolve um token de cor para o valor computado (sem literal no fonte). */
  _resolveToken(token, property = 'color') {
    try {
      const probe = document.createElement('span');
      probe.style[property] = `var(${token})`;
      probe.style.display = 'none';
      this.shadowRoot.append(probe);
      const resolved = computedStyle(probe)[property];
      probe.remove();
      return resolved || '';
    } catch { return ''; }
  }

  _colors() {
    if (this._ink) return this._ink;
    const forced = typeof matchMedia === 'function'
      && matchMedia('(forced-colors: active)').matches;
    this._ink = forced
      ? { ink: 'CanvasText', guide: 'GrayText', bg: 'Canvas',
          font: this._resolveToken('--aet-font-display', 'fontFamily') }
      : {
          ink: this._resolveToken('--aet-color-text'),
          guide: this._resolveToken('--aet-color-border-strong'),
          bg: this._resolveToken('--aet-color-surface'),
          font: this._resolveToken('--aet-font-display', 'fontFamily'),
        };
    return this._ink;
  }

  _ctx() {
    try { return this._canvas?.getContext?.('2d') ?? null; } catch { return null; }
  }

  _resize() {
    if (!this._pad || !this._canvas) return;
    const w = this._pad.clientWidth || 0;
    const h = this._height;
    this._pad.style.height = `${h}px`;
    if (!w || (w === this._size.w && h === this._size.h)) {
      if (w) this._redraw();
      return;
    }
    this._size = { w, h };
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
    this._canvas.width = Math.round(w * dpr);
    this._canvas.height = Math.round(h * dpr);
    this._redraw();
  }

  /** Desenha imagem de fundo, nome digitado e traços num contexto w×h. */
  _paint(ctx, w, h, { guide = false } = {}) {
    const { ink, guide: guideColor, font } = this._colors();
    ctx.clearRect(0, 0, w, h);
    if (guide) {
      // Linha-guia da assinatura (só na tela, nunca no PNG exportado).
      ctx.save();
      ctx.strokeStyle = guideColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.82);
      ctx.lineTo(w * 0.94, h * 0.82);
      ctx.stroke();
      ctx.restore();
    }
    if (this._backdrop) {
      try { ctx.drawImage(this._backdrop, 0, 0, w, h); } catch { /* imagem inválida */ }
    }
    if (this._typed && !this._strokes.length) {
      ctx.save();
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      let size = Math.min(h * 0.42, 64);
      ctx.font = `italic ${size}px ${font || 'cursive'}`;
      const maxWidth = w * 0.88;
      const measured = ctx.measureText(this._typed).width;
      if (measured > maxWidth && measured > 0) {
        size = Math.max(14, size * (maxWidth / measured));
        ctx.font = `italic ${size}px ${font || 'cursive'}`;
      }
      ctx.fillText(this._typed, w / 2, h * 0.78);
      ctx.restore();
    }
    for (const stroke of this._strokes) this._paintStroke(ctx, stroke, w, h, ink);
    if (this._current) this._paintStroke(ctx, this._current, w, h, ink);
  }

  _paintStroke(ctx, stroke, w, h, ink) {
    const pts = stroke.points.map((p) => ({ x: p.x * w, y: p.y * h, p: p.p }));
    if (!pts.length) return;
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const widthAt = (p) => this._strokeWidth * (p > 0 ? 0.55 + p * 0.9 : 1);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, widthAt(pts[0].p) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    // Curvas quadráticas pelos pontos médios: o ponto amostrado vira o
    // controle e a curva passa pelos meios — traço suave sem jitter.
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let from = pts[0];
    for (let i = 1; i < pts.length; i += 1) {
      const to = i === pts.length - 1 ? pts[i] : mid(pts[i], pts[i + 1]);
      ctx.beginPath();
      ctx.lineWidth = widthAt((pts[i - 1].p + pts[i].p) / 2);
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, to.x, to.y);
      ctx.stroke();
      from = to;
    }
    ctx.restore();
  }

  _redraw() {
    const ctx = this._ctx();
    if (!ctx || !this._size.w) return;
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._paint(ctx, this._size.w, this._size.h, { guide: true });
  }

  /** Exporta o PNG (fundo da superfície + tinta) ou '' quando vazio. */
  _exportPng() {
    if (this.isEmpty) return '';
    try {
      const w = this._size.w || 600;
      const h = this._size.h || this._height;
      const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
      const out = document.createElement('canvas');
      out.width = Math.round(w * dpr);
      out.height = Math.round(h * dpr);
      const ctx = out.getContext('2d');
      if (!ctx) return '';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = this._colors().bg;
      ctx.fillRect(0, 0, w, h);
      this._paint(ctx, w, h);
      return out.toDataURL('image/png');
    } catch { return ''; }
  }

  // --- ponteiro ----------------------------------------------------------

  _point(event) {
    const rect = this._canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
      p: typeof event.pressure === 'number' ? event.pressure : 0,
    };
  }

  _onDown(event) {
    if (this._locked || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = this._point(event);
    if (!point) return;
    event.preventDefault();
    try { this._canvas.setPointerCapture(event.pointerId); } catch { /* sem captura */ }
    this._ink = null; // tinta pode ter mudado com o tema desde o último traço
    if (this._typed) { this._typed = ''; this._typedInput.value = ''; }
    this._current = { points: [point] };
    this._redraw();
    this._syncChrome();
  }

  _onMove(event) {
    if (!this._current || this._locked) return;
    const events = typeof event.getCoalescedEvents === 'function'
      ? event.getCoalescedEvents() : [event];
    for (const e of events.length ? events : [event]) {
      const point = this._point(e);
      if (!point) continue;
      const last = this._current.points[this._current.points.length - 1];
      const dx = (point.x - last.x) * (this._size.w || 1);
      const dy = (point.y - last.y) * (this._size.h || 1);
      if (dx * dx + dy * dy >= 1) this._current.points.push(point);
    }
    this._redraw();
  }

  _onUp(event) {
    if (!this._current) return;
    const point = this._point(event);
    if (point) this._current.points.push(point);
    this._strokes.push(this._current);
    this._current = null;
    this._redraw();
    this._commit();
  }

  // --- estado / form -----------------------------------------------------

  _commit() {
    this._publish();
    this._syncChrome();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: this._value, empty: this.isEmpty, mode: this.mode });
  }

  _publish() {
    this._value = this._exportPng();
    this._setFormValue(this._value || null);
    if (this._internals?.setValidity) {
      try {
        if (this.required && this.isEmpty) {
          this._internals.setValidity({ valueMissing: true },
            this.getAttribute('required-label') || 'Please sign.', this._canvas);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  _applyValue(next, { emit }) {
    this._strokes = [];
    this._current = null;
    this._typed = '';
    if (this._typedInput) this._typedInput.value = '';
    this._backdrop = null;
    if (next) {
      const img = new Image();
      img.onload = () => {
        this._backdrop = img;
        this._redraw();
        this._publish();
        this._syncChrome();
      };
      img.onerror = () => { this._backdrop = null; this._publish(); this._syncChrome(); };
      img.src = next;
      // Valor provisório até a imagem carregar (form já recebe o data URL).
      this._value = next;
      this._setFormValue(next);
    }
    this._redraw();
    if (!next) this._publish();
    this._syncChrome();
    if (emit) this._commit();
  }

  clear() {
    if (this._locked || this.isEmpty) return;
    this._strokes = [];
    this._current = null;
    this._typed = '';
    this._typedInput.value = '';
    this._backdrop = null;
    this._redraw();
    this._commit();
  }

  undo() {
    if (this._locked || !this._strokes.length) return;
    this._strokes.pop();
    this._redraw();
    this._commit();
  }

  _resetToAttribute() {
    const initial = this.getAttribute('value') || '';
    this._appliedAttr = initial;
    this._applyValue(initial, { emit: false });
  }

  focus(options) { this._canvas?.focus(options); }

  // --- sincronização visual/ARIA -----------------------------------------

  _syncChrome() {
    if (!this._canvas) return;
    const label = this.getAttribute('label') || 'Signature';
    const signed = this.getAttribute('signed-label') || 'Signed';
    const empty = this.getAttribute('empty-label') || 'Not signed yet';
    const status = this.$('.status');
    status.textContent = this.isEmpty ? empty : `✓ ${signed}`;
    status.classList.toggle('signed', !this.isEmpty);
    this._canvas.setAttribute('aria-label',
      `${label}: ${this.isEmpty ? empty : signed}`);
    this.$('.placeholder').hidden = !this.isEmpty;
    this.$('.undo').disabled = this._locked || !this._strokes.length;
    this.$('.clear').disabled = this._locked || this.isEmpty;
  }

  sync() {
    if (!this._canvas) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || '';
    this.$('.placeholder').textContent = this.getAttribute('placeholder') || '';
    this.$('.undo').textContent = this.getAttribute('undo-label') || 'Undo';
    this.$('.clear').textContent = this.getAttribute('clear-label') || 'Clear';
    const typed = this.hasAttribute('typed');
    this.$('.typed').hidden = !typed;
    this.$('.typed label').textContent =
      this.getAttribute('typed-label') || 'Or sign by typing your name';
    const typedPlaceholder = this.getAttribute('typed-placeholder');
    if (typedPlaceholder) this._typedInput.setAttribute('placeholder', typedPlaceholder);
    else this._typedInput.removeAttribute('placeholder');
    this._typedInput.disabled = this._locked;
    this._typedInput.readOnly = this.readonly;
    this._canvas.tabIndex = this.disabled || this._formDisabled ? -1 : 0;
    if (this.disabled || this._formDisabled) this._canvas.setAttribute('aria-disabled', 'true');
    else this._canvas.removeAttribute('aria-disabled');
    if (this.readonly) this._canvas.setAttribute('aria-readonly', 'true');
    else this._canvas.removeAttribute('aria-readonly');
    this.$('.sr-only').textContent = this.getAttribute('instructions')
      || ('Draw your signature with mouse, touch or pen. '
        + (typed ? 'Alternatively, type your name in the field below. ' : '')
        + 'Press Control Z to undo the last stroke.');
    // Atributo value aplicado uma vez por mudança (não a cada sync).
    const attrValue = this.getAttribute('value');
    if (attrValue !== null && attrValue !== this._appliedAttr) {
      this._appliedAttr = attrValue;
      this._applyValue(attrValue, { emit: false });
      return;
    }
    this._resize();
    this._publish();
    this._syncChrome();
  }
}

define('aet-signature-pad', AetSignaturePad);
