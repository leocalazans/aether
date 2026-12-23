/**
 * <aet-diff-viewer label="Changes" old-label="Before" new-label="After"
 *   mode="unified|split" context="3" wrap
 *   old-text="line one&#10;line two" new-text="line one&#10;line 2">
 * </aet-diff-viewer>
 *
 * Visualizador de diff linha a linha, sem biblioteca: `diffLines(oldText,
 * newText)` (exportada, pura e testável) calcula o LCS das linhas (prefixo/
 * sufixo comuns aparados antes; entradas gigantes demais para a tabela DP
 * degradam para "tudo removido + tudo adicionado", nunca travam) e devolve
 * [{ type: 'equal'|'added'|'removed', text, oldLine, newLine }] com números
 * 1-based (null no lado em que a linha não existe). CRLF/CR normalizados;
 * quebra final não vira linha vazia fantasma.
 *
 * Entrada: atributos `old-text`/`new-text` ou propriedades `.oldText`/
 * `.newText` (propriedade vence até o atributo mudar de novo). `mode` é
 * `unified` (padrão) ou `split` (lado a lado, blocos removido/adicionado
 * pareados). `context="n"` colapsa trechos iguais longos mantendo n linhas
 * de contexto em volta de cada mudança, com botão para expandir/recolher;
 * sem `context`, tudo aparece. `wrap` quebra linhas longas em vez de rolar.
 *
 * Acessibilidade: região rolável focável com aria-label, estatísticas
 * "+n −n" com texto para leitor de tela, sinal +/− e números de linha
 * aria-hidden com prefixo sr-only (added-label/removed-label) em cada
 * linha alterada — estado nunca só por cor (fundo + sinal + texto).
 * Conteúdo é sempre escapado (nunca interpretado como HTML).
 * Labels EN personalizáveis: label, old-label, new-label, added-label,
 * removed-label, identical-label, empty-label, hidden-lines-label
 * ("{count} unchanged lines"), show-label, hide-label, summary-label
 * ("{added} added, {removed} removed").
 * Propriedades: oldText, newText, mode, stats ({ added, removed }).
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

/* ---------------- Diff (puro, sem DOM) ---------------- */

function splitLines(text) {
  const normalized = String(text ?? '').replace(/\r\n?/g, '\n');
  if (normalized === '') return [];
  const lines = normalized.split('\n');
  if (lines.at(-1) === '') lines.pop(); // quebra final não é linha extra
  return lines;
}

/** Acima disto a tabela DP (n×m) é trocada pelo fallback remover+adicionar. */
const MAX_DP_CELLS = 4_000_000;

/**
 * Diff linha a linha via LCS. Retorna entradas em ordem de leitura:
 * { type, text, oldLine, newLine } (linhas 1-based, null quando ausente).
 */
export function diffLines(oldText, newText) {
  const oldLines = splitLines(oldText);
  const newLines = splitLines(newText);
  const out = [];
  const push = (type, text, oldLine, newLine) => out.push({ type, text, oldLine, newLine });

  // Apara prefixo/sufixo comuns: o caso real (edição localizada) fica
  // pequeno mesmo em arquivos grandes.
  let start = 0;
  while (start < oldLines.length && start < newLines.length
    && oldLines[start] === newLines[start]) start += 1;
  let oldEnd = oldLines.length;
  let newEnd = newLines.length;
  while (oldEnd > start && newEnd > start
    && oldLines[oldEnd - 1] === newLines[newEnd - 1]) {
    oldEnd -= 1;
    newEnd -= 1;
  }
  for (let i = 0; i < start; i += 1) push('equal', oldLines[i], i + 1, i + 1);

  const a = oldLines.slice(start, oldEnd);
  const b = newLines.slice(start, newEnd);
  if (a.length && b.length && a.length * b.length <= MAX_DP_CELLS) {
    // Tabela de comprimentos do LCS, de trás para frente.
    const width = b.length + 1;
    const dp = new Uint32Array((a.length + 1) * width);
    for (let i = a.length - 1; i >= 0; i -= 1) {
      for (let j = b.length - 1; j >= 0; j -= 1) {
        dp[i * width + j] = a[i] === b[j]
          ? dp[(i + 1) * width + j + 1] + 1
          : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        push('equal', a[i], start + i + 1, start + j + 1);
        i += 1; j += 1;
      } else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) {
        push('removed', a[i], start + i + 1, null);
        i += 1;
      } else {
        push('added', b[j], null, start + j + 1);
        j += 1;
      }
    }
    while (i < a.length) { push('removed', a[i], start + i + 1, null); i += 1; }
    while (j < b.length) { push('added', b[j], null, start + j + 1); j += 1; }
  } else {
    // Um lado vazio, ou grande demais p/ DP: remove tudo, adiciona tudo.
    a.forEach((text, i) => push('removed', text, start + i + 1, null));
    b.forEach((text, j) => push('added', text, null, start + j + 1));
  }

  for (let i = oldEnd, j = newEnd; i < oldLines.length; i += 1, j += 1) {
    push('equal', oldLines[i], i + 1, j + 1);
  }
  return out;
}

