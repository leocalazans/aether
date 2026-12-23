/**
 * <aet-data-grid label="Ordens de serviço" selection="multiple"
 *                filterable page-size="10"></aet-data-grid>
 *   grid.columns = [{ key: 'plate', label: 'Placa' },
 *                   { key: 'amount', label: 'Valor', align: 'end',
 *                     format: (v) => `R$ ${v}` }];
 *   grid.data = [{ id: 1042, plate: 'ABC1D23', amount: 640 }, …];
 *
 * Colunas também declarativas, como filhos (a propriedade `columns` vence):
 *   <aet-data-grid …>
 *     <aet-column key="plate" label="Placa"></aet-column>
 *     <aet-column key="amount" label="Valor" align="end" width="8rem"></aet-column>
 *   </aet-data-grid>
 * (`aet-column` é só marcador declarativo em light DOM, sem slot: nunca é
 * renderizado nem registrado como componente.)
 *
 * É o "grid de verdade" sobre o <aet-table> básico: ordenação, filtro,
 * seleção e paginação sobre dados (propriedades JS), com o padrão ARIA
 * grid completo. Para tabela estática/semântica de documento, continue
 * usando <aet-table> com <table> real.
 *
 * DECISÃO — paginação integrada, NÃO virtualização:
 * - DOM limitado por construção (page-size linhas), sem medir altura de
 *   linha: virtualização exigiria altura fixa ou medição contínua, o que
 *   briga com a densidade por tokens (comfortable/compact) e com conteúdo
 *   de altura variável (badges, texto que quebra).
 * - Leitor de tela e teclado ficam honestos: aria-rowcount = total
 *   filtrado, PgUp/PgDn trocam de página (gesto que o usuário já espera
 *   de um grid paginado) e a posição "1–10 de 128" é anunciável; numa
 *   lista virtualizada o total/posição viram estimativa.
 * - Reusa o padrão já provado do <aet-pagination> (`pageWindow`, mesmos
 *   tokens de item de navegação, mesmo evento `aet-page-change`).
 * - Custo aceito: não serve para varrer dezenas de milhares de linhas
 *   num scroll só — nesse caso pagine no servidor e alimente `data` com
 *   a página (ordenação/filtro aqui são client-side sobre `data`).
 *
 * Atributos: `label` (nome acessível), `selection="none|single|multiple"`
 * (padrão none), `filterable` (campo de filtro de texto), `page-size`
 * (padrão 10; 0 = todas as linhas), `page` (1-based), `key-field`
 * (campo identificador da linha, padrão "id"), `loading`, `compact`,
 * `striped`, `locale`, `empty-text`, `filter-label`, `filter-placeholder`.
 * Propriedades: `columns`, `data`, `selectedKeys` (array), `sort`
 * ({ key, direction } | null), `filter` (texto), `rowKey` (função
 * opcional (row, index) => chave; vence `key-field`).
 * Eventos (bubbles+composed): `aet-sort` { key, direction },
 * `aet-filter` { query, total }, `aet-selection-change`
 * { selectedKeys, selectedRows }, `aet-page-change`
 * { page, pageSize, totalPages }, `aet-row-activate` { row, key, index }.
 *
 * Teclado (roving tabindex entre células): setas movem, Home/End vão ao
 * início/fim da linha, Ctrl+Home/End à primeira/última célula,
 * PgUp/PgDn trocam de página, Enter/Space no cabeçalho ordena,
 * Space numa célula seleciona (Shift+Space/clique = intervalo, no
 * multiple), Enter numa célula emite `aet-row-activate`.
 */
import { AetElement, define, esc, glassSurface, nextId, stateLayer } from '../base.js';
import { pageWindow } from './aet-pagination.js';

