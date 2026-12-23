/**
 * <aet-org-chart label="Workshop team"
 *   data='{"id":"ceo","label":"Ana","role":"Owner","children":[
 *     {"id":"ops","label":"Bruno","role":"Operations","children":[
 *       {"id":"mech","label":"Carla","role":"Mechanic"}]},
 *     {"id":"sales","label":"Diego","role":"Sales"}]}'>
 * </aet-org-chart>
 * // ou: org.data = { id, label, role?, children? }; // ou [raiz, raiz]
 *
 * Organograma hierárquico com conectores CSS tokenizados. DECISÃO de
 * acessibilidade: a estrutura visual É a estrutura semântica — uma
 * lista aninhada real (<ul>/<li>) em que cada nó é um <button> (nome +
 * cargo) e cada subárvore tem seu próprio botão de colapsar/expandir
 * com aria-expanded/aria-controls. Não há uma segunda "versão
 * acessível" duplicada (que dobraria paradas de Tab e verbosidade no
 * leitor de tela), e não se usa role="tree": o padrão APG de tree
 * pressupõe um único treeitem focável por nó, o que conflita com dois
 * controles reais por nó (selecionar + colapsar). Na lista aninhada, o
 * leitor de tela anuncia nível e posição pela própria estrutura.
 * Teclado: Tab alcança nós e botões de colapso; Enter/Espaço seleciona
 * (emite `aet-select` { node }, marca aria-pressed); ↑/↓ movem entre
 * nós visíveis; → expande, ← colapsa (ou sobe ao pai). Colapsar emite
 * `aet-toggle` { node, expanded }. Zoom não é oferecido: a região
 * rola horizontalmente (focável, com nome acessível) quando a árvore
 * é larga.
 *
 * JSON inválido, dado sem `label` ou vazio viram estado vazio acessível
 * (role="status") — nunca exceção. Ciclos no objeto e profundidade
 * acima de 20 níveis são cortados na normalização.
 *
 * Atributos: `data` (JSON: objeto-raiz ou array de raízes), `label`
 * (nome acessível da região), `locale`.
 * Labels personalizáveis (padrão EN; `locale="pt-BR"` troca o padrão):
 * `empty-label`, `invalid-label`, e os templates `expand-label`
 * ("Expand {label}") e `collapse-label` ("Collapse {label}").
 * Propriedade: `data` (vence o atributo). Parts: chart, node, toggle,
 * empty.
 */
import { AetElement, define, esc, glassSurface, nextId } from '../base.js';

const STRINGS = {
  en: {
    empty: 'No organization to show.',
    invalid: 'Organization data could not be read.',
    expand: 'Expand {label}', collapse: 'Collapse {label}',
    chart: 'Organization chart',
  },
  pt: {
    empty: 'Sem organização para mostrar.',
    invalid: 'Não foi possível ler os dados da organização.',
    expand: 'Expandir {label}', collapse: 'Recolher {label}',
    chart: 'Organograma',
  },
};

const MAX_DEPTH = 20;

/**
 * Normaliza a hierarquia p/ [{ id, label, role, children, raw }].
 * Aceita objeto-raiz ou array; descarta nós sem label; corta ciclos e
 * profundidade excessiva. Pura e testável.
 */
export function normalizeOrgData(input) {
  const roots = Array.isArray(input) ? input : input ? [input] : [];
  const seen = new WeakSet();
  const walk = (node, path, depth) => {
    if (!node || typeof node !== 'object' || depth > MAX_DEPTH) return null;
    if (seen.has(node)) return null;
    seen.add(node);
    const label = String(node.label ?? '').trim();
    if (!label) return null;
    const children = (Array.isArray(node.children) ? node.children : [])
      .map((child, i) => walk(child, `${path}.${i}`, depth + 1))
      .filter(Boolean);
    return {
      id: String(node.id ?? path),
      label,
      role: String(node.role ?? '').trim(),
      children,
      raw: node,
    };
  };
  return roots.map((root, i) => walk(root, String(i), 1)).filter(Boolean);
}

const fill = (template, values) => template.replace(/\{(\w+)\}/g,
  (_, key) => String(values[key] ?? ''));

