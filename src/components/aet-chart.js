/**
 * <aet-chart type="bar|line|donut" label="Ordens por mês"></aet-chart>
 *   chart.data = [{ label: 'Jan', value: 42 }, { label: 'Fev', value: 55 }];
 *   // ou várias séries (bar/line):
 *   chart.data = { labels: ['Jan', 'Fev'],
 *                  series: [{ name: 'Concluídas', values: [42, 55] },
 *                           { name: 'Atrasadas', values: [3, 5] }] };
 *
 * SVG acessível, sem biblioteca externa. O <svg> tem role="img" e um
 * aria-label que resume os dados (total, maior, menor); cada barra/
 * ponto/fatia é focável por teclado (Tab) com aria-label próprio e
 * tooltip visual no foco/hover; e um botão alterna a tabela de dados
 * real (a fonte acessível completa — nunca só cor, nunca só tooltip).
 * Legenda com botões liga/desliga séries (aria-pressed).
 *
 * CORES DE SÉRIE: ainda não existem tokens `--aet-chart-*` no sistema.
 * Até o integrador criá-los (papel nomeável + contraste nas 4 linguagens),
 * cada série lê `var(--aet-chart-series-N, <fallback>)`, com fallback
 * derivado só de tokens semânticos existentes via color-mix:
 *   1 accent · 2 info · 3 success · 4 warning · 5 danger ·
 *   6 color-mix(accent 55%, info) · 7 color-mix(success 55%, warning) ·
 *   8 color-mix(danger 55%, accent)
 * Quando os tokens nascerem, basta defini-los: nenhum JS muda. Em
 * linguagem monocromática (Minimal) as séries se distinguem por legenda,
 * rótulos, tabela e — em forced-colors — por padrões de hachura
 * diferentes por série (ângulo/espaçamento), não só por cor.
 *
 * Atributos: `type` (padrão bar), `label` (título/nome acessível),
 * `unit` (sufixo dos valores, ex. " OS" ou "%"), `locale`,
 * `show-values` (rótulo de valor em cada ponto), `no-legend`,
 * `show-table` (tabela de dados já aberta), `empty-text`.
 * Propriedades: `data` (acima), `formatValue` (função opcional
 * (value) => texto; vence Intl+unit). Donut usa só a primeira série e
 * ignora valores negativos (tratados como 0). Bar/line aceitam negativos
 * (linha do zero desenhada, ticks calculados com passo "nice" 1/2/5/10).
 * Evento: `aet-point-activate` { series, label, value } (Enter/clique
 * num ponto). Animação de entrada respeita prefers-reduced-motion
 * (baseStyles zera) e só roda quando type/dados mudam de verdade.
 */
import { AetElement, define, esc, nextId } from '../base.js';

const STRINGS = {
  en: {
    empty: 'No data to show.', showTable: 'Show data table',
    hideTable: 'Hide data table', category: 'Category', total: 'Total',
    summary: (label, total, max, min) =>
      `${label}. Total ${total}. Highest ${max}. Lowest ${min}.`,
    chart: 'Chart',
  },
  pt: {
    empty: 'Sem dados para mostrar.', showTable: 'Mostrar tabela de dados',
    hideTable: 'Ocultar tabela de dados', category: 'Categoria', total: 'Total',
    summary: (label, total, max, min) =>
      `${label}. Total ${total}. Maior ${max}. Menor ${min}.`,
    chart: 'Gráfico',
  },
};

/**
 * Ticks "nice" (passo 1/2/5 × 10^k) cobrindo [min, max].
 * Pura e testável: niceTicks(0, 97) → passo 20, ticks 0..100.
 */
export function niceTicks(min, max, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ticks: [0, 1], min: 0, max: 1, step: 1 };
  if (min === max) { min -= 1; max += 1; }
  const rawStep = (max - min) / Math.max(1, count);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2
    : normalized <= 5 ? 5 : 10) * magnitude;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  // Arredonda p/ matar ruído de ponto flutuante (0.30000000004).
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  for (let v = lo; v <= hi + step / 2; v += step) {
    ticks.push(Number(v.toFixed(decimals + 2)));
  }
  return { ticks, min: ticks[0], max: ticks[ticks.length - 1], step };
}

