/**
 * <aet-combobox label="Peça" name="peca" placeholder="Digite para buscar"
 *               hint="..." error="..." required disabled>
 *   <option value="pastilha">Pastilha de freio</option>
 *   <option value="disco">Disco de freio</option>
 * </aet-combobox>
 * Autocomplete APG: input role=combobox + listbox filtrável (aria-expanded,
 * aria-activedescendant). Teclado: ↓/↑ navegam, Enter seleciona, Esc fecha,
 * Home/End extremos. Opções vêm de <option> filhos ou da propriedade
 * `options` ([{ value, label, disabled }]). Form-associated: value é o
 * value da opção escolhida (texto livre só com atributo `free`).
 * Emite `aet-change` { value, label } ao selecionar + input/change nativos.
 */
import { AetFormElement, define, esc, nextId } from '../base.js';
import { fieldStyles, syncField } from './aet-input.js';

const styles = /* css */ `
  ${fieldStyles}
  .wrap { position: relative; }
  .chevron {
    position: absolute; inset-inline-end: var(--aet-space-3); top: 50%;
    transform: translateY(-50%); pointer-events: none;
    color: var(--aet-color-text-muted); transition: transform var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([open]) .chevron { transform: translateY(-50%) rotate(180deg); }
  .control { padding-inline-end: var(--aet-space-8); }
  .listbox {
    position: absolute; z-index: var(--aet-z-dropdown);
    top: calc(100% + var(--aet-space-1)); inset-inline: 0;
    max-height: 16rem; overflow: auto; margin: 0; padding: var(--aet-space-1);
    list-style: none;
    background: var(--aet-color-surface-raised);
    background: color-mix(in srgb,
      var(--aet-color-surface-raised) calc(var(--aet-effect-surface-raised-opacity, 1) * 100%),
      transparent);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
  }
  .listbox[hidden] { display: none; }
  .option {
    padding: var(--aet-space-2) var(--aet-space-3);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    line-height: var(--aet-leading-tight);
  }
  .option.active { background: var(--aet-color-accent-soft); color: var(--aet-color-text); }
  .option[aria-selected="true"] { font-weight: var(--aet-weight-semibold); color: var(--aet-color-accent); }
  .option[aria-disabled="true"] {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  .empty {
    padding: var(--aet-space-2) var(--aet-space-3);
    color: var(--aet-color-text-muted); font-size: var(--aet-size-sm);
  }
  @media (forced-colors: active) {
    .listbox { border-color: CanvasText; }
    .option.active { background: Highlight; color: HighlightText; }
  }
`;

