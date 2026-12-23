/**
 * <aet-tree label="Categorias">
 *   <aet-tree-item label="Motor" expanded>
 *     <aet-tree-item label="Correias" selected></aet-tree-item>
 *     <aet-tree-item label="Velas"></aet-tree-item>
 *   </aet-tree-item>
 *   <aet-tree-item label="Freios" disabled></aet-tree-item>
 * </aet-tree>
 * Árvore APG (role=tree/treeitem/group): ↑/↓ navegam nos visíveis,
 * → expande/desce, ← colapsa/sobe, Home/End, typeahead, Enter/Espaço
 * seleciona. aria-expanded/level/setsize/posinset calculados.
 * Emite `aet-select` { label, value } e `aet-toggle` { label, expanded }.
 */
import { AetElement, define, esc } from '../base.js';

const itemStyles = /* css */ `
  :host { display: block; }
  .row {
    display: flex; align-items: center; gap: var(--aet-space-1);
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-2);
    padding-inline-start: calc(var(--aet-space-2)
      + (var(--aet-tree-level, 1) - 1) * var(--aet-space-6));
    border-radius: var(--aet-radius-sm); cursor: pointer;
    color: var(--aet-color-text); line-height: var(--aet-leading-tight);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .row:hover { background: var(--aet-color-accent-soft); }
  :host([selected]) .row {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    font-weight: var(--aet-weight-semibold);
  }
  :host([disabled]) .row {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  .toggle {
    flex: none; width: 1.5rem; height: 1.5rem; padding: 0;
    display: inline-flex; align-items: center; justify-content: center;
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: inherit; cursor: pointer; line-height: 1;
    transition: transform var(--aet-duration-fast) var(--aet-ease-out);
  }
  .toggle.leaf { visibility: hidden; }
  :host([expanded]) .toggle { transform: rotate(90deg); }
  .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .children { display: none; }
  :host([expanded]) .children { display: block; }
  :host(:focus-visible) { outline: none; }
  :host(:focus-visible) .row {
    outline: 2px solid var(--aet-color-focus); outline-offset: -2px;
  }
  @media (forced-colors: active) {
    :host([selected]) .row { background: Highlight; color: HighlightText; }
    :host(:focus-visible) .row { outline-color: Highlight; }
  }
`;

export class AetTreeItem extends AetElement {
  static observedAttributes = ['label', 'value', 'expanded', 'selected', 'disabled'];
  constructor() { super(itemStyles); }

  get expanded() { return this.hasAttribute('expanded'); }
  set expanded(v) { this.toggleAttribute('expanded', Boolean(v)); }
  get selected() { return this.hasAttribute('selected'); }
  set selected(v) { this.toggleAttribute('selected', Boolean(v)); }
  get value() { return this.getAttribute('value') ?? this.getAttribute('label') ?? ''; }
  _children() { return [...this.querySelectorAll(':scope > aet-tree-item')]; }
  get hasChildren() { return this._children().length > 0; }

  render() {
    this._appendHtml(`
      <div class="row" part="row">
        <span class="toggle" part="toggle" aria-hidden="true">›</span>
        <slot name="icon"></slot>
        <span class="label"></span>
        <slot name="trailing"></slot>
      </div>
      <div class="children" role="group"><slot></slot></div>`);
    this._row = this.$('.row');
    this.$('.toggle').addEventListener('click', (event) => {
      event.stopPropagation();
      const tree = this.closest('aet-tree');
      tree?._toggleItem(this, { focus: true });
    });
    this._row.addEventListener('click', () => {
      const tree = this.closest('aet-tree');
      tree?._selectItem(this, { focus: true });
    });
  }

  sync() {
    this.setAttribute('role', 'treeitem');
    if (!this._row) return;
    this.$('.label').innerHTML = esc(this.getAttribute('label') || '');
    const toggle = this.$('.toggle');
    toggle.classList.toggle('leaf', !this.hasChildren);
    if (this.hasChildren) this.setAttribute('aria-expanded', String(this.expanded));
    else this.removeAttribute('aria-expanded');
    this.setAttribute('aria-selected', String(this.selected));
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }
}
define('aet-tree-item', AetTreeItem);

const styles = /* css */ `
  :host { display: block; }
  .tree {
    padding: var(--aet-space-1);
    background: var(--aet-color-surface);
    background: color-mix(in srgb,
      var(--aet-color-surface) calc(var(--aet-effect-surface-opacity, 1) * 100%),
      transparent);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
  }
  @media (forced-colors: active) { .tree { border-color: CanvasText; } }
`;

export class AetTree extends AetElement {
  static observedAttributes = ['label'];
  constructor() { super(styles); this._typeahead = ''; this._typeaheadTimer = null; }

