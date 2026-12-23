/**
 * <aet-pagination total="12" current="3" label="Paginação"></aet-pagination>
 *
 * `total` = nº de páginas, `current` = página atual (1-based). Clicar emite
 * `aet-page-change` (detail { page }) e atualiza `current` — quem usa decide
 * se busca dados; o componente não navega sozinho. Janela com reticências
 * quando há páginas demais (primeira/última sempre visíveis).
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  nav { display: flex; align-items: center; gap: var(--aet-space-1); flex-wrap: wrap; }
  button {
    appearance: none; cursor: pointer;
    min-width: var(--aet-control-height-md);
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-space-2);
    background: var(--aet-color-surface);
    color: var(--aet-color-text);
    border: var(--aet-nav-item-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-nav-item-radius);
    box-shadow: var(--aet-shadow-sm);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    display: inline-flex; align-items: center; justify-content: center;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  button:hover:not(:disabled) {
    border-color: var(--aet-color-nav-item-border-hover);
    color: var(--aet-color-text);
    background: var(--aet-color-nav-hover-bg);
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
  }
  button:active:not(:disabled) {
    background-image: linear-gradient(var(--aet-color-state-pressed), var(--aet-color-state-pressed));
    transform: translate(var(--aet-motion-press-x), var(--aet-motion-press-y))
      scale(var(--aet-motion-press-scale));
    box-shadow: var(--aet-shadow-pressed);
  }
  /* Página atual fala a língua do menu: pílula de vidro, bloco preenchido,
     tonal ou fio — mesmos tokens do item de navegação atual. */
  button[aria-current="page"] {
    background: var(--aet-color-nav-current-bg);
    border-color: var(--aet-color-nav-current-border);
    color: var(--aet-color-nav-current-text);
    font-weight: var(--aet-weight-bold);
    box-shadow:
      inset 0 calc(var(--aet-nav-indicator-width) * -1) 0 var(--aet-color-nav-indicator),
      var(--aet-shadow-nav-current);
  }
  button:disabled {
    background: var(--aet-color-disabled-bg);
    color: var(--aet-color-disabled-text);
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .ellipsis {
    color: var(--aet-color-text-muted); padding: 0 var(--aet-space-1);
    user-select: none;
  }
  @media (forced-colors: active) {
    button { border-color: ButtonText; }
    button[aria-current="page"] { background: Highlight; color: HighlightText; }
    button:disabled { color: GrayText; border-color: GrayText; }
  }
`;

const CHEVRON_LEFT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>`;
const CHEVRON_RIGHT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>`;

/** Páginas a mostrar: 1 … janela ao redor da atual … total. */
export function pageWindow(total, current, siblings = 1) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total]);
  for (let p = current - siblings; p <= current + siblings; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const page of sorted) {
    if (prev && page - prev > 1) out.push('…');
    out.push(page);
    prev = page;
  }
  return out;
}

export class AetPagination extends AetElement {
  static observedAttributes = ['total', 'current', 'label'];
  constructor() { super(styles); }

  get total() { return Math.max(1, Number(this.getAttribute('total')) || 1); }
  set total(value) { this.setAttribute('total', String(value)); }

  get current() {
    return Math.min(this.total, Math.max(1, Number(this.getAttribute('current')) || 1));
  }
  set current(value) { this.setAttribute('current', String(value)); }

  render() {
    this._appendHtml('<nav part="nav"></nav>');
    this._nav = this.$('nav');
    this._nav.addEventListener('click', (event) => {
      const button = event.target.closest?.('button[data-page]');
      if (!button || button.disabled) return;
      const page = Number(button.dataset.page);
      if (page === this.current) return;
      this.current = page;
      this._emit('aet-page-change', { page });
    });
  }

  sync() {
    if (!this._nav) return;
    const { total, current } = this;
    this._nav.setAttribute('aria-label', this.getAttribute('label') || 'Paginação');
    const items = pageWindow(total, current).map((page) => {
      if (page === '…') return '<span class="ellipsis" aria-hidden="true">…</span>';
      const isCurrent = page === current;
      return `<button type="button" data-page="${page}"
        aria-label="Página ${page}"${isCurrent ? ' aria-current="page"' : ''}>${page}</button>`;
    }).join('');
    this._nav.innerHTML = `
      <button type="button" data-page="${current - 1}" aria-label="Página anterior"
        ${current <= 1 ? 'disabled' : ''}>${CHEVRON_LEFT}</button>
      ${items}
      <button type="button" data-page="${current + 1}" aria-label="Próxima página"
        ${current >= total ? 'disabled' : ''}>${CHEVRON_RIGHT}</button>`;
  }
}

define('aet-pagination', AetPagination);
