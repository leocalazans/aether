/**
 * <aet-kanban label="Ordens de serviço" hint="...">
 *   <aet-kanban-column label="Em execução" value="doing" wip="3">
 *     <aet-kanban-card label="OS-1042 · Gol 1.0" value="os-1042"
 *       description="Troca de embreagem — placa ABC1D23">
 *       <aet-badge variant="danger">Urgente</aet-badge>
 *     </aet-kanban-card>
 *   </aet-kanban-column>
 *   ...
 * </aet-kanban>
 *
 * Quadro kanban declarativo: colunas e cards são filhos reais no light DOM
 * e o DOM é a fonte da verdade — mover um card é mover o nó. O consumidor
 * persiste ouvindo `aet-move` { card, value, from: { column, value, index },
 * to: { column, value, index } } (bubbles + composed, disparado no board
 * ao soltar/confirmar, só quando a posição muda).
 *
 * Teclado completo (o card é focável; controles internos mantêm as teclas
 * deles — pegar só acontece com o foco no próprio card):
 *   Espaço/Enter  pega o card (anuncia via aria-live)
 *   ←/→           move entre colunas (mesma posição, limitada ao tamanho)
 *   ↑/↓           move dentro da coluna; Home/End vão ao início/fim
 *   Espaço/Enter  solta e confirma (emite aet-move se mudou)
 *   Esc           cancela e volta à posição de origem, sem evento
 *   Tab           confirma e segue o foco normalmente
 * Cada movimento anuncia "{card}, {coluna}, posição {index} de {count}".
 * Mouse: drag-and-drop HTML5 com indicador de inserção; soltar foca o card.
 *
 * WIP: `wip="3"` na coluna limita os cards. O cabeçalho mostra "2/3";
 * no limite o contador ganha aviso e acima dele "acima do limite" com
 * ícone + texto (nunca só cor). Mover por teclado ou arrastar para uma
 * coluna cheia é bloqueado e anunciado; reordenar dentro dela é livre.
 * Cards declarados acima do limite não são removidos — só sinalizados.
 *
 * Textos (atributos no board, EN por padrão; coluna pode sobrescrever
 * wip-label/over-label/empty-label/cards-label):
 *   picked-label  "Picked up {card}. Arrow keys move, Space drops, Escape cancels."
 *   moved-label   "{card}, {column}, position {index} of {count}."
 *   dropped-label "Dropped {card} in {column}, position {index} of {count}."
 *   cancelled-label "Move cancelled. {card} returned to {column}."
 *   wip-blocked-label "{column} is at its WIP limit of {wip}."
 *   cards-label   "{count} cards"        wip-label "WIP limit {wip}"
 *   over-label    "Over WIP limit"       empty-label "No cards"
 *   card-instructions  texto sr-only dentro de cada card
 *
 * Largura da coluna: custom property --aet-kanban-column-width (padrão
 * 18rem). Altura: defina no host; as colunas rolam por dentro.
 * `disabled` no board ou no card desliga arrastar e teclado.
 */
import { AetElement, define, glassSurface, nextId, stateLayer } from '../base.js';

const fill = (template, vars) => String(template).replace(/\{(\w+)\}/g,
  (match, key) => (key in vars ? String(vars[key]) : match));

const DEFAULTS = {
  picked: 'Picked up {card}. Arrow keys move, Space drops, Escape cancels.',
  moved: '{card}, {column}, position {index} of {count}.',
  dropped: 'Dropped {card} in {column}, position {index} of {count}.',
  cancelled: 'Move cancelled. {card} returned to {column}.',
  wipBlocked: '{column} is at its WIP limit of {wip}.',
  cards: '{count} cards',
  wip: 'WIP limit {wip}',
  over: 'Over WIP limit',
  empty: 'No cards',
  instructions: 'Press Space to pick up this card, arrow keys to move it, '
    + 'Space again to drop, Escape to cancel.',
};

// ------------------------------------------------------------------ card