/** Normaliza os formatos aceitos de `data` p/ { labels, series:[{name,values}] }. */
export function normalizeChartData(data) {
  if (Array.isArray(data)) {
    return {
      labels: data.map((d) => String(d?.label ?? '')),
      series: [{ name: '', values: data.map((d) => Number(d?.value) || 0) }],
    };
  }
  if (data && Array.isArray(data.series)) {
    const labels = (data.labels ?? []).map(String);
    return {
      labels,
      series: data.series.map((s) => ({
        name: String(s?.name ?? ''),
        values: labels.map((_, i) => Number(s?.values?.[i]) || 0),
      })),
    };
  }
  return { labels: [], series: [] };
}

/** Fatias do donut: ângulos acumulados (rad, a partir do topo, horário). */
export function donutSlices(values) {
  const clean = values.map((v) => Math.max(0, Number(v) || 0));
  const total = clean.reduce((sum, v) => sum + v, 0);
  let angle = -Math.PI / 2;
  return clean.map((value) => {
    const sweep = total > 0 ? (value / total) * Math.PI * 2 : 0;
    const slice = { value, start: angle, end: angle + sweep, fraction: total > 0 ? value / total : 0 };
    angle += sweep;
    return slice;
  });
}

const polar = (cx, cy, r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];

/** Path de anel (donut) entre dois ângulos; fatia cheia vira círculo via dois arcos. */
export function arcPath(cx, cy, rOuter, rInner, start, end) {
  const sweep = end - start;
  if (sweep <= 0) return '';
  if (sweep >= Math.PI * 2 - 1e-6) {
    return [
      `M ${cx - rOuter} ${cy} a ${rOuter} ${rOuter} 0 1 1 ${rOuter * 2} 0`,
      `a ${rOuter} ${rOuter} 0 1 1 ${-rOuter * 2} 0`,
      `M ${cx - rInner} ${cy} a ${rInner} ${rInner} 0 1 0 ${rInner * 2} 0`,
      `a ${rInner} ${rInner} 0 1 0 ${-rInner * 2} 0 Z`,
    ].join(' ');
  }
  const large = sweep > Math.PI ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  const f = (n) => Number(n.toFixed(2));
  return `M ${f(x1)} ${f(y1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${f(x2)} ${f(y2)} `
    + `L ${f(x3)} ${f(y3)} A ${rInner} ${rInner} 0 ${large} 0 ${f(x4)} ${f(y4)} Z`;
}

