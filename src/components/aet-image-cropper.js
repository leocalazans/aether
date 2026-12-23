/**
 * <aet-image-cropper label="Profile photo" name="photo" aspect="1"
 *   src="https://…/photo.jpg" hint="…" error="…" required disabled
 *   readonly crossorigin="anonymous"
 *   apply-label="Apply crop" reset-label="Reset">
 * </aet-image-cropper>
 *
 * Recorte de imagem em <canvas>: imagem + máscara escurecida fora do
 * retângulo de crop (token --aet-color-overlay resolvido em runtime;
 * os únicos pixels "crus" são os da imagem do usuário). `src` é URL ou
 * data URL. `aspect` fixa a proporção do recorte ("1", "16/9", "4:3",
 * "1.5"); sem `aspect`, recorte livre. Form-associated: `value` é o
 * data URL PNG do recorte aplicado (resolução natural da imagem) ou ''
 * antes de aplicar; participa de <form>/FormData, validação `required`
 * (valueMissing até aplicar) e reset (retângulo inicial, value '').
 * Imagem cross-origin sem CORS carrega mas o export falha (canvas
 * contaminado): use `crossorigin="anonymous"` com servidor que libere,
 * ou data URL. Falha de export emite `aet-error` { message } e mostra
 * export-error-label, sem perder o retângulo.
 *
 * Interação: arrastar dentro move, alças (cantos/bordas) redimensionam,
 * arrastar fora desenha um retângulo novo — Pointer Events com captura
 * (mouse/toque/caneta). Teclado: a região de crop é focável; setas
 * movem (1% da imagem), Shift+setas redimensiona (com `aspect`, escala
 * mantendo a proporção), Enter aplica. Instruções em instructions /
 * aria-describedby, estado em região role="status" (tamanho do recorte
 * em px via crop-size-label "{width} × {height}", applied-label).
 *
 * Eventos: `aet-crop` { dataUrl, rect, pixelRect } ao aplicar (rect
 * normalizado 0..1 {x,y,width,height}; pixelRect na resolução natural),
 * `aet-change` { value, rect } ao aplicar/resetar, input/change nativos
 * no host. Métodos: apply(), reset(), focus(). Propriedades: value,
 * rect (get cópia; set valida/clampa/respeita aspect), src, aspect.
 * Sem contexto 2d (ex.: happy-dom) nada quebra: retângulo, teclado,
 * estado e validade funcionam; só desenho/export ficam indisponíveis.
 *
 * Labels EN personalizáveis: label, crop-label, apply-label,
 * reset-label, empty-label, loading-label, load-error-label,
 * export-error-label, applied-label, crop-size-label, instructions,
 * required-label.
 */
