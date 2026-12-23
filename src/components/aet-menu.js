/**
 * <aet-menu label="Ações da ordem">
 *   <button value="editar">Editar</button>
 *   <a href="/imprimir">Imprimir</a>
 *   <hr>
 *   <button value="excluir" disabled>Excluir</button>
 * </aet-menu>
 * Menu APG (role=menu/menuitem, separador via <hr>): roving tabindex,
 * ↑/↓, Home/End, typeahead por letra. Clique/Enter emite `aet-select`
 * { value, label, index }. Base do aet-dropdown-menu, utilizável solto.
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .menu {
    display: flex; flex-direction: column; gap: 2px;
    min-width: 12rem; padding: var(--aet-space-1);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
  }
  ::slotted(button), ::slotted(a) {
    display: flex; align-items: center; gap: var(--aet-space-2);
    width: 100%; min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-2) var(--aet-space-3);
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: var(--aet-color-text);
    font: inherit; font-size: var(--aet-size-sm);
    text-align: start; text-decoration: none; cursor: pointer;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  ::slotted(button:hover:not(:disabled)), ::slotted(a:hover),
  ::slotted(button:focus-visible), ::slotted(a:focus-visible) {
    background: var(--aet-color-accent-soft); outline: none;
  }
  ::slotted(button:disabled), ::slotted(a[aria-disabled="true"]) {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  ::slotted(hr) {
    border: none; border-top: var(--aet-border-width) solid var(--aet-color-border);
    margin: var(--aet-space-1) var(--aet-space-2);
  }
  @media (forced-colors: active) {
    .menu { border-color: CanvasText; }
    ::slotted(button:focus-visible), ::slotted(a:focus-visible) {
      background: Highlight; color: HighlightText;
    }
  }
`;

export class AetMenu extends AetElement {
  static observedAttributes = ['label'];
  constructor() { super(styles); this._typeahead = ''; this._typeaheadTimer = null; }

  _items() {
    return [...this.querySelectorAll(':scope > button, :scope > a')];
  }
  _enabled() {
    return this._items().filter(
      (el) => !el.disabled && el.getAttribute('aria-disabled') !== 'true');
  }

  render() {
    this._appendHtml('<div class="menu" part="menu" role="menu"><slot></slot></div>');
    this._menu = this.$('.menu');
    this.$('slot').addEventListener('slotchange', () => this._paint());
    this.addEventListener('click', (event) => {
      const item = event.target.closest?.('button, a');
      if (!item || item.parentElement !== this) return;
      if (item.disabled || item.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        return;
      }
      this._emit('aet-select', {
        value: item.getAttribute('value') ?? item.textContent.trim(),
        label: item.textContent.trim(),
        index: this._items().indexOf(item),
      });
    });
    this.addEventListener('keydown', (event) => this._onKeydown(event));
    this._paint();
  }

  _paint() {
    const items = this._items();
    items.forEach((item, i) => {
      item.setAttribute('role', 'menuitem');
      item.tabIndex = i === 0 && !item.disabled ? 0 : -1;
    });
    for (const hr of this.querySelectorAll(':scope > hr')) {
      hr.setAttribute('role', 'separator');
    }
    if (items.length && items[0].disabled) {
      const first = this._enabled()[0];
      if (first) first.tabIndex = 0;
    }
  }

  _focusItem(item) {
    for (const el of this._items()) el.tabIndex = el === item ? 0 : -1;
    item?.focus();
  }

  focusFirst() { this._focusItem(this._enabled()[0]); }
  focusLast() {
    const enabled = this._enabled();
    this._focusItem(enabled[enabled.length - 1]);
  }

  _onKeydown(event) {
    const enabled = this._enabled();
    if (!enabled.length) return;
    const currentEl = event.target.closest?.('button, a') || document.activeElement;
    const current = enabled.indexOf(currentEl);
    let next = null;
    if (event.key === 'ArrowDown') next = enabled[(current + 1) % enabled.length];
    else if (event.key === 'ArrowUp') next = enabled[(current - 1 + enabled.length) % enabled.length];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      this._typeahead += event.key.toLowerCase();
      clearTimeout(this._typeaheadTimer);
      this._typeaheadTimer = setTimeout(() => { this._typeahead = ''; }, 600);
      const start = current + 1;
      const ordered = [...enabled.slice(start), ...enabled.slice(0, start)];
      next = ordered.find((el) => el.textContent.trim().toLowerCase()
        .startsWith(this._typeahead)) || null;
      if (next) event.preventDefault();
    }
    if (next) {
      event.preventDefault();
      this._focusItem(next);
    }
  }

  sync() {
    if (!this._menu) return;
    const label = this.getAttribute('label');
    if (label) this._menu.setAttribute('aria-label', label);
    else this._menu.removeAttribute('aria-label');
    this._paint();
  }

  focus(options) {
    const target = this._items().find((el) => el.tabIndex === 0) || this._enabled()[0];
    target?.focus(options);
  }
}

define('aet-menu', AetMenu);
