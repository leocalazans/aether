/**
 * <aet-popover label="Detalhes" placement="top|bottom|left|right"
 *              trigger="click|hover|focus">
 *   <aet-button slot="trigger">Detalhes</aet-button>
 *   Conteúdo do painel
 * </aet-popover>
 * Painel flutuante não-modal: aria-haspopup/aria-expanded no gatilho,
 * role=dialog + label no painel, Esc fecha e devolve o foco, clique fora
 * fecha. Emite `aet-open`/`aet-close`. show()/close()/toggle() públicos.
 */
import { AetElement, define, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; position: relative; }
  .panel {
    position: absolute; z-index: var(--aet-z-dropdown);
    min-width: 14rem; max-width: min(22rem, calc(100vw - var(--aet-space-8)));
    padding: var(--aet-space-4);
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-md);
    color: var(--aet-color-text);
  }
  .panel[hidden] { display: none; }
  :host([placement="bottom"]) .panel, .panel {
    top: calc(100% + var(--aet-space-2)); inset-inline-start: 0;
  }
  :host([placement="top"]) .panel {
    top: auto; bottom: calc(100% + var(--aet-space-2)); inset-inline-start: 0;
  }
  :host([placement="right"]) .panel {
    top: 0; inset-inline-start: calc(100% + var(--aet-space-2));
  }
  :host([placement="left"]) .panel {
    top: 0; inset-inline-start: auto; inset-inline-end: calc(100% + var(--aet-space-2));
  }
  :host([open]) .panel { animation: aet-popover-in var(--aet-duration-fast) var(--aet-ease-spring); }
  @keyframes aet-popover-in {
    from { opacity: 0; transform: translateY(var(--aet-space-1)) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
  @media (forced-colors: active) { .panel { border-color: CanvasText; } }
`;

export class AetPopover extends AetElement {
  static observedAttributes = ['label', 'placement', 'trigger', 'open'];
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
    const id = nextId('aet-popover');
    this._panelId = id;
    this._appendHtml(`
      <slot name="trigger"></slot>
      <div class="panel" part="panel" id="${id}" role="dialog" hidden>
        <slot></slot>
      </div>`);
    this._panel = this.$('.panel');
    this.$('slot[name="trigger"]').addEventListener('slotchange', () => this._wireTrigger());
    this._wireTrigger();
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.open) {
        event.preventDefault();
        this.close();
        this._triggerEl()?.focus?.();
      }
    });
    this._panel.addEventListener('pointerenter', () => {
      if (this.getAttribute('trigger') === 'hover') this.show();
    });
    this._panel.addEventListener('pointerleave', () => {
      if (this.getAttribute('trigger') === 'hover') this.close();
    });
    document.addEventListener('pointerdown', this._onDocPointer);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  _wireTrigger() {
    const trigger = this._triggerEl();
    if (!trigger || trigger._aetPopoverWired) { this._syncTrigger(); return; }
    trigger._aetPopoverWired = true;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', this._panelId);
    trigger.addEventListener('click', () => {
      if ((this.getAttribute('trigger') || 'click') === 'click') this.toggle();
    });
    trigger.addEventListener('pointerenter', () => {
      if (this.getAttribute('trigger') === 'hover') this.show();
    });
    trigger.addEventListener('pointerleave', () => {
      if (this.getAttribute('trigger') === 'hover') this.close();
    });
    trigger.addEventListener('focus', () => {
      if (this.getAttribute('trigger') === 'focus') this.show();
    });
    trigger.addEventListener('blur', () => {
      if (this.getAttribute('trigger') === 'focus'
        && !this.contains(document.activeElement)) this.close();
    });
    this._syncTrigger();
  }

  _syncTrigger() {
    const trigger = this._triggerEl();
    if (trigger) trigger.setAttribute('aria-expanded', String(this.open));
  }

  show() {
    if (this.open) return;
    this.setAttribute('open', '');
    this._emit('aet-open', {});
  }

  close() {
    if (!this.open) return;
    this.removeAttribute('open');
    this._emit('aet-close', {});
  }

  toggle() { if (this.open) this.close(); else this.show(); }

  sync() {
    if (!this._panel) return;
    this._panel.hidden = !this.open;
    const label = this.getAttribute('label');
    if (label) this._panel.setAttribute('aria-label', label);
    else this._panel.removeAttribute('aria-label');
    this._syncTrigger();
  }
}

define('aet-popover', AetPopover);