import { AetFormElement, define, esc, glassSurface, nextId, computedStyle } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .stage {
    position: relative; width: 100%; aspect-ratio: 4 / 3;
    max-height: calc(var(--aet-control-height-md) * 10);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
    overflow: hidden;
    touch-action: none;
    user-select: none;
  }
  :host([error]) .stage { border-color: var(--aet-color-danger); }
  :host([disabled]) .stage { opacity: var(--aet-opacity-disabled); }
  canvas { display: block; width: 100%; height: 100%; }
  .placeholder {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    padding: var(--aet-space-4); text-align: center;
    color: var(--aet-color-text-muted); pointer-events: none;
  }
  .placeholder[hidden] { display: none; }
  .crop {
    position: absolute; box-sizing: border-box;
    border: var(--aet-border-width-strong, 2px) solid var(--aet-color-accent);
    box-shadow: var(--aet-shadow-sm);
    cursor: move;
  }
  .crop[hidden] { display: none; }
  .crop:focus-visible {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset, 2px);
  }
  :host([disabled]) .crop, :host([readonly]) .crop { cursor: default; }
  .handle {
    position: absolute; width: var(--aet-space-3); height: var(--aet-space-3);
    transform: translate(-50%, -50%);
    background: var(--aet-color-surface-raised);
    border: var(--aet-border-width-strong, 2px) solid var(--aet-color-accent);
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-sm);
  }
  .handle[data-dir="nw"] { left: 0; top: 0; cursor: nwse-resize; }
  .handle[data-dir="n"]  { left: 50%; top: 0; cursor: ns-resize; }
  .handle[data-dir="ne"] { left: 100%; top: 0; cursor: nesw-resize; }
  .handle[data-dir="e"]  { left: 100%; top: 50%; cursor: ew-resize; }
  .handle[data-dir="se"] { left: 100%; top: 100%; cursor: nwse-resize; }
  .handle[data-dir="s"]  { left: 50%; top: 100%; cursor: ns-resize; }
  .handle[data-dir="sw"] { left: 0; top: 100%; cursor: nesw-resize; }
  .handle[data-dir="w"]  { left: 0; top: 50%; cursor: ew-resize; }
  :host([disabled]) .handle, :host([readonly]) .handle { display: none; }
  .actions {
    display: flex; align-items: center; gap: var(--aet-space-2); flex-wrap: wrap;
  }
  .status {
    margin-inline-end: auto;
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  .status.applied { color: var(--aet-color-success); font-weight: var(--aet-weight-medium); }
  .status.failed { color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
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
  .action.primary {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    border-color: var(--aet-color-accent);
  }
  .action:hover:not(:disabled) { border-color: var(--aet-color-accent); }
  .action.primary:hover:not(:disabled) {
    background: var(--aet-color-accent-hover); color: var(--aet-color-on-accent);
  }
  .action:disabled { opacity: var(--aet-opacity-disabled); cursor: not-allowed; }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .stage { border-color: CanvasText; }
    .crop { border-color: Highlight; box-shadow: none; }
    .handle { background: Canvas; border-color: Highlight; }
    .action { border-color: ButtonText; }
  }
`;

const MIN_SIZE = 0.05; // lado mínimo do recorte (fração da imagem)
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** "16/9" | "4:3" | "1.5" -> razão largura/altura, ou null (livre). */
export function parseAspect(raw) {
  if (raw == null || raw === '') return null;
  const parts = String(raw).trim().split(/[/:]/);
  const ratio = parts.length === 2
    ? Number(parts[0]) / Number(parts[1])
    : Number(parts[0]);
  return Number.isFinite(ratio) && ratio > 0 ? ratio : null;
}

export class AetImageCropper extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'readonly',
    'required', 'name', 'src', 'aspect', 'crossorigin', 'crop-label',
    'apply-label', 'reset-label', 'empty-label', 'loading-label',
    'load-error-label', 'export-error-label', 'applied-label',
    'crop-size-label', 'instructions', 'required-label'];

  constructor() {
    super(styles);
    this._img = null;          // HTMLImageElement carregada
    this._state = 'empty';     // empty | loading | ready | error
    this._loadedSrc = null;
    this._rect = { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };
    this._rectTouched = false;
    this._value = '';
    this._appliedRect = null;
    this._drag = null;
    this._overlay = null;      // cor da máscara resolvida do token
    this._statusOverride = null; // { text, kind } transitório (erro/aplicado)
  }

  get src() { return this.getAttribute('src') ?? ''; }
  set src(value) {
    if (value) this.setAttribute('src', value);
    else this.removeAttribute('src');
  }
  get aspect() { return parseAspect(this.getAttribute('aspect')); }
  set aspect(value) {
    if (value == null || value === '') this.removeAttribute('aspect');
    else this.setAttribute('aspect', String(value));
  }
  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(value) { this.toggleAttribute('readonly', Boolean(value)); }
  get _locked() { return this.disabled || this.readonly || Boolean(this._formDisabled); }

  get value() { return this._value; }
  set value(next) {
    this._value = String(next ?? '');
    this._setFormValue(this._value || null);
    this._syncValidity();
    this._syncChrome();
  }

  get rect() { return { ...this._rect }; }
  set rect(next) {
    if (!next) return;
    this._rect = this._normalizeRect({
      x: Number(next.x), y: Number(next.y),
      width: Number(next.width), height: Number(next.height),
    });
    this._rectTouched = true;
    this._draw();
    this._syncChrome();
  }

  /** Razão natural da imagem (1 até carregar). */
  get _imageRatio() {
    return this._img?.naturalWidth && this._img?.naturalHeight
      ? this._img.naturalWidth / this._img.naturalHeight : 1;
  }

  /**
   * Clampa o retângulo à imagem, aplica tamanho mínimo e, com aspect,
   * deriva a altura da largura (proporção em pixels naturais).
   */
  _normalizeRect(rect) {
    const aspect = this.aspect;
    let { x, y, width, height } = rect;
    if (![x, y, width, height].every(Number.isFinite)) {
      return { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };
    }
    width = clamp(width, MIN_SIZE, 1);
    height = clamp(height, MIN_SIZE, 1);
    if (aspect) {
      // width*imgW / (height*imgH) = aspect
      height = (width * this._imageRatio) / aspect;
      if (height > 1) { height = 1; width = (height * aspect) / this._imageRatio; }
      if (height < MIN_SIZE) {
        height = MIN_SIZE;
        width = clamp((height * aspect) / this._imageRatio, MIN_SIZE, 1);
        height = (width * this._imageRatio) / aspect;
      }
    }
    x = clamp(x, 0, 1 - width);
    y = clamp(y, 0, 1 - height);
    return { x, y, width, height };
  }

  /** Retângulo inicial: maior área centrada (80% ou o que o aspect pede). */
  _defaultRect() {
    const aspect = this.aspect;
    if (!aspect) return { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };
    let width = 0.8;
    let height = (width * this._imageRatio) / aspect;
    if (height > 0.8) { height = 0.8; width = (height * aspect) / this._imageRatio; }
    return {
      x: (1 - width) / 2, y: (1 - height) / 2, width, height,
    };
  }

  render() {
    const id = nextId('aet-cropper');
    const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
      .map((dir) => `<span class="handle" part="handle" data-dir="${dir}" aria-hidden="true"></span>`)
      .join('');
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="stage" part="stage">
          <canvas part="canvas" aria-hidden="true"></canvas>
          <span class="placeholder" aria-hidden="true"></span>
          <div class="crop" part="crop" tabindex="0" role="group"
            aria-describedby="${id}-instructions ${id}-hint" hidden>${handles}</div>
        </div>
        <div class="actions" part="actions">
          <span class="status" part="status" role="status"></span>
          <button class="action reset" part="reset" type="button"></button>
          <button class="action primary apply" part="apply" type="button"></button>
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
        <span class="sr-only" id="${id}-instructions"></span>
      </div>`);
    this._stage = this.$('.stage');
    this._canvas = this.$('canvas');
    this._crop = this.$('.crop');
    this.$('.label').addEventListener('click', () => this.focus());
    this.$('.apply').addEventListener('click', () => this.apply());
    this.$('.reset').addEventListener('click', () => this.reset());
    this._stage.addEventListener('pointerdown', (e) => this._onDown(e));
    this._stage.addEventListener('pointermove', (e) => this._onMove(e));
    this._stage.addEventListener('pointerup', (e) => this._onUp(e));
    this._stage.addEventListener('pointercancel', (e) => this._onUp(e));
    this._crop.addEventListener('keydown', (e) => this._onKey(e));
  }

  connectedCallback() {
    super.connectedCallback();
    if (typeof ResizeObserver === 'function' && this._stage && !this._ro) {
      this._ro = new ResizeObserver(() => this._draw());
      this._ro.observe(this._stage);
    }
    // Trocar linguagem/tema muda a máscara: redesenha com o token novo.
    if (typeof MutationObserver === 'function' && !this._mo
      && typeof document !== 'undefined' && document.documentElement) {
      this._mo = new MutationObserver(() => { this._overlay = null; this._draw(); });
      this._mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-aether-theme', 'data-aether-language',
          'data-aether-mode', 'class', 'style'],
      });
    }
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    this._ro = null;
    this._mo?.disconnect();
    this._mo = null;
  }

  /* --- imagem --- */

  _loadImage() {
    const src = this.src;
    if (src === this._loadedSrc) return;
    this._loadedSrc = src;
    this._img = null;
    this._statusOverride = null;
    if (!src) { this._state = 'empty'; return; }
    if (typeof Image !== 'function') {
      // Ambiente sem Image (testes): estado coerente, sem desenho.
      this._state = 'ready';
      return;
    }
    this._state = 'loading';
    const img = new Image();
    const crossOrigin = this.getAttribute('crossorigin');
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload = () => {
      if (this._loadedSrc !== src) return;
      this._img = img;
      this._state = 'ready';
      if (!this._rectTouched) this._rect = this._defaultRect();
      else this._rect = this._normalizeRect(this._rect);
      this._draw();
      this._syncChrome();
    };
    img.onerror = () => {
      if (this._loadedSrc !== src) return;
      this._img = null;
      this._state = 'error';
      this._draw();
      this._syncChrome();
    };
    img.src = src;
  }

  _ctx() {
    try { return this._canvas?.getContext?.('2d') ?? null; } catch { return null; }
  }

  _resolveOverlay() {
    if (this._overlay !== null) return this._overlay;
    try {
      const forced = typeof matchMedia === 'function'
        && matchMedia('(forced-colors: active)').matches;
      if (forced) { this._overlay = ''; return this._overlay; }
      const probe = document.createElement('span');
      probe.style.color = 'var(--aet-color-overlay)';
      probe.style.display = 'none';
      this.shadowRoot.append(probe);
      this._overlay = computedStyle(probe).color || '';
      probe.remove();
    } catch { this._overlay = ''; }
    return this._overlay;
  }

  _draw() {
    if (!this._canvas || !this._stage) return;
    // Posição do retângulo DOM (funciona mesmo sem contexto 2d).
    const { x, y, width, height } = this._rect;
    this._crop.style.left = `${x * 100}%`;
    this._crop.style.top = `${y * 100}%`;
    this._crop.style.width = `${width * 100}%`;
    this._crop.style.height = `${height * 100}%`;
    this._crop.hidden = this._state !== 'ready';
    if (this._img?.naturalWidth) {
      this._stage.style.aspectRatio = `${this._img.naturalWidth} / ${this._img.naturalHeight}`;
    }
    const ctx = this._ctx();
    const w = this._stage.clientWidth || 0;
    const h = this._stage.clientHeight || 0;
    if (!ctx || !w || !h) return;
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
    if (this._canvas.width !== Math.round(w * dpr)
      || this._canvas.height !== Math.round(h * dpr)) {
      this._canvas.width = Math.round(w * dpr);
      this._canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!this._img) return;
    try { ctx.drawImage(this._img, 0, 0, w, h); } catch { return; }
    // Máscara: escurece tudo e redesenha o recorte em brilho total.
    const overlay = this._resolveOverlay();
    if (overlay) {
      ctx.save();
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, w, h);
      ctx.beginPath();
      ctx.rect(x * w, y * h, width * w, height * h);
      ctx.clip();
      ctx.drawImage(this._img, 0, 0, w, h);
      ctx.restore();
    }
  }

  /* --- ponteiro / teclado --- */

  _point(event) {
    const box = this._stage.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    return {
      x: clamp((event.clientX - box.left) / box.width, 0, 1),
      y: clamp((event.clientY - box.top) / box.height, 0, 1),
    };
  }

  _onDown(event) {
    if (this._locked || this._state !== 'ready' || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = this._point(event);
    if (!point) return;
    event.preventDefault();
    try { this._stage.setPointerCapture(event.pointerId); } catch { /* sem captura */ }
    const dir = event.target?.dataset?.dir;
    const { x, y, width, height } = this._rect;
    const inside = point.x >= x && point.x <= x + width
      && point.y >= y && point.y <= y + height;
    if (dir) {
      this._drag = { kind: 'resize', dir, start: point, rect: { ...this._rect } };
    } else if (inside) {
      this._drag = { kind: 'move', start: point, rect: { ...this._rect } };
    } else {
      this._drag = { kind: 'create', start: point, rect: { ...this._rect } };
      this._rect = this._normalizeRect(
        { x: point.x, y: point.y, width: MIN_SIZE, height: MIN_SIZE });
    }
    this._rectTouched = true;
    this._statusOverride = null;
    this._crop.focus({ preventScroll: true });
    this._draw();
    this._syncChrome();
  }

  _onMove(event) {
    if (!this._drag || this._locked) return;
    const point = this._point(event);
    if (!point) return;
    const { kind, dir, start, rect } = this._drag;
    const dx = point.x - start.x;
    const dy = point.y - start.y;
    if (kind === 'move') {
      this._rect = this._normalizeRect({ ...rect, x: rect.x + dx, y: rect.y + dy });
    } else if (kind === 'create') {
      const x = Math.min(start.x, point.x);
      const y = Math.min(start.y, point.y);
      let width = Math.abs(point.x - start.x);
      let height = Math.abs(point.y - start.y);
      if (this.aspect) {
        // Cresce a partir do ponto inicial mantendo a proporção.
        height = (width * this._imageRatio) / this.aspect;
        const next = this._normalizeRect({ x: start.x, y: start.y, width, height });
        if (point.x < start.x) next.x = clamp(start.x - next.width, 0, 1 - next.width);
        if (point.y < start.y) next.y = clamp(start.y - next.height, 0, 1 - next.height);
        this._rect = next;
      } else {
        this._rect = this._normalizeRect({ x, y, width, height });
      }
    } else {
      // Resize: bordas opostas ficam ancoradas.
      let { x, y, width, height } = rect;
      if (dir.includes('e')) width = rect.width + dx;
      if (dir.includes('w')) { width = rect.width - dx; x = rect.x + dx; }
      if (dir.includes('s')) height = rect.height + dy;
      if (dir.includes('n')) { height = rect.height - dy; y = rect.y + dy; }
      if (this.aspect && (dir === 'n' || dir === 's')) {
        // Borda horizontal com aspect: altura manda, largura deriva.
        width = (clamp(height, MIN_SIZE, 1) * this.aspect) / this._imageRatio;
      }
      const next = this._normalizeRect({ x, y, width, height });
      // Reancora o lado fixo depois do clamp/proporção.
      if (dir.includes('w')) next.x = clamp(rect.x + rect.width - next.width, 0, 1 - next.width);
      if (dir.includes('n')) next.y = clamp(rect.y + rect.height - next.height, 0, 1 - next.height);
      this._rect = next;
    }
    this._draw();
    this._syncChrome();
  }

  _onUp() { this._drag = null; }

  _onKey(event) {
    if (this._locked || this._state !== 'ready') return;
    const step = event.altKey ? 0.001 : 0.01;
    const rect = { ...this._rect };
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (event.key === 'Enter') {
      event.preventDefault();
      this.apply();
      return;
    }
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    this._rectTouched = true;
    this._statusOverride = null;
    if (event.shiftKey) {
      // Shift+setas redimensiona (canto superior esquerdo ancorado).
      if (event.key === 'ArrowRight') rect.width += step;
      if (event.key === 'ArrowLeft') rect.width -= step;
      if (event.key === 'ArrowDown') {
        rect.height += step;
        if (this.aspect) rect.width = (rect.height * this.aspect) / this._imageRatio;
      }
      if (event.key === 'ArrowUp') {
        rect.height -= step;
        if (this.aspect) rect.width = (rect.height * this.aspect) / this._imageRatio;
      }
    } else {
      if (event.key === 'ArrowRight') rect.x += step;
      if (event.key === 'ArrowLeft') rect.x -= step;
      if (event.key === 'ArrowDown') rect.y += step;
      if (event.key === 'ArrowUp') rect.y -= step;
    }
    this._rect = this._normalizeRect(rect);
    this._draw();
    this._syncChrome();
  }

  /* --- aplicar / resetar / form --- */

  _pixelRect() {
    const w = this._img?.naturalWidth || 0;
    const h = this._img?.naturalHeight || 0;
    if (!w || !h) return null;
    return {
      x: Math.round(this._rect.x * w),
      y: Math.round(this._rect.y * h),
      width: Math.max(1, Math.round(this._rect.width * w)),
      height: Math.max(1, Math.round(this._rect.height * h)),
    };
  }

  /** Exporta o recorte como PNG na resolução natural; '' se impossível. */
  _exportPng() {
    const pixel = this._pixelRect();
    if (!pixel || !this._img) return '';
    try {
      const out = document.createElement('canvas');
      out.width = pixel.width;
      out.height = pixel.height;
      const ctx = out.getContext('2d');
      if (!ctx) return '';
      ctx.drawImage(this._img, pixel.x, pixel.y, pixel.width, pixel.height,
        0, 0, pixel.width, pixel.height);
      return out.toDataURL('image/png');
    } catch { return ''; }
  }

  apply() {
    if (this._locked || this._state !== 'ready') return '';
    const dataUrl = this._exportPng();
    if (!dataUrl) {
      const message = this.getAttribute('export-error-label')
        || 'Could not export the crop (image blocked by CORS?).';
      this._statusOverride = { text: message, kind: 'failed' };
      this._syncChrome();
      this._emit('aet-error', { message });
      return '';
    }
    this._value = dataUrl;
    this._appliedRect = { ...this._rect };
    this._statusOverride = {
      text: this.getAttribute('applied-label') || 'Crop applied',
      kind: 'applied',
    };
    this._setFormValue(dataUrl);
    this._syncValidity();
    this._syncChrome();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-crop', {
      dataUrl, rect: { ...this._rect }, pixelRect: this._pixelRect(),
    });
    this._emit('aet-change', { value: dataUrl, rect: { ...this._rect } });
    return dataUrl;
  }

  reset() {
    if (this._locked) return;
    this._rect = this._defaultRect();
    this._rectTouched = false;
    this._value = '';
    this._appliedRect = null;
    this._statusOverride = null;
    this._setFormValue(null);
    this._syncValidity();
    this._draw();
    this._syncChrome();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: '', rect: { ...this._rect } });
  }

  _resetToAttribute() {
    this._rect = this._defaultRect();
    this._rectTouched = false;
    this._value = '';
    this._appliedRect = null;
    this._statusOverride = null;
    this._setFormValue(null);
    this._syncValidity();
    this._draw();
    this._syncChrome();
  }

  _syncValidity() {
    if (!this._internals?.setValidity) return;
    try {
      if (this.required && !this._value) {
        this._internals.setValidity({ valueMissing: true },
          this.getAttribute('required-label') || 'Please apply a crop.',
          this._crop);
      } else this._internals.setValidity({});
    } catch { /* sem validação */ }
  }

  focus(options) { this._crop?.focus(options); }
  checkValidity() { return this._internals?.checkValidity?.() ?? true; }
  reportValidity() { return this._internals?.reportValidity?.() ?? true; }

  /* --- sincronização visual/ARIA --- */

  _syncChrome() {
    if (!this._crop) return;
    const pixel = this._pixelRect();
    const size = pixel
      ? (this.getAttribute('crop-size-label') || '{width} × {height} px')
        .replace('{width}', String(pixel.width))
        .replace('{height}', String(pixel.height))
      : '';
    const status = this.$('.status');
    if (this._statusOverride) {
      status.textContent = size && this._statusOverride.kind === 'applied'
        ? `${this._statusOverride.text} · ${size}` : this._statusOverride.text;
      status.className = `status ${this._statusOverride.kind}`;
    } else {
      status.textContent = size;
      status.className = 'status';
    }
    const placeholder = this.$('.placeholder');
    placeholder.hidden = this._state === 'ready';
    placeholder.textContent = this._state === 'loading'
      ? (this.getAttribute('loading-label') || 'Loading image…')
      : this._state === 'error'
        ? (this.getAttribute('load-error-label') || 'Could not load the image.')
        : (this.getAttribute('empty-label') || 'No image selected.');
    const label = this.getAttribute('crop-label')
      || this.getAttribute('label') || 'Crop area';
    this._crop.setAttribute('aria-label', size ? `${label}: ${size}` : label);
    this._crop.tabIndex = this._locked || this._state !== 'ready' ? -1 : 0;
    if (this.disabled || this._formDisabled) this._crop.setAttribute('aria-disabled', 'true');
    else this._crop.removeAttribute('aria-disabled');
    if (this.readonly) this._crop.setAttribute('aria-readonly', 'true');
    else this._crop.removeAttribute('aria-readonly');
    this.$('.apply').disabled = this._locked || this._state !== 'ready';
    this.$('.reset').disabled = this._locked || this._state !== 'ready';
  }

  sync() {
    if (!this._crop) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || '';
    this.$('.apply').textContent = this.getAttribute('apply-label') || 'Apply crop';
    this.$('.reset').textContent = this.getAttribute('reset-label') || 'Reset';
    this.$('.sr-only').textContent = this.getAttribute('instructions')
      || ('Drag to move the crop area, drag its handles to resize, or drag '
        + 'outside it to draw a new one. With the crop area focused, arrow '
        + 'keys move it, Shift plus arrow keys resize it, and Enter applies.');
    this._loadImage();
    // Até o usuário tocar, o retângulo é o padrão centrado — já com o
    // aspect aplicado mesmo antes de a imagem carregar.
    if (!this._rectTouched) this._rect = this._defaultRect();
    else this._rect = this._normalizeRect(this._rect);
    this._draw();
    this._syncValidity();
    this._syncChrome();
  }
}

define('aet-image-cropper', AetImageCropper);
