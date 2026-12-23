/**
 * <aet-gantt label="Workshop rollout" locale="en"
 *   tasks='[{"id":"plan","label":"Planning","start":"2026-01-05",
 *            "end":"2026-01-16","progress":100},
 *           {"id":"build","label":"Build","start":"2026-01-19",
 *            "end":"2026-02-13","progress":40,"dependsOn":["plan"]}]'>
 * </aet-gantt>
 * // ou: gantt.tasks = [{ id, label, start, end, progress?, dependsOn? }];
 *
 * Linha do tempo de tarefas (Gantt) sem biblioteca externa. A escala é
 * automática (min/max das tarefas; ticks por dia, semana ou mês conforme
 * a amplitude), barras tokenizadas mostram o progresso (preenchimento +
 * texto "40%", nunca só cor), dependências são linhas SVG simples com
 * seta, e "hoje" é marcado quando cai dentro do período. Cada barra é
 * um <button> focável com aria-label completo (tarefa, datas formatadas
 * com Intl conforme `locale`, progresso, dependências); clique/Enter/
 * Espaço emite `aet-select` { task } e marca a barra selecionada
 * (aria-pressed). Como no aet-chart, um botão alterna a TABELA de dados
 * real — a alternativa acessível completa (tarefa, início, fim,
 * progresso, depende de).
 *
 * Datas ISO ("2026-01-05" ou datetime); `end` é inclusivo (tarefa de um
 * dia só tem largura visível). `progress` é 0–100 (fora da faixa é
 * limitado; ausente = sem preenchimento nem percentual). JSON inválido,
 * tarefas sem datas válidas ou lista vazia viram estado vazio acessível
 * (role="status") — nunca exceção.
 *
 * Atributos: `tasks` (JSON), `label` (título/nome acessível), `locale`,
 * `show-table` (tabela já aberta), `today` (ISO; sobrescreve o dia
 * atual — útil p/ testes/snapshots), `no-today` (não marca hoje).
 * Labels personalizáveis (padrão EN; `locale="pt-BR"` troca o padrão):
 * `empty-label`, `invalid-label`, `show-table-label`,
 * `hide-table-label`, `task-label`, `start-label`, `end-label`,
 * `progress-label`, `depends-label`, `today-label`, e os templates
 * `bar-label` ("{label}, {start} to {end}, {progress}% complete") e
 * `depends-on-label` ("Depends on {labels}").
 * Propriedade: `tasks` (vence o atributo). Parts: figure, caption,
 * chart, axis, bar, table-toggle, data-table, empty.
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

const STRINGS = {
  en: {
    empty: 'No tasks to show.', invalid: 'Task data could not be read.',
    showTable: 'Show data table', hideTable: 'Hide data table',
    task: 'Task', start: 'Start', end: 'End', progress: 'Progress',
    depends: 'Depends on', today: 'Today', chart: 'Gantt chart',
    bar: '{label}, {start} to {end}, {progress}% complete',
    barNoProgress: '{label}, {start} to {end}',
    dependsOn: 'Depends on {labels}',
  },
  pt: {
    empty: 'Sem tarefas para mostrar.', invalid: 'Não foi possível ler as tarefas.',
    showTable: 'Mostrar tabela de dados', hideTable: 'Ocultar tabela de dados',
    task: 'Tarefa', start: 'Início', end: 'Fim', progress: 'Progresso',
    depends: 'Depende de', today: 'Hoje', chart: 'Gráfico de Gantt',
    bar: '{label}, de {start} a {end}, {progress}% concluído',
    barNoProgress: '{label}, de {start} a {end}',
    dependsOn: 'Depende de {labels}',
  },
};

const DAY = 86400000;

/** Data ISO -> ms UTC (só-data vira meia-noite UTC; inválida -> NaN). */
export function parseGanttDate(value) {
  if (value instanceof Date) return value.getTime();
  const text = String(value ?? '').trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (dateOnly) {
    return Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  const parsed = Date.parse(text);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Normaliza tarefas: descarta sem label/datas válidas, garante end>=start,
 * limita progress a 0–100 (null quando ausente), dependsOn só com ids
 * existentes e diferentes do próprio. Pura e testável.
 */
export function normalizeGanttTasks(input) {
  if (!Array.isArray(input)) return [];
  const tasks = [];
  input.forEach((raw, i) => {
    const label = String(raw?.label ?? '').trim();
    const start = parseGanttDate(raw?.start);
    const end = parseGanttDate(raw?.end);
    if (!label || !Number.isFinite(start) || !Number.isFinite(end)) return;
    const rawProgress = raw?.progress;
    const progress = rawProgress == null || rawProgress === ''
      || !Number.isFinite(Number(rawProgress))
      ? null : Math.min(100, Math.max(0, Math.round(Number(rawProgress))));
    tasks.push({
      id: String(raw?.id ?? `task-${i + 1}`),
      label,
      start: Math.min(start, end),
      end: Math.max(start, end),
      progress,
      dependsOn: Array.isArray(raw?.dependsOn)
        ? raw.dependsOn.map(String) : [],
      raw,
    });
  });
  const ids = new Set(tasks.map((task) => task.id));
  for (const task of tasks) {
    task.dependsOn = [...new Set(task.dependsOn)]
      .filter((id) => ids.has(id) && id !== task.id);
  }
  return tasks;
}

/**
 * Escala temporal: [min, maxExclusivo) com ticks por dia (<= 31 dias),
 * semana (<= ~6 meses) ou mês. Pura e testável.
 */
export function ganttScale(tasks) {
  const min = Math.min(...tasks.map((task) => task.start));
  // end inclusivo: a escala fecha no dia seguinte ao maior fim.
  const max = Math.max(...tasks.map((task) => task.end)) + DAY;
  const spanDays = Math.max(1, Math.round((max - min) / DAY));
  const unit = spanDays <= 31 ? 'day' : spanDays <= 186 ? 'week' : 'month';
  const ticks = [];
  if (unit === 'month') {
    const cursor = new Date(min);
    cursor.setUTCDate(1);
    if (cursor.getTime() < min) cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    while (cursor.getTime() < max) {
      ticks.push(cursor.getTime());
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  } else {
    const step = unit === 'day'
      ? Math.max(1, Math.ceil(spanDays / 14)) * DAY : 7 * DAY;
    for (let at = min; at < max; at += step) ticks.push(at);
  }
  return { min, max, spanDays, unit, ticks };
}

const fill = (template, values) => template.replace(/\{(\w+)\}/g,
  (_, key) => String(values[key] ?? ''));

const styles = /* css */ `
  :host { display: block; --_row: calc(var(--aet-control-height-md) + var(--aet-space-2)); }
  figure { margin: 0; }
  figcaption {
    font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    color: var(--aet-color-text); margin-bottom: var(--aet-space-3);
  }
  figcaption:empty { display: none; }
  .chart {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    overflow-x: auto;
  }
  .grid {
    display: grid; min-width: calc(var(--aet-space-16) * 7);
    grid-template-columns: minmax(calc(var(--aet-space-16) * 1.5), 14rem) 1fr;
  }
  .axis { position: relative; height: var(--aet-control-height-sm);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border-strong); }
  .tick {
    position: absolute; top: 0; transform: translateX(-50%);
    font-size: var(--aet-size-xs); color: var(--aet-color-text-muted);
    white-space: nowrap;
  }
  .tick:first-child { transform: none; }
  .today-chip {
    position: absolute; bottom: 0; transform: translateX(-50%);
    padding: 0 var(--aet-space-1); border-radius: var(--aet-radius-pill);
    background: var(--aet-color-danger-soft); color: var(--aet-color-text);
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
    white-space: nowrap;
  }
  .labels, .tracks { position: relative; }
  .row-label {
    height: var(--_row); display: flex; align-items: center;
    padding-inline-end: var(--aet-space-3);
    font-size: var(--aet-size-sm); color: var(--aet-color-text);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .track {
    position: relative; height: var(--_row);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .gridline {
    position: absolute; top: 0; bottom: 0; width: 0;
    border-inline-start: var(--aet-border-width) solid var(--aet-color-border);
  }
  .today-line {
    position: absolute; top: 0; bottom: 0; width: 0; z-index: 1;
    border-inline-start: var(--aet-border-width-strong) solid var(--aet-color-danger);
  }
  .deps {
    position: absolute; inset: 0; width: 100%; height: 100%;
    pointer-events: none; overflow: visible;
  }
  .deps path {
    fill: none; stroke: var(--aet-color-text-muted);
    stroke-width: var(--aet-border-width-strong);
    vector-effect: non-scaling-stroke;
  }
  .deps circle { fill: var(--aet-color-text-muted); }
  .bar {
    position: absolute; z-index: 2; top: 50%; transform: translateY(-50%);
    height: var(--aet-control-height-sm); min-width: var(--aet-space-3);
    appearance: none; cursor: pointer; padding: 0; overflow: hidden;
    border: var(--aet-border-width) solid var(--aet-color-accent);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent-soft); color: var(--aet-color-text);
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
    transition: box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  .bar:hover { box-shadow: var(--aet-shadow-hover); }
  .bar[aria-pressed="true"] {
    border-color: var(--aet-color-focus); box-shadow: var(--aet-shadow-focus);
  }
  .bar .fill {
    position: absolute; inset-block: 0; inset-inline-start: 0;
    background: var(--aet-color-accent);
  }
  .bar .bar-text {
    position: relative; display: block; padding: 0 var(--aet-space-2);
    line-height: var(--aet-control-height-sm); white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; text-align: start;
  }
  .table-toggle {
    appearance: none; cursor: pointer; margin-top: var(--aet-space-3);
    background: var(--aet-color-surface); color: var(--aet-color-text);
    border: var(--aet-nav-item-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-nav-item-radius); box-shadow: var(--aet-shadow-sm);
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    font-family: var(--aet-font-display); font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
  }
  .table-toggle:hover { background: var(--aet-color-nav-hover-bg); }
  .data-table { width: 100%; border-collapse: collapse; margin-top: var(--aet-space-3);
    font-size: var(--aet-size-sm); color: var(--aet-color-text); }
  .data-table[hidden] { display: none; }
  .data-table th, .data-table td {
    padding: var(--aet-control-padding-y) var(--aet-space-4); text-align: left;
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .data-table thead th {
    background: var(--aet-color-surface-raised);
    font-family: var(--aet-font-display); font-weight: var(--aet-type-heading-weight);
  }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  .empty {
    padding: calc(var(--aet-layout-stack-gap) * 2) var(--aet-layout-card-pad-x);
    text-align: center; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) dashed var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
  }
  @media (forced-colors: active) {
    .chart { border-color: CanvasText; box-shadow: none; }
    .bar { border-color: ButtonText; background: Canvas; color: CanvasText;
      forced-color-adjust: none; }
    .bar .fill { background: Highlight; }
    .bar[aria-pressed="true"] { outline: var(--aet-border-focus-width, 2px) solid Highlight; }
    .deps path { stroke: CanvasText; } .deps circle { fill: CanvasText; }
    .today-line { border-color: Highlight; }
    .today-chip { border: var(--aet-border-width) solid CanvasText; }
    .table-toggle { border-color: ButtonText; }
  }
`;

export class AetGantt extends AetElement {
  static observedAttributes = ['tasks', 'label', 'locale', 'show-table',
    'today', 'no-today', 'empty-label', 'invalid-label', 'show-table-label',
    'hide-table-label', 'task-label', 'start-label', 'end-label',
    'progress-label', 'depends-label', 'today-label', 'bar-label',
    'depends-on-label'];

  constructor() {
    super(styles);
    this._tasks = undefined; // undefined = ler do atributo
    this._selectedId = null;
  }

  get locale() {
    return this.getAttribute('locale')
      || (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
  get _t() { return this.locale.toLowerCase().startsWith('pt') ? STRINGS.pt : STRINGS.en; }
  get tasks() {
    return this._tasks !== undefined ? this._tasks : this._attrTasks().value;
  }
  set tasks(value) {
    this._tasks = value;
    if (this._rendered) this.sync();
  }

  _attrTasks() {
    const text = this.getAttribute('tasks');
    if (!text) return { value: null, invalid: false };
    try { return { value: JSON.parse(text), invalid: false }; }
    catch { return { value: null, invalid: true }; }
  }

  _date(ms, options = { dateStyle: 'medium' }) {
    return new Intl.DateTimeFormat(this.locale,
      { ...options, timeZone: 'UTC' }).format(new Date(ms));
  }

  render() {
    this._appendHtml(`
      <figure part="figure">
        <figcaption part="caption"></figcaption>
        <div class="body"></div>
        <button type="button" class="table-toggle" part="table-toggle"
                aria-expanded="false" hidden></button>
        <table class="data-table" part="data-table" hidden></table>
      </figure>`);
    this.$('.body').addEventListener('click', (event) => {
      const bar = event.target.closest?.('.bar');
      if (!bar) return;
      const task = this._current?.find((item) => item.id === bar.dataset.id);
      if (!task) return;
      this._selectedId = task.id;
      this.sync();
      // sync() remonta as barras: devolve o foco à barra ativada.
      [...this.shadowRoot.querySelectorAll('.bar')]
        .find((el) => el.dataset.id === task.id)?.focus();
      this._emit('aet-select', { task: task.raw });
    });
    this.$('.table-toggle').addEventListener('click', () => {
      this.toggleAttribute('show-table');
    });
  }

  sync() {
    const body = this.$('.body');
    if (!body) return;
    const t = this._t;
    const title = this.getAttribute('label') || '';
    this.$('figcaption').textContent = title;

    const fromAttr = this._tasks === undefined ? this._attrTasks() : null;
    const invalid = Boolean(fromAttr?.invalid)
      || (this._tasks !== undefined && this._tasks != null
        && !Array.isArray(this._tasks));
    const tasks = normalizeGanttTasks(
      this._tasks !== undefined ? this._tasks : fromAttr?.value);
    this._current = tasks;

    const toggle = this.$('.table-toggle');
    const table = this.$('.data-table');
    if (!tasks.length) {
      const text = invalid
        ? (this.getAttribute('invalid-label') || t.invalid)
        : (this.getAttribute('empty-label') || t.empty);
      body.innerHTML = `<div class="empty" part="empty" role="status">${esc(text)}</div>`;
      toggle.hidden = true;
      table.hidden = true;
      return;
    }

    const { min, max, unit, ticks } = ganttScale(tasks);
    const pct = (ms) => ((ms - min) / (max - min)) * 100;
    const byId = new Map(tasks.map((task) => [task.id, task]));
    const tickFormat = unit === 'month'
      ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' };

    const todayMs = this.hasAttribute('no-today') ? NaN
      : this.hasAttribute('today') ? parseGanttDate(this.getAttribute('today'))
      : (() => { const now = new Date();
          return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); })();
    const showToday = Number.isFinite(todayMs) && todayMs >= min && todayMs < max;
    const todayLabel = this.getAttribute('today-label') || t.today;

    const barLabel = (task) => {
      const base = fill(
        this.getAttribute('bar-label')
          || (task.progress == null ? t.barNoProgress : t.bar),
        { label: task.label, start: this._date(task.start),
          end: this._date(task.end), progress: task.progress ?? '' });
      if (!task.dependsOn.length) return base;
      const labels = task.dependsOn.map((id) => byId.get(id)?.label).join(', ');
      return `${base}. ${fill(this.getAttribute('depends-on-label') || t.dependsOn, { labels })}`;
    };

    const axis = ticks.map((at) =>
      `<span class="tick" style="inset-inline-start:${pct(at).toFixed(2)}%">${esc(this._date(at, tickFormat))}</span>`).join('')
      + (showToday
        ? `<span class="today-chip" style="inset-inline-start:${pct(todayMs).toFixed(2)}%">${esc(todayLabel)}</span>`
        : '');
    const gridlines = ticks.map((at) =>
      `<span class="gridline" aria-hidden="true" style="inset-inline-start:${pct(at).toFixed(2)}%"></span>`).join('')
      + (showToday
        ? `<span class="today-line" aria-hidden="true" title="${esc(todayLabel)}" style="inset-inline-start:${pct(todayMs).toFixed(2)}%"></span>`
        : '');

    // Dependências: SVG sobre a coluna de trilhas (x em %, y em linhas).
    const rowOf = new Map(tasks.map((task, i) => [task.id, i]));
    const deps = tasks.flatMap((task) => task.dependsOn.map((depId) => {
      const dep = byId.get(depId);
      const x1 = pct(dep.end + DAY); const y1 = rowOf.get(depId) + 0.5;
      const x2 = pct(task.start); const y2 = rowOf.get(task.id) + 0.5;
      const midX = Math.max(x1 + 1, x2 - 1);
      return `<path d="M ${x1.toFixed(2)} ${y1} H ${midX.toFixed(2)} V ${y2} H ${x2.toFixed(2)}"></path>`
        + `<circle cx="${x2.toFixed(2)}" cy="${y2}" r="0.12"></circle>`;
    })).join('');
    const depsSvg = deps
      ? `<svg class="deps" aria-hidden="true" focusable="false"
           viewBox="0 0 100 ${tasks.length}" preserveAspectRatio="none">${deps}</svg>`
      : '';

    const labels = tasks.map((task) =>
      `<div class="row-label" title="${esc(task.label)}">${esc(task.label)}</div>`).join('');
    const tracks = tasks.map((task) => {
      const left = pct(task.start);
      const width = Math.max(0.8, pct(task.end + DAY) - left);
      const fillWidth = task.progress == null ? 0 : task.progress;
      const text = task.progress == null ? task.label : `${task.progress}%`;
      return `<div class="track">
        <button type="button" class="bar" part="bar" data-id="${esc(task.id)}"
          aria-pressed="${this._selectedId === task.id}"
          aria-label="${esc(barLabel(task))}"
          title="${esc(barLabel(task))}"
          style="inset-inline-start:${left.toFixed(2)}%;width:${width.toFixed(2)}%">
          <span class="fill" aria-hidden="true" style="width:${fillWidth}%"></span>
          <span class="bar-text" aria-hidden="true">${esc(text)}</span>
        </button>
      </div>`;
    }).join('');

    body.innerHTML = `
      <div class="chart" part="chart" role="group"
           aria-label="${esc(title || t.chart)}">
        <div class="grid">
          <div aria-hidden="true"></div>
          <div class="axis" part="axis" aria-hidden="true">${axis}</div>
          <div class="labels" aria-hidden="true">${labels}</div>
          <div class="tracks">${gridlines}${depsSvg}${tracks}</div>
        </div>
      </div>`;

    // Tabela de dados (alternativa acessível completa, como no aet-chart).
    const showTable = this.hasAttribute('show-table');
    toggle.hidden = false;
    toggle.textContent = showTable
      ? (this.getAttribute('hide-table-label') || t.hideTable)
      : (this.getAttribute('show-table-label') || t.showTable);
    toggle.setAttribute('aria-expanded', String(showTable));
    table.hidden = !showTable;
    const head = [this.getAttribute('task-label') || t.task,
      this.getAttribute('start-label') || t.start,
      this.getAttribute('end-label') || t.end,
      this.getAttribute('progress-label') || t.progress,
      this.getAttribute('depends-label') || t.depends]
      .map((name) => `<th scope="col">${esc(name)}</th>`).join('');
    const rows = tasks.map((task) => `<tr>
      <th scope="row">${esc(task.label)}</th>
      <td>${esc(this._date(task.start))}</td>
      <td>${esc(this._date(task.end))}</td>
      <td>${task.progress == null ? '—' : `${task.progress}%`}</td>
      <td>${esc(task.dependsOn.map((id) => byId.get(id)?.label).join(', ') || '—')}</td>
    </tr>`).join('');
    table.innerHTML = `<caption class="sr-only">${esc(title || t.chart)}</caption>`
      + `<thead><tr>${head}</tr></thead><tbody>${rows}</tbody>`;
  }
}

define('aet-gantt', AetGantt);
