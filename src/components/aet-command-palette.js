/**
 * <aet-command-palette label="Comandos" placeholder="Digite um comando"
 *                      shortcut="mod+k" empty-label="Nada encontrado">
 *   <button value="nova-os" data-keywords="criar ordem">Nova ordem</button>
 *   <button value="estoque">Estoque</button>
 * </aet-command-palette>
 * Paleta de comandos modal (dialog nativo): input combobox + listbox
 * filtrável por texto/keywords, ↑/↓/Home/End, Enter executa e emite
 * `aet-select` { value, label }, Esc fecha. show()/close()/toggle();
 * `shortcut="mod+k"` (opt-in) abre com Ctrl/Cmd+K global.
 */
import { AetElement, define, esc, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: contents; }
  dialog {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-md);
    color: var(--aet-color-text);
    padding: 0; width: min(36rem, calc(100vw - var(--aet-space-8)));
    max-width: none; margin-top: 12dvh;
  }
  dialog::backdrop {
    background: var(--aet-color-overlay);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
  }
  dialog[open] { animation: aet-palette-in var(--aet-duration-normal) var(--aet-ease-spring); }
  @keyframes aet-palette-in {
    from { opacity: 0; transform: translateY(var(--aet-space-2)) scale(0.98); }
    to { opacity: 1; transform: none; }
  }
  .search {
    display: flex; align-items: center; gap: var(--aet-space-3);
    padding: var(--aet-space-3) var(--aet-space-4);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .search .icon { color: var(--aet-color-text-muted); flex: none; }
  input {
    flex: 1; min-width: 0; border: none; background: transparent;
    color: var(--aet-color-text); font: inherit; font-size: var(--aet-size-lg);
    outline: none;
  }
  input::placeholder { color: var(--aet-color-text-muted); }
  .listbox {
    list-style: none; margin: 0; padding: var(--aet-space-2);
    max-height: 50dvh; overflow: auto;
  }
  .option {
    display: flex; align-items: center; gap: var(--aet-space-3);
    padding: var(--aet-space-2) var(--aet-space-3);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    line-height: var(--aet-leading-tight);
  }
  .option.active { background: var(--aet-color-accent-soft); }
  .option[aria-disabled="true"] {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  .empty {
    padding: var(--aet-space-4); text-align: center;
    color: var(--aet-color-text-muted); font-size: var(--aet-size-sm);
  }
  .footer {
    display: flex; gap: var(--aet-space-4); flex-wrap: wrap;
    padding: var(--aet-space-2) var(--aet-space-4);
    border-top: var(--aet-border-width) solid var(--aet-color-border);
    color: var(--aet-color-text-muted); font-size: var(--aet-size-xs);
  }
  @media (forced-colors: active) {
    dialog { border-color: CanvasText; }
    .option.active { background: Highlight; color: HighlightText; }
  }
`;

export class AetCommandPalette extends AetElement {
  static observedAttributes = ['label', 'placeholder', 'shortcut', 'empty-label', 'open'];
  constructor() {
    super(styles);
    this._activeIndex = -1;
    this._filtered = [];
    this._returnFocusTo = null;
    this._onShortcut = (event) => {
      const shortcut = this.getAttribute('shortcut');
      if (!shortcut) return;
      const parts = shortcut.toLowerCase().split('+').map((p) => p.trim());
      const key = parts[parts.length - 1];
      const wantsMod = parts.includes('mod');
      const mod = event.metaKey || event.ctrlKey;
      if (event.key.toLowerCase() === key && (!wantsMod || mod)) {
        event.preventDefault();
        this.toggle();
      }
    };
  }

  get open() { return this._dialog?.open ?? this.hasAttribute('open'); }
  set open(value) { if (value) this.show(); else this.close(); }

  _commands() {
    return [...this.querySelectorAll(':scope > button, :scope > a')].map((el) => ({
      value: el.getAttribute('value') ?? el.textContent.trim(),
      label: el.textContent.trim(),
      keywords: (el.getAttribute('data-keywords') || '').toLowerCase(),
      disabled: Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true',
      href: el.getAttribute('href') || '',
    }));
  }

  render() {
    const id = nextId('aet-palette');
    this._fieldId = id;
    this._appendHtml(`
      <dialog part="dialog">
        <div class="search">
          <span class="icon" aria-hidden="true">⌕</span>
          <input part="input" type="text" role="combobox" aria-expanded="true"
            aria-controls="${id}-listbox" aria-autocomplete="list"
            autocomplete="off">
        </div>
        <ul class="listbox" part="listbox" id="${id}-listbox" role="listbox"></ul>
        <div class="footer" aria-hidden="true">
          <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
        </div>
        <div hidden><slot></slot></div>
      </dialog>`);
    this._dialog = this.$('dialog');
    this._input = this.$('input');
    this._listbox = this.$('.listbox');
    this._input.addEventListener('input', () => this._renderOptions(this._input.value));
    this._input.addEventListener('keydown', (event) => this._onKeydown(event));
    this._listbox.addEventListener('pointerdown', (event) => {
      const option = event.target.closest?.('.option');
      if (!option || option.getAttribute('aria-disabled') === 'true') return;
      event.preventDefault();
      this._select(this._filtered[Number(option.dataset.index)]);
    });
    this._listbox.addEventListener('pointermove', (event) => {
      const option = event.target.closest?.('.option');
      if (option) this._setActive(Number(option.dataset.index));
    });
    this._dialog.addEventListener('click', (event) => {
      if (event.target !== this._dialog) return;
      const rect = this._dialog.getBoundingClientRect?.();
      if (!rect) return;
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) this.close();
    });
    this._dialog.addEventListener('close', () => {
      if (this.hasAttribute('open')) this.removeAttribute('open');
      this._emit('aet-close', {});
      if (this._returnFocusTo?.isConnected) this._returnFocusTo.focus?.();
      this._returnFocusTo = null;
    });
    document.addEventListener('keydown', this._onShortcut);
    this._renderOptions('');
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this._onShortcut);
  }

  _renderOptions(query) {
    const q = String(query || '').trim().toLowerCase();
    this._filtered = this._commands().filter((command) => !q
      || command.label.toLowerCase().includes(q)
      || command.keywords.includes(q));
    if (!this._filtered.length) {
      this._listbox.innerHTML = `<li class="empty" role="presentation">${
        esc(this.getAttribute('empty-label') || 'No results')}</li>`;
      this._activeIndex = -1;
      this._input.removeAttribute('aria-activedescendant');
      return;
    }
    this._listbox.innerHTML = this._filtered.map((command, i) => `
      <li class="option" role="option" id="${this._fieldId}-option-${i}"
        data-index="${i}" aria-selected="false"
        ${command.disabled ? 'aria-disabled="true"' : ''}>${esc(command.label)}</li>`).join('');
    this._setActive(this._filtered.findIndex((c) => !c.disabled));
  }

  _setActive(index) {
    this._activeIndex = index;
    [...this._listbox.querySelectorAll('.option')].forEach((el, i) => {
      el.classList.toggle('active', i === index);
      el.setAttribute('aria-selected', String(i === index));
    });
    if (index >= 0) {
      this._input.setAttribute('aria-activedescendant', `${this._fieldId}-option-${index}`);
      this._listbox.querySelectorAll('.option')[index]
        ?.scrollIntoView?.({ block: 'nearest' });
    } else this._input.removeAttribute('aria-activedescendant');
  }

  _move(delta) {
    const enabled = this._filtered
      .map((c, i) => (c.disabled ? -1 : i)).filter((i) => i >= 0);
    if (!enabled.length) return;
    const pos = enabled.indexOf(this._activeIndex);
    const next = pos < 0
      ? (delta > 0 ? enabled[0] : enabled[enabled.length - 1])
      : enabled[(pos + delta + enabled.length) % enabled.length];
    this._setActive(next);
  }

  _select(command) {
    if (!command || command.disabled) return;
    this.close();
    this._emit('aet-select', { value: command.value, label: command.label });
    if (command.href) window.location.assign(command.href);
  }

  _onKeydown(event) {
    if (event.key === 'ArrowDown') { event.preventDefault(); this._move(1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); this._move(-1); }
    else if (event.key === 'Home') {
      event.preventDefault();
      this._setActive(this._filtered.findIndex((c) => !c.disabled));
    } else if (event.key === 'End') {
      event.preventDefault();
      const enabled = this._filtered.map((c, i) => (c.disabled ? -1 : i)).filter((i) => i >= 0);
      this._setActive(enabled[enabled.length - 1] ?? -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this._select(this._filtered[this._activeIndex]);
    }
    // Esc é nativo do <dialog> modal.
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
    this._input.value = '';
    this._renderOptions('');
    this._input.focus();
    this._emit('aet-open', {});
  }

  close() {
    if (!this._dialog?.open) {
      if (this.hasAttribute('open')) this.removeAttribute('open');
      return;
    }
    try {
      if (typeof this._dialog.close === 'function') this._dialog.close();
      else throw new Error('sem dialog.close');
    } catch {
      this._dialog.removeAttribute('open');
      this._dialog.dispatchEvent(new Event('close'));
    }
    if (this.hasAttribute('open')) this.removeAttribute('open');
  }

  toggle() { if (this.open) this.close(); else this.show(); }

  sync() {
    if (!this._dialog) return;
    const label = this.getAttribute('label') || 'Command palette';
    this._dialog.setAttribute('aria-label', label);
    this._input.setAttribute('aria-label', label);
    const placeholder = this.getAttribute('placeholder');
    if (placeholder) this._input.setAttribute('placeholder', placeholder);
    else this._input.removeAttribute('placeholder');
    if (this.hasAttribute('open') && !this._dialog.open) this.show();
    else if (!this.hasAttribute('open') && this._dialog.open) this.close();
  }
}

define('aet-command-palette', AetCommandPalette);