const cardStyles = /* css */ `
  :host { display: block; cursor: grab; border-radius: var(--aet-radius-md); }
  :host([disabled]) { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  :host(:focus-visible) {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset, 2px);
  }
  .card {
    position: relative;
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-card);
    padding: var(--aet-space-3) var(--aet-space-4);
    display: flex; flex-direction: column; gap: var(--aet-space-1);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  :host(:hover) .card {
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-hover);
  }
  :host([data-picked]) { cursor: grabbing; }
  :host([data-picked]) .card {
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-hover);
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
    background-image: ${stateLayer('--aet-color-state-selected')};
  }
  :host([data-dragging]) { opacity: var(--aet-opacity-disabled); }
  /* Indicador de inserção do drag-and-drop (linha + posição, não só cor). */
  .card::before, .card::after {
    content: ""; position: absolute; left: var(--aet-space-2);
    right: var(--aet-space-2); height: var(--aet-border-width-strong);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent);
    opacity: 0; pointer-events: none;
  }
  .card::before { top: calc(var(--aet-space-1) * -1); }
  .card::after { bottom: calc(var(--aet-space-1) * -1); }
  :host([data-drop-before]) .card::before,
  :host([data-drop-after]) .card::after { opacity: 1; }
  .label {
    font-weight: var(--aet-weight-semibold);
    line-height: var(--aet-leading-tight);
  }
  .label:empty, .description:empty { display: none; }
  .description { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .meta { display: flex; flex-wrap: wrap; gap: var(--aet-space-1); align-items: center; }
  .meta:empty { display: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .card { border-color: CanvasText; box-shadow: none; }
    :host([data-picked]) .card { outline: var(--aet-border-width-strong) solid Highlight; }
    .card::before, .card::after { background: Highlight; }
  }
`;

export class AetKanbanCard extends AetElement {
  static observedAttributes = ['label', 'description', 'value', 'disabled'];
  constructor() { super(cardStyles); }

  get value() { return this.getAttribute('value') ?? this.getAttribute('label') ?? ''; }
  /** Nome curto para anúncios: label ou texto do conteúdo. */
  get cardLabel() {
    return this.getAttribute('label')
      || this.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)
      || this.value;
  }

  render() {
    this._appendHtml(`
      <div class="card" part="card">
        <div class="label" part="label"></div>
        <div class="description" part="description"></div>
        <div class="meta" part="meta"><slot></slot></div>
        <span class="sr-only"></span>
      </div>`);
  }

  sync() {
    if (!this.$('.card')) return;
    this.setAttribute('role', 'listitem');
    const label = this.getAttribute('label');
    this.$('.label').textContent = label || '';
    this.$('.description').textContent = this.getAttribute('description') || '';
    // label é o nome acessível; sem label, o conteúdo do slot é lido.
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
    const board = this.closest('aet-kanban');
    this.$('.sr-only').textContent =
      board?.getAttribute('card-instructions') || DEFAULTS.instructions;
  }
}
define('aet-kanban-card', AetKanbanCard);

// ---------------------------------------------------------------- coluna

const columnStyles = /* css */ `
  :host { display: flex; min-height: 0; }
  .column {
    display: flex; flex-direction: column; width: 100%; min-height: 0;
    max-height: 100%;
    ${glassSurface('--aet-color-surface-sunken', '--aet-effect-surface-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([data-wip-blocked]) .column { border-color: var(--aet-color-danger); }
  .header {
    display: flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-3) var(--aet-space-4) var(--aet-space-2);
  }
  .title {
    flex: 1; min-width: 0;
    font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-md) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .count {
    flex: none;
    padding: var(--aet-space-1) var(--aet-space-2);
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised);
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
    font-variant-numeric: tabular-nums;
  }
  .count.at-limit {
    background: var(--aet-color-warning-soft); color: var(--aet-color-warning);
    border-color: var(--aet-color-warning);
  }
  .count.over {
    background: var(--aet-color-danger-soft); color: var(--aet-color-danger);
    border-color: var(--aet-color-danger);
  }
  .wip-note {
    padding: 0 var(--aet-space-4) var(--aet-space-2);
    font-size: var(--aet-size-xs); color: var(--aet-color-danger);
    font-weight: var(--aet-weight-semibold);
  }
  .wip-note:empty { display: none; }
  .description {
    padding: 0 var(--aet-space-4) var(--aet-space-2);
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  .description:empty { display: none; }
  .cards {
    position: relative;
    flex: 1; min-height: var(--aet-space-12);
    overflow-y: auto;
    display: flex; flex-direction: column; gap: var(--aet-space-2);
    padding: var(--aet-space-2) var(--aet-space-3) var(--aet-space-3);
  }
  .cards::after {
    content: ""; flex: none; height: var(--aet-border-width-strong);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent); opacity: 0;
  }
  :host([data-drop-end]) .cards::after { opacity: 1; }
  .empty {
    margin: var(--aet-space-2) var(--aet-space-3) var(--aet-space-3);
    padding: var(--aet-space-4);
    border: var(--aet-border-width) dashed var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    color: var(--aet-color-text-muted);
    font-size: var(--aet-size-sm); text-align: center;
  }
  .empty[hidden] { display: none; }
  @media (forced-colors: active) {
    .column, .count, .empty { border-color: CanvasText; }
    .cards::after { background: Highlight; }
  }
`;