const styles = /* css */ `
  :host {
    display: block;
    /* Séries: token futuro --aet-chart-series-N, fallback semântico (ver cabeçalho). */
    --_series-1: var(--aet-chart-series-1, var(--aet-color-accent));
    --_series-2: var(--aet-chart-series-2, var(--aet-color-info));
    --_series-3: var(--aet-chart-series-3, var(--aet-color-success));
    --_series-4: var(--aet-chart-series-4, var(--aet-color-warning));
    --_series-5: var(--aet-chart-series-5, var(--aet-color-danger));
    --_series-6: var(--aet-chart-series-6,
      color-mix(in srgb, var(--aet-color-accent) 55%, var(--aet-color-info)));
    --_series-7: var(--aet-chart-series-7,
      color-mix(in srgb, var(--aet-color-success) 55%, var(--aet-color-warning)));
    --_series-8: var(--aet-chart-series-8,
      color-mix(in srgb, var(--aet-color-danger) 55%, var(--aet-color-accent)));
  }
  figure { margin: 0; }
  figcaption {
    font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    color: var(--aet-color-text); margin-bottom: var(--aet-space-3);
  }
  figcaption:empty { display: none; }
  .plot { position: relative; }
  svg { display: block; width: 100%; height: auto; }
  .grid-line { stroke: var(--aet-color-border); stroke-width: var(--aet-border-width); }
  .axis-line { stroke: var(--aet-color-border-strong); stroke-width: var(--aet-border-width); }
  .tick-label, .cat-label {
    fill: var(--aet-color-text-muted); font-size: var(--aet-size-xs);
    font-family: var(--aet-font-body, var(--aet-font-sans));
  }
  .value-label {
    fill: var(--aet-color-text); font-size: var(--aet-size-xs);
    font-weight: var(--aet-weight-semibold);
    font-family: var(--aet-font-body, var(--aet-font-sans));
  }
  .center-total {
    fill: var(--aet-color-text); font-family: var(--aet-font-display);
    font-size: var(--aet-size-xl); font-weight: var(--aet-weight-bold);
  }
  .center-caption { fill: var(--aet-color-text-muted); font-size: var(--aet-size-xs); }
  .series-1 { fill: var(--_series-1); stroke: var(--_series-1); }
  .series-2 { fill: var(--_series-2); stroke: var(--_series-2); }
  .series-3 { fill: var(--_series-3); stroke: var(--_series-3); }
  .series-4 { fill: var(--_series-4); stroke: var(--_series-4); }
  .series-5 { fill: var(--_series-5); stroke: var(--_series-5); }
  .series-6 { fill: var(--_series-6); stroke: var(--_series-6); }
  .series-7 { fill: var(--_series-7); stroke: var(--_series-7); }
  .series-8 { fill: var(--_series-8); stroke: var(--_series-8); }
  .bar { stroke: none; rx: var(--aet-radius-sm); }
  .slice { stroke: var(--aet-color-surface); stroke-width: var(--aet-border-width-strong); }
  .line-path { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
  .point { stroke: var(--aet-color-surface); stroke-width: var(--aet-border-width-strong); cursor: pointer; }
  .datum { cursor: pointer; outline: none; }
  .datum:focus-visible, .datum:hover {
    stroke: var(--aet-color-focus);
    stroke-width: var(--aet-border-focus-width, 2px);
  }
  .animate .bar {
    transform-box: fill-box; transform-origin: 50% 100%;
    animation: aet-chart-grow var(--aet-duration-slow) var(--aet-ease-out) both;
  }
  .animate .line-path {
    stroke-dasharray: 1; stroke-dashoffset: 1;
    animation: aet-chart-draw var(--aet-duration-slow) var(--aet-ease-out) both;
  }
  .animate .slice {
    transform-box: fill-box; transform-origin: center;
    animation: aet-chart-fade var(--aet-duration-slow) var(--aet-ease-out) both;
  }
  @keyframes aet-chart-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  @keyframes aet-chart-draw { to { stroke-dashoffset: 0; } }
  @keyframes aet-chart-fade { from { opacity: 0; } to { opacity: 1; } }
  .tooltip {
    position: absolute; z-index: var(--aet-z-dropdown); pointer-events: none;
    transform: translate(-50%, calc(-100% - var(--aet-space-2)));
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-md); box-shadow: var(--aet-shadow-md);
    padding: var(--aet-space-1) var(--aet-space-2);
    font-size: var(--aet-size-sm); white-space: nowrap;
  }
  .tooltip[hidden] { display: none; }
  .legend {
    display: flex; flex-wrap: wrap; gap: var(--aet-space-2) var(--aet-space-4);
    list-style: none; margin: var(--aet-space-3) 0 0; padding: 0;
  }
  .legend button {
    appearance: none; background: none; border: none; cursor: pointer;
    font: inherit; font-size: var(--aet-size-sm); color: var(--aet-color-text);
    display: inline-flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-1); border-radius: var(--aet-radius-sm);
  }
  .legend button[aria-pressed="false"] { color: var(--aet-color-text-muted); }
  .legend button[aria-pressed="false"] .swatch { opacity: var(--aet-opacity-disabled); }
  .legend button[aria-pressed="false"] .legend-name { text-decoration: line-through; }
  .swatch {
    width: 0.875rem; height: 0.875rem; flex: none;
    border-radius: var(--aet-radius-sm);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
  }
  .swatch-1 { background: var(--_series-1); } .swatch-2 { background: var(--_series-2); }
  .swatch-3 { background: var(--_series-3); } .swatch-4 { background: var(--_series-4); }
  .swatch-5 { background: var(--_series-5); } .swatch-6 { background: var(--_series-6); }
  .swatch-7 { background: var(--_series-7); } .swatch-8 { background: var(--_series-8); }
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
  .data-table td.num, .data-table th.num { text-align: end; }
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
    .grid-line, .axis-line { stroke: CanvasText; }
    .tick-label, .cat-label, .value-label, .center-total, .center-caption { fill: CanvasText; }
    .bar, .slice { stroke: CanvasText; forced-color-adjust: none; fill: var(--_fc, CanvasText); }
    .line-path { stroke: CanvasText; }
    .point { fill: Canvas; stroke: CanvasText; }
    .datum:focus-visible, .datum:hover { stroke: Highlight; }
    .swatch { border-color: CanvasText; forced-color-adjust: none; }
    .tooltip { border-color: CanvasText; }
    .table-toggle { border-color: ButtonText; }
  }
`;

