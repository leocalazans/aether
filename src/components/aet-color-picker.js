/**
 * <aet-color-picker label="Cor da marca" name="brand" value="#2563eb"
 *                   palette="Azul:#2563eb,Verde:#16a34a" required>
 * </aet-color-picker>
 *
 * Seletor de cor form-associated (ElementInternals, FormData pelo `name`,
 * reset volta ao atributo). Valor canônico: hex `#rrggbb` minúsculo.
 * - Swatches: radiogroup APG (roving tabindex, setas com grade,
 *   Home/End). Sem `palette`, a paleta padrão é tokenizada — cada
 *   swatch pinta com um token semântico (--aet-color-accent, -success…)
 *   e o valor escolhido é o hex resolvido da linguagem/tema atuais.
 *   Com `palette`, itens `Nome:#hex` ou só `#hex` (dados do consumidor).
 * - Entrada hex (com/sem `#`, 3 ou 6 dígitos) e HSL (H 0–360, S/L 0–100)
 *   com validação: valor inválido marca aria-invalid, mostra a mensagem
 *   (`invalid-label`) e bloqueia o submit via validade customizada, sem
 *   trocar o valor atual.
 * - Contraste WCAG do valor contra fundo claro (branco) e escuro
 *   (preto): razão + selos AA/AAA em texto (nunca só cor). Os rótulos
 *   são personalizáveis (`contrast-light-label`/`contrast-dark-label`,
 *   `hex-label`, `hsl-label`, `swatches-label`).
 * Emite input/change nativos e `aet-change` { value, hsl, contrast }.
 * Nota: hex aqui é dado do usuário (a cor escolhida), não estilo do DS —
 * todo o chrome do componente usa só tokens semânticos.
 */
import { AetFormElement, define, esc, glassSurface, nextId, computedStyle } from '../base.js';

/** Paleta padrão: papéis semânticos, resolvidos no tema/linguagem atuais. */
const TOKEN_PALETTE = [
  ['Accent', '--aet-color-accent'],
  ['Success', '--aet-color-success'],
  ['Warning', '--aet-color-warning'],
  ['Danger', '--aet-color-danger'],
  ['Info', '--aet-color-info'],
  ['Text', '--aet-color-text'],
  ['Muted', '--aet-color-text-muted'],
  ['Surface', '--aet-color-surface-raised'],
];

/** "#rgb" | "#rrggbb" | "rrggbb" -> [r,g,b] 0–255, ou null. */
export function parseHex(input) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(input ?? '').trim());
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** [r,g,b] 0–255 -> "#rrggbb". */
export function rgbToHex([r, g, b]) {
  return `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v)))
    .toString(16).padStart(2, '0')).join('')}`;
}

