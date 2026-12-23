/**
 * Região de toasts. Uso recomendado pela função `toast()` de src/toast.js,
 * que cria/reusa um singleton <aet-toast> no <body>:
 *
 *   import { toast } from './toast.js';
 *   toast('Ordem salva', 'success');
 *   toast('Falha ao salvar', 'danger', { duration: 0 }); // 0 = não some sozinho
 *
 * Direto no elemento: document.querySelector('aet-toast').show(msg, variant).
 * aria-live="polite" (danger usa role="alert" no item). Auto-dismiss
 * configurável por toast (duration em ms, padrão 5000), pausa em hover/foco
 * e retoma ao sair. Botão de fechar em cada item.
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

const ICONS = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5"/>',
  warning: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4"/><path d="M12 17.5h.01"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
};

function svg(paths, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const styles = /* css */ `
  :host {
    position: fixed; right: var(--aet-space-4); bottom: var(--aet-space-4);
    z-index: var(--aet-z-toast);
    display: flex; flex-direction: column; gap: var(--aet-space-2);
    max-width: min(24rem, calc(100vw - var(--aet-space-8)));
  }
  .toast {
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    display: flex; gap: var(--aet-space-3); align-items: flex-start;
    padding: var(--aet-space-3) var(--aet-space-4);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    /* Barra de acento é da linguagem: fio no Minimal/Editorial, bloco no
       Fun, nenhuma no Glass/MDL (ícone + texto carregam o estado). */
    border-left: var(--aet-layout-accent-bar-width) solid var(--aet-color-info);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
    color: var(--aet-color-text);
    animation: aet-toast-in var(--aet-duration-normal) var(--aet-ease-spring);
  }
  .toast.success { border-left-color: var(--aet-color-success); }
  .toast.warning { border-left-color: var(--aet-color-warning); }
  .toast.danger { border-left-color: var(--aet-color-danger); }
  .icon { flex: none; display: inline-flex; color: var(--aet-color-info); }
  .toast.success .icon { color: var(--aet-color-success); }
  .toast.warning .icon { color: var(--aet-color-warning); }
  .toast.danger .icon { color: var(--aet-color-danger); }
  .message { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .close {
    flex: none; display: inline-flex; align-items: center; justify-content: center;
    width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    padding: 0; border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: var(--aet-color-text-muted); cursor: pointer;
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .close:hover { color: var(--aet-color-text); background: var(--aet-color-state-hover); }
  .toast.leaving {
    opacity: 0; transform: translateX(var(--aet-space-4));
    transition: opacity var(--aet-duration-normal) var(--aet-ease-out),
      transform var(--aet-duration-normal) var(--aet-ease-out);
  }
  @keyframes aet-toast-in {
    from { opacity: 0; transform: translateY(var(--aet-space-2)); }
    to { opacity: 1; transform: none; }
  }
  @media (forced-colors: active) {
    .toast { border-color: CanvasText; }
    .icon { color: CanvasText; }
  }
`;

export class AetToast extends AetElement {
  constructor() { super(styles); }

  render() {
    this.setAttribute('aria-live', 'polite');
    this.setAttribute('aria-atomic', 'false');
    // Uso declarativo: <aet-toast variant="success">Mensagem</aet-toast>
    // mostra o texto como um toast (duration em ms; padrão: fica até fechar).
    queueMicrotask(() => {
      const message = this.textContent.trim();
      if (!message || this._declarativeShown) return;
      this._declarativeShown = true;
      this.textContent = '';
      this.show(message, this.getAttribute('variant') || 'info', {
        duration: Number(this.getAttribute('duration')) || 0,
      });
    });
  }

  /**
   * Mostra um toast. variant: info|success|warning|danger.
   * options.duration: ms até sumir (padrão 5000; 0 = fica até fechar).
   * Retorna o elemento do item (com .dismiss()).
   */
  show(message, variant = 'info', { duration = 5000 } = {}) {
    const kind = ICONS[variant] ? variant : 'info';
    const item = document.createElement('div');
    item.className = `toast ${kind}`;
    item.setAttribute('role', kind === 'danger' ? 'alert' : 'status');
    item.innerHTML = `
      <span class="icon">${svg(ICONS[kind])}</span>
      <span class="message">${esc(message)}</span>
      <button class="close" type="button" aria-label="Fechar notificação">
        ${svg('<path d="m6 6 12 12M18 6 6 18"/>', 14)}
      </button>`;
    this.shadowRoot.append(item);

    let timer = null;
    let remaining = duration;
    let startedAt = 0;
    const dismiss = () => {
      if (timer) clearTimeout(timer);
      item.classList.add('leaving');
      // Remove após a transição; em reduced-motion/sem transição, imediato.
      const reduced = typeof matchMedia !== 'undefined'
        && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) item.remove();
      else setTimeout(() => item.remove(), 220);
      this._emit('aet-toast-close', { message, variant: kind });
    };
    item.dismiss = dismiss;
    const start = () => {
      if (!remaining || remaining <= 0) return;
      startedAt = Date.now();
      timer = setTimeout(dismiss, remaining);
    };
    const pause = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      remaining -= Date.now() - startedAt;
    };
    item.addEventListener('mouseenter', pause);
    item.addEventListener('mouseleave', start);
    item.addEventListener('focusin', pause);
    item.addEventListener('focusout', start);
    item.querySelector('.close').addEventListener('click', dismiss);
    start();
    return item;
  }

  /** Fecha todos os toasts visíveis. */
  clear() {
    for (const item of this.shadowRoot.querySelectorAll('.toast')) item.dismiss?.();
  }
}

define('aet-toast', AetToast);