const W = 640; const H = 360;
const seriesClass = (i) => `series-${(i % 8) + 1}`;

export class AetChart extends AetElement {
  static observedAttributes = ['type', 'label', 'unit', 'locale',
    'show-values', 'no-legend', 'show-table', 'empty-text'];

  constructor() {
    super(styles);
    this._data = null;
    this._hidden = new Set(); // índices de série desligados na legenda
    this._signature = '';
    this._uid = nextId('aet-chart');
  }

  get type() {
    const value = this.getAttribute('type');
    return ['line', 'donut'].includes(value) ? value : 'bar';
  }
  set type(value) { this.setAttribute('type', value); }
  get locale() {
    return this.getAttribute('locale')
      || (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
  get _t() { return this.locale.toLowerCase().startsWith('pt') ? STRINGS.pt : STRINGS.en; }
  get data() { return this._data; }
  set data(value) {
    this._data = value;
    if (this._rendered) this.sync();
  }

  _format(value, { compact = false } = {}) {
    if (typeof this.formatValue === 'function' && !compact) {
      return String(this.formatValue(value));
    }
    const text = new Intl.NumberFormat(this.locale, compact
      ? { notation: 'compact', maximumFractionDigits: 1 }
      : { maximumFractionDigits: 2 }).format(value);
    return `${text}${this.getAttribute('unit') || ''}`;
  }

  render() {
    this._appendHtml(`
      <figure part="figure">
        <figcaption part="caption"></figcaption>
        <div class="plot" part="plot">
          <div class="svg-host"></div>
          <div class="tooltip" role="presentation" hidden></div>
        </div>
        <ul class="legend" part="legend"></ul>
        <button type="button" class="table-toggle" part="table-toggle"
                aria-expanded="false"></button>
        <table class="data-table" part="data-table" hidden></table>
      </figure>`);
    this._plot = this.$('.plot');
    this._tooltip = this.$('.tooltip');
    const showTip = (datum) => {
      const rect = this._plot.getBoundingClientRect();
      const x = Number(datum.dataset.x); const y = Number(datum.dataset.y);
      this._tooltip.textContent = datum.dataset.tip;
      this._tooltip.style.left = `${(x / W) * rect.width}px`;
      this._tooltip.style.top = `${(y / H) * rect.height}px`;
      this._tooltip.hidden = false;
    };
    const hideTip = () => { this._tooltip.hidden = true; };
    this._plot.addEventListener('pointerover', (e) => {
      const datum = e.target.closest?.('.datum');
      if (datum) showTip(datum);
    });
    this._plot.addEventListener('pointerleave', hideTip);
    this._plot.addEventListener('focusin', (e) => {
      const datum = e.target.closest?.('.datum');
      if (datum) showTip(datum);
    });
    this._plot.addEventListener('focusout', hideTip);
    this._plot.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideTip();
      const datum = e.target.closest?.('.datum');
      if (datum && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this._activate(datum);
      }
    });
    this._plot.addEventListener('click', (e) => {
      const datum = e.target.closest?.('.datum');
      if (datum) this._activate(datum);
    });
    this.$('.legend').addEventListener('click', (e) => {
      const button = e.target.closest?.('button[data-series]');
      if (!button) return;
      const index = Number(button.dataset.series);
      if (this._hidden.has(index)) this._hidden.delete(index);
      else this._hidden.add(index);
      this.sync();
    });
    this.$('.table-toggle').addEventListener('click', () => {
      this.toggleAttribute('show-table');
    });
  }