const styles = /* css */ `
  :host { display: block; --_connector: var(--aet-space-6); }
  .chart {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    overflow-x: auto;
  }
  ul {
    display: flex; justify-content: center; gap: var(--aet-space-4);
    list-style: none; margin: 0; padding: 0; position: relative;
  }
  ul.children { padding-top: var(--_connector); }
  ul.children::before {
    content: ""; position: absolute; top: 0; left: 50%; height: var(--_connector);
    border-inline-start: var(--aet-border-width) solid var(--aet-color-border-strong);
  }
  li {
    display: flex; flex-direction: column; align-items: center;
    position: relative; padding-top: var(--_connector);
  }
  ul.roots > li { padding-top: 0; }
  ul.children > li::before, ul.children > li::after {
    content: ""; position: absolute; top: 0; height: var(--_connector);
    width: 50%;
    border-top: var(--aet-border-width) solid var(--aet-color-border-strong);
  }
  ul.children > li::before {
    right: 50%;
    border-inline-end: var(--aet-border-width) solid var(--aet-color-border-strong);
  }
  ul.children > li::after { left: 50%; }
  ul.children > li:first-child::before,
  ul.children > li:last-child::after { border-top: none; }
  ul.children > li:only-child::before { border-top: none; }
  ul.children > li:only-child::after { display: none; }
  ul[hidden] { display: none; }
  .node-wrap { position: relative; display: inline-flex; }
  .node {
    appearance: none; cursor: pointer; text-align: center;
    min-width: calc(var(--aet-space-16) * 1.5);
    padding: var(--aet-space-2) var(--aet-space-4);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-sm); color: var(--aet-color-text);
    transition: box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .node:hover { box-shadow: var(--aet-shadow-hover); }
  .node[aria-pressed="true"] {
    border-color: var(--aet-color-accent);
    background: var(--aet-color-accent-soft);
    box-shadow: var(--aet-shadow-focus);
  }
  .node-label {
    display: block; font-family: var(--aet-font-display);
    font-size: var(--aet-size-md);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
  }
  .node-role {
    display: block; font-size: var(--aet-size-sm);
    color: var(--aet-color-text-muted); line-height: var(--aet-leading-tight);
  }
  .toggle {
    position: absolute; z-index: 1; left: 50%; bottom: 0;
    transform: translate(-50%, 50%);
    width: var(--aet-space-6); height: var(--aet-space-6); padding: 0;
    display: inline-flex; align-items: center; justify-content: center;
    appearance: none; cursor: pointer; line-height: 1;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    box-shadow: var(--aet-shadow-sm);
    transition: transform var(--aet-duration-fast) var(--aet-ease-out);
  }
  .toggle .chevron { transition: transform var(--aet-duration-fast) var(--aet-ease-out); }
  .toggle[aria-expanded="false"] .chevron { transform: rotate(-90deg); }
  .empty {
    padding: calc(var(--aet-layout-stack-gap) * 2) var(--aet-layout-card-pad-x);
    text-align: center; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) dashed var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
  }
  @media (forced-colors: active) {
    .chart, .node { border-color: CanvasText; box-shadow: none; }
    .node[aria-pressed="true"] { outline: var(--aet-border-focus-width, 2px) solid Highlight; }
    .toggle { border-color: ButtonText; }
    ul.children::before,
    ul.children > li::before, ul.children > li::after { border-color: CanvasText; }
    .empty { border-color: CanvasText; }
  }
`;

export class AetOrgChart extends AetElement {
  static observedAttributes = ['data', 'label', 'locale', 'empty-label',
    'invalid-label', 'expand-label', 'collapse-label'];

  constructor() {
    super(styles);
    this._data = undefined; // undefined = ler do atributo
    this._collapsed = new Set();
    this._selectedId = null;
    this._uid = nextId('aet-org');
  }

