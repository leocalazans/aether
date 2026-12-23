/**
 * <aet-list variant="divided|inset|plain" label="Peças">
 *   <aet-list-item label="Pastilha de freio" description="Jogo dianteiro">
 *     <span slot="leading" aria-hidden="true">▣</span>
 *     <aet-badge slot="trailing" variant="success">Em estoque</aet-badge>
 *   </aet-list-item>
 * </aet-list>
 * Lista semântica (role=list/listitem). Item com `href` vira link; com
 * `interactive`, botão que emite `aet-select` { index, value } no host.
 */
import { AetElement, baseStyles, define, esc } from '../base.js';

const itemStyles = /* css */ `
  :host { display: block; }
  .item {
    display: flex; align-items: center; gap: var(--aet-space-3);
    width: 100%; padding: var(--aet-space-3) var(--aet-space-4);
    color: var(--aet-color-text); text-decoration: none; text-align: start;
    background: transparent; border: none; font: inherit;
  }
  a.item, button.item { cursor: pointer; }
  a.item:hover, button.item:hover { background: var(--aet-color-accent-soft); }
  :host([disabled]) .item {
    opacity: var(--aet-opacity-disabled); cursor: not-allowed; pointer-events: none;
  }
  .leading, .trailing { display: flex; align-items: center; flex: none; }
  .leading:empty, .trailing:empty { display: none; }
  .text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .label { font-weight: var(--aet-weight-medium); line-height: var(--aet-leading-tight); }
  .label:empty { display: none; }
  .description { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .description:empty { display: none; }
  .chevron { color: var(--aet-color-text-muted); flex: none; }
  @media (forced-colors: active) {
    a.item, button.item { border-bottom: var(--aet-border-width) solid CanvasText; }
  }
`;

export class AetListItem extends AetElement {
  static observedAttributes = ['label', 'description', 'href', 'interactive', 'disabled', 'value'];
  constructor() { super(itemStyles); }

  get value() { return this.getAttribute('value') ?? this.getAttribute('label') ?? ''; }

  render() { this._build(); }

  _build() {
    const href = this.getAttribute('href');
    const interactive = this.hasAttribute('interactive');
    const tag = href ? 'a' : interactive ? 'button' : 'div';
    const chevron = (href || interactive)
      ? '<span class="chevron" aria-hidden="true">›</span>' : '';
    this.shadowRoot.innerHTML = `<style>${baseStyles}${this._styles}</style>`;
    this._appendHtml(`
      <${tag} class="item" part="item" ${tag === 'button' ? 'type="button"' : ''}
        ${href ? `href="${esc(href)}"` : ''}>
        <span class="leading"><slot name="leading"></slot></span>
        <span class="text">
          <span class="label"></span>
          <span class="description"></span>
          <slot></slot>
        </span>
        <span class="trailing"><slot name="trailing"></slot></span>
        ${chevron}
      </${tag}>`);
    this._item = this.$('.item');
    this._item.addEventListener('click', (event) => {
      if (this.disabled) { event.preventDefault(); return; }
      if (this.hasAttribute('interactive')) {
        const list = this.closest('aet-list');
        const index = list
          ? [...list.querySelectorAll(':scope > aet-list-item')].indexOf(this) : -1;
        (list || this)._emit?.('aet-select', { index, value: this.value });
      }
    });
    this._syncText();
  }

  _syncText() {
    if (!this._item) return;
    this.$('.label').textContent = this.getAttribute('label') || '';
    this.$('.description').textContent = this.getAttribute('description') || '';
    if (this._item.tagName === 'BUTTON') this._item.disabled = this.disabled;
    if (this.disabled) this._item.setAttribute('aria-disabled', 'true');
    else this._item.removeAttribute('aria-disabled');
  }

  sync() {
    this.setAttribute('role', 'listitem');
    const wanted = this.getAttribute('href') ? 'A'
      : this.hasAttribute('interactive') ? 'BUTTON' : 'DIV';
    if (this._rendered && this._item && this._item.tagName !== wanted) this._build();
    else this._syncText();
  }
}
define('aet-list-item', AetListItem);

const styles = /* css */ `
  :host { display: block; }
  .list {
    background: var(--aet-color-surface);
    background: color-mix(in srgb,
      var(--aet-color-surface) calc(var(--aet-effect-surface-opacity, 1) * 100%),
      transparent);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
    overflow: hidden;
  }
  :host([variant="plain"]) .list { border: none; background: transparent; backdrop-filter: none; }
  ::slotted(aet-list-item) { border-bottom: var(--aet-border-width) solid var(--aet-color-border); }
  ::slotted(aet-list-item:last-child) { border-bottom: none; }
  :host([variant="inset"]) ::slotted(aet-list-item) {
    margin: var(--aet-space-2); border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-md);
  }
  @media (forced-colors: active) { .list { border-color: CanvasText; } }
`;

export class AetList extends AetElement {
  static observedAttributes = ['variant', 'label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<div class="list" part="list" role="list"><slot></slot></div>');
  }

  sync() {
    const list = this.$('.list');
    if (!list) return;
    const label = this.getAttribute('label');
    if (label) list.setAttribute('aria-label', label);
    else list.removeAttribute('aria-label');
  }
}

define('aet-list', AetList);
