/**
 * <aet-tabs selected="0">
 *   <aet-tab label="Visão geral">Conteúdo 1</aet-tab>
 *   <aet-tab label="Peças" disabled>Conteúdo 2</aet-tab>
 *   <aet-tab label="Histórico">Conteúdo 3</aet-tab>
 * </aet-tabs>
 *
 * API escolhida: filhos <aet-tab label="..."> (registrado junto). O host gera
 * a tablist (role=tablist/tab, aria-selected) e cada <aet-tab> vira o painel
 * (role=tabpanel, aria-label = label). Teclado: ←/→ movem e ativam,
 * Home/End primeiro/último (ativação automática, padrão APG). Troca emite
 * `aet-tab-change` com detail { index, label }.
 */
import { AetElement, define, esc } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  /* Aba selecionada fala a língua do menu: pílula de vidro (Glass), bloco
     preenchido com sombra dura (Fun), indicador tonal sobre a linha (MDL),
     fio preciso sobre a linha (Minimal/Editorial). A linha de base só
     existe onde há indicador: min() zera onde a seleção é por fundo. */
  .tablist {
    display: flex; gap: var(--aet-layout-nav-gap); flex-wrap: wrap;
    border-bottom: min(var(--aet-border-width), var(--aet-layout-tab-indicator-height))
      solid var(--aet-color-border);
  }
  [role="tab"] {
    appearance: none; background: transparent; cursor: pointer;
    border: var(--aet-nav-item-border-width) solid transparent;
    margin-bottom: calc(min(var(--aet-border-width),
      var(--aet-layout-tab-indicator-height)) * -1);
    padding: var(--aet-control-padding-y) var(--aet-layout-nav-item-pad-x);
    min-height: var(--aet-layout-nav-item-height);
    color: var(--aet-color-text-muted);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    border-radius: var(--aet-radius-tab);
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  [role="tab"]:hover:not(:disabled) {
    color: var(--aet-color-text);
    background: var(--aet-color-nav-hover-bg);
    border-color: var(--aet-color-nav-item-border-hover);
    transform: translate(var(--aet-motion-hover-x), var(--aet-motion-hover-y));
  }
  [role="tab"]:active:not(:disabled) {
    background-image: linear-gradient(var(--aet-color-state-pressed), var(--aet-color-state-pressed));
    transform: translate(var(--aet-motion-press-x), var(--aet-motion-press-y))
      scale(var(--aet-motion-press-scale));
  }
  [role="tab"][aria-selected="true"] {
    background: var(--aet-color-tab-selected-bg);
    color: var(--aet-color-tab-selected-text);
    border-color: var(--aet-color-nav-current-border);
    font-weight: var(--aet-weight-bold);
    box-shadow:
      inset 0 calc(var(--aet-layout-tab-indicator-height) * -1) 0
        var(--aet-color-tab-selected-text),
      var(--aet-shadow-nav-current);
  }
  [role="tab"]:disabled {
    color: var(--aet-color-disabled-text);
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  .panels { padding-top: var(--aet-layout-stack-gap); }
  @media (forced-colors: active) {
    [role="tab"][aria-selected="true"] {
      border-color: Highlight; color: CanvasText;
      box-shadow: inset 0 -3px 0 Highlight;
    }
    .tablist { border-bottom-color: CanvasText; }
  }
`;

/** Painel de aba. Só faz sentido dentro de <aet-tabs>. */
export class AetTab extends AetElement {
  static observedAttributes = ['label', 'disabled'];
  constructor() { super(':host { display: block; }'); }
  render() {
    this._appendHtml('<slot></slot>');
  }
  sync() {
    this.setAttribute('role', 'tabpanel');
    const label = this.getAttribute('label');
    if (label) this.setAttribute('aria-label', label);
  }
}
define('aet-tab', AetTab);

export class AetTabs extends AetElement {
  static observedAttributes = ['selected', 'label'];
  constructor() { super(styles); this._selected = 0; }

  get selected() { return this._selected; }
  set selected(index) { this.select(Number(index) || 0); }

  _tabs() { return [...this.querySelectorAll(':scope > aet-tab')]; }

  render() {
    this._appendHtml(`
      <div class="tablist" part="tablist" role="tablist"></div>
      <div class="panels" part="panels"></div>`);
    this._tablist = this.$('.tablist');
    this._panels = this.$('.panels');
    this._tablist.addEventListener('click', (event) => {
      const button = event.target.closest?.('[role="tab"]');
      if (button && !button.disabled) this.select(Number(button.dataset.index), { focus: true });
    });
    this._tablist.addEventListener('keydown', (event) => this._onKeydown(event));
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver(() => this._build());
      this._observer.observe(this, {
        childList: true, attributes: true,
        attributeFilter: ['label', 'disabled'],
      });
    }
    this._build();
  }

  disconnectedCallback() { this._observer?.disconnect(); }

  _build() {
    if (!this._tablist) return;
    const tabs = this._tabs();
    const label = this.getAttribute('label');
    if (label) this._tablist.setAttribute('aria-label', label);
    else this._tablist.removeAttribute('aria-label');
    this._tablist.innerHTML = tabs.map((tab, i) => `
      <button type="button" role="tab" part="tab" data-index="${i}"
        aria-selected="false" tabindex="-1"
        ${tab.hasAttribute('disabled') ? 'disabled' : ''}>
        ${esc(tab.getAttribute('label') || `Aba ${i + 1}`)}
      </button>`).join('');
    // Cada painel entra por um slot nomeado próprio.
    this._panels.innerHTML = tabs
      .map((_, i) => `<slot name="panel-${i}"></slot>`).join('');
    tabs.forEach((tab, i) => { tab.slot = `panel-${i}`; });
    const wanted = Number(this.getAttribute('selected'));
    const initial = Number.isInteger(wanted) && tabs[wanted] && !tabs[wanted].hasAttribute('disabled')
      ? wanted
      : Math.max(0, tabs.findIndex((t) => !t.hasAttribute('disabled')));
    this._apply(initial, { emit: false });
  }

  _apply(index, { emit = true, focus = false } = {}) {
    const tabs = this._tabs();
    if (!tabs.length) return;
    const clamped = Math.min(Math.max(index, 0), tabs.length - 1);
    if (tabs[clamped].hasAttribute('disabled')) return;
    const changed = clamped !== this._selected;
    this._selected = clamped;
    const buttons = [...this._tablist.querySelectorAll('[role="tab"]')];
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === clamped));
      button.tabIndex = i === clamped ? 0 : -1;
    });
    tabs.forEach((tab, i) => { tab.hidden = i !== clamped; });
    if (this.getAttribute('selected') !== String(clamped)) {
      this.setAttribute('selected', String(clamped));
    }
    if (focus) buttons[clamped]?.focus();
    if (emit && changed) {
      this._emit('aet-tab-change', {
        index: clamped,
        label: tabs[clamped].getAttribute('label') || '',
      });
    }
  }

  /** Seleciona a aba pelo índice (ignora desabilitada/fora do alcance). */
  select(index, options = {}) { this._apply(index, options); }

  _onKeydown(event) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const tabs = this._tabs();
    const enabled = tabs.map((t, i) => (t.hasAttribute('disabled') ? -1 : i))
      .filter((i) => i >= 0);
    if (!enabled.length) return;
    event.preventDefault();
    const pos = enabled.indexOf(this._selected);
    let next;
    if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    else if (event.key === 'ArrowRight') next = enabled[(pos + 1) % enabled.length];
    else next = enabled[(pos - 1 + enabled.length) % enabled.length];
    this.select(next, { focus: true });
  }

  sync() {
    if (!this._tablist) return;
    // Filhos <aet-tab> podem chegar depois do connect (parser declarativo).
    if (this._tabs().length !== this._tablist.querySelectorAll('[role="tab"]').length) {
      this._build();
      return;
    }
    const wanted = Number(this.getAttribute('selected'));
    if (Number.isInteger(wanted) && wanted !== this._selected) {
      this._apply(wanted, { emit: false });
    }
    const label = this.getAttribute('label');
    if (label) this._tablist.setAttribute('aria-label', label);
  }
}

define('aet-tabs', AetTabs);
