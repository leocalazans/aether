/**
 * <aet-dropdown-menu label="Ações" placement="bottom-start|bottom-end|top-start|top-end">
 *   <aet-button slot="trigger" variant="secondary">Ações ▾</aet-button>
 *   <button value="editar">Editar</button>
 *   <button value="excluir">Excluir</button>
 * </aet-dropdown-menu>
 * Menu suspenso APG: gatilho aria-haspopup=menu/aria-expanded; clique ou
 * ↓ abre focando o primeiro item, ↑ o último; Esc/Tab fecham devolvendo o
 * foco; selecionar emite `aet-select` { value, label, index } e fecha.
 * Itens seguem o contrato do aet-menu (button/a/hr filhos).
 */
import { AetElement, define, nextId } from '../base.js';
import './aet-menu.js';

const styles = /* css */ `
  :host { display: inline-block; position: relative; }
  .panel {
    position: absolute; z-index: var(--aet-z-dropdown);
    top: calc(100% + var(--aet-space-1)); inset-inline-start: 0;
  }
  :host([placement="bottom-end"]) .panel { inset-inline-start: auto; inset-inline-end: 0; }
  :host([placement="top-start"]) .panel { top: auto; bottom: calc(100% + var(--aet-space-1)); }
  :host([placement="top-end"]) .panel {
    top: auto; bottom: calc(100% + var(--aet-space-1));
    inset-inline-start: auto; inset-inline-end: 0;
  }
  .panel[hidden] { display: none; }
  :host([open]) .panel { animation: aet-dropdown-in var(--aet-duration-fast) var(--aet-ease-spring); }
  @keyframes aet-dropdown-in {
    from { opacity: 0; transform: translateY(var(--aet-space-1)) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
`;

export class AetDropdownMenu extends AetElement {
  static observedAttributes = ['label', 'placement', 'open', 'disabled'];
  constructor() {
    super(styles);
    this._onDocPointer = (event) => {
      if (!event.composedPath?.().includes(this)) this.close();
    };
  }

  get open() { return this.hasAttribute('open'); }
  set open(value) { if (value) this.show(); else this.close(); }
  _triggerEl() { return this.querySelector('[slot="trigger"]'); }

  render() {
    const id = nextId('aet-dropdown');
    this._menuId = id;
    this._appendHtml(`
      <slot name="trigger"></slot>
      <div class="panel" part="panel" hidden>
        <aet-menu id="${id}"><slot></slot></aet-menu>
      </div>`);
    this._panel = this.$('.panel');
    this._menu = this.$('aet-menu');
    // Os itens são filhos do host; o slot os projeta dentro do aet-menu,
    // mas o menu enxerga os filhos dele (o slot). Reparentamos via slot:
    // na prática o aet-menu consulta :scope > button — então movemos os
    // itens para dentro dele mantendo a API declarativa do host.
    this._adoptItems();
    this.$('slot[name="trigger"]').addEventListener('slotchange', () => this._wireTrigger());
    this._wireTrigger();
    this._menu.addEventListener('aet-select', (event) => {
      event.stopPropagation();
      this._emit('aet-select', event.detail);
      this.close();
      this._triggerEl()?.focus?.();
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.open) {
        event.preventDefault();
        this.close();
        this._triggerEl()?.focus?.();
      } else if (event.key === 'Tab' && this.open) {
        this.close();
      }
    });
    document.addEventListener('pointerdown', this._onDocPointer);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  _adoptItems() {
    // Move button/a/hr filhos (sem slot) para dentro do aet-menu interno.
    // MutationObserver cobre itens adicionados depois do render.
    const adopt = () => {
      for (const child of [...this.children]) {
        if (child.getAttribute('slot') === 'trigger') continue;
        this._menu.append(child);
      }
      this._menu.sync?.();
    };
    adopt();
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver((records) => {
        if (records.some((r) => r.target === this && r.addedNodes.length)) adopt();
      });
      this._observer.observe(this, { childList: true });
    }
  }

  _wireTrigger() {
    const trigger = this._triggerEl();
    if (!trigger) return;
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-controls', this._menuId);
    if (!trigger._aetDropdownWired) {
      trigger._aetDropdownWired = true;
      trigger.addEventListener('click', () => {
        if (this.disabled) return;
        if (this.open) this.close();
        else this.show({ focus: 'first' });
      });
      trigger.addEventListener('keydown', (event) => {
        if (this.disabled) return;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          this.show({ focus: 'first' });
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          this.show({ focus: 'last' });
        }
      });
    }
    this._syncTrigger();
  }

  _syncTrigger() {
    const trigger = this._triggerEl();
    if (trigger) trigger.setAttribute('aria-expanded', String(this.open));
  }

  show({ focus = null } = {}) {
    if (this.disabled) return;
    if (!this.open) {
      this.setAttribute('open', '');
      this._emit('aet-open', {});
    }
    this._syncPanel();
    if (focus === 'first') this._menu.focusFirst();
    else if (focus === 'last') this._menu.focusLast();
  }

  close() {
    if (!this.open) return;
    this.removeAttribute('open');
    this._syncPanel();
    this._emit('aet-close', {});
  }

  toggle() { if (this.open) this.close(); else this.show({ focus: 'first' }); }

  _syncPanel() {
    if (this._panel) this._panel.hidden = !this.open;
    this._syncTrigger();
  }

  sync() {
    if (!this._panel) return;
    if (this.disabled && this.open) this.removeAttribute('open');
    const label = this.getAttribute('label');
    if (label) this._menu.setAttribute('label', label);
    this._syncPanel();
  }
}

define('aet-dropdown-menu', AetDropdownMenu);