export class AetKanbanColumn extends AetElement {
  static observedAttributes = ['label', 'value', 'wip', 'description',
    'wip-label', 'over-label', 'empty-label', 'cards-label'];
  constructor() { super(columnStyles); }

  get value() { return this.getAttribute('value') ?? this.getAttribute('label') ?? ''; }
  get columnLabel() { return this.getAttribute('label') || this.value; }
  get wip() {
    const wip = Number(this.getAttribute('wip'));
    return Number.isFinite(wip) && wip > 0 ? Math.floor(wip) : 0;
  }
  cards() { return [...this.querySelectorAll(':scope > aet-kanban-card')]; }
  get count() { return this.cards().length; }
  /** Cheia para receber card de outra coluna (reordenar dentro é livre). */
  get isFull() { return this.wip > 0 && this.count >= this.wip; }

  _text(attr, fallback) {
    return this.getAttribute(attr)
      || this.closest('aet-kanban')?.getAttribute(attr)
      || fallback;
  }

  render() {
    const id = nextId('aet-kanban-column');
    this._appendHtml(`
      <section class="column" part="column">
        <div class="header" part="header">
          <span class="title" id="${id}-title" part="title"></span>
          <span class="count" part="count" aria-hidden="true"></span>
        </div>
        <div class="wip-note" part="wip-note"></div>
        <div class="description" part="description"></div>
        <div class="cards" part="cards" role="list"><slot></slot></div>
        <div class="empty" part="empty" hidden></div>
      </section>`);
    this.$('slot').addEventListener('slotchange', () => this.sync());
  }

  sync() {
    if (!this.$('.column')) return;
    const count = this.count;
    const wip = this.wip;
    this.setAttribute('role', 'group');
    this.$('.title').textContent = this.columnLabel;
    this.$('.description').textContent = this.getAttribute('description') || '';
    const badge = this.$('.count');
    badge.textContent = wip ? `${count}/${wip}` : String(count);
    badge.classList.toggle('over', wip > 0 && count > wip);
    badge.classList.toggle('at-limit', wip > 0 && count === wip);
    badge.title = wip ? fill(this._text('wip-label', DEFAULTS.wip), { wip }) : '';
    const over = wip > 0 && count > wip;
    this.$('.wip-note').textContent = over
      ? `⚠ ${this._text('over-label', DEFAULTS.over)}` : '';
    const empty = this.$('.empty');
    empty.hidden = count > 0;
    empty.textContent = this._text('empty-label', DEFAULTS.empty);
    // Nome acessível da coluna com contagem e estado WIP (não só a cor).
    const parts = [this.columnLabel,
      fill(this._text('cards-label', DEFAULTS.cards), { count })];
    if (wip) parts.push(fill(this._text('wip-label', DEFAULTS.wip), { wip }));
    if (over) parts.push(this._text('over-label', DEFAULTS.over));
    this.setAttribute('aria-label', parts.join(', '));
  }
}
define('aet-kanban-column', AetKanbanColumn);

// ----------------------------------------------------------------- board