/* ---------------- Componente ---------------- */

const styles = /* css */ `
  :host { display: block; }
  .wrap {
    ${glassSurface('--aet-color-surface', '--aet-effect-surface-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    overflow: hidden;
  }
  .header {
    display: flex; align-items: center; gap: var(--aet-space-3);
    flex-wrap: wrap;
    padding: var(--aet-space-2) var(--aet-space-4);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
    font-size: var(--aet-size-sm);
  }
  .title { font-weight: var(--aet-weight-semibold); margin-inline-end: auto; }
  .title:empty { display: none; }
  .stats { display: inline-flex; gap: var(--aet-space-2);
    font-family: var(--aet-font-mono); font-size: var(--aet-size-xs); }
  .stats .added { color: var(--aet-color-success); font-weight: var(--aet-weight-semibold); }
  .stats .removed { color: var(--aet-color-danger); font-weight: var(--aet-weight-semibold); }
  .body {
    overflow: auto; max-height: calc(var(--aet-control-height-md) * 12);
    font-family: var(--aet-font-mono); font-size: var(--aet-size-sm);
    line-height: var(--aet-leading-normal);
  }
  .cols, .row-split {
    display: grid; grid-template-columns: 1fr 1fr;
  }
  .cols {
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
    font-family: var(--aet-font-body, var(--aet-font-sans));
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
    color: var(--aet-color-text-muted);
  }
  .cols span { padding: var(--aet-space-1) var(--aet-space-4); }
  .cols span + span { border-inline-start: var(--aet-border-width) solid var(--aet-color-border); }
  .row { display: flex; align-items: baseline; min-width: max-content; }
  :host([wrap]) .row { min-width: 0; }
  .cell { display: flex; align-items: baseline; min-width: 0; }
  .cell + .cell { border-inline-start: var(--aet-border-width) solid var(--aet-color-border); }
  .num {
    flex: none; width: calc(var(--aet-space-8) + var(--aet-space-2));
    padding-inline-end: var(--aet-space-2);
    text-align: end; color: var(--aet-color-text-muted);
    font-size: var(--aet-size-xs); user-select: none;
  }
  .sign {
    flex: none; width: var(--aet-space-4); text-align: center;
    font-weight: var(--aet-weight-bold); user-select: none;
  }
  .text {
    flex: 1; padding-inline-end: var(--aet-space-4);
    white-space: pre; overflow-wrap: normal;
  }
  :host([wrap]) .text { white-space: pre-wrap; overflow-wrap: anywhere; }
  .added { background: var(--aet-color-success-soft); }
  .added .sign { color: var(--aet-color-success); }
  .removed { background: var(--aet-color-danger-soft); }
  .removed .sign { color: var(--aet-color-danger); }
  .cell.blank { background: var(--aet-color-surface-sunken); }
  .fold {
    display: flex; width: 100%; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-1) var(--aet-space-4);
    background: var(--aet-color-surface-sunken); color: var(--aet-color-text-muted);
    border: none; border-block: var(--aet-border-width) solid var(--aet-color-border);
    font: inherit; font-family: var(--aet-font-body, var(--aet-font-sans));
    font-size: var(--aet-size-xs); cursor: pointer; text-align: start;
  }
  .fold:hover { color: var(--aet-color-accent); }
  .note {
    padding: var(--aet-space-4); color: var(--aet-color-text-muted);
    font-family: var(--aet-font-body, var(--aet-font-sans));
    font-size: var(--aet-size-sm);
  }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .wrap, .header, .cols, .fold { border-color: CanvasText; }
    .added, .removed, .cell.blank, .fold { background: Canvas; }
    .added .sign, .removed .sign { color: CanvasText; }
  }
`;

export class AetDiffViewer extends AetElement {
  static observedAttributes = ['label', 'old-text', 'new-text', 'old-label',
    'new-label', 'mode', 'context', 'wrap', 'added-label', 'removed-label',
    'identical-label', 'empty-label', 'hidden-lines-label', 'show-label',
    'hide-label', 'summary-label'];