const STRINGS = {
  en: {
    filter: 'Filter', filterPlaceholder: 'Filter rows…',
    empty: 'No rows to show.', emptyFiltered: 'No rows match the filter.',
    loading: 'Loading…', selectAll: 'Select all rows on this page',
    selectRow: 'Select row', sortedAsc: 'sorted ascending',
    sortedDesc: 'sorted descending', range: (a, b, n) => `${a}–${b} of ${n}`,
    selected: (n) => `${n} selected`, page: (p) => `Page ${p}`,
    prev: 'Previous page', next: 'Next page', pagination: 'Pagination',
  },
  pt: {
    filter: 'Filtrar', filterPlaceholder: 'Filtrar linhas…',
    empty: 'Nenhuma linha para mostrar.', emptyFiltered: 'Nenhuma linha corresponde ao filtro.',
    loading: 'Carregando…', selectAll: 'Selecionar todas as linhas desta página',
    selectRow: 'Selecionar linha', sortedAsc: 'ordenado crescente',
    sortedDesc: 'ordenado decrescente', range: (a, b, n) => `${a}–${b} de ${n}`,
    selected: (n) => `${n} selecionada(s)`, page: (p) => `Página ${p}`,
    prev: 'Página anterior', next: 'Próxima página', pagination: 'Paginação',
  },
};

/** Comparador ciente de tipo: número, data ISO, texto (locale), nulos por último. */
export function compareValues(a, b, locale = 'en') {
  const aNull = a == null || a === '';
  const bNull = b == null || b === '';
  if (aNull || bNull) return aNull === bNull ? 0 : aNull ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const aNum = Number(a); const bNum = Number(b);
  if (String(a).trim() !== '' && String(b).trim() !== ''
    && Number.isFinite(aNum) && Number.isFinite(bNum)
    && /^-?[\d.,]+$/.test(String(a).trim()) && /^-?[\d.,]+$/.test(String(b).trim())) {
    return aNum - bNum;
  }
  const aDate = Date.parse(a); const bDate = Date.parse(b);
  if (/^\d{4}-\d{2}-\d{2}/.test(String(a)) && /^\d{4}-\d{2}-\d{2}/.test(String(b))
    && Number.isFinite(aDate) && Number.isFinite(bDate)) return aDate - bDate;
  return String(a).localeCompare(String(b), locale, { numeric: true, sensitivity: 'base' });
}

/** Filtra linhas cujo valor bruto OU formatado contém o texto (sem acento/caixa). */
export function filterRows(rows, columns, query) {
  const needle = fold(query);
  if (!needle) return [...rows];
  return rows.filter((row) => columns.some((col) => {
    const raw = row?.[col.key];
    const shown = col.format ? col.format(raw, row) : raw;
    return fold(raw).includes(needle) || fold(shown).includes(needle);
  }));
}

