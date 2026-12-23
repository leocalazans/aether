/**
 * <aet-context-menu label="Ações do arquivo">
 *   <div slot="target" tabindex="0">arquivo.pdf</div>
 *   <button value="abrir">Abrir</button>
 *   <button value="renomear">Renomear</button>
 *   <hr>
 *   <button value="excluir">Excluir</button>
 * </aet-context-menu>
 * Menu de contexto APG sobre o alvo slotted: abre no botão direito
 * (contextmenu) e pelo teclado (tecla Menu / Shift+F10) com o foco no
 * alvo; itens seguem o contrato do aet-menu (button/a/hr filhos, roving
 * tabindex, ↑/↓, Home/End, typeahead). Esc/Tab fecham devolvendo o foco
 * ao alvo; clique fora, scroll ou resize fecham sem roubar foco.
 * Posicionado no ponto do clique, sempre dentro da viewport.
 * Selecionar emite `aet-select` { value, label, index } e fecha.
 * show(x, y)/close()/toggle() públicos; atributo `open` refletido.
 * Eventos: `aet-open`, `aet-close`, `aet-select`.
 * Submenus não fazem parte do padrão do aet-menu e não são suportados.
 */
import { AetElement, define, nextId, computedStyle } from '../base.js';
import './aet-menu.js';

const styles = /* css */ `
  :host { display: block; }
  .panel {
    position: fixed; z-index: var(--aet-z-dropdown);
    max-width: calc(100vw - var(--aet-space-4));
    max-height: calc(100dvh - var(--aet-space-4));
    overflow: auto;
  }
  .panel[hidden] { display: none; }
  :host([open]) .panel { animation: aet-context-menu-in var(--aet-duration-fast) var(--aet-ease-spring); }
  @keyframes aet-context-menu-in {
    from { opacity: 0; transform: translateY(var(--aet-space-1)) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
`;

export class AetContextMenu extends AetElement {
  static observedAttributes = ['label', 'open', 'disabled'];
  constructor() {
    super(styles);
    this._returnFocusTo = null;
    this._openedAt = 0;
    this._onDocPointer = (event) => {
      if (this.open && !event.composedPath?.().includes(this._panel)) this.close();
    };
    this._onScroll = (event) => {
      // Scroll dentro do próprio menu (lista longa) não fecha.
      if (this.open && !event.composedPath?.().includes(this._panel)) this.close();
    };
    this._onResize = () => { if (this.open) this.close(); };
  }

  get open() { return this.hasAttribute('open'); }
  set open(value) { if (value) this.show(); else this.close(); }
  _targetEl() { return this.querySelector('[slot="target"]'); }

  render() {
    const id = nextId('aet-context-menu');
    this._menuId = id;
    this._appendHtml(`
      <slot name="target"></slot>
      <div class="panel" part="panel" hidden>
        <aet-menu id="${id}"><slot></slot></aet-menu>
      </div>`);
    this._panel = this.$('.panel');
    this._menu = this.$('aet-menu');
    // Mesmo truque do aet-dropdown-menu: itens são filhos do host na API
    // declarativa, mas o aet-menu consulta os próprios filhos — adotamos.
    this._adoptItems();
    this.$('slot[name="target"]').addEventListener('slotchange', () => this._wireTarget());
    this._wireTarget();

    this.addEventListener('contextmenu', (event) => {
      if (this.disabled) return;
      // Botão direito dentro do menu aberto não reabre/reposiciona.
      if (event.composedPath?.().includes(this._panel)) return;
      // Shift+F10/Menu já tratados no keydown podem gerar contextmenu
      // em seguida em alguns browsers: ignora o eco imediato.
      if (Date.now() - this._openedAt < 50 && this.open) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      this._returnFocusTo = this._focusTarget();
      this.show(event.clientX, event.clientY, { focus: 'first' });
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.open) {
        event.preventDefault();
        this.close();
        this._restoreFocus();
      } else if (event.key === 'Tab' && this.open) {
        this.close();
        this._restoreFocus();
      } else if (!this.disabled && !this.open
        && (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) {
        event.preventDefault();
        this._returnFocusTo = this._focusTarget();
        const rect = this._targetEl()?.getBoundingClientRect?.();
        // Sem coordenadas de clique: ancora no canto inferior do alvo
        // (canto superior no RTL), como os menus de contexto nativos.
        const rtl = computedStyle(this).direction === 'rtl';
        const x = rect ? (rtl ? rect.right : rect.left) : 0;
        const y = rect ? rect.bottom : 0;
        this.show(x, y, { focus: 'first' });
      }
    });
    this._menu.addEventListener('aet-select', (event) => {
      event.stopPropagation();
      this._emit('aet-select', event.detail);
      this.close();
      this._restoreFocus();
    });
    document.addEventListener('pointerdown', this._onDocPointer);
    document.addEventListener('scroll', this._onScroll, true);
    window.addEventListener('resize', this._onResize);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
    document.removeEventListener('scroll', this._onScroll, true);
    window.removeEventListener('resize', this._onResize);
    this._observer?.disconnect();
  }

