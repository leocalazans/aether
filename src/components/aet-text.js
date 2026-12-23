/**
 * <aet-text variant="body|lead|caption|label|overline"
 *           size="xs|sm|md|lg|xl|display"
 *           weight="normal|medium|semibold|bold"
 *           tone="default|muted|accent|success|warning|danger|info|inherit"
 *           align="start|center|end" as="p|span|div|li|strong|em|small"
 *           truncate lines="2">Texto</aet-text>
 *
 * <aet-heading level="1..6" size weight tone align truncate lines>
 *   Título
 * </aet-heading>
 *
 * Primitivas tipográficas tokenizadas: tamanho/peso/tracking/caixa vêm dos
 * tokens da linguagem (type.*), sem ramo por linguagem. `aet-heading`
 * renderiza o h1–h6 semântico do `level` (a hierarquia do documento manda;
 * `size` só muda o visual, nunca o nível). `aet-text` usa <p> por padrão;
 * `as` troca a tag semântica sem mudar o estilo.
 */
import { AetElement, define } from '../base.js';

const shared = /* css */ `
  :host { display: block; }
  .text { margin: 0; overflow-wrap: break-word; }
  :host([align="center"]) .text { text-align: center; }
  :host([align="end"]) .text { text-align: end; }
  :host([tone="muted"]) .text { color: var(--aet-color-text-muted); }
  :host([tone="accent"]) .text { color: var(--aet-color-accent); }
  :host([tone="success"]) .text { color: var(--aet-color-success); }
  :host([tone="warning"]) .text { color: var(--aet-color-warning); }
  :host([tone="danger"]) .text { color: var(--aet-color-danger); }
  :host([tone="info"]) .text { color: var(--aet-color-info); }
  :host([tone="inherit"]) .text { color: inherit; }
  :host([weight="normal"]) .text { font-weight: var(--aet-weight-normal); }
  :host([weight="medium"]) .text { font-weight: var(--aet-weight-medium); }
  :host([weight="semibold"]) .text { font-weight: var(--aet-weight-semibold); }
  :host([weight="bold"]) .text { font-weight: var(--aet-weight-bold); }
  :host([size="xs"]) .text { font-size: var(--aet-size-xs); }
  :host([size="sm"]) .text { font-size: var(--aet-size-sm); }
  :host([size="md"]) .text { font-size: var(--aet-size-md); }
  :host([size="lg"]) .text { font-size: var(--aet-size-lg); }
  :host([size="xl"]) .text { font-size: var(--aet-size-xl); }
  :host([size="display"]) .text { font-size: var(--aet-size-display); }
  :host([truncate]) .text {
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  :host([lines]) .text {
    display: -webkit-box; -webkit-box-orient: vertical; white-space: normal;
    -webkit-line-clamp: var(--_aet-lines, 2); overflow: hidden;
  }
`;

const textStyles = /* css */ `
  ${shared}
  .text {
    font-family: var(--aet-font-body, var(--aet-font-sans));
    font-size: var(--aet-size-md);
    line-height: var(--aet-leading-normal);
    color: var(--aet-color-text);
  }
  :host([variant="lead"]) .text {
    font-size: var(--aet-size-lg); color: var(--aet-color-text-muted);
  }
  :host([variant="caption"]) .text {
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  :host([variant="label"]) .text {
    font-family: var(--aet-font-display);
    font-size: var(--aet-size-sm);
    font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-type-label-tracking);
    text-transform: var(--aet-type-label-transform);
    line-height: var(--aet-leading-tight);
  }
  :host([variant="overline"]) .text {
    font-family: var(--aet-font-display);
    font-size: var(--aet-size-xs);
    font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-tracking-wide);
    text-transform: uppercase;
    line-height: var(--aet-leading-tight);
    color: var(--aet-color-text-muted);
  }
  /* size/tone/weight explícitos vencem a variante (mesma especificidade,
     declarados depois das variantes via ordem no cascade do shadow). */
  :host([size="xs"]) .text { font-size: var(--aet-size-xs); }
  :host([size="sm"]) .text { font-size: var(--aet-size-sm); }
  :host([size="md"]) .text { font-size: var(--aet-size-md); }
  :host([size="lg"]) .text { font-size: var(--aet-size-lg); }
  :host([size="xl"]) .text { font-size: var(--aet-size-xl); }
  :host([size="display"]) .text { font-size: var(--aet-size-display); }
  :host([tone="default"]) .text { color: var(--aet-color-text); }
  :host([tone="muted"]) .text { color: var(--aet-color-text-muted); }
  :host([tone="accent"]) .text { color: var(--aet-color-accent); }
  :host([tone="success"]) .text { color: var(--aet-color-success); }
  :host([tone="warning"]) .text { color: var(--aet-color-warning); }
  :host([tone="danger"]) .text { color: var(--aet-color-danger); }
  :host([tone="info"]) .text { color: var(--aet-color-info); }
  :host([tone="inherit"]) .text { color: inherit; }
  :host([weight="normal"]) .text { font-weight: var(--aet-weight-normal); }
  :host([weight="medium"]) .text { font-weight: var(--aet-weight-medium); }
  :host([weight="semibold"]) .text { font-weight: var(--aet-weight-semibold); }
  :host([weight="bold"]) .text { font-weight: var(--aet-weight-bold); }
`;

