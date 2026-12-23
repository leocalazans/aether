/**
 * <aet-link href="https://…" variant="default|subtle|standalone"
 *           target="_blank" external current disabled>Texto</aet-link>
 *
 * Link de navegação (ação é <aet-button>). Segurança por padrão:
 * - `target="_blank"` ganha `rel="noopener noreferrer"` automático
 *   (mesclado com o `rel` informado, sem duplicar);
 * - esquemas perigosos (javascript:, data:, vbscript:) são recusados:
 *   o link renderiza sem href, com aviso no console;
 * - `external` mostra o ícone de saída (decorativo) e, com `_blank`,
 *   um texto visualmente oculto "(opens in new tab)" — personalize com
 *   `new-tab-label`. `current` marca a página atual (aria-current).
 * `disabled` remove href/foco e expõe aria-disabled (use com parcimônia:
 * link desabilitado costuma ser melhor como texto puro).
 */
import { AetElement, define } from '../base.js';

const EXTERNAL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"'
  + ' stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>';

const styles = /* css */ `
  :host { display: inline; }
  .link {
    color: var(--aet-color-link);
    text-decoration: underline;
    text-decoration-thickness: var(--aet-border-width);
    text-underline-offset: var(--aet-space-1);
    border-radius: var(--aet-radius-sm);
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      text-decoration-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .link:hover { color: var(--aet-color-accent-hover); }
  .link:active { color: var(--aet-color-accent-active); }
  .link:visited {
    color: color-mix(in srgb, var(--aet-color-link) 65%,
      var(--aet-color-text-muted));
  }
  .link:visited:hover { color: var(--aet-color-accent-hover); }
  :host([variant="subtle"]) .link {
    color: var(--aet-color-text-muted);
    text-decoration-color: var(--aet-color-border-strong);
  }
  :host([variant="subtle"]) .link:hover {
    color: var(--aet-color-text);
    text-decoration-color: currentColor;
  }
  :host([variant="subtle"]) .link:visited { color: var(--aet-color-text-muted); }
  :host([variant="standalone"]) .link {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    font-weight: var(--aet-weight-medium);
    text-decoration: none;
  }
  :host([variant="standalone"]) .link:hover,
  :host([variant="standalone"]) .link:focus-visible {
    text-decoration: underline;
    text-underline-offset: var(--aet-space-1);
  }
  :host([current]) .link {
    color: var(--aet-color-nav-current-text);
    font-weight: var(--aet-weight-semibold);
    text-decoration-color: var(--aet-color-nav-indicator);
    text-decoration-thickness: var(--aet-nav-indicator-width);
  }
  .icon { display: none; line-height: 0; }
  .icon svg { width: 0.875em; height: 0.875em; }
  :host([external]) .icon { display: inline-flex; margin-inline-start: var(--aet-space-1); }
  :host([variant="standalone"][external]) .icon { margin-inline-start: 0; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; margin: -1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap;
  }
  :host([disabled]) .link {
    color: var(--aet-color-disabled-text);
    text-decoration: none; cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  @media (forced-colors: active) {
    .link { color: LinkText; }
    .link:visited { color: VisitedText; }
    :host([disabled]) .link { color: GrayText; }
  }
`;

const SAFE_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:', 'sms:'];

/** href seguro ou null: relativo/fragmento ok; esquema fora da lista, não. */
export function safeHref(href) {
  const value = String(href ?? '').trim();
  if (!value) return null;
  // Caracteres de controle/espaço podem disfarçar o esquema ("java\tscript:").
  const compact = value.replace(/[\u0000-\u0020]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (scheme && !SAFE_SCHEMES.includes(`${scheme[1].toLowerCase()}:`)) return null;
  return value;
}

export class AetLink extends AetElement {
  static observedAttributes = ['href', 'target', 'rel', 'variant', 'external',
    'current', 'disabled', 'download', 'hreflang', 'new-tab-label',
    'aria-label'];

  constructor() { super(styles); }

  get href() { return this.getAttribute('href') || ''; }
  set href(value) { this.setAttribute('href', value); }
  get target() { return this.getAttribute('target') || ''; }
  set target(value) { this.setAttribute('target', value); }
  get rel() { return this.getAttribute('rel') || ''; }
  set rel(value) { this.setAttribute('rel', value); }
  get variant() { return this.getAttribute('variant') || 'default'; }
  set variant(value) { this.setAttribute('variant', value); }
  get external() { return this.hasAttribute('external'); }
  set external(value) { this.toggleAttribute('external', Boolean(value)); }
  get current() { return this.hasAttribute('current'); }
  set current(value) { this.toggleAttribute('current', Boolean(value)); }

  render() {
    this._appendHtml(`
      <a class="link" part="link"><slot></slot><span class="icon">${EXTERNAL_ICON}</span><span class="sr-only"></span></a>`);
    this._link = this.$('.link');
    this._link.addEventListener('click', (event) => {
      if (this.disabled) { event.preventDefault(); event.stopPropagation(); }
    });
  }

  sync() {
    if (!this._link) return;
    const link = this._link;
    const rawHref = this.getAttribute('href');
    const href = this.disabled ? null : safeHref(rawHref);
    if (rawHref && !this.disabled && href === null) {
      console.warn(`[aet-link] href recusado (esquema não permitido): ${rawHref}`);
    }
    if (href) link.setAttribute('href', href);
    else link.removeAttribute('href');

    const target = this.getAttribute('target');
    if (target) link.setAttribute('target', target);
    else link.removeAttribute('target');

    const rel = new Set((this.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    if (target === '_blank') { rel.add('noopener'); rel.add('noreferrer'); }
    if (rel.size) link.setAttribute('rel', [...rel].join(' '));
    else link.removeAttribute('rel');

    for (const attr of ['download', 'hreflang']) {
      const value = this.getAttribute(attr);
      if (value == null) link.removeAttribute(attr);
      else link.setAttribute(attr, value);
    }

    if (this.current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');

    if (this.disabled) {
      link.setAttribute('aria-disabled', 'true');
      link.setAttribute('tabindex', '-1');
      link.setAttribute('role', 'link');
    } else {
      link.removeAttribute('aria-disabled');
      link.removeAttribute('tabindex');
      link.removeAttribute('role');
    }

    const ariaLabel = this.getAttribute('aria-label');
    if (ariaLabel) link.setAttribute('aria-label', ariaLabel);
    else link.removeAttribute('aria-label');

    this.$('.sr-only').textContent = target === '_blank'
      ? ` ${this.getAttribute('new-tab-label') || '(opens in new tab)'}`
      : '';
  }

  focus(options) { this._link?.focus(options); }
  blur() { this._link?.blur(); }
}

define('aet-link', AetLink);