  _activate(datum) {
    this._emit('aet-point-activate', {
      series: datum.dataset.seriesName || '',
      label: datum.dataset.label || '',
      value: Number(datum.dataset.value),
    });
  }

  sync() {
    if (!this._plot) return;
    const t = this._t;
    const type = this.type;
    // _hidden guarda séries (bar/line) ou fatias (donut): trocar de tipo
    // muda o significado dos índices, então a legenda recomeça ligada.
    if (this._lastType && this._lastType !== type) this._hidden.clear();
    this._lastType = type;
    const { labels, series } = normalizeChartData(this._data);
    const title = this.getAttribute('label') || '';
    this.$('figcaption').textContent = title;

    const visible = series.map((s, i) => ({ ...s, index: i }))
      .filter((s) => !this._hidden.has(s.index));
    // Zeros legítimos são dados (gráfico zerado + tabela), não vazio.
    const hasData = labels.length > 0 && series.length > 0
      && series.some((s) => s.values.length > 0);
    const signature = `${type}|${JSON.stringify(this._data)}`;
    const animate = signature !== this._signature;
    this._signature = signature;

    if (!hasData) {
      this.$('.svg-host').innerHTML =
        `<div class="empty" role="status">${esc(this.getAttribute('empty-text') || t.empty)}</div>`;
      this.$('.legend').innerHTML = '';
      this.$('.table-toggle').hidden = true;
      this.$('.data-table').hidden = true;
      return;
    }
    this.$('.table-toggle').hidden = false;

    const summary = type === 'donut'
      ? this._summary(title || t.chart, labels,
          [{ name: '', values: labels.map((_, i) =>
            (this._hidden.has(i) ? 0 : series[0].values[i])) }])
      : this._summary(title || t.chart, labels, visible);
    const svg = type === 'donut'
      ? this._donutSvg(labels, series[0], summary)
      : this._cartesianSvg(type, labels, visible, summary);
    this.$('.svg-host').innerHTML =
      `<div class="${animate ? 'animate' : ''}">${svg}</div>`;
    this._tooltip.hidden = true;

    // Legenda: donut legenda por fatia; bar/line por série nomeada.
    const legendItems = type === 'donut'
      ? labels.map((label, i) => ({ index: i, name: label, slice: true }))
      : series.map((s, i) => ({ index: i, name: s.name })).filter((s) => s.name);
    const legend = this.$('.legend');
    legend.innerHTML = this.hasAttribute('no-legend') ? '' : legendItems.map((item) => {
      const off = this._hidden.has(item.index);
      return `<li><button type="button" data-series="${item.index}"
        aria-pressed="${!off}"><span class="swatch swatch-${(item.index % 8) + 1}"
        aria-hidden="true"></span><span class="legend-name">${esc(item.name)}</span></button></li>`;
    }).join('');

    // Tabela de dados (alternativa acessível completa).
    const showTable = this.hasAttribute('show-table');
    const toggle = this.$('.table-toggle');
    toggle.textContent = showTable ? t.hideTable : t.showTable;
    toggle.setAttribute('aria-expanded', String(showTable));
    const table = this.$('.data-table');
    table.hidden = !showTable;
    const head = type === 'donut'
      ? `<tr><th scope="col">${esc(t.category)}</th><th scope="col" class="num">${esc(title || t.total)}</th></tr>`
      : `<tr><th scope="col">${esc(t.category)}</th>${series.map((s) =>
          `<th scope="col" class="num">${esc(s.name || title || t.total)}</th>`).join('')}</tr>`;
    const rows = labels.map((label, i) => {
      const cells = type === 'donut'
        ? `<td class="num">${esc(this._format(series[0].values[i]))}</td>`
        : series.map((s) => `<td class="num">${esc(this._format(s.values[i]))}</td>`).join('');
      return `<tr><th scope="row">${esc(label)}</th>${cells}</tr>`;
    }).join('');
    table.innerHTML = `<caption class="sr-only">${esc(summary)}</caption><thead>${head}</thead><tbody>${rows}</tbody>`;
  }