  constructor() {
    super(styles);
    this._oldText = null;   // propriedade vence o atributo até ele mudar
    this._newText = null;
    this._expanded = new Set(); // índices de trechos colapsados expandidos
    this._stats = { added: 0, removed: 0 };
  }

  get oldText() { return this._oldText ?? this.getAttribute('old-text') ?? ''; }
  set oldText(value) { this._oldText = String(value ?? ''); this._expanded.clear(); this.sync(); }
  get newText() { return this._newText ?? this.getAttribute('new-text') ?? ''; }
  set newText(value) { this._newText = String(value ?? ''); this._expanded.clear(); this.sync(); }
  get mode() { return this.getAttribute('mode') === 'split' ? 'split' : 'unified'; }
  set mode(value) { this.setAttribute('mode', value === 'split' ? 'split' : 'unified'); }
  get stats() { return { ...this._stats }; }

  attributeChangedCallback(name) {
    if (name === 'old-text') { this._oldText = null; this._expanded.clear(); }
    if (name === 'new-text') { this._newText = null; this._expanded.clear(); }
    super.attributeChangedCallback();
  }

  render() {
    this._appendHtml(`
      <div class="wrap" part="wrap">
        <div class="header" part="header">
          <span class="title" part="title"></span>
          <span class="stats" part="stats" role="status"></span>
        </div>
        <div class="body" part="body" tabindex="0" role="region"></div>
      </div>`);
    this._body = this.$('.body');
    this._body.addEventListener('click', (event) => {
      const button = event.target.closest?.('[data-fold]');
      if (!button) return;
      const key = button.dataset.fold;
      if (this._expanded.has(key)) this._expanded.delete(key);
      else this._expanded.add(key);
      this.sync();
      // Mantém o foco no botão equivalente após re-renderizar.
      this._body.querySelector(`[data-fold="${key}"]`)?.focus();
    });
  }

  /** Agrupa em itens exibíveis, colapsando iguais longos se context dado. */
  _items(entries) {
    const raw = this.getAttribute('context');
    if (raw === null) return entries.map((entry) => ({ entry }));
    const context = Math.max(0, Math.floor(Number(raw)) || 0);
    const items = [];
    let i = 0;
    while (i < entries.length) {
      if (entries[i].type !== 'equal') { items.push({ entry: entries[i] }); i += 1; continue; }
      let j = i;
      while (j < entries.length && entries[j].type === 'equal') j += 1;
      const run = entries.slice(i, j);
      const headKeep = i === 0 ? 0 : context;       // contexto após mudança
      const tailKeep = j === entries.length ? 0 : context; // antes da próxima
      if (run.length > headKeep + tailKeep + 1) {
        run.slice(0, headKeep).forEach((entry) => items.push({ entry }));
        items.push({
          fold: run.slice(headKeep, run.length - tailKeep),
          key: `fold-${i}`,
        });
        run.slice(run.length - tailKeep).forEach((entry) => items.push({ entry }));
      } else {
        run.forEach((entry) => items.push({ entry }));
      }
      i = j;
    }
    return items;
  }

  _lineHtml(entry, side) {
    // side: 'unified' | 'old' | 'new' — número/sinal conforme o lado.
    const addedLabel = this.getAttribute('added-label') || 'Added';
    const removedLabel = this.getAttribute('removed-label') || 'Removed';
    const num = side === 'old' ? entry.oldLine
      : side === 'new' ? entry.newLine
        : (entry.newLine ?? entry.oldLine);
    const sign = entry.type === 'added' ? '+' : entry.type === 'removed' ? '−' : ' ';
    const sr = entry.type === 'added' ? `<span class="sr-only">${esc(addedLabel)}: </span>`
      : entry.type === 'removed' ? `<span class="sr-only">${esc(removedLabel)}: </span>` : '';
    const nums = side === 'unified'
      ? `<span class="num" aria-hidden="true">${entry.oldLine ?? ''}</span>`
        + `<span class="num" aria-hidden="true">${entry.newLine ?? ''}</span>`
      : `<span class="num" aria-hidden="true">${num ?? ''}</span>`;
    return `${nums}<span class="sign" aria-hidden="true">${sign}</span>`
      + `<span class="text">${sr}${esc(entry.text) || ' '}</span>`;
  }