  _roots() { return [...this.querySelectorAll(':scope > aet-tree-item')]; }
  _childrenOf(item) {
    // O pai pode conectar antes de o item upgrade-ar (innerHTML em
    // container já conectado); nesse instante item._children ainda não existe.
    return typeof item._children === 'function'
      ? item._children()
      : [...item.querySelectorAll(':scope > aet-tree-item')];
  }

  _visible() {
    const out = [];
    const walk = (items) => {
      for (const item of items) {
        out.push(item);
        if (item.expanded) walk(this._childrenOf(item));
      }
    };
    walk(this._roots());
    return out;
  }

  render() {
    this._appendHtml('<div class="tree" part="tree" role="tree"><slot></slot></div>');
    this._tree = this.$('.tree');
    this.$('slot').addEventListener('slotchange', () => this._paint());
    this.addEventListener('keydown', (event) => this._onKeydown(event));
    this._paint();
  }

  _paint() {
    const paintLevel = (items, level) => {
      items.forEach((item, i) => {
        item.setAttribute('aria-level', String(level));
        item.setAttribute('aria-setsize', String(items.length));
        item.setAttribute('aria-posinset', String(i + 1));
        item.style.setProperty('--aet-tree-level', String(level));
        if (typeof item._children === 'function') item.sync?.();
        paintLevel(this._childrenOf(item), level + 1);
      });
    };
    paintLevel(this._roots(), 1);
    // Roving: item selecionado (ou primeiro visível habilitado) é focável.
    const visible = this._visible();
    const focusable = visible.find((i) => i.selected && !i.disabled)
      || visible.find((i) => !i.disabled);
    for (const item of this.querySelectorAll('aet-tree-item')) {
      item.tabIndex = item === focusable ? 0 : -1;
    }
  }

  _focusItem(item) {
    if (!item) return;
    for (const el of this.querySelectorAll('aet-tree-item')) {
      el.tabIndex = el === item ? 0 : -1;
    }
    item.focus();
  }

  _selectItem(item, { focus = false } = {}) {
    if (!item || item.disabled) return;
    for (const el of this.querySelectorAll('aet-tree-item')) el.selected = el === item;
    this._paint();
    if (focus) this._focusItem(item);
    this._emit('aet-select', {
      label: item.getAttribute('label') || '', value: item.value,
    });
  }

  _toggleItem(item, { focus = false } = {}) {
    if (!item || item.disabled || !item.hasChildren) return;
    item.expanded = !item.expanded;
    this._paint();
    if (focus) this._focusItem(item);
    this._emit('aet-toggle', {
      label: item.getAttribute('label') || '', expanded: item.expanded,
    });
  }

  _onKeydown(event) {
    const item = event.target.closest?.('aet-tree-item');
    if (!item || !this.contains(item)) return;
    const visible = this._visible().filter((i) => !i.disabled);
    const current = visible.indexOf(item);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        this._focusItem(visible[Math.min(visible.length - 1, current + 1)]);
        break;
      case 'ArrowUp':
        this._focusItem(visible[Math.max(0, current - 1)]);
        break;
      case 'ArrowRight':
        if (item.hasChildren && !item.expanded) this._toggleItem(item, { focus: true });
        else if (item.hasChildren) {
          this._focusItem(this._childrenOf(item).find((c) => !c.disabled));
        }
        break;
      case 'ArrowLeft':
        if (item.hasChildren && item.expanded) this._toggleItem(item, { focus: true });
        else {
          const parent = item.parentElement?.closest?.('aet-tree-item');
          if (parent) this._focusItem(parent);
        }
        break;
      case 'Home':
        this._focusItem(visible[0]);
        break;
      case 'End':
        this._focusItem(visible[visible.length - 1]);
        break;
      case 'Enter':
      case ' ':
        this._selectItem(item, { focus: true });
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this._typeahead += event.key.toLowerCase();
          clearTimeout(this._typeaheadTimer);
          this._typeaheadTimer = setTimeout(() => { this._typeahead = ''; }, 600);
          const ordered = [...visible.slice(current + 1), ...visible.slice(0, current + 1)];
          const match = ordered.find((el) => (el.getAttribute('label') || '')
            .toLowerCase().startsWith(this._typeahead));
          if (match) this._focusItem(match);
        } else handled = false;
    }
    if (handled) event.preventDefault();
  }

  sync() {
    if (!this._tree) return;
    const label = this.getAttribute('label');
    if (label) this._tree.setAttribute('aria-label', label);
    else this._tree.removeAttribute('aria-label');
    this._paint();
  }

  focus(options) {
    const target = this._visible().find((i) => i.tabIndex === 0);
    target?.focus(options);
  }
}

define('aet-tree', AetTree);
