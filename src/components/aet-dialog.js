/**
 * <aet-dialog label="Confirmar exclusão">
 *   <h2 slot="header">Excluir oficina?</h2>
 *   <p>Essa ação não pode ser desfeita.</p>
 *   <div slot="footer">
 *     <aet-button variant="ghost" data-close>Cancelar</aet-button>
 *     <aet-button variant="danger">Excluir</aet-button>
 *   </div>
 * </aet-dialog>
 *
 * Usa o <dialog> nativo interno: show() abre modal (foco inicial no primeiro
 * focável, Esc fecha, foco retorna a quem abriu), close(returnValue) fecha.
 * Atributo `open` reflete/controla o estado. Eventos: `aet-open`, `close`
 * (detail.returnValue). Clique no backdrop fecha, salvo atributo
 * `persistent`. Qualquer filho com `data-close` fecha ao clicar.
 * Sem showModal (ambiente antigo/teste), degrada para dialog aberto não-modal.
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: contents; }
  dialog {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    color: var(--aet-color-text);
    padding: 0; max-width: min(32rem, calc(100vw - var(--aet-space-8)));
    width: 100%;
  }
  dialog::backdrop {
    background: var(--aet-color-overlay);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px))
      saturate(var(--aet-effect-saturate, 1)) brightness(var(--aet-effect-brightness, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px))
      saturate(var(--aet-effect-saturate, 1)) brightness(var(--aet-effect-brightness, 1));
  }
  dialog[open] { animation: aet-dialog-in var(--aet-duration-slow) var(--aet-ease-spring); }
  @keyframes aet-dialog-in {
    from { opacity: 0; transform: translateY(var(--aet-space-2)) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
  .header, .body, .footer {
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
  }
  .header { padding-bottom: 0; font-family: var(--aet-font-display); }
  .footer {
    padding-top: 0; display: flex; gap: var(--aet-space-2);
    flex-wrap: wrap; justify-content: flex-end;
  }
  ::slotted(h1), ::slotted(h2), ::slotted(h3) {
    margin: 0; font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-xl) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight);
  }
  @media (forced-colors: active) {
    dialog { border-color: CanvasText; }
  }
`;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), '
  + 'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), '
  + 'aet-button:not([disabled]), aet-input:not([disabled]), aet-select:not([disabled])';

export class AetDialog extends AetElement {
  static observedAttributes = ['open', 'label', 'persistent'];
  constructor() { super(styles); this._returnFocusTo = null; }

  get open() { return this._dialog?.open ?? this.hasAttribute('open'); }
  set open(value) { if (value) this.show(); else this.close(); }

  get returnValue() { return this._dialog?.returnValue ?? ''; }

  render() {
    this._appendHtml(`
      <dialog part="dialog">
        <div class="header" part="header"><slot name="header"></slot></div>
        <div class="body" part="body"><slot></slot></div>
        <div class="footer" part="footer"><slot name="footer"></slot></div>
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
      // Retorno de foco a quem abriu (o nativo faz, mas garantimos).
      if (this._returnFocusTo?.isConnected) this._returnFocusTo.focus?.();
      this._returnFocusTo = null;
    });
    this._dialog.addEventListener('click', (event) => {
      // Clique no backdrop: alvo é o próprio <dialog>, fora do retângulo.
      if (event.target !== this._dialog || this.hasAttribute('persistent')) return;
      const rect = this._dialog.getBoundingClientRect?.();
      if (!rect) return;
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) this.close();
    });
    this.addEventListener('click', (event) => {
      const closer = event.target.closest?.('[data-close]');
      if (closer && this.contains(closer)) this.close(closer.getAttribute('data-close') || '');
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
    // Foco inicial: [autofocus] > primeiro focável do light DOM > dialog.
    const target = this.querySelector('[autofocus]')
      || this.querySelector(FOCUSABLE);
    if (target) target.focus?.();
    else {
      this._dialog.tabIndex = -1;
      this._dialog.focus?.();
    }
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
  }
}

define('aet-dialog', AetDialog);