  _adoptItems() {
    const adopt = () => {
      for (const child of [...this.children]) {
        if (child.getAttribute('slot') === 'target') continue;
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

  _wireTarget() {
    const target = this._targetEl();
    if (target) {
      target.setAttribute('aria-haspopup', 'menu');
      target.setAttribute('aria-controls', this._menuId);
    }
    this._syncTarget();
  }

  _syncTarget() {
    this._targetEl()?.setAttribute('aria-expanded', String(this.open));
  }

  /** Elemento que deve recuperar o foco ao fechar pelo teclado. */
  _focusTarget() {
    const active = document.activeElement;
    if (active && active !== document.body && this.contains(active)) return active;
    const target = this._targetEl();
    if (target && (target.tabIndex >= 0 || target.matches?.('a[href], button, input, select, textarea'))) {
      return target;
    }
    return active && active !== document.body ? active : target;
  }

  _restoreFocus() {
    const target = this._returnFocusTo;
    this._returnFocusTo = null;
    if (target?.isConnected) target.focus?.();
  }

  /**
   * Abre em (x, y) coordenadas de viewport; sem coordenadas, ancora no
   * alvo. Reposiciona para caber na viewport (inverte/clampa nas bordas).
   */
  show(x, y, { focus = null } = {}) {
    if (this.disabled || !this._panel) return;
    if (x == null || y == null) {
      const rect = this._targetEl()?.getBoundingClientRect?.()
        ?? this.getBoundingClientRect?.();
      x = rect?.left ?? 0;
      y = rect?.bottom ?? 0;
    }
    const wasOpen = this.open;
    if (!wasOpen) this.setAttribute('open', '');
    this._panel.hidden = false;
    this._position(x, y);
    this._openedAt = Date.now();
    this._syncTarget();
    if (!wasOpen) this._emit('aet-open', { x, y });
    if (focus === 'first') this._menu.focusFirst();
    else if (focus === 'last') this._menu.focusLast();
  }

  _position(x, y) {
    const margin = 8;
    const rect = this._panel.getBoundingClientRect?.();
    const width = rect?.width ?? 0;
    const height = rect?.height ?? 0;
    const vw = window.innerWidth || width + margin * 2;
    const vh = window.innerHeight || height + margin * 2;
    // Não cabe à direita/abaixo: abre para o outro lado do ponto.
    let left = x + width > vw - margin ? x - width : x;
    let top = y + height > vh - margin ? y - height : y;
    left = Math.min(Math.max(left, margin), Math.max(margin, vw - width - margin));
    top = Math.min(Math.max(top, margin), Math.max(margin, vh - height - margin));
    this._panel.style.left = `${left}px`;
    this._panel.style.top = `${top}px`;
  }

  close() {
    if (!this.open) return;
    this.removeAttribute('open');
    if (this._panel) this._panel.hidden = true;
    this._syncTarget();
    this._emit('aet-close', {});
  }

  toggle() { if (this.open) this.close(); else this.show(); }

  sync() {
    if (!this._panel) return;
    const label = this.getAttribute('label');
    if (label) this._menu.setAttribute('label', label);
    else this._menu.removeAttribute('label');
    if (this.open && this._panel.hidden) this.show();
    else if (!this.open) this._panel.hidden = true;
    this._syncTarget();
  }
}

define('aet-context-menu', AetContextMenu);