  _summary(title, labels, visible) {
    const t = this._t;
    const points = [];
    for (const s of visible) {
      s.values.forEach((value, i) => points.push({ label: labels[i], value, name: s.name }));
    }
    if (!points.length) return title;
    const total = points.reduce((sum, p) => sum + p.value, 0);
    const max = points.reduce((a, b) => (b.value > a.value ? b : a));
    const min = points.reduce((a, b) => (b.value < a.value ? b : a));
    const named = (p) => `${p.name ? `${p.name}, ` : ''}${p.label}: ${this._format(p.value)}`;
    return t.summary(title, this._format(total), named(max), named(min));
  }

  /** Padrões de hachura p/ forced-colors (ângulo varia por série). */
  _patterns() {
    return `<defs>${Array.from({ length: 8 }, (_, i) => `
      <pattern id="${this._uid}-hatch-${i + 1}" width="${5 + i}" height="${5 + i}"
               patternUnits="userSpaceOnUse" patternTransform="rotate(${i * 30})">
        <rect width="${5 + i}" height="${5 + i}" fill="Canvas"></rect>
        <line x1="0" y1="0" x2="0" y2="${5 + i}" stroke="CanvasText" stroke-width="2"></line>
      </pattern>`).join('')}</defs>`;
  }

  _forcedFill(index) {
    // Em forced-colors o CSS troca o fill p/ esta hachura (var inline,
    // pois o id do <pattern> é único por instância).
    return `style="--_fc:url(#${this._uid}-hatch-${(index % 8) + 1})"`;
  }