const fold = (value) => String(value ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const styles = /* css */ `
  :host { display: block; }
  .toolbar {
    display: flex; align-items: center; gap: var(--aet-space-3);
    flex-wrap: wrap; margin-bottom: var(--aet-space-3);
  }
  .toolbar[hidden] { display: none; }
  .filter { display: inline-flex; align-items: center; gap: var(--aet-space-2); }
  .filter label {
    font-size: var(--aet-size-sm); font-weight: var(--aet-type-label-weight);
    letter-spacing: var(--aet-type-label-tracking);
    text-transform: var(--aet-type-label-transform); color: var(--aet-color-text);
  }
  .filter input {
    appearance: none; font: inherit; color: var(--aet-color-text);
    background: var(--aet-color-input-bg);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
  }
  .filter input::placeholder { color: var(--aet-color-text-muted); }
  .selection-count { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .wrap {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    overflow-x: auto;
  }
  .grid { display: block; min-width: max-content; font-size: var(--aet-size-sm); }
  .row { display: grid; align-items: stretch; }
  .cell, .head-cell {
    display: flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-control-padding-y) var(--aet-space-4);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
    min-height: var(--aet-control-height-md);
    overflow-wrap: anywhere;
  }
  :host([compact]) .cell, :host([compact]) .head-cell {
    padding-top: var(--aet-space-1); padding-bottom: var(--aet-space-1);
    min-height: var(--aet-control-height-sm);
  }
  .cell[data-align="end"], .head-cell[data-align="end"] { justify-content: flex-end; text-align: end; }
  .cell[data-align="center"], .head-cell[data-align="center"] { justify-content: center; text-align: center; }
  .head-cell {
    background: var(--aet-color-surface-raised);
    background: color-mix(in srgb,
      var(--aet-color-surface-raised)
        calc(var(--aet-effect-surface-raised-opacity, 1) * 100%), transparent);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    color: var(--aet-color-text);
  }
  .sort-btn {
    appearance: none; background: none; border: none; cursor: pointer;
    font: inherit; color: inherit; padding: 0;
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
  }
  .sort-arrow { color: var(--aet-color-text-muted); font-size: var(--aet-size-xs); }
  .head-cell[aria-sort] .sort-arrow { color: var(--aet-color-accent); }
  .body .row { transition: background-color var(--aet-duration-fast) var(--aet-ease-out); }
  .body .row:hover { background-image: ${stateLayer()}; }
  :host([striped]) .body .row:nth-child(even) {
    background: var(--aet-color-surface-raised);
    background: color-mix(in srgb,
      var(--aet-color-surface-raised)
        calc(var(--aet-effect-surface-raised-opacity, 1) * 100%), transparent);
  }
  .body .row[aria-selected="true"] {
    background-image: ${stateLayer('--aet-color-state-selected')};
    box-shadow: inset var(--aet-layout-accent-bar-width) 0 0 var(--aet-color-accent);
  }
  .body .row:last-child .cell { border-bottom: none; }
  .cell:focus-visible, .head-cell:focus-visible {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: calc(var(--aet-border-focus-offset, 2px) * -1);
  }
  .check-cell { justify-content: center; padding-inline: var(--aet-space-2); }
  input[type="checkbox"] {
    appearance: none; -webkit-appearance: none; margin: 0; cursor: pointer;
    width: 1.25rem; height: 1.25rem; flex: none;
    background: var(--aet-color-input-bg);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-sm);
    display: inline-grid; place-content: center;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  input[type="checkbox"]::before {
    content: ""; width: 0.75rem; height: 0.75rem; transform: scale(0);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring);
    background: var(--aet-color-on-accent);
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
  }
  input[type="checkbox"]:checked, input[type="checkbox"]:indeterminate {
    background: var(--aet-color-accent); border-color: var(--aet-color-accent);
  }
  input[type="checkbox"]:checked::before { transform: scale(1); }
  input[type="checkbox"]:indeterminate::before {
    transform: scale(1); clip-path: inset(40% 8% 40% 8%);
  }
  .empty, .loading {
    padding: calc(var(--aet-layout-stack-gap) * 2) var(--aet-layout-card-pad-x);
    text-align: center; color: var(--aet-color-text-muted);
  }
  .skeleton-row { display: grid; }
  .skeleton-cell { padding: var(--aet-control-padding-y) var(--aet-space-4); }
  .skeleton-bar {
    height: var(--aet-size-sm); border-radius: var(--aet-radius-sm);
    background: var(--aet-color-surface-sunken);
    animation: aet-grid-pulse var(--aet-duration-slow) var(--aet-ease-out) infinite alternate;
  }
  @keyframes aet-grid-pulse { from { opacity: 0.45; } to { opacity: 1; } }
  .footer {
    display: flex; align-items: center; justify-content: space-between;
    gap: var(--aet-space-3); flex-wrap: wrap; margin-top: var(--aet-space-3);
  }
  .footer[hidden] { display: none; }
  .range { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .pager { display: flex; align-items: center; gap: var(--aet-space-1); flex-wrap: wrap; }
  .pager button {
    appearance: none; cursor: pointer;
    min-width: var(--aet-control-height-md); min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-space-2);
    background: var(--aet-color-surface); color: var(--aet-color-text);
    border: var(--aet-nav-item-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-nav-item-radius); box-shadow: var(--aet-shadow-sm);
    font-family: var(--aet-font-display); font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    display: inline-flex; align-items: center; justify-content: center;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .pager button:hover:not(:disabled) {
    border-color: var(--aet-color-nav-item-border-hover);
    background: var(--aet-color-nav-hover-bg);
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
  }
  .pager button[aria-current="page"] {
    background: var(--aet-color-nav-current-bg);
    border-color: var(--aet-color-nav-current-border);
    color: var(--aet-color-nav-current-text); font-weight: var(--aet-weight-bold);
    box-shadow: inset 0 calc(var(--aet-nav-indicator-width) * -1) 0
      var(--aet-color-nav-indicator), var(--aet-shadow-nav-current);
  }
  .pager button:disabled {
    background: var(--aet-color-disabled-bg); color: var(--aet-color-disabled-text);
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .ellipsis { color: var(--aet-color-text-muted); padding: 0 var(--aet-space-1); user-select: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .wrap { border-color: CanvasText; box-shadow: none; }
    .head-cell { background: Canvas; border-bottom-color: CanvasText; }
    .cell { border-bottom-color: CanvasText; }
    .body .row[aria-selected="true"] { background: Highlight; color: HighlightText; box-shadow: none; }
    input[type="checkbox"] { border-color: ButtonText; forced-color-adjust: none; }
    input[type="checkbox"]:checked, input[type="checkbox"]:indeterminate { background: Highlight; }
    .pager button { border-color: ButtonText; }
    .pager button[aria-current="page"] { background: Highlight; color: HighlightText; }
    .pager button:disabled { color: GrayText; border-color: GrayText; }
    .skeleton-bar { background: GrayText; }
  }
`;

const CHEVRON_LEFT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>';
const CHEVRON_RIGHT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';

export class AetDataGrid extends AetElement {
  static observedAttributes = ['label', 'selection', 'filterable', 'page-size',
    'page', 'key-field', 'loading', 'compact', 'striped', 'locale',
    'empty-text', 'filter-label', 'filter-placeholder'];

  constructor() {
    super(styles);
    this._columns = null;
    this._data = [];
    this._selected = new Set();
    this._sort = null;
    this._filter = '';
    this._anchor = null; // índice (na lista filtrada) p/ seleção em intervalo
    this._focusCell = { row: 0, col: 0 }; // row 0 = cabeçalho
  }

  get locale() {
    return this.getAttribute('locale')
      || (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
  get _t() { return this.locale.toLowerCase().startsWith('pt') ? STRINGS.pt : STRINGS.en; }
  get selection() {
    const value = this.getAttribute('selection');
    return ['single', 'multiple'].includes(value) ? value : 'none';
  }
  get loading() { return this.hasAttribute('loading'); }
  set loading(value) { this.toggleAttribute('loading', Boolean(value)); }
  get pageSize() {
    const n = Number(this.getAttribute('page-size'));
    return this.hasAttribute('page-size') && Number.isInteger(n) && n >= 0 ? n : 10;
  }
  set pageSize(value) { this.setAttribute('page-size', String(value)); }
  get page() { return Math.max(1, Number(this.getAttribute('page')) || 1); }
  set page(value) { this.setAttribute('page', String(value)); }

  get columns() { return this._columns ?? this._declaredColumns(); }
  set columns(value) {
    this._columns = Array.isArray(value) ? value : null;
    if (this._rendered) this.sync();
  }
  get data() { return this._data; }
  set data(value) {
    this._data = Array.isArray(value) ? value : [];
    // Seleção de linhas que sumiram dos dados não sobrevive.
    const keys = new Set(this._data.map((row, i) => this._keyOf(row, i)));
    this._selected = new Set([...this._selected].filter((k) => keys.has(k)));
    if (this._rendered) this.sync();
  }
  get selectedKeys() { return [...this._selected]; }
  set selectedKeys(value) {
    this._selected = new Set(Array.isArray(value) ? value : []);
    if (this._rendered) this.sync();
  }
  get selectedRows() {
    return this._data.filter((row, i) => this._selected.has(this._keyOf(row, i)));
  }
  get sort() { return this._sort ? { ...this._sort } : null; }
  set sort(value) {
    this._sort = value?.key && ['asc', 'desc'].includes(value.direction)
      ? { key: value.key, direction: value.direction } : null;
    if (this._rendered) this.sync();
  }
  get filter() { return this._filter; }
  set filter(value) {
    this._filter = String(value ?? '');
    if (this._filterInput && this._filterInput.value !== this._filter) {
      this._filterInput.value = this._filter;
    }
    if (this._rendered) this.sync();
  }

  _declaredColumns() {
    return [...this.children]
      .filter((el) => el.hasAttribute('key'))
      .map((el) => ({
        key: el.getAttribute('key'),
        label: el.getAttribute('label') || el.getAttribute('key'),
        sortable: !el.hasAttribute('no-sort'),
        align: el.getAttribute('align') || undefined,
        width: el.getAttribute('width') || undefined,
      }));
  }

  _keyOf(row, index) {
    if (typeof this.rowKey === 'function') return this.rowKey(row, index);
    const field = this.getAttribute('key-field') || 'id';
    return row?.[field] ?? index;
  }

  /** Linhas após filtro + ordenação (índice original preservado p/ chave). */
  _view() {
    const columns = this.columns;
    const indexed = this._data.map((row, index) => ({ row, index, key: this._keyOf(row, index) }));
    let rows = indexed;
    if (this._filter) {
      const keep = new Set(filterRows(this._data, columns, this._filter));
      rows = indexed.filter((e) => keep.has(e.row));
    }
    if (this._sort) {
      const { key, direction } = this._sort;
      const sign = direction === 'desc' ? -1 : 1;
      rows = [...rows].sort((a, b) =>
        sign * compareValues(a.row?.[key], b.row?.[key], this.locale));
    }
    return rows;
  }

  render() {
    this._appendHtml(`
      <div class="toolbar" part="toolbar" hidden>
        <span class="filter">
          <label></label>
          <input type="search" part="filter-input">
        </span>
        <span class="selection-count" role="status"></span>
      </div>
      <div class="wrap" part="wrap"><div class="grid" part="grid" role="grid"></div></div>
      <div class="footer" part="footer" hidden>
        <span class="range" role="status"></span>
        <nav class="pager" part="pager"></nav>
      </div>`);
    this._grid = this.$('.grid');
    this._filterInput = this.$('.filter input');
    this._filterInput.addEventListener('input', () => {
      this._filter = this._filterInput.value;
      this._setPage(1, { silent: true });
      this.sync();
      this._emit('aet-filter', { query: this._filter, total: this._view().length });
    });
    this._grid.addEventListener('click', (event) => this._onGridClick(event));
    this._grid.addEventListener('keydown', (event) => this._onGridKeydown(event));
    this._grid.addEventListener('dblclick', (event) => {
      const cell = event.target.closest?.('.cell[data-row]');
      if (cell) this._activate(Number(cell.dataset.viewIndex));
    });
    this.$('.pager').addEventListener('click', (event) => {
      const button = event.target.closest?.('button[data-page]');
      if (button && !button.disabled) this._setPage(Number(button.dataset.page));
    });
  }

  _setPage(page, { silent = false } = {}) {
    const totalPages = this._totalPages(this._view().length);
    const next = Math.min(totalPages, Math.max(1, page));
    if (next === this.page) { if (!silent) this.sync(); return; }
    // Sem disparar sync duas vezes: atributo observado já chama sync().
    this.setAttribute('page', String(next));
    if (!silent) {
      this._emit('aet-page-change', { page: next, pageSize: this.pageSize, totalPages });
    }
  }

  _totalPages(total) {
    return this.pageSize === 0 ? 1 : Math.max(1, Math.ceil(total / this.pageSize));
  }

  _toggleSort(key) {
    const current = this._sort;
    this._sort = !current || current.key !== key
      ? { key, direction: 'asc' }
      : current.direction === 'asc' ? { key, direction: 'desc' } : null;
    this._setPage(1, { silent: true });
    this.sync();
    this._emit('aet-sort', this._sort
      ? { key: this._sort.key, direction: this._sort.direction }
      : { key, direction: null });
  }

  _emitSelection() {
    this._emit('aet-selection-change', {
      selectedKeys: this.selectedKeys, selectedRows: this.selectedRows,
    });
  }

  _select(viewIndex, { shift = false, toggle = true } = {}) {
    const view = this._view();
    const entry = view[viewIndex];
    if (!entry || this.selection === 'none') return;
    if (this.selection === 'single') {
      const was = this._selected.has(entry.key);
      this._selected = new Set(was && toggle ? [] : [entry.key]);
      this._anchor = viewIndex;
    } else if (shift && this._anchor != null) {
      const [from, to] = [Math.min(this._anchor, viewIndex), Math.max(this._anchor, viewIndex)];
      const turnOn = !this._selected.has(entry.key);
      for (let i = from; i <= to; i += 1) {
        if (turnOn) this._selected.add(view[i].key);
        else this._selected.delete(view[i].key);
      }
    } else {
      if (this._selected.has(entry.key)) this._selected.delete(entry.key);
      else this._selected.add(entry.key);
      this._anchor = viewIndex;
    }
    this.sync();
    this._emitSelection();
  }

  _activate(viewIndex) {
    const entry = this._view()[viewIndex];
    if (entry) this._emit('aet-row-activate', { row: entry.row, key: entry.key, index: entry.index });
  }

  _onGridClick(event) {
    const sortBtn = event.target.closest?.('button[data-sort-key]');
    if (sortBtn) { this._toggleSort(sortBtn.dataset.sortKey); return; }
    const check = event.target.closest?.('input[data-check]');
    if (check) {
      if (check.dataset.check === 'all') this._togglePageSelection();
      else this._select(Number(check.dataset.viewIndex), { shift: event.shiftKey });
      return;
    }
    const cell = event.target.closest?.('.cell, .head-cell');
    if (!cell) return;
    this._focusCell = { row: Number(cell.dataset.row), col: Number(cell.dataset.col) };
    cell.focus();
    if (cell.classList.contains('cell') && this.selection === 'single') {
      this._select(Number(cell.dataset.viewIndex), { toggle: false });
    } else if (cell.classList.contains('cell') && this.selection === 'multiple'
      && event.shiftKey) {
      this._select(Number(cell.dataset.viewIndex), { shift: true });
    } else {
      this.sync();
    }
  }

  _togglePageSelection() {
    const view = this._view();
    const pageRows = this._pageSlice(view);
    const allOn = pageRows.every((e) => this._selected.has(e.key));
    for (const entry of pageRows) {
      if (allOn) this._selected.delete(entry.key);
      else this._selected.add(entry.key);
    }
    this.sync();
    this._emitSelection();
  }

  _pageSlice(view) {
    if (this.pageSize === 0) return view;
    const start = (this.page - 1) * this.pageSize;
    return view.slice(start, start + this.pageSize);
  }

  _onGridKeydown(event) {
    const cell = event.target.closest?.('.cell, .head-cell');
    if (!cell) return;
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    const rows = this._grid.querySelectorAll('.row');
    const colCount = this._colCount();
    const move = (r, c) => {
      const target = this._cellAt(
        Math.min(rows.length - 1, Math.max(0, r)),
        Math.min(colCount - 1, Math.max(0, c)));
      if (target) {
        this._focusCell = { row: Number(target.dataset.row), col: Number(target.dataset.col) };
        this._paintTabindex();
        target.focus();
      }
    };
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); move(row + 1, col); break;
      case 'ArrowUp': event.preventDefault(); move(row - 1, col); break;
      case 'ArrowRight': event.preventDefault(); move(row, col + 1); break;
      case 'ArrowLeft': event.preventDefault(); move(row, col - 1); break;
      case 'Home':
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) move(0, 0); else move(row, 0);
        break;
      case 'End':
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) move(rows.length - 1, colCount - 1);
        else move(row, colCount - 1);
        break;
      case 'PageDown':
      case 'PageUp': {
        event.preventDefault();
        const dir = event.key === 'PageDown' ? 1 : -1;
        if (this.pageSize === 0) { move(row + dir * 10, col); break; }
        const before = this.page;
        this._setPage(before + dir);
        if (this.page !== before) {
          // Mantém coluna e posição relativa; sync() já remontou o grid.
          const maxRow = this._grid.querySelectorAll('.row').length - 1;
          move(Math.min(row, maxRow), col);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        if (event.target.closest('input, button') && event.key === ' ') return;
        event.preventDefault();
        if (row === 0) {
          if (cell.dataset.checkAll != null) this._togglePageSelection();
          else if (cell.dataset.sortKey) this._toggleSort(cell.dataset.sortKey);
        } else if (event.key === 'Enter') {
          this._activate(Number(cell.dataset.viewIndex));
        } else {
          this._select(Number(cell.dataset.viewIndex), { shift: event.shiftKey });
        }
        break;
      }
      default: break;
    }
  }

  _colCount() {
    return this.columns.length + (this.selection === 'multiple' ? 1 : 0);
  }

  _cellAt(row, col) {
    return this._grid.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  }

  _paintTabindex() {
    for (const cell of this._grid.querySelectorAll('.cell, .head-cell')) {
      const active = Number(cell.dataset.row) === this._focusCell.row
        && Number(cell.dataset.col) === this._focusCell.col;
      cell.tabIndex = active ? 0 : -1;
    }
  }

  sync() {
    if (!this._grid) return;
    const t = this._t;
    const columns = this.columns;
    const view = this._view();
    const totalPages = this._totalPages(view.length);
    if (this.page > totalPages) {
      // Corrige sem loop: attributeChangedCallback chama sync de novo,
      // já com a página válida.
      this.setAttribute('page', String(totalPages));
      return;
    }
    const pageRows = this._pageSlice(view);
    const multiple = this.selection === 'multiple';
    const hadFocus = this.shadowRoot.activeElement?.closest?.('.grid') != null;

    // Toolbar (nó persistente: o input de filtro não é remontado).
    const toolbar = this.$('.toolbar');
    toolbar.hidden = !this.hasAttribute('filterable') && this.selection === 'none';
    const filterWrap = this.$('.filter');
    filterWrap.hidden = !this.hasAttribute('filterable');
    const labelEl = this.$('.filter label');
    const filterLabel = this.getAttribute('filter-label') || t.filter;
    labelEl.textContent = filterLabel;
    if (!this._filterInput.id) {
      this._filterInput.id = nextId('aet-grid-filter');
    }
    labelEl.htmlFor = this._filterInput.id;
    this._filterInput.placeholder = this.getAttribute('filter-placeholder') || t.filterPlaceholder;
    this.$('.selection-count').textContent = this.selection !== 'none' && this._selected.size
      ? t.selected(this._selected.size) : '';

    // Grid
    const template = [
      ...(multiple ? ['2.75rem'] : []),
      ...columns.map((col) => col.width || 'minmax(8rem, 1fr)'),
    ].join(' ');
    this._grid.setAttribute('aria-label', this.getAttribute('label') || '');
    if (!this.getAttribute('label')) this._grid.removeAttribute('aria-label');
    this._grid.setAttribute('aria-rowcount', String(view.length + 1));
    this._grid.setAttribute('aria-colcount', String(this._colCount()));
    if (multiple) this._grid.setAttribute('aria-multiselectable', 'true');
    else this._grid.removeAttribute('aria-multiselectable');
    if (this.loading) this._grid.setAttribute('aria-busy', 'true');
    else this._grid.removeAttribute('aria-busy');

    const colOffset = multiple ? 1 : 0;
    const pageAllOn = pageRows.length > 0
      && pageRows.every((e) => this._selected.has(e.key));
    const pageSomeOn = pageRows.some((e) => this._selected.has(e.key));

    const headCells = [
      ...(multiple ? [`
        <div class="head-cell check-cell" role="columnheader" aria-colindex="1"
             data-row="0" data-col="0" data-check-all tabindex="-1">
          <input type="checkbox" data-check="all" tabindex="-1"
                 aria-label="${esc(t.selectAll)}" ${pageAllOn ? 'checked' : ''}>
        </div>`] : []),
      ...columns.map((col, i) => {
        const sorted = this._sort?.key === col.key ? this._sort.direction : null;
        const sortable = col.sortable !== false;
        const arrow = sorted === 'asc' ? '↑' : sorted === 'desc' ? '↓' : '↕';
        const inner = sortable
          ? `<button type="button" class="sort-btn" data-sort-key="${esc(col.key)}"
               tabindex="-1" aria-label="${esc(col.label ?? col.key)}${sorted
                 ? `, ${sorted === 'asc' ? t.sortedAsc : t.sortedDesc}` : ''}">
               <span>${esc(col.label ?? col.key)}</span>
               <span class="sort-arrow" aria-hidden="true">${arrow}</span>
             </button>`
          : `<span>${esc(col.label ?? col.key)}</span>`;
        return `
        <div class="head-cell" role="columnheader" aria-colindex="${i + colOffset + 1}"
             ${sorted ? `aria-sort="${sorted === 'asc' ? 'ascending' : 'descending'}"` : ''}
             ${col.align ? `data-align="${esc(col.align)}"` : ''}
             ${sortable ? `data-sort-key="${esc(col.key)}"` : ''}
             data-row="0" data-col="${i + colOffset}" tabindex="-1">${inner}</div>`;
      }),
    ].join('');

    let bodyHtml;
    if (this.loading) {
      const skeletonRows = Array.from({ length: Math.min(this.pageSize || 5, 5) }, () => `
        <div class="skeleton-row" style="grid-template-columns:${template}" aria-hidden="true">
          ${Array.from({ length: this._colCount() },
            () => '<div class="skeleton-cell"><div class="skeleton-bar"></div></div>').join('')}
        </div>`).join('');
      bodyHtml = `${skeletonRows}<div class="loading" role="status">${esc(t.loading)}</div>`;
    } else if (pageRows.length === 0) {
      const emptyText = this.getAttribute('empty-text')
        || (this._filter ? t.emptyFiltered : t.empty);
      bodyHtml = `<div class="empty" role="status">${esc(emptyText)}</div>`;
    } else {
      const startIndex = this.pageSize === 0 ? 0 : (this.page - 1) * this.pageSize;
      bodyHtml = pageRows.map((entry, r) => {
        const viewIndex = startIndex + r;
        const selected = this._selected.has(entry.key);
        const cells = [
          ...(multiple ? [`
            <div class="cell check-cell" role="gridcell" aria-colindex="1"
                 data-row="${r + 1}" data-col="0" data-view-index="${viewIndex}" tabindex="-1">
              <input type="checkbox" data-check="row" data-view-index="${viewIndex}"
                     tabindex="-1" aria-label="${esc(t.selectRow)} ${esc(entry.key)}"
                     ${selected ? 'checked' : ''}>
            </div>`] : []),
          ...columns.map((col, i) => {
            const raw = entry.row?.[col.key];
            const shown = col.format ? col.format(raw, entry.row) : raw;
            return `
            <div class="cell" role="gridcell" aria-colindex="${i + colOffset + 1}"
                 ${col.align ? `data-align="${esc(col.align)}"` : ''}
                 data-row="${r + 1}" data-col="${i + colOffset}"
                 data-view-index="${viewIndex}" tabindex="-1">${esc(shown ?? '')}</div>`;
          }),
        ].join('');
        return `
        <div class="row" role="row" aria-rowindex="${viewIndex + 2}"
             ${this.selection !== 'none' ? `aria-selected="${selected}"` : ''}
             style="grid-template-columns:${template}">${cells}</div>`;
      }).join('');
    }

    this._grid.innerHTML = `
      <div role="rowgroup"><div class="row" role="row" aria-rowindex="1"
           style="grid-template-columns:${template}">${headCells}</div></div>
      <div role="rowgroup" class="body">${bodyHtml}</div>`;

    const selectAll = this._grid.querySelector('input[data-check="all"]');
    if (selectAll) selectAll.indeterminate = pageSomeOn && !pageAllOn;

    // Roving tabindex: mantém a célula focada dentro dos limites novos.
    const maxRow = this._grid.querySelectorAll('.row').length - 1;
    this._focusCell.row = Math.min(this._focusCell.row, Math.max(0, maxRow));
    this._focusCell.col = Math.min(this._focusCell.col, Math.max(0, this._colCount() - 1));
    this._paintTabindex();
    if (hadFocus) this._cellAt(this._focusCell.row, this._focusCell.col)?.focus();

    // Rodapé / paginação (mesmo padrão visual do aet-pagination).
    const footer = this.$('.footer');
    const paginated = this.pageSize > 0 && view.length > 0;
    footer.hidden = !paginated;
    if (paginated) {
      const from = (this.page - 1) * this.pageSize + 1;
      const to = Math.min(view.length, this.page * this.pageSize);
      this.$('.range').textContent = t.range(from, to, view.length);
      const pager = this.$('.pager');
      pager.setAttribute('aria-label', t.pagination);
      const items = pageWindow(totalPages, this.page).map((p) => {
        if (p === '…') return '<span class="ellipsis" aria-hidden="true">…</span>';
        return `<button type="button" data-page="${p}" aria-label="${esc(t.page(p))}"
          ${p === this.page ? 'aria-current="page"' : ''}>${p}</button>`;
      }).join('');
      pager.innerHTML = `
        <button type="button" data-page="${this.page - 1}" aria-label="${esc(t.prev)}"
          ${this.page <= 1 ? 'disabled' : ''}>${CHEVRON_LEFT}</button>
        ${items}
        <button type="button" data-page="${this.page + 1}" aria-label="${esc(t.next)}"
          ${this.page >= totalPages ? 'disabled' : ''}>${CHEVRON_RIGHT}</button>`;
    }
  }
}

define('aet-data-grid', AetDataGrid);
