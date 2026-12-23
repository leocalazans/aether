/**
 * <aet-drawer label="Filtros" side="left|right|bottom" persistent>
 *   <h2 slot="header">Filtros</h2>
 *   Conteúdo
 *   <div slot="footer"><aet-button data-close>Fechar</aet-button></div>
 * </aet-drawer>
 * Painel deslizante modal sobre <dialog> nativo (mesmo contrato do
 * aet-dialog): show()/close(returnValue), atributo `open`, Esc fecha,
 * backdrop fecha salvo `persistent`, data-close fecha, foco retorna.
 * Eventos: `aet-open`, `close` { returnValue }.
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: contents; }
  dialog {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    box-shadow: var(--aet-shadow-md);
    color: var(--aet-color-text);
    padding: 0; margin: 0;
    width: min(24rem, calc(100vw - var(--aet-space-8)));
    max-width: none; height: 100dvh; max-height: none;
    inset-inline-end: 0; inset-inline-start: auto; top: 0;
    border-radius: var(--aet-radius-lg) 0 0 var(--aet-radius-lg);
  }
  :host([side="left"]) dialog {
    inset-inline-start: 0; inset-inline-end: auto;
    border-radius: 0 var(--aet-radius-lg) var(--aet-radius-lg) 0;
  }
  :host([side="bottom"]) dialog {
    inset-inline: 0; top: auto; bottom: 0;
    width: 100vw; height: auto; max-height: 85dvh;
    border-radius: var(--aet-radius-lg) var(--aet-radius-lg) 0 0;
  }
  dialog::backdrop {
    background: var(--aet-color-overlay);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
  }
  dialog[open] { animation: aet-drawer-in var(--aet-duration-normal) var(--aet-ease-out); }
  @keyframes aet-drawer-in {
    from { transform: translateX(100%); }
    to { transform: none; }
  }
  :host([side="left"]) dialog[open] { animation-name: aet-drawer-in-left; }
  @keyframes aet-drawer-in-left {
    from { transform: translateX(-100%); }
    to { transform: none; }
  }
  :host([side="bottom"]) dialog[open] { animation-name: aet-drawer-in-bottom; }
  @keyframes aet-drawer-in-bottom {
    from { transform: translateY(100%); }
    to { transform: none; }
  }
  .layout { display: flex; flex-direction: column; height: 100%; }
  .header, .body, .footer { padding: var(--aet-space-4) var(--aet-space-6); }
  .header { padding-bottom: 0; font-family: var(--aet-font-display); }
  .body { flex: 1; overflow: auto; }
  .footer {
    display: flex; gap: var(--aet-space-2); flex-wrap: wrap;
    justify-content: flex-end;
    border-top: var(--aet-border-width) solid var(--aet-color-border);
  }
  ::slotted(h1), ::slotted(h2), ::slotted(h3) {
    margin: 0; font-family: var(--aet-font-display);
    font-size: var(--aet-size-xl); line-height: var(--aet-leading-tight);
  }
  @media (forced-colors: active) { dialog { border-color: CanvasText; } }
`;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), '
  + 'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), '
  + 'aet-button:not([disabled]), aet-input:not([disabled]), aet-select:not([disabled])';

export class AetDrawer extends AetElement {
  static observedAttributes = ['open', 'label', 'side', 'persistent'];
  constructor() { super(styles); this._returnFocusTo = null; }

  get open() { return this._dialog?.open ?? this.hasAttribute('open'); }
  set open(value) { if (value) this.show(); else this.close(); }
  get returnValue() { return this._dialog?.returnValue ?? ''; }

  render() {
    this._appendHtml(`
      <dialog part="dialog">
        <div class="layout">
          <div class="header" part="header"><slot name="header"></slot></div>
          <div class="body" part="body"><slot></slot></div>
          <div class="footer" part="footer"><slot name="footer"></slot></div>
        </div>
      </dialog>`);
    this._dialog = this.$('dialog');
    for (const slot of this.shadowRoot.querySelectorAll('slot[name]')) {
      const update = () => {
        slot.parentElement.style.display =
          slot.assignedNodes({ flatten: true }).length ? '' : 'none';
      };
      slot.addEventListener('slotchange', update);
      update();
    }
    this._dialog.addEventListener('close', () => {
      if (this.hasAttribute('open')) this.removeAttribute('open');
      this._emit('close', { returnValue: this.returnValue });
      if (this._returnFocusTo?.isConnected) this._returnFocusTo.focus?.();
      this._returnFocusTo = null;
    });
    this._dialog.addEventListener('click', (event) => {
      if (event.target !== this._dialog || this.hasAttribute('persistent')) return;
      const rect = this._dialog.getBoundingClientRect?.();
      if (!rect) return;
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) this.close();
    });
    this.addEventListener('click', (event) => {
      // composedPath atravessa o shadow do botão que disparou o clique.
      const closer = event.composedPath?.()
        .find((node) => node?.hasAttribute?.('data-close'))
        || event.target.closest?.('[data-close]');
      if (closer && this.contains(closer)) {
        this.close(closer.getAttribute('data-close') || '');
      }
    });
  }

  sync() {
    if (!this._dialog) return;
    const label = this.getAttribute('label');
    if (label) this._dialog.setAttribute('aria-label', label);
    else this._dialog.removeAttribute('aria-label');
    if (this.hasAttribute('open') && !this._dialog.open) this.show();
    else if (!this.hasAttribute('open') && this._dialog.open) this.close();
  }

  show() {
    if (!this._dialog || this._dialog.open) return;
    this._returnFocusTo = document.activeElement;
    try {
      if (typeof this._dialog.showModal === 'function') this._dialog.showModal();
      else this._dialog.setAttribute('open', '');
    } catch {
      this._dialog.setAttribute('open', '');
    }
    if (!this.hasAttribute('open')) this.setAttribute('open', '');
    const target = this.querySelector('[autofocus]') || this.querySelector(FOCUSABLE);
    if (target) target.focus?.();
    else { this._dialog.tabIndex = -1; this._dialog.focus?.(); }
    this._emit('aet-open', {});
  }

  close(returnValue = '') {
    if (!this._dialog?.open) {
      if (this.hasAttribute('open')) this.removeAttribute('open');
      return;
    }
    try {
      if (typeof this._dialog.close === 'function') this._dialog.close(returnValue);
      else throw new Error('sem dialog.close');
    } catch {
      this._dialog.returnValue = returnValue;
      this._dialog.removeAttribute('open');
      this._dialog.dispatchEvent(new Event('close'));
    }
    if (this.hasAttribute('open')) this.removeAttribute('open');
  }
}

define('aet-drawer', AetDrawer);
