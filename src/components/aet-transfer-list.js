/**
 * <aet-transfer-list label="Permissions" name="permissions" searchable
 *   source-label="Available" target-label="Granted"
 *   items='[{"value":"read","label":"Read"},{"value":"write","label":"Write"}]'
 *   value='["read"]'></aet-transfer-list>
 *
 * Dual listbox (APG): itens à esquerda, selecionados (value) à direita.
 * `items`/`value` aceitam JSON no atributo ou array na propriedade
 * (.items = [{ value, label, disabled? }], .value = ['read']).
 * Clique/Espaço marca (aria-selected), botões movem marcados ou todos
 * (visíveis no filtro, se `searchable`) nos dois sentidos; duplo clique
 * move um item. Teclado nas listas: ↑/↓, Home/End, Espaço alterna,
 * typeahead por letra. Form-associated (FormData = JSON do value).
 * Emite `aet-change` { value } + input/change nativos.
 * Labels personalizáveis: source-label, target-label, move-label,
 * move-all-label, move-back-label, move-all-back-label, search-label,
 * empty-label, selected-count-label ("{checked} selected").
 */
import { AetFormElement, define, esc, glassSurface, nextId, stateLayer } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label {
    font-size: var(--aet-size-sm); font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
  }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .grid {
    display: grid; grid-template-columns: 1fr auto 1fr;
    gap: var(--aet-space-3); align-items: stretch;
  }
  .panel {
    display: flex; flex-direction: column; min-width: 0; overflow: hidden;
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
  }
  .panel-head {
    display: flex; align-items: baseline; gap: var(--aet-space-2);
    padding: var(--aet-space-2) var(--aet-space-3);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .panel-title { font-weight: var(--aet-weight-semibold); font-size: var(--aet-size-sm); }
  .count {
    font-size: var(--aet-size-xs);
    background: var(--aet-color-accent-soft); color: var(--aet-color-text);
    border-radius: var(--aet-radius-pill); padding: 0 var(--aet-space-2);
  }
  .checked-count { margin-inline-start: auto; font-size: var(--aet-size-xs); color: var(--aet-color-text-muted); }
  .checked-count:empty { display: none; }
  .search { padding: var(--aet-space-2) var(--aet-space-3) 0; }
  .search input {
    width: 100%; min-height: var(--aet-control-height-sm);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
  }
  .search input::placeholder { color: var(--aet-color-text-muted); }
  .listbox {
    flex: 1; min-height: 8rem; max-height: 16rem; overflow: auto;
    margin: 0; padding: var(--aet-space-1); list-style: none;
  }
  .option {
    display: flex; align-items: center; gap: var(--aet-space-2);
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-2);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    line-height: var(--aet-leading-tight);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .option:hover { background-image: ${stateLayer()}; }
  .option[aria-selected="true"] {
    background-color: var(--aet-color-accent-soft);
    font-weight: var(--aet-weight-medium);
  }
  .option[aria-disabled="true"] {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  .box {
    flex: none; width: 1.125rem; height: 1.125rem;
    display: inline-flex; align-items: center; justify-content: center;
    border: var(--aet-border-width-strong, var(--aet-border-width)) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm); font-size: var(--aet-size-xs);
    color: var(--aet-color-on-accent); line-height: 1;
  }
  .option[aria-selected="true"] .box {
    background: var(--aet-color-accent); border-color: var(--aet-color-accent);
  }
  .option-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .empty { padding: var(--aet-space-3); color: var(--aet-color-text-muted); font-size: var(--aet-size-sm); }
  .actions {
    display: flex; flex-direction: column; justify-content: center;
    gap: var(--aet-space-2);
  }
  .move {
    min-width: var(--aet-control-height-md); min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-2);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md); cursor: pointer; line-height: 1;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-out);
  }
  .move:hover:not(:disabled) {
    background-image: ${stateLayer()};
    border-color: var(--aet-color-accent);
  }
  .move:active:not(:disabled) { background-image: ${stateLayer('--aet-color-state-pressed')}; }
  .move:disabled {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  :host([disabled]) .panel, :host([disabled]) .actions { opacity: var(--aet-opacity-disabled); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  @media (max-width: 36rem) {
    .grid { grid-template-columns: 1fr; }
    .actions { flex-direction: row; justify-content: center; }
    .move .glyph { display: inline-block; transform: rotate(90deg); }
  }
  @media (forced-colors: active) {
    .panel, .move, .search input, .box { border-color: CanvasText; }
    .option[aria-selected="true"] { background: Highlight; color: HighlightText; }
    .option[aria-selected="true"] .box { background: Highlight; color: HighlightText; border-color: HighlightText; }
    .move:disabled { color: GrayText; border-color: GrayText; }
  }
`;

const parseList = (raw) => {
  if (raw == null || raw === '') return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch { /* cai para lista separada por vírgula */ }
  return raw.split(',').map((v) => v.trim()).filter(Boolean);
};

export class AetTransferList extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'items', 'value', 'searchable', 'source-label', 'target-label',
    'move-label', 'move-all-label', 'move-back-label', 'move-all-back-label',
    'search-label', 'empty-label', 'selected-count-label'];

  constructor() {
    super(styles);
    this._items = null;
    this._value = null;
    this._checked = { source: new Set(), target: new Set() };
    this._query = { source: '', target: '' };
    this._typeahead = '';
    this._typeaheadTimer = null;
  }

  get items() { return this._allItems().map((i) => ({ ...i })); }
  set items(list) {
    this._items = (list || []).map((i) => ({
      value: String(i.value ?? i.label ?? ''),
      label: String(i.label ?? i.value ?? ''),
      disabled: Boolean(i.disabled),
    }));
    this._prune();
    this._paint();
  }

  /** Valores à direita (selecionados), na ordem de `items`. */
  get value() {
    const chosen = new Set((this._value ?? parseList(this.getAttribute('value')) ?? [])
      .map(String));
    const ordered = this._allItems().filter((i) => chosen.has(i.value)).map((i) => i.value);
    // Valores sem item correspondente sobrevivem (items pode vir depois).
    for (const v of chosen) if (!ordered.includes(v)) ordered.push(v);
    return ordered;
  }
  set value(list) {
    this._value = (list || []).map(String);
    this._prune();
    this._paint();
    this._publish();
  }

  get searchable() { return this.hasAttribute('searchable'); }

  _allItems() {
    if (this._items) return this._items;
    const raw = parseList(this.getAttribute('items')) || [];
    return raw.map((i) => (typeof i === 'object' && i !== null
      ? { value: String(i.value ?? i.label ?? ''), label: String(i.label ?? i.value ?? ''), disabled: Boolean(i.disabled) }
      : { value: String(i), label: String(i), disabled: false }));
  }

  _sideItems(side) {
    const chosen = new Set(this.value);
    return this._allItems().filter((i) => chosen.has(i.value) === (side === 'target'));
  }

  _visibleItems(side) {
    const q = this._query[side].trim().toLowerCase();
    return this._sideItems(side).filter((i) => !q || i.label.toLowerCase().includes(q));
  }

  _prune() {
    const valid = new Set(this._allItems().map((i) => i.value));
    for (const side of ['source', 'target']) {
      for (const v of [...this._checked[side]]) {
        const inSide = this._sideItems(side).some((i) => i.value === v);
        if (!valid.has(v) || !inSide) this._checked[side].delete(v);
      }
    }
  }

  render() {
    const id = nextId('aet-transfer');
    this._fieldId = id;
    const panel = (side) => `
      <div class="panel" part="panel-${side}">
        <div class="panel-head">
          <span class="panel-title" id="${id}-${side}-title"></span>
          <span class="count" aria-hidden="true"></span>
          <span class="checked-count"></span>
        </div>
        <div class="search" hidden>
          <input type="search" part="search-${side}" autocomplete="off">
        </div>
        <ul class="listbox" part="listbox-${side}" role="listbox"
            aria-multiselectable="true" aria-labelledby="${id}-${side}-title"
            data-side="${side}"></ul>
      </div>`;
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="grid" role="group" aria-labelledby="${id}-label">
          ${panel('source')}
          <div class="actions" part="actions">
            <button class="move" type="button" data-move="selected-to-target"><span class="glyph" aria-hidden="true">›</span></button>
            <button class="move" type="button" data-move="all-to-target"><span class="glyph" aria-hidden="true">»</span></button>
            <button class="move" type="button" data-move="selected-to-source"><span class="glyph" aria-hidden="true">‹</span></button>
            <button class="move" type="button" data-move="all-to-source"><span class="glyph" aria-hidden="true">«</span></button>
          </div>
          ${panel('target')}
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
        <span class="sr-only" role="status" aria-live="polite"></span>
      </div>`);
    this._panels = {};
    for (const side of ['source', 'target']) {
      const listbox = this.$(`[data-side="${side}"]`);
      const panelEl = listbox.closest('.panel');
      this._panels[side] = {
        listbox,
        title: panelEl.querySelector('.panel-title'),
        count: panelEl.querySelector('.count'),
        checkedCount: panelEl.querySelector('.checked-count'),
        searchWrap: panelEl.querySelector('.search'),
        search: panelEl.querySelector('input'),
      };
      listbox.addEventListener('click', (event) => {
        const option = event.target.closest?.('.option');
        if (option) this._toggleChecked(side, option.dataset.value, { focus: true });
      });
      listbox.addEventListener('dblclick', (event) => {
        const option = event.target.closest?.('.option');
        if (!option) return;
        const item = this._sideItems(side).find((i) => i.value === option.dataset.value);
        if (item && !item.disabled && !this._blocked()) {
          this._move(side, [item.value]);
        }
      });
      listbox.addEventListener('keydown', (event) => this._onListKeydown(side, event));
      this._panels[side].search.addEventListener('input', (event) => {
        this._query[side] = event.target.value;
        this._paintSide(side);
      });
    }
    for (const button of this.shadowRoot.querySelectorAll('[data-move]')) {
      button.addEventListener('click', () => {
        const [kind, , to] = button.dataset.move.split('-');
        const from = to === 'target' ? 'source' : 'target';
        const values = kind === 'all'
          ? this._visibleItems(from).filter((i) => !i.disabled).map((i) => i.value)
          : [...this._checked[from]];
        this._move(from, values);
      });
    }
    this._paint();
  }

  _blocked() { return this.disabled || Boolean(this._formDisabled); }

  _toggleChecked(side, value, { focus = false } = {}) {
    if (this._blocked()) return;
    const item = this._sideItems(side).find((i) => i.value === value);
    if (!item || item.disabled) return;
    if (this._checked[side].has(value)) this._checked[side].delete(value);
    else this._checked[side].add(value);
    this._paint();
    if (focus) this._focusOption(side, value);
  }

  _move(from, values) {
    if (this._blocked() || !values.length) return;
    const movable = new Set(this._sideItems(from)
      .filter((i) => !i.disabled).map((i) => i.value));
    const moving = values.filter((v) => movable.has(v));
    if (!moving.length) return;
    const next = new Set(this.value);
    for (const v of moving) {
      if (from === 'source') next.add(v); else next.delete(v);
      this._checked[from].delete(v);
    }
    this._value = [...next];
    this._paint();
    this._publish();
    const status = this.$('.sr-only');
    if (status) {
      const dest = from === 'source' ? this._panelTitle('target') : this._panelTitle('source');
      status.textContent = `${moving.length} → ${dest}`;
    }
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: this.value });
  }

  _panelTitle(side) {
    return this.getAttribute(`${side}-label`)
      || (side === 'source' ? 'Available' : 'Selected');
  }

  _paintSide(side) {
    const refs = this._panels?.[side];
    if (!refs) return;
    const items = this._sideItems(side);
    const visible = this._visibleItems(side);
    refs.title.textContent = this._panelTitle(side);
    refs.count.textContent = String(items.length);
    const checked = this._checked[side].size;
    const template = this.getAttribute('selected-count-label') || '{checked} selected';
    refs.checkedCount.textContent = checked
      ? template.replace('{checked}', String(checked)) : '';
    refs.searchWrap.hidden = !this.searchable;
    const searchLabel = this.getAttribute('search-label') || 'Search';
    refs.search.placeholder = searchLabel;
    refs.search.setAttribute('aria-label', `${searchLabel}: ${this._panelTitle(side)}`);
    refs.search.disabled = this._blocked();
    if (!visible.length) {
      refs.listbox.innerHTML = `<li class="empty" role="presentation">${
        esc(this.getAttribute('empty-label') || 'No items')}</li>`;
      return;
    }
    // Roving: primeiro visível focável; mantém o foco atual se ele continua.
    const focusedValue = refs.listbox.contains(this.shadowRoot.activeElement)
      ? this.shadowRoot.activeElement.dataset?.value : null;
    refs.listbox.innerHTML = visible.map((item) => {
      const selected = this._checked[side].has(item.value);
      return `<li class="option" role="option" data-value="${esc(item.value)}"
        aria-selected="${String(selected)}"
        ${item.disabled ? 'aria-disabled="true"' : ''}
        tabindex="${item.value === (focusedValue ?? visible[0].value) ? 0 : -1}">
        <span class="box" aria-hidden="true">${selected ? '✓' : ''}</span>
        <span class="option-label">${esc(item.label)}</span></li>`;
    }).join('');
    // Reconstruir a lista não pode derrubar o foco de teclado.
    if (focusedValue != null) {
      const options = [...refs.listbox.querySelectorAll('.option')];
      const target = options.find((o) => o.dataset.value === focusedValue) || options[0];
      if (target) {
        for (const o of options) o.tabIndex = o === target ? 0 : -1;
        target.focus();
      }
    }
  }

  _paint() {
    if (!this._panels) return;
    this._paintSide('source');
    this._paintSide('target');
    const labels = {
      'selected-to-target': this.getAttribute('move-label') || 'Move selected',
      'all-to-target': this.getAttribute('move-all-label') || 'Move all',
      'selected-to-source': this.getAttribute('move-back-label') || 'Move back',
      'all-to-source': this.getAttribute('move-all-back-label') || 'Move all back',
    };
    for (const button of this.shadowRoot.querySelectorAll('[data-move]')) {
      const key = button.dataset.move;
      button.setAttribute('aria-label', labels[key]);
      button.title = labels[key];
      const [kind, , to] = key.split('-');
      const from = to === 'target' ? 'source' : 'target';
      const available = kind === 'all'
        ? this._visibleItems(from).some((i) => !i.disabled)
        : this._checked[from].size > 0;
      button.disabled = this._blocked() || !available;
    }
  }

  _focusOption(side, value) {
    const options = [...this._panels[side].listbox.querySelectorAll('.option')];
    const target = options.find((o) => o.dataset.value === value) || options[0];
    for (const o of options) o.tabIndex = o === target ? 0 : -1;
    target?.focus();
  }

  _onListKeydown(side, event) {
    const option = event.target.closest?.('.option');
    if (!option) return;
    const options = [...this._panels[side].listbox.querySelectorAll('.option')];
    const index = options.indexOf(option);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        this._focusOption(side, options[Math.min(options.length - 1, index + 1)]?.dataset.value);
        break;
      case 'ArrowUp':
        this._focusOption(side, options[Math.max(0, index - 1)]?.dataset.value);
        break;
      case 'Home': this._focusOption(side, options[0]?.dataset.value); break;
      case 'End': this._focusOption(side, options[options.length - 1]?.dataset.value); break;
      case ' ':
      case 'Enter':
        this._toggleChecked(side, option.dataset.value, { focus: true });
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this._typeahead += event.key.toLowerCase();
          clearTimeout(this._typeaheadTimer);
          this._typeaheadTimer = setTimeout(() => { this._typeahead = ''; }, 600);
          const visible = this._visibleItems(side);
          const ordered = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          const match = ordered.find((i) => i.label.toLowerCase().startsWith(this._typeahead));
          if (match) this._focusOption(side, match.value);
        } else handled = false;
    }
    if (handled) event.preventDefault();
  }

  _publish() {
    const value = this.value;
    this._setFormValue(value.length ? JSON.stringify(value) : null);
    if (this._internals?.setValidity) {
      try {
        if (this.required && !value.length) {
          this._internals.setValidity({ valueMissing: true },
            'Please select at least one item.',
            this._panels?.source.listbox.querySelector('.option') || undefined);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._panels) return;
    // Atributo items/value mudou por fora: descarta o cache da propriedade.
    const itemsAttr = this.getAttribute('items');
    if (itemsAttr !== this._lastItemsAttr) {
      this._lastItemsAttr = itemsAttr;
      if (itemsAttr != null) this._items = null;
    }
    const valueAttr = this.getAttribute('value');
    if (valueAttr !== this._lastValueAttr) {
      this._lastValueAttr = valueAttr;
      if (valueAttr != null) this._value = null;
    }
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || '';
    const grid = this.$('.grid');
    if (label) grid.setAttribute('aria-labelledby', `${this._fieldId}-label`);
    else {
      grid.removeAttribute('aria-labelledby');
      grid.setAttribute('aria-label', this.getAttribute('aria-label') || 'Transfer list');
    }
    const describedBy = [
      this.$('.hint').textContent ? this.$('.hint').id : '',
      this.$('.error').textContent ? this.$('.error').id : '',
    ].filter(Boolean).join(' ');
    if (describedBy) grid.setAttribute('aria-describedby', describedBy);
    else grid.removeAttribute('aria-describedby');
    grid.setAttribute('aria-invalid', String(Boolean(this.getAttribute('error'))));
    this._prune();
    this._paint();
    this._publish();
  }

  _resetToAttribute() {
    this._value = null;
    this._checked.source.clear();
    this._checked.target.clear();
    this._paint();
    this._publish();
  }

  focus(options) {
    const first = this._panels?.source.listbox.querySelector('[tabindex="0"]')
      || this._panels?.source.listbox.querySelector('.option');
    first?.focus(options);
  }
}

define('aet-transfer-list', AetTransferList);