const headingStyles = /* css */ `
  ${shared}
  .text {
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
    color: var(--aet-color-text);
    text-wrap: balance;
  }
  :host([level="1"]) .text { font-size: calc(var(--aet-size-display) * var(--aet-type-heading-scale)); }
  :host:not([level]) .text,
  :host([level="2"]) .text { font-size: calc(var(--aet-size-xl) * var(--aet-type-heading-scale)); }
  :host([level="3"]) .text { font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale)); }
  :host([level="4"]) .text { font-size: calc(var(--aet-size-md) * var(--aet-type-heading-scale)); }
  :host([level="5"]) .text { font-size: calc(var(--aet-size-sm) * var(--aet-type-heading-scale)); }
  :host([level="6"]) .text { font-size: calc(var(--aet-size-xs) * var(--aet-type-heading-scale)); }
  /* size explícito vence o tamanho do nível (visual ≠ hierarquia). */
  :host([size="xs"]) .text { font-size: var(--aet-size-xs); }
  :host([size="sm"]) .text { font-size: var(--aet-size-sm); }
  :host([size="md"]) .text { font-size: var(--aet-size-md); }
  :host([size="lg"]) .text { font-size: var(--aet-size-lg); }
  :host([size="xl"]) .text { font-size: var(--aet-size-xl); }
  :host([size="display"]) .text { font-size: var(--aet-size-display); }
`;

const TEXT_TAGS = ['p', 'span', 'div', 'li', 'strong', 'em', 'small'];

class AetTextBase extends AetElement {
  _tag() { return 'p'; }

  render() { this._build(); }

  _build() {
    const tag = this._tag();
    if (this._inner?.tagName.toLowerCase() === tag) return;
    const el = document.createElement(tag);
    el.className = 'text';
    el.setAttribute('part', 'text');
    el.append(document.createElement('slot'));
    this._inner?.remove();
    this._inner = el;
    this.shadowRoot.append(el);
  }

  sync() {
    if (!this._rendered) return;
    this._build();
    const lines = Number(this.getAttribute('lines'));
    if (Number.isInteger(lines) && lines > 0) {
      this._inner.style.setProperty('--_aet-lines', String(lines));
    } else {
      this._inner.style.removeProperty('--_aet-lines');
    }
  }

  get variant() { return this.getAttribute('variant') || 'body'; }
  set variant(value) { this.setAttribute('variant', value); }
  get size() { return this.getAttribute('size') || ''; }
  set size(value) {
    if (value) this.setAttribute('size', value);
    else this.removeAttribute('size');
  }
  get weight() { return this.getAttribute('weight') || ''; }
  set weight(value) {
    if (value) this.setAttribute('weight', value);
    else this.removeAttribute('weight');
  }
  get tone() { return this.getAttribute('tone') || 'default'; }
  set tone(value) { this.setAttribute('tone', value); }
  get align() { return this.getAttribute('align') || 'start'; }
  set align(value) { this.setAttribute('align', value); }
  get truncate() { return this.hasAttribute('truncate'); }
  set truncate(value) { this.toggleAttribute('truncate', Boolean(value)); }
}

export class AetText extends AetTextBase {
  static observedAttributes = ['variant', 'size', 'weight', 'tone', 'align',
    'as', 'truncate', 'lines'];
  constructor() { super(textStyles); }
  _tag() {
    const as = (this.getAttribute('as') || 'p').toLowerCase();
    return TEXT_TAGS.includes(as) ? as : 'p';
  }
  get as() { return this._tag(); }
  set as(value) { this.setAttribute('as', value); }
}

export class AetHeading extends AetTextBase {
  static observedAttributes = ['level', 'size', 'weight', 'tone', 'align',
    'truncate', 'lines'];
  constructor() { super(headingStyles); }
  get level() {
    const n = Number(this.getAttribute('level'));
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 2;
  }
  set level(value) { this.setAttribute('level', String(value)); }
  _tag() { return `h${this.level}`; }
}

define('aet-text', AetText);
define('aet-heading', AetHeading);