export class AetCombobox extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'placeholder', 'free', 'empty-label', 'open'];

  constructor() {
    super(styles);
    this._value = null;
    this._options = null;
    this._activeIndex = -1;
    this._filtered = [];
    this._onDocPointer = (event) => {
      if (!event.composedPath?.().includes(this)) this._close();
    };
  }

  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    const match = this._allOptions().find((o) => o.value === this._value);
    if (this._input && match) this._input.value = match.label;
    else if (this._input && this._value === '') this._input.value = '';
    this._publish();
  }
  get options() { return this._allOptions(); }
  set options(list) {
    this._options = (list || []).map((o) => ({
      value: String(o.value ?? o.label ?? ''),
      label: String(o.label ?? o.value ?? ''),
      disabled: Boolean(o.disabled),
    }));
    if (this._input) { this.sync(); this._renderOptions(this._input.value); }
  }
  get open() { return this.hasAttribute('open'); }

  _allOptions() {
    if (this._options) return this._options;
    return [...this.querySelectorAll(':scope > option')].map((option) => ({
      value: option.value,
      label: option.textContent.trim(),
      disabled: option.disabled,
    }));
  }

  render() {
    const id = nextId('aet-combobox');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <label part="label" for="${id}"></label>
        <div class="wrap">
          <input class="control" part="input" id="${id}" type="text"
            role="combobox" aria-expanded="false" aria-controls="${id}-listbox"
            aria-autocomplete="list" autocomplete="off">
          <span class="chevron" aria-hidden="true">▾</span>
          <ul class="listbox" part="listbox" id="${id}-listbox" role="listbox" hidden></ul>
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._input = this.$('input');
    this._listbox = this.$('.listbox');
    this._input.addEventListener('input', () => {
      this._open();
      this._renderOptions(this._input.value);
      if (this.hasAttribute('free')) {
        this._value = this._input.value;
        this._publish();
      }
    });
    this._input.addEventListener('focus', () => {
      this._renderOptions(this._input.value === this._selectedLabel() ? '' : this._input.value);
    });
    this._input.addEventListener('click', () => { this._open(); this._renderOptions(''); });
    this._input.addEventListener('keydown', (event) => this._onKeydown(event));
    this._input.addEventListener('blur', () => {
      // Sem `free`, texto que não casa com opção volta ao valor selecionado.
      if (!this.hasAttribute('free')) {
        const label = this._selectedLabel();
        if (this._input.value !== label) this._input.value = label;
      }
    });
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
    document.addEventListener('pointerdown', this._onDocPointer);
    const initial = this.getAttribute('value');
    if (initial != null) this.value = initial;
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  _selectedLabel() {
    return this._allOptions().find((o) => o.value === this.value)?.label ?? '';
  }

  _renderOptions(query) {
    const q = String(query || '').trim().toLowerCase();
    this._filtered = this._allOptions().filter(
      (o) => !q || o.label.toLowerCase().includes(q));
    if (!this._filtered.length) {
      this._listbox.innerHTML = `<li class="empty" role="presentation">${
        esc(this.getAttribute('empty-label') || 'No results')}</li>`;
      this._activeIndex = -1;
    } else {
      this._listbox.innerHTML = this._filtered.map((o, i) => `
        <li class="option" role="option" id="${this._fieldId}-option-${i}"
          data-index="${i}" aria-selected="${String(o.value === this.value)}"
          ${o.disabled ? 'aria-disabled="true"' : ''}>${esc(o.label)}</li>`).join('');
      const selectedIndex = this._filtered.findIndex((o) => o.value === this.value && !o.disabled);
      this._setActive(selectedIndex >= 0 ? selectedIndex
        : this._filtered.findIndex((o) => !o.disabled));
    }
    this._syncExpanded();
  }

  _setActive(index) {
    this._activeIndex = index;
    [...this._listbox.querySelectorAll('.option')].forEach((el, i) => {
      el.classList.toggle('active', i === index);
    });
    if (index >= 0) {
      this._input.setAttribute('aria-activedescendant', `${this._fieldId}-option-${index}`);
      this._listbox.querySelectorAll('.option')[index]
        ?.scrollIntoView?.({ block: 'nearest' });
    } else this._input.removeAttribute('aria-activedescendant');
  }

  _move(delta) {
    const enabled = this._filtered
      .map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
    if (!enabled.length) return;
    const pos = enabled.indexOf(this._activeIndex);
    const next = pos < 0
      ? (delta > 0 ? enabled[0] : enabled[enabled.length - 1])
      : enabled[(pos + delta + enabled.length) % enabled.length];
    this._setActive(next);
  }

  _open() {
    if (this.disabled || this._formDisabled) return;
    if (!this.open) this.setAttribute('open', '');
    this._syncExpanded();
  }

  _close() {
    if (this.open) this.removeAttribute('open');
    this._syncExpanded();
  }

  _syncExpanded() {
    if (!this._input) return;
    const open = this.open && !this.disabled;
    this._input.setAttribute('aria-expanded', String(open));
    this._listbox.hidden = !open;
    if (!open) this._input.removeAttribute('aria-activedescendant');
  }

  _select(option) {
    if (!option || option.disabled) return;
    this._value = option.value;
    this._input.value = option.label;
    this._close();
    this._publish();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: option.value, label: option.label });
  }

  _onKeydown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) { this._open(); this._renderOptions(''); }
        else this._move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) { this._open(); this._renderOptions(''); }
        else this._move(-1);
        break;
      case 'Home':
        if (this.open) { event.preventDefault(); this._setActive(this._filtered.findIndex((o) => !o.disabled)); }
        break;
      case 'End':
        if (this.open) { event.preventDefault(); const en=this._filtered.map((o,i)=>o.disabled?-1:i).filter((i)=>i>=0); this._setActive(en[en.length-1] ?? -1); }
        break;
      case 'Enter':
        if (this.open && this._activeIndex >= 0) {
          event.preventDefault();
          this._select(this._filtered[this._activeIndex]);
        }
        break;
      case 'Escape':
        if (this.open) { event.preventDefault(); this._close(); }
        break;
      case 'Tab':
        this._close();
        break;
      default:
        break;
    }
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._internals?.setValidity) {
      try {
        if (this.required && this.value === '') {
          this._internals.setValidity({ valueMissing: true },
            'Please select an option.', this._input);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._input) return;
    this._input.name = this.name;
    this._input.required = this.required;
    this._input.disabled = this.disabled || Boolean(this._formDisabled);
    const placeholder = this.getAttribute('placeholder');
    if (placeholder == null) this._input.removeAttribute('placeholder');
    else this._input.setAttribute('placeholder', placeholder);
    syncField(this, this._input);
    // Valor declarativo: quando as opções chegam (filhos ou propriedade),
    // o input mostra o rótulo da opção — sem atropelar digitação em curso.
    if (!this.open && document.activeElement !== this) {
      const current = this._allOptions().find((o) => o.value === this.value);
      if (current && this._input.value !== current.label) this._input.value = current.label;
    }
    if (this.disabled) this._close();
    else this._syncExpanded();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
}

define('aet-combobox', AetCombobox);