const boardStyles = /* css */ `
  :host { display: block; }
  .board { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .hint {
    margin: 0 0 var(--aet-space-3);
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  .hint:empty { display: none; }
  .columns {
    flex: 1; min-height: 0;
    display: flex; gap: var(--aet-space-4); align-items: stretch;
    overflow-x: auto; padding-bottom: var(--aet-space-2);
  }
  ::slotted(aet-kanban-column) {
    flex: 0 0 var(--aet-kanban-column-width, 18rem);
    min-width: 0;
  }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
`;

export class AetKanban extends AetElement {
  static observedAttributes = ['label', 'hint', 'disabled',
    'picked-label', 'moved-label', 'dropped-label', 'cancelled-label',
    'wip-blocked-label', 'cards-label', 'wip-label', 'over-label',
    'empty-label', 'card-instructions'];

  constructor() {
    super(boardStyles);
    this._picked = null;   // { card, from: { column, index } }
    this._drag = null;     // { card, from, target: { column, index } | null, dropped }
  }

  columns() { return [...this.querySelectorAll(':scope > aet-kanban-column')]; }
  _cardsOf(column) {
    // O pai pode conectar antes de a coluna upgrade-ar (innerHTML em
    // container já conectado); nesse instante column.cards ainda não existe.
    return typeof column.cards === 'function'
      ? column.cards()
      : [...column.querySelectorAll(':scope > aet-kanban-card')];
  }
  _template(attr, fallback) { return this.getAttribute(attr) || fallback; }
  _cardOf(event) {
    const card = event.target?.closest?.('aet-kanban-card');
    return card && this.contains(card) ? card : null;
  }
  _position(card) {
    const column = card.closest('aet-kanban-column');
    return { column, index: column ? this._cardsOf(column).indexOf(card) : -1 };
  }
  _movable(card) { return !this.disabled && !card.disabled; }

  render() {
    this._appendHtml(`
      <div class="board" part="board">
        <p class="hint" part="hint"></p>
        <div class="columns" part="columns"><slot></slot></div>
        <div class="sr-only" role="status" aria-live="polite"></div>
      </div>`);
    this.addEventListener('keydown', (e) => this._onKeydown(e));
    this.addEventListener('focusout', (e) => this._onFocusOut(e));
    this.addEventListener('dragstart', (e) => this._onDragStart(e));
    this.addEventListener('dragover', (e) => this._onDragOver(e));
    this.addEventListener('dragleave', (e) => {
      if (!this.contains(e.relatedTarget)) this._clearIndicators();
    });
    this.addEventListener('drop', (e) => this._onDrop(e));
    this.addEventListener('dragend', () => this._onDragEnd());
  }