/** [r,g,b] 0–255 -> { h: 0–360, s: 0–100, l: 0–100 } (inteiros). */
export function rgbToHsl([r, g, b]) {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

/** h 0–360, s/l 0–100 -> [r,g,b] 0–255. */
export function hslToRgb(h, s, l) {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.min(100, Math.max(0, s)) / 100;
  const ln = Math.min(100, Math.max(0, l)) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const channel = (t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return [channel(hn + 1 / 3), channel(hn), channel(hn - 1 / 3)]
    .map((v) => Math.round(v * 255));
}

/** Luminância relativa WCAG de [r,g,b] 0–255. */
export function relativeLuminance([r, g, b]) {
  const linear = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Razão de contraste WCAG entre duas cores [r,g,b] (1–21). */
export function contrastRatio(a, b) {
  const [la, lb] = [relativeLuminance(a), relativeLuminance(b)];
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-2); }
  .label {
    font-size: var(--aet-size-sm);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
  }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .swatches {
    display: grid; gap: var(--aet-space-2);
    grid-template-columns: repeat(auto-fill, minmax(2.25rem, 2.25rem));
  }
  .swatch {
    width: 2.25rem; height: 2.25rem; padding: 0; cursor: pointer;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-sm);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  .swatch:hover:not(:disabled) {
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
    box-shadow: var(--aet-shadow-hover);
  }
  .swatch[aria-checked="true"] {
    outline: var(--aet-border-width-strong) solid var(--aet-color-text);
    outline-offset: var(--aet-border-focus-offset);
  }
  .swatch:disabled { cursor: default; }
  :host([disabled]) .swatches,
  :host([disabled]) .inputs,
  :host([disabled]) .contrast { opacity: var(--aet-opacity-disabled); }
  .inputs { display: flex; flex-wrap: wrap; align-items: end; gap: var(--aet-space-3); }
  .preview {
    width: var(--aet-control-height-md); height: var(--aet-control-height-md);
    flex: none; border-radius: var(--aet-radius-md);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    box-shadow: var(--aet-shadow-inset);
    background: var(--aet-color-surface-sunken);
  }
  .entry { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .entry label {
    font-size: var(--aet-size-xs); color: var(--aet-color-text-muted);
    font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-type-label-tracking);
    text-transform: var(--aet-type-label-transform);
  }
  .entry input {
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-inset);
    font-family: var(--aet-font-mono); font-size: var(--aet-size-sm);
  }
  .hex input { width: 7.5rem; }
  .hsl { display: flex; gap: var(--aet-space-2); }
  .hsl input { width: 4.5rem; }
  .entry input:focus {
    outline: var(--aet-border-focus-width) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset);
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-focus), var(--aet-shadow-inset);
  }
  .entry input[aria-invalid="true"] { border-color: var(--aet-color-danger); }
  .entry input:disabled {
    background: var(--aet-color-disabled-bg); color: var(--aet-color-disabled-text);
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .contrast { display: flex; flex-wrap: wrap; gap: var(--aet-space-2); }
  .chip {
    display: inline-flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-1) var(--aet-space-2);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    font-size: var(--aet-size-sm);
  }
  /* Branco/preto puros são os extremos de referência do WCAG (dado de
     medição, como a cor do usuário) — não são estilo do DS. */
  .chip.light { background: white; color: black; }
  .chip.dark { background: black; color: white; }
  .chip .sample { font-weight: var(--aet-weight-bold); }
  .chip .grade { font-weight: var(--aet-weight-semibold); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error {
    font-size: var(--aet-size-sm); color: var(--aet-color-danger);
    font-weight: var(--aet-weight-medium);
  }
  .hint:empty, .error:empty { display: none; }
  @media (forced-colors: active) {
    .swatch, .preview, .chip { border-color: CanvasText; forced-color-adjust: none; }
    .swatch[aria-checked="true"] { outline-color: Highlight; }
  }
`;

export class AetColorPicker extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'name', 'value',
    'palette', 'disabled', 'required', 'readonly', 'hex-label', 'hsl-label',
    'swatches-label', 'contrast-light-label', 'contrast-dark-label',
    'invalid-label'];

  constructor() {
    super(styles);
    this._value = null;
    this._invalid = false;
  }

  /** Valor canônico "#rrggbb" ou "" se nenhum. */
  get value() {
    const raw = this._value ?? this.getAttribute('value') ?? '';
    const rgb = parseHex(raw);
    return rgb ? rgbToHex(rgb) : '';
  }
  set value(next) {
    const rgb = parseHex(next);
    this._value = rgb ? rgbToHex(rgb) : '';
    this._invalid = false;
    this._paint();
    this._publish();
  }
  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(value) { this.toggleAttribute('readonly', Boolean(value)); }
  get palette() { return this.getAttribute('palette') || ''; }
  set palette(value) { this.setAttribute('palette', value); }
  /** { h, s, l } do valor atual, ou null. */
  get hsl() {
    const rgb = parseHex(this.value);
    return rgb ? rgbToHsl(rgb) : null;
  }
  /** { onLight, onDark } razões WCAG vs branco/preto, ou null. */
  get contrast() {
    const rgb = parseHex(this.value);
    if (!rgb) return null;
    return {
      onLight: contrastRatio(rgb, [255, 255, 255]),
      onDark: contrastRatio(rgb, [0, 0, 0]),
    };
  }

  render() {
    const id = nextId('aet-color');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="swatches" part="swatches" role="radiogroup"
             aria-labelledby="${id}-label"></div>
        <div class="inputs">
          <span class="preview" part="preview" aria-hidden="true"></span>
          <span class="entry hex">
            <label for="${id}-hex"></label>
            <input id="${id}-hex" part="hex-input" type="text" spellcheck="false"
                   autocomplete="off" placeholder="#rrggbb">
          </span>
          <span class="hsl" role="group">
            <span class="entry">
              <label for="${id}-h">H</label>
              <input id="${id}-h" part="hue-input" type="number" min="0" max="360" step="1">
            </span>
            <span class="entry">
              <label for="${id}-s">S %</label>
              <input id="${id}-s" part="saturation-input" type="number" min="0" max="100" step="1">
            </span>
            <span class="entry">
              <label for="${id}-l">L %</label>
              <input id="${id}-l" part="lightness-input" type="number" min="0" max="100" step="1">
            </span>
          </span>
        </div>
        <div class="contrast" part="contrast"></div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._group = this.$('.swatches');
    this._hexInput = this.$('.hex input');
    this._hslInputs = [...this.shadowRoot.querySelectorAll('.hsl input')];

    this._group.addEventListener('click', (event) => {
      const swatch = event.target.closest?.('.swatch');
      if (swatch && !swatch.disabled) this._selectSwatch(swatch, { focus: true });
    });
    this._group.addEventListener('keydown', (event) => this._onSwatchKeydown(event));

    this._hexInput.addEventListener('input', () => this._onHexInput());
    this._hexInput.addEventListener('change', () => {
      // Ao sair, texto inválido volta ao valor atual (já sinalizado).
      if (this._invalid) { this._invalid = false; this.sync(); }
    });
    for (const input of this._hslInputs) {
      input.addEventListener('change', () => this._onHslChange());
    }
    this._buildSwatches();
  }

  _paletteItems() {
    const raw = this.getAttribute('palette');
    if (!raw) {
      return TOKEN_PALETTE.map(([name, token]) => ({ name, token, hex: null }));
    }
    return raw.split(',').map((item) => item.trim()).filter(Boolean)
      .map((item) => {
        const [maybeName, maybeHex] = item.split(':').map((p) => p.trim());
        const hexPart = maybeHex ?? maybeName;
        const rgb = parseHex(hexPart);
        if (!rgb) return null;
        return {
          name: maybeHex ? maybeName : rgbToHex(rgb),
          token: null,
          hex: rgbToHex(rgb),
        };
      }).filter(Boolean);
  }

  _buildSwatches() {
    this._paletteKey = this.getAttribute('palette');
    this._items = this._paletteItems();
    this._group.innerHTML = this._items.map((item, i) => {
      const background = item.token ? `var(${item.token})` : item.hex;
      return `<button class="swatch" part="swatch" type="button" role="radio"
        data-index="${i}" aria-checked="false" tabindex="-1"
        aria-label="${esc(item.name)}" title="${esc(item.name)}"
        style="background:${background}"></button>`;
    }).join('');
    this._swatches = [...this._group.querySelectorAll('.swatch')];
    this._paint();
  }

  /** Hex de um swatch: o da paleta ou o token resolvido no tema atual. */
  _swatchHex(swatch) {
    const item = this._items[Number(swatch.dataset.index)];
    if (item.hex) return item.hex;
    try {
      const computed = computedStyle(swatch).backgroundColor;
      const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(computed || '');
      if (match) return rgbToHex(match.slice(1, 4).map(Number));
    } catch { /* ambiente sem layout */ }
    return '';
  }

  _blocked() {
    return this.disabled || Boolean(this._formDisabled) || this.readonly;
  }

  _selectSwatch(swatch, { focus = false } = {}) {
    if (this._blocked()) return;
    const hex = this._swatchHex(swatch);
    if (!hex) return;
    this.value = hex;
    if (focus) swatch.focus();
    this._announce();
  }

  _onSwatchKeydown(event) {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || !this._swatches.length) return;
    event.preventDefault();
    const current = this._swatches.indexOf(
      this.shadowRoot.activeElement ?? document.activeElement);
    const checked = this._swatches.findIndex(
      (s) => s.getAttribute('aria-checked') === 'true');
    const from = current >= 0 ? current : Math.max(0, checked);
    const columns = this._columns();
    let next = from;
    if (event.key === 'ArrowRight') next = from + 1;
    else if (event.key === 'ArrowLeft') next = from - 1;
    else if (event.key === 'ArrowDown') next = from + columns;
    else if (event.key === 'ArrowUp') next = from - columns;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this._swatches.length - 1;
    next = Math.min(this._swatches.length - 1, Math.max(0, next));
    this._selectSwatch(this._swatches[next], { focus: true });
  }

  _columns() {
    try {
      const cols = computedStyle(this._group).gridTemplateColumns;
      const count = cols ? cols.split(' ').filter(Boolean).length : 0;
      if (count > 0) return count;
    } catch { /* sem layout */ }
    return Math.min(8, this._swatches.length || 1);
  }

  _onHexInput() {
    if (this._blocked()) return;
    const text = this._hexInput.value.trim();
    if (!text) {
      this._invalid = false;
      this._value = '';
      this.sync({ keepHexText: true });
      this._announce();
      return;
    }
    const rgb = parseHex(text);
    if (rgb) {
      this._invalid = false;
      this._value = rgbToHex(rgb);
      this.sync({ keepHexText: true });
      this._announce();
    } else {
      this._invalid = true;
      this.sync({ keepHexText: true });
    }
  }

  _onHslChange() {
    if (this._blocked()) return;
    const [h, s, l] = this._hslInputs.map((input) => Number(input.value));
    const valid = [h, s, l].every(Number.isFinite)
      && h >= 0 && h <= 360 && s >= 0 && s <= 100 && l >= 0 && l <= 100;
    if (!valid) {
      this._invalid = true;
      this.sync();
      return;
    }
    this._invalid = false;
    this._value = rgbToHex(hslToRgb(h, s, l));
    this.sync();
    this._announce();
  }

  _announce() {
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', {
      value: this.value, hsl: this.hsl, contrast: this.contrast,
    });
  }

  _grade(ratio) {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA large';
    return '—';
  }

  _paint({ keepHexText = false } = {}) {
    if (!this._group) return;
    const value = this.value;
    const blocked = this._blocked();

    let checkedIndex = -1;
    this._swatches.forEach((swatch, i) => {
      const checked = Boolean(value) && this._swatchHex(swatch) === value;
      if (checked) checkedIndex = i;
      swatch.setAttribute('aria-checked', String(checked));
      swatch.disabled = blocked;
    });
    this._swatches.forEach((swatch, i) => {
      swatch.tabIndex = blocked ? -1
        : (i === (checkedIndex >= 0 ? checkedIndex : 0) ? 0 : -1);
    });

    this.$('.preview').style.background = value || '';
    if (!keepHexText) this._hexInput.value = value;
    this._hexInput.disabled = blocked;
    this._hexInput.setAttribute('aria-invalid', String(this._invalid));

    const hsl = this.hsl;
    this._hslInputs.forEach((input, i) => {
      input.disabled = blocked;
      const next = hsl ? String([hsl.h, hsl.s, hsl.l][i]) : '';
      if (document.activeElement !== input && this.shadowRoot.activeElement !== input) {
        input.value = next;
      }
      input.setAttribute('aria-invalid', String(this._invalid));
    });

    const contrast = this.contrast;
    const lightLabel = this.getAttribute('contrast-light-label') || 'On light';
    const darkLabel = this.getAttribute('contrast-dark-label') || 'On dark';
    this.$('.contrast').innerHTML = contrast ? `
      <span class="chip light"><span class="sample" style="color:${value}">Aa</span>
        ${esc(lightLabel)} <span class="grade">${contrast.onLight.toFixed(2)}:1 · ${this._grade(contrast.onLight)}</span></span>
      <span class="chip dark"><span class="sample" style="color:${value}">Aa</span>
        ${esc(darkLabel)} <span class="grade">${contrast.onDark.toFixed(2)}:1 · ${this._grade(contrast.onDark)}</span></span>`
      : '';
  }

  _publish() {
    this._setFormValue(this.value || null);
    if (!this._internals?.setValidity) return;
    try {
      if (this._invalid) {
        this._internals.setValidity({ customError: true },
          this.getAttribute('invalid-label') || 'Enter a valid color (hex or HSL).',
          this._hexInput);
      } else if (this.required && !this.value) {
        this._internals.setValidity({ valueMissing: true },
          'Please choose a color.', this._swatches?.[0] || this._hexInput);
      } else {
        this._internals.setValidity({});
      }
    } catch { /* sem validação */ }
  }

  sync(opts = {}) {
    if (!this._group) return;
    if (this._paletteKey !== this.getAttribute('palette')) {
      this._paletteKey = this.getAttribute('palette');
      this._buildSwatches();
    }
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    if (!label) {
      this._group.setAttribute('aria-label',
        this.getAttribute('swatches-label') || this.getAttribute('aria-label') || 'Color');
    } else {
      this._group.removeAttribute('aria-label');
    }
    this.$('.hex label').textContent = this.getAttribute('hex-label') || 'Hex';
    this.$('.hsl').setAttribute('aria-label',
      this.getAttribute('hsl-label') || 'HSL');

    const hint = this.getAttribute('hint') || '';
    const error = this.getAttribute('error')
      || (this._invalid
        ? (this.getAttribute('invalid-label') || 'Enter a valid color (hex or HSL).')
        : '');
    this.$('.hint').textContent = hint;
    this.$('.error').textContent = error;
    const describedBy = [
      hint ? this.$('.hint').id : '',
      error ? this.$('.error').id : '',
    ].filter(Boolean).join(' ');
    for (const target of [this._group, this._hexInput]) {
      if (describedBy) target.setAttribute('aria-describedby', describedBy);
      else target.removeAttribute('aria-describedby');
    }
    this._group.setAttribute('aria-invalid', String(Boolean(error)));
    this._group.setAttribute('aria-readonly', String(this.readonly));
    this._paint(opts);
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) {
    const checked = this._swatches?.find(
      (s) => s.getAttribute('aria-checked') === 'true');
    (checked || this._swatches?.[0] || this._hexInput)?.focus(options);
  }
}

define('aet-color-picker', AetColorPicker);