  _cartesianSvg(type, labels, visible, summary) {
    const values = visible.flatMap((s) => s.values);
    const rawMin = Math.min(0, ...values);
    const rawMax = Math.max(0, ...values);
    const { ticks, min, max } = niceTicks(rawMin, rawMax, 5);
    const tickTexts = ticks.map((v) => this._format(v, { compact: true }));
    const margin = {
      top: 16, right: 16, bottom: 36,
      left: Math.max(40, Math.max(...tickTexts.map((s) => s.length)) * 7 + 12),
    };
    const plotW = W - margin.left - margin.right;
    const plotH = H - margin.top - margin.bottom;
    const y = (v) => margin.top + plotH - ((v - min) / (max - min)) * plotH;
    const band = plotW / Math.max(1, labels.length);
    const showValues = this.hasAttribute('show-values');

    const grid = ticks.map((tick, i) => `
      <line class="grid-line" x1="${margin.left}" x2="${W - margin.right}"
            y1="${y(tick)}" y2="${y(tick)}"></line>
      <text class="tick-label" x="${margin.left - 8}" y="${y(tick)}"
            text-anchor="end" dominant-baseline="middle">${esc(tickTexts[i])}</text>`).join('');
    const zeroLine = min < 0
      ? `<line class="axis-line" x1="${margin.left}" x2="${W - margin.right}" y1="${y(0)}" y2="${y(0)}"></line>`
      : '';
    const rotate = labels.length > 8 || labels.some((l) => l.length > 10);
    const cats = labels.map((label, i) => {
      const x = margin.left + band * i + band / 2;
      const yy = H - margin.bottom + 18;
      return rotate
        ? `<text class="cat-label" x="${x}" y="${yy}" text-anchor="end"
             transform="rotate(-35 ${x} ${yy})">${esc(label)}</text>`
        : `<text class="cat-label" x="${x}" y="${yy}" text-anchor="middle">${esc(label)}</text>`;
    }).join('');

    let marks = '';
    if (type === 'bar') {
      const groupW = band * 0.72;
      const barW = Math.max(2, groupW / Math.max(1, visible.length));
      visible.forEach((s) => {
        s.values.forEach((value, i) => {
          const slot = visible.indexOf(s);
          const x = margin.left + band * i + (band - groupW) / 2 + slot * barW;
          const top = y(Math.max(0, value));
          const height = Math.max(0, Math.abs(y(value) - y(0)));
          const tip = `${s.name ? `${s.name} · ` : ''}${labels[i]}: ${this._format(value)}`;
          marks += `<rect class="bar datum ${seriesClass(s.index)}" ${this._forcedFill(s.index)}
            x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(barW * 0.88).toFixed(1)}"
            height="${height.toFixed(1)}" tabindex="0" role="img"
            aria-label="${esc(tip)}" data-tip="${esc(tip)}" data-label="${esc(labels[i])}"
            data-series-name="${esc(s.name)}" data-value="${value}"
            data-x="${(x + barW / 2).toFixed(1)}" data-y="${top.toFixed(1)}"></rect>`;
          if (showValues) {
            marks += `<text class="value-label" x="${(x + barW / 2).toFixed(1)}"
              y="${(value >= 0 ? top - 4 : top + height + 12).toFixed(1)}"
              text-anchor="middle">${esc(this._format(value, { compact: true }))}</text>`;
          }
        });
      });
    } else {
      visible.forEach((s) => {
        const pts = s.values.map((value, i) =>
          [margin.left + band * i + band / 2, y(value)]);
        marks += `<path class="line-path ${seriesClass(s.index)}" pathLength="1"
          d="${pts.map(([x, yy], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yy.toFixed(1)}`).join(' ')}"></path>`;
        pts.forEach(([x, yy], i) => {
          const value = s.values[i];
          const tip = `${s.name ? `${s.name} · ` : ''}${labels[i]}: ${this._format(value)}`;
          marks += `<circle class="point datum ${seriesClass(s.index)}" cx="${x.toFixed(1)}"
            cy="${yy.toFixed(1)}" r="5" tabindex="0" role="img" aria-label="${esc(tip)}"
            data-tip="${esc(tip)}" data-label="${esc(labels[i])}"
            data-series-name="${esc(s.name)}" data-value="${value}"
            data-x="${x.toFixed(1)}" data-y="${yy.toFixed(1)}"></circle>`;
          if (showValues) {
            marks += `<text class="value-label" x="${x.toFixed(1)}" y="${(yy - 10).toFixed(1)}"
              text-anchor="middle">${esc(this._format(value, { compact: true }))}</text>`;
          }
        });
      });
    }

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}"
      part="svg">${this._patterns()}${grid}${zeroLine}${marks}${cats}</svg>`;
  }

  _donutSvg(labels, source, summary) {
    const t = this._t;
    // Donut: sempre a primeira série; a legenda liga/desliga FATIAS
    // (índice da fatia), não séries — por isso `source` vem sem filtro.
    const values = labels.map((_, i) => (this._hidden.has(i) ? 0 : source.values[i]));
    const slices = donutSlices(values);
    const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
    const cx = W / 2; const cy = H / 2;
    const rOuter = Math.min(W, H) / 2 - 24;
    const rInner = rOuter * 0.62;
    const pct = new Intl.NumberFormat(this.locale,
      { style: 'percent', maximumFractionDigits: 1 });
    const marks = slices.map((slice, i) => {
      if (slice.fraction <= 0) return '';
      const mid = (slice.start + slice.end) / 2;
      const [tx, ty] = polar(cx, cy, rOuter, mid);
      const tip = `${labels[i]}: ${this._format(slice.value)} (${pct.format(slice.fraction)})`;
      return `<path class="slice datum ${seriesClass(i)}" ${this._forcedFill(i)}
        d="${arcPath(cx, cy, rOuter, rInner, slice.start, slice.end)}"
        fill-rule="evenodd" tabindex="0" role="img" aria-label="${esc(tip)}"
        data-tip="${esc(tip)}" data-label="${esc(labels[i])}" data-series-name=""
        data-value="${slice.value}" data-x="${tx.toFixed(1)}" data-y="${ty.toFixed(1)}"></path>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}" part="svg">
      ${this._patterns()}${marks}
      <text class="center-total" x="${cx}" y="${cy - 2}" text-anchor="middle"
            dominant-baseline="middle">${esc(this._format(total, { compact: true }))}</text>
      <text class="center-caption" x="${cx}" y="${cy + 22}" text-anchor="middle">${esc(t.total)}</text>
    </svg>`;
  }
}

define('aet-chart', AetChart);