  connectedCallback() {
    super.connectedCallback();
    if (typeof MutationObserver === 'function' && !this._mo) {
      this._mo = new MutationObserver(() => this._refresh());
      this._mo.observe(this, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['disabled'],
      });
    }
    this._refresh();
  }

  disconnectedCallback() {
    this._mo?.disconnect();
    this._mo = null;
  }

  sync() {
    if (!this.$('.board')) return;
    this.setAttribute('role', 'group');
    const label = this.getAttribute('label');
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this._refresh();
  }

  /** Contadores, tabindex/draggable e posição acessível de cada card. */
  _refresh() {
    for (const column of this.columns()) {
      if (typeof column.cards === 'function') column.sync?.();
      const cards = this._cardsOf(column);
      cards.forEach((card, i) => {
        const movable = this._movable(card);
        card.tabIndex = movable ? 0 : -1;
        card.draggable = movable;
        card.setAttribute('aria-posinset', String(i + 1));
        card.setAttribute('aria-setsize', String(cards.length));
        card.sync?.();
      });
    }
  }

  _announce(template, vars) {
    const live = this.$('[aria-live]');
    if (!live) return;
    const text = fill(template, vars);
    live.textContent = '';
    queueMicrotask(() => { live.textContent = text; });
  }

  _announcePosition(template, card) {
    const { column, index } = this._position(card);
    if (!column) return;
    this._announce(template, {
      card: card.cardLabel, column: column.columnLabel,
      index: index + 1, count: column.count,
    });
  }

  // ------------------------------------------------------------- teclado

  _onKeydown(event) {
    const card = this._cardOf(event);
    if (!card || event.target !== card) return; // controles internos: teclas deles
    const key = event.key;
    if (!this._picked) {
      if ((key === ' ' || key === 'Enter') && this._movable(card)) {
        event.preventDefault();
        this._pickUp(card);
      }
      return;
    }
    if (this._picked.card !== card) return;
    switch (key) {
      case ' ':
      case 'Enter':
        event.preventDefault();
        this._dropPicked();
        break;
      case 'Escape':
        event.preventDefault();
        this._cancelPicked();
        break;
      case 'ArrowLeft': event.preventDefault(); this._movePicked(0, -1); break;
      case 'ArrowRight': event.preventDefault(); this._movePicked(0, 1); break;
      case 'ArrowUp': event.preventDefault(); this._movePicked(-1, 0); break;
      case 'ArrowDown': event.preventDefault(); this._movePicked(1, 0); break;
      case 'Home': event.preventDefault(); this._movePickedTo('start'); break;
      case 'End': event.preventDefault(); this._movePickedTo('end'); break;
      case 'Tab':
        this._dropPicked({ silent: true }); // confirma e o foco segue
        break;
      default: break;
    }
  }

  _onFocusOut(event) {
    if (!this._picked || this._refocusing) return;
    if (event.target === this._picked.card
        && !this.contains(event.relatedTarget)) {
      this._dropPicked({ silent: true });
    }
  }

  _pickUp(card) {
    if (this._picked) this._dropPicked({ silent: true });
    this._picked = { card, from: this._position(card) };
    card.setAttribute('data-picked', '');
    card.setAttribute('aria-grabbed', 'true');
    this._announce(this._template('picked-label', DEFAULTS.picked),
      { card: card.cardLabel });
  }

  _movePicked(dIndex, dColumn) {
    const { card } = this._picked;
    const { column, index } = this._position(card);
    const columns = this.columns();
    const targetColumn = columns[columns.indexOf(column) + dColumn] || column;
    const maxIndex = targetColumn === column
      ? targetColumn.count - 1 : targetColumn.count;
    const targetIndex = Math.min(maxIndex, Math.max(0, index + dIndex));
    this._place(card, targetColumn, targetIndex, { announce: true });
  }

  _movePickedTo(where) {
    const { card } = this._picked;
    const { column } = this._position(card);
    this._place(card, column, where === 'start' ? 0 : column.count - 1,
      { announce: true });
  }

  /**
   * Move o card para (coluna, índice) respeitando WIP entre colunas.
   * Índice é a posição final do card na coluna de destino.
   */
  _place(card, targetColumn, targetIndex, { announce = false } = {}) {
    const { column: fromColumn, index: fromIndex } = this._position(card);
    if (targetColumn !== fromColumn && targetColumn.isFull) {
      this._announce(this._template('wip-blocked-label', DEFAULTS.wipBlocked), {
        column: targetColumn.columnLabel, wip: targetColumn.wip,
      });
      targetColumn.setAttribute('data-wip-blocked', '');
      setTimeout(() => targetColumn.removeAttribute('data-wip-blocked'), 600);
      return false;
    }
    if (targetColumn === fromColumn && targetIndex === fromIndex) {
      if (announce) this._announcePosition(this._template('moved-label', DEFAULTS.moved), card);
      return true;
    }
    const siblings = this._cardsOf(targetColumn).filter((c) => c !== card);
    const ref = siblings[targetIndex] || null;
    if (ref) targetColumn.insertBefore(card, ref);
    else targetColumn.append(card);
    this._refresh();
    // Mover o nó focado derruba o foco para o body: devolve ao card.
    this._refocusing = true;
    card.focus({ preventScroll: true });
    card.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    this._refocusing = false;
    if (announce) {
      this._announcePosition(this._template('moved-label', DEFAULTS.moved), card);
    }
    return true;
  }

  _finishPicked() {
    const { card, from } = this._picked;
    card.removeAttribute('data-picked');
    card.removeAttribute('aria-grabbed');
    this._picked = null;
    return { card, from, to: this._position(card) };
  }

  _dropPicked({ silent = false } = {}) {
    if (!this._picked) return;
    const { card, from, to } = this._finishPicked();
    if (!silent) {
      this._announcePosition(this._template('dropped-label', DEFAULTS.dropped), card);
    }
    this._emitMove(card, from, to);
  }

  _cancelPicked() {
    if (!this._picked) return;
    const { card, from } = this._picked;
    this._place(card, from.column, from.index);
    this._finishPicked();
    this._announce(this._template('cancelled-label', DEFAULTS.cancelled), {
      card: card.cardLabel, column: from.column.columnLabel,
    });
  }

  _emitMove(card, from, to) {
    if (from.column === to.column && from.index === to.index) return;
    this._emit('aet-move', {
      card,
      value: card.value,
      from: { column: from.column, value: from.column?.value ?? '', index: from.index },
      to: { column: to.column, value: to.column?.value ?? '', index: to.index },
    });
  }

  // -------------------------------------------------------- drag and drop

  _onDragStart(event) {
    const card = this._cardOf(event);
    if (!card || !this._movable(card)) return;
    // Arrastar a partir de link/botão interno é gesto daquele controle.
    const inner = event.target.closest?.('a, button, input, select, textarea');
    if (inner && inner !== card) { event.preventDefault(); return; }
    if (this._picked) this._dropPicked({ silent: true });
    this._drag = { card, from: this._position(card), target: null, dropped: false };
    try {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.value);
    } catch { /* ambiente sem DataTransfer completo */ }
    // Depois do snapshot da imagem de arrasto, para ela não sair apagada.
    setTimeout(() => card.setAttribute('data-dragging', ''), 0);
  }

  _onDragOver(event) {
    if (!this._drag) return;
    const column = event.target?.closest?.('aet-kanban-column');
    if (!column || !this.contains(column)) return;
    const { card, from } = this._drag;
    if (column !== from.column && column.isFull) {
      this._clearIndicators();
      column.setAttribute('data-wip-blocked', '');
      this._drag.target = null;
      return; // sem preventDefault: o browser mostra "não pode soltar"
    }
    event.preventDefault();
    try { event.dataTransfer.dropEffect = 'move'; } catch { /* idem */ }
    // Índice de inserção pela metade vertical de cada card (sem o arrastado).
    const siblings = this._cardsOf(column).filter((c) => c !== card);
    let index = siblings.length;
    for (let i = 0; i < siblings.length; i += 1) {
      const rect = siblings[i].getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) { index = i; break; }
    }
    this._drag.target = { column, index };
    this._clearIndicators();
    if (index < siblings.length) siblings[index].setAttribute('data-drop-before', '');
    else if (siblings.length) siblings[siblings.length - 1].setAttribute('data-drop-after', '');
    else column.setAttribute('data-drop-end', '');
  }

  _onDrop(event) {
    if (!this._drag?.target) return;
    event.preventDefault();
    const { card, from, target } = this._drag;
    this._drag.dropped = true;
    this._clearIndicators();
    card.removeAttribute('data-dragging');
    // target.index conta sem o card arrastado; _place quer a posição final.
    this._place(card, target.column, target.index);
    const to = this._position(card);
    this._announcePosition(this._template('dropped-label', DEFAULTS.dropped), card);
    this._emitMove(card, from, to);
    this._drag = null;
  }

  _onDragEnd() {
    if (!this._drag) return;
    const { card, from, dropped } = this._drag;
    this._drag = null;
    this._clearIndicators();
    card.removeAttribute('data-dragging');
    if (!dropped) {
      this._announce(this._template('cancelled-label', DEFAULTS.cancelled), {
        card: card.cardLabel, column: from.column.columnLabel,
      });
    }
  }

  _clearIndicators() {
    for (const el of this.querySelectorAll(
      '[data-drop-before], [data-drop-after], [data-drop-end], [data-wip-blocked]')) {
      el.removeAttribute('data-drop-before');
      el.removeAttribute('data-drop-after');
      el.removeAttribute('data-drop-end');
      el.removeAttribute('data-wip-blocked');
    }
  }
}
define('aet-kanban', AetKanban);