  get locale() {
    return this.getAttribute('locale')
      || (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
  get _t() { return this.locale.toLowerCase().startsWith('pt') ? STRINGS.pt : STRINGS.en; }
  get data() {
    return this._data !== undefined ? this._data : this._attrData().value;
  }
  set data(value) {
    this._data = value;
    if (this._rendered) this.sync();
  }

  _attrData() {
    const text = this.getAttribute('data');
    if (!text) return { value: null, invalid: false };
    try { return { value: JSON.parse(text), invalid: false }; }
    catch { return { value: null, invalid: true }; }
  }

  render() {
    this._appendHtml('<div class="body"></div>');
    const body = this.$('.body');
    body.addEventListener('click', (event) => {
      const toggle = event.target.closest?.('.toggle');
      const nodeButton = event.target.closest?.('.node');
      if (toggle) this._toggle(toggle.dataset.id, { focusToggle: true });
      else if (nodeButton) this._select(nodeButton.dataset.id);
    });
    body.addEventListener('keydown', (event) => this._onKeydown(event));
  }

  _find(id) {
    const walk = (nodes) => {
      for (const node of nodes) {
        if (node.id === id) return node;
        const hit = walk(node.children);
        if (hit) return hit;
      }
      return null;
    };
    return walk(this._current || []);
  }

  _select(id) {
    const node = this._find(id);
    if (!node) return;
    this._selectedId = node.id;
    this.sync();
    this._focusNode(node.id);
    this._emit('aet-select', { node: node.raw });
  }

  _toggle(id, { focusToggle = false, focusNode = false } = {}) {
    const node = this._find(id);
    if (!node || !node.children.length) return;
    const expanded = this._collapsed.has(node.id);
    if (expanded) this._collapsed.delete(node.id);
    else this._collapsed.add(node.id);
    this.sync();
    if (focusToggle) this._focusToggle(node.id);
    else if (focusNode) this._focusNode(node.id);
    this._emit('aet-toggle', { node: node.raw, expanded });
  }

  _byDataId(selector, id) {
    return [...this.shadowRoot.querySelectorAll(selector)]
      .find((el) => el.dataset.id === id);
  }
  _focusNode(id) { this._byDataId('.node', id)?.focus(); }
  _focusToggle(id) { this._byDataId('.toggle', id)?.focus(); }

  _visibleNodes() {
    return [...this.shadowRoot.querySelectorAll('.node')]
      .filter((el) => !el.closest('ul[hidden]'));
  }

  _onKeydown(event) {
    const nodeButton = event.target.closest?.('.node');
    if (!nodeButton) return;
    const id = nodeButton.dataset.id;
    const node = this._find(id);
    const visible = this._visibleNodes();
    const index = visible.indexOf(nodeButton);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        visible[Math.min(visible.length - 1, index + 1)]?.focus();
        break;
      case 'ArrowUp':
        visible[Math.max(0, index - 1)]?.focus();
        break;
      case 'ArrowRight':
        if (node?.children.length && this._collapsed.has(id)) {
          this._toggle(id, { focusNode: true });
        } else handled = false;
        break;
      case 'ArrowLeft':
        if (node?.children.length && !this._collapsed.has(id)) {
          this._toggle(id, { focusNode: true });
        } else {
          const parentLi = nodeButton.closest('li')
            ?.parentElement?.closest('li');
          parentLi?.querySelector(':scope > .node-wrap > .node')?.focus();
        }
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  }

  sync() {
    const body = this.$('.body');
    if (!body) return;
    const t = this._t;
    const fromAttr = this._data === undefined ? this._attrData() : null;
    const invalid = Boolean(fromAttr?.invalid)
      || (this._data !== undefined && this._data != null
        && typeof this._data !== 'object');
    const roots = normalizeOrgData(
      this._data !== undefined ? this._data : fromAttr?.value);
    this._current = roots;

    if (!roots.length) {
      const text = invalid
        ? (this.getAttribute('invalid-label') || t.invalid)
        : (this.getAttribute('empty-label') || t.empty);
      body.innerHTML = `<div class="empty" part="empty" role="status">${esc(text)}</div>`;
      return;
    }

    const expandLabel = this.getAttribute('expand-label') || t.expand;
    const collapseLabel = this.getAttribute('collapse-label') || t.collapse;
    let counter = 0;
    const renderNode = (node) => {
      counter += 1;
      const childrenId = `${this._uid}-children-${counter}`;
      const expanded = !this._collapsed.has(node.id);
      const hasChildren = node.children.length > 0;
      const name = node.role ? `${node.label}, ${node.role}` : node.label;
      const toggle = hasChildren ? `
        <button type="button" class="toggle" part="toggle" data-id="${esc(node.id)}"
          aria-expanded="${expanded}" aria-controls="${childrenId}"
          aria-label="${esc(fill(expanded ? collapseLabel : expandLabel, { label: node.label }))}">
          <span class="chevron" aria-hidden="true">▾</span>
        </button>` : '';
      const children = hasChildren
        ? `<ul class="children" id="${childrenId}"${expanded ? '' : ' hidden'}>${
            node.children.map(renderNode).join('')}</ul>`
        : '';
      return `<li>
        <span class="node-wrap">
          <button type="button" class="node" part="node" data-id="${esc(node.id)}"
            aria-pressed="${this._selectedId === node.id}"
            aria-label="${esc(name)}">
            <span class="node-label" aria-hidden="true">${esc(node.label)}</span>
            ${node.role ? `<span class="node-role" aria-hidden="true">${esc(node.role)}</span>` : ''}
          </button>${toggle}
        </span>${children}
      </li>`;
    };

    const title = this.getAttribute('label') || t.chart;
    body.innerHTML = `
      <div class="chart" part="chart" role="region" tabindex="0"
           aria-label="${esc(title)}">
        <ul class="roots">${roots.map(renderNode).join('')}</ul>
      </div>`;
  }
}

define('aet-org-chart', AetOrgChart);
