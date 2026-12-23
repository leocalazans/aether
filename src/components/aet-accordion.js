/**
 * <aet-accordion multiple>
 *   <aet-accordion-item label="Motor" expanded>Conteúdo</aet-accordion-item>
 *   <aet-accordion-item label="Freios" disabled>Conteúdo</aet-accordion-item>
 * </aet-accordion>
 * Acordeão APG: cabeçalhos são botões (aria-expanded/aria-controls), painéis
 * role=region (aria-labelledby). Sem `multiple`, abrir um fecha os outros.
 * Teclado: ↑/↓ entre cabeçalhos, Home/End extremos. Emite `aet-toggle`
 * { index, expanded } no host.
 */
import { AetElement, define, esc, nextId } from '../base.js';

const itemStyles = /* css */ `
  :host { display: block; }
  .header { margin: 0; font: inherit; }
  .trigger {
    display: flex; align-items: center; gap: var(--aet-space-3);
    width: 100%; min-height: var(--aet-control-height-md);
    padding: var(--aet-space-3) var(--aet-space-4);
    background: transparent; border: none; cursor: pointer;
    color: var(--aet-color-text); font: inherit;
    font-weight: var(--aet-weight-semibold); text-align: start;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .trigger:hover:not(:disabled) { background: var(--aet-color-accent-soft); }
  .trigger:disabled {
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
    color: var(--aet-color-disabled-text);
  }
  .trigger .text { flex: 1; min-width: 0; }
  .chevron {
    flex: none; color: var(--aet-color-text-muted);
    transition: transform var(--aet-duration-normal) var(--aet-ease-out);
  }
  :host([expanded]) .chevron { transform: rotate(180deg); }
  .panel {
    display: grid; grid-template-rows: 0fr;
    transition: grid-template-rows var(--aet-duration-normal) var(--aet-ease-out);
  }
  :host([expanded]) .panel { grid-template-rows: 1fr; }
  .panel-inner { overflow: hidden; min-height: 0; }
  .panel-content { padding: 0 var(--aet-space-4) var(--aet-space-4); color: var(--aet-color-text-muted); }
  @media (forced-colors: active) {
    .trigger { border-bottom: var(--aet-border-width) solid CanvasText; }
  }
`;

export class AetAccordionItem extends AetElement {
  static observedAttributes = ['label', 'expanded', 'disabled'];
  constructor() { super(itemStyles); this._uid = nextId('aet-accordion'); }

  get expanded() { return this.hasAttribute('expanded'); }
  set expanded(v) { this.toggleAttribute('expanded', Boolean(v)); }

  render() {
    this._appendHtml(`
      <h3 class="header">
        <button class="trigger" part="trigger" type="button"
          id="${this._uid}-trigger" aria-controls="${this._uid}-panel"
          aria-expanded="false">
          <span class="text"></span>
          <span class="chevron" aria-hidden="true">▾</span>
        </button>
      </h3>
      <div class="panel" part="panel" id="${this._uid}-panel" role="region"
        aria-labelledby="${this._uid}-trigger">
        <div class="panel-inner"><div class="panel-content"><slot></slot></div></div>
      </div>`);
    this._trigger = this.$('.trigger');
    this._panel = this.$('.panel');
    this._trigger.addEventListener('click', () => {
      const accordion = this.closest('aet-accordion');
      if (accordion) accordion._toggleItem(this);
      else if (!this.disabled) this.expanded = !this.expanded;
    });
  }

  sync() {
    if (!this._trigger) return;
    this.$('.text').innerHTML = esc(this.getAttribute('label') || '');
    this._trigger.disabled = this.disabled;
    this._trigger.setAttribute('aria-expanded', String(this.expanded));
    // hidden tira o painel fechado da tabulação/AT (a11y > animação).
    this._panel.hidden = !this.expanded;
  }

  focus(options) { this._trigger?.focus(options); }
}
define('aet-accordion-item', AetAccordionItem);

const styles = /* css */ `
  :host { display: block; }
  .accordion {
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
  ::slotted(aet-accordion-item) { border-bottom: var(--aet-border-width) solid var(--aet-color-border); }
  ::slotted(aet-accordion-item:last-child) { border-bottom: none; }
  @media (forced-colors: active) { .accordion { border-color: CanvasText; } }
`;

export class AetAccordion extends AetElement {
  static observedAttributes = ['multiple', 'label'];
  constructor() { super(styles); }

  get multiple() { return this.hasAttribute('multiple'); }
  _items() { return [...this.querySelectorAll(':scope > aet-accordion-item')]; }

  render() {
    this._appendHtml('<div class="accordion" part="accordion"><slot></slot></div>');
    this.addEventListener('keydown', (event) => {
      const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      const items = this._items().filter((i) => !i.disabled);
      const current = items.indexOf(event.target.closest?.('aet-accordion-item'));
      if (current < 0 || !items.length) return;
      event.preventDefault();
      let next = current;
      if (event.key === 'ArrowDown') next = (current + 1) % items.length;
      else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = items.length - 1;
      items[next].focus();
    });
  }

  _toggleItem(item) {
    if (item.disabled) return;
    const willExpand = !item.expanded;
    if (willExpand && !this.multiple) {
      for (const other of this._items()) {
        if (other !== item) other.expanded = false;
      }
    }
    item.expanded = willExpand;
    this._emit('aet-toggle', {
      index: this._items().indexOf(item), expanded: willExpand,
    });
  }

  sync() {
    const el = this.$('.accordion');
    if (!el) return;
    const label = this.getAttribute('label');
    if (label) { el.setAttribute('role', 'group'); el.setAttribute('aria-label', label); }
    else { el.removeAttribute('role'); el.removeAttribute('aria-label'); }
  }
}

define('aet-accordion', AetAccordion);