  _foldHtml(item) {
    const expanded = this._expanded.has(item.key);
    const count = item.fold.length;
    const template = this.getAttribute('hidden-lines-label')
      || '{count} unchanged lines';
    const label = template.replace('{count}', String(count));
    const action = expanded
      ? (this.getAttribute('hide-label') || 'Hide')
      : (this.getAttribute('show-label') || 'Show');
    const button = `<button type="button" class="fold" part="fold" data-fold="${item.key}"
      aria-expanded="${expanded}"><span aria-hidden="true">${expanded ? '▾' : '▸'}</span>
      ${esc(action)} — ${esc(label)}</button>`;
    if (!expanded) return button;
    return button + item.fold.map((entry) => this._rowHtml(entry)).join('');
  }

  _rowHtml(entry) {
    if (this.mode === 'split') {
      const blank = '<div class="cell blank" aria-hidden="true">'
        + '<span class="num"></span><span class="sign"></span>'
        + '<span class="text"> </span></div>';
      const oldCell = entry.type === 'added' ? blank
        : `<div class="cell ${entry.type}">${this._lineHtml(entry, 'old')}</div>`;
      const newCell = entry.type === 'removed' ? blank
        : `<div class="cell ${entry.type}">${this._lineHtml(entry, 'new')}</div>`;
      return `<div class="row-split">${oldCell}${newCell}</div>`;
    }
    return `<div class="row ${entry.type}">${this._lineHtml(entry, 'unified')}</div>`;
  }

  /**
   * No split, blocos consecutivos removido→adicionado são pareados linha a
   * linha (removida i ao lado da adicionada i); sobras ganham célula vazia.
   */
  _splitRows(entries) {
    const rows = [];
    let i = 0;
    while (i < entries.length) {
      if (entries[i].type === 'equal') { rows.push(this._rowHtml(entries[i])); i += 1; continue; }
      const removed = [];
      const added = [];
      while (i < entries.length && entries[i].type === 'removed') removed.push(entries[i++]);
      while (i < entries.length && entries[i].type === 'added') added.push(entries[i++]);
      // Bloco só de adicionadas/removidas também cai aqui (um lado vazio).
      const pairs = Math.max(removed.length, added.length);
      for (let k = 0; k < pairs; k += 1) {
        const blank = '<div class="cell blank" aria-hidden="true">'
          + '<span class="num"></span><span class="sign"></span>'
          + '<span class="text"> </span></div>';
        const oldCell = removed[k]
          ? `<div class="cell removed">${this._lineHtml(removed[k], 'old')}</div>` : blank;
        const newCell = added[k]
          ? `<div class="cell added">${this._lineHtml(added[k], 'new')}</div>` : blank;
        rows.push(`<div class="row-split">${oldCell}${newCell}</div>`);
      }
    }
    return rows.join('');
  }

  sync() {
    if (!this._body) return;
    const entries = diffLines(this.oldText, this.newText);
    const added = entries.filter((e) => e.type === 'added').length;
    const removed = entries.filter((e) => e.type === 'removed').length;
    this._stats = { added, removed };

    const label = this.getAttribute('label') || 'Diff';
    this.$('.title').textContent = this.getAttribute('label') || '';
    const summary = (this.getAttribute('summary-label')
      || '{added} added, {removed} removed')
      .replace('{added}', String(added)).replace('{removed}', String(removed));
    const stats = this.$('.stats');
    stats.setAttribute('aria-label', summary);
    stats.innerHTML = `<span class="added" aria-hidden="true">+${added}</span>`
      + `<span class="removed" aria-hidden="true">−${removed}</span>`;
    this._body.setAttribute('aria-label', `${label}: ${summary}`);

    if (!entries.length) {
      this._body.innerHTML = `<p class="note">${esc(
        this.getAttribute('empty-label') || 'Nothing to compare.')}</p>`;
      return;
    }
    const items = this._items(entries);
    let html = '';
    if (this.mode === 'split') {
      html += `<div class="cols" aria-hidden="true"><span>${esc(
        this.getAttribute('old-label') || 'Original')}</span><span>${esc(
        this.getAttribute('new-label') || 'Modified')}</span></div>`;
    }
    // Itens consecutivos sem fold são renderizados em lote (o split pareia
    // blocos); folds quebram o lote.
    let batch = [];
    const flush = () => {
      if (!batch.length) return;
      html += this.mode === 'split'
        ? this._splitRows(batch)
        : batch.map((entry) => this._rowHtml(entry)).join('');
      batch = [];
    };
    for (const item of items) {
      if (item.fold) { flush(); html += this._foldHtml(item); }
      else batch.push(item.entry);
    }
    flush();
    if (!added && !removed) {
      html += `<p class="note">${esc(
        this.getAttribute('identical-label') || 'No differences.')}</p>`;
    }
    this._body.innerHTML = html;
  }
}

define('aet-diff-viewer', AetDiffViewer);
