/**
 * <aet-cascader label="Category" name="category" placeholder="Select…"
 *   options='[{"value":"engine","label":"Engine","children":[
 *     {"value":"belts","label":"Belts"}]}]'
 *   value="engine/belts"></aet-cascader>
 *
 * Seleção hierárquica em colunas (uma listbox por nível). `options` aceita
 * JSON no atributo ou array na propriedade (.options, filhos em `children`,
 * `disabled` opcional). `value` é o caminho: array na propriedade
 * (.value = ['engine','belts']), JSON ou separado por "/" no atributo;
 * o trigger mostra o breadcrumb de labels (separador via `separator`).
 * Fecha ao escolher a folha; com `change-on-select`, emite também nos
 * níveis intermediários. Teclado: ↑/↓ no nível, → entra nos filhos,
 * ← volta, Enter/Espaço seleciona, Home/End, Esc fecha, typeahead.
 * Form-associated (FormData = JSON do caminho). Emite `aet-change`
 * { value, path } (path = labels) + input/change nativos.
 * Labels: placeholder, submenu-label, empty-label.
 */
import { AetFormElement, define, esc, glassSurface, nextId, stateLayer } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label {
    font-size: var(--aet-size-sm); font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
  }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .wrap { position: relative; }
  .trigger {
    display: flex; align-items: center; gap: var(--aet-space-2);
    width: 100%; min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    color: var(--aet-color-text); text-align: start; cursor: pointer;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-inset);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  .trigger:hover:not(:disabled) {
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity',
      '--aet-effect-highlight-hover-opacity')}
    border-color: var(--aet-color-accent);
  }
  .trigger:focus-visible {
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-focus), var(--aet-shadow-inset);
  }
  .trigger:disabled {
    background: var(--aet-color-disabled-bg);
    -webkit-backdrop-filter: none; backdrop-filter: none;
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  :host([error]) .trigger { border-color: var(--aet-color-danger); }
  .trigger-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .trigger-text.placeholder { color: var(--aet-color-text-muted); }
  .chevron {
    flex: none; color: var(--aet-color-text-muted); line-height: 1;
    transition: transform var(--aet-duration-fast) var(--aet-ease-out);
  }
  :host([open]) .chevron { transform: rotate(180deg); }
  .panel {
    position: absolute; z-index: var(--aet-z-dropdown);
    top: calc(100% + var(--aet-space-1)); inset-inline-start: 0;
    display: flex; max-width: min(90vw, 48rem); overflow-x: auto;
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
  }
  .panel.up { top: auto; bottom: calc(100% + var(--aet-space-1)); }
  .panel[hidden] { display: none; }
  .column {
    flex: none; min-width: 10rem; max-height: 16rem; overflow-y: auto;
    margin: 0; padding: var(--aet-space-1); list-style: none;
  }
  .column + .column { border-inline-start: var(--aet-border-width) solid var(--aet-color-border); }
  .option {
    display: flex; align-items: center; gap: var(--aet-space-2);
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-2);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    line-height: var(--aet-leading-tight); white-space: nowrap;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .option:hover { background-image: ${stateLayer()}; }
  .option.active { background-color: var(--aet-color-accent-soft); }
  .option[aria-selected="true"] {
    font-weight: var(--aet-weight-semibold); color: var(--aet-color-accent);
  }
  .option[aria-disabled="true"] {
    color: var(--aet-color-disabled-text); cursor: not-allowed;
    opacity: var(--aet-opacity-disabled);
  }
  .option-label { flex: 1; }
  .option .arrow { color: var(--aet-color-text-muted); line-height: 1; }
  .empty { padding: var(--aet-space-2) var(--aet-space-3); color: var(--aet-color-text-muted); font-size: var(--aet-size-sm); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  @media (forced-colors: active) {
    .trigger, .panel { border-color: CanvasText; }
    .trigger:disabled { color: GrayText; border-color: GrayText; }
    .option.active { background: Highlight; color: HighlightText; }
    .option[aria-selected="true"] { color: Highlight; }
  }
`;

const normalize = (list) => (list || []).map((o) => ({
  value: String(o.value ?? o.label ?? ''),
  label: String(o.label ?? o.value ?? ''),
  disabled: Boolean(o.disabled),
  children: o.children?.length ? normalize(o.children) : null,
}));

const parsePath = (raw) => {
  if (raw == null || raw === '') return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch { /* cai para caminho separado por "/" */ }
  return raw.split('/').map((v) => v.trim()).filter(Boolean);
};

export class AetCascader extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'options', 'value', 'placeholder', 'separator', 'change-on-select',
    'submenu-label', 'empty-label', 'open'];

  constructor() {
    super(styles);
    this._options = null;
    this._value = null;
    this._activePath = [];
    this._typeahead = '';
    this._typeaheadTimer = null;
    this._onDocPointer = (event) => {
      if (this.open && !event.composedPath?.().includes(this)) this._close();
    };
  }

  get options() { return this._allOptions(); }
  set options(list) {
    this._options = normalize(list);
    this._paintTrigger();
    if (this.open) this._paintPanel();
  }

  /** Caminho selecionado (values por nível). */
  get value() {
    return [...(this._value ?? parsePath(this.getAttribute('value')) ?? [])];
  }
  set value(path) {
    this._value = Array.isArray(path) ? path.map(String) : parsePath(path) ?? [];
    this._paintTrigger();
    this._publish();
  }

  /** Labels do caminho selecionado. */
  get path() { return this._resolve(this.value).map((node) => node.label); }
  get open() { return this.hasAttribute('open'); }
  get changeOnSelect() { return this.hasAttribute('change-on-select'); }

  _allOptions() {
    if (this._options) return this._options;
    try {
      const parsed = JSON.parse(this.getAttribute('options') || '[]');
      return normalize(Array.isArray(parsed) ? parsed : []);
    } catch { return []; }
  }

  /** Nós do caminho (para no primeiro value que não resolve). */
  _resolve(path) {
    const nodes = [];
    let level = this._allOptions();
    for (const value of path) {
      const node = level.find((o) => o.value === value);
      if (!node) break;
      nodes.push(node);
      level = node.children || [];
    }
    return nodes;
  }

  /** Colunas visíveis: raiz + filhos de cada nó do caminho ativo. */
  _columns() {
    const columns = [this._allOptions()];
    for (const node of this._resolve(this._activePath)) {
      if (node.children) columns.push(node.children);
      else break;
    }
    return columns;
  }

  render() {
    const id = nextId('aet-cascader');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="wrap">
          <button class="trigger" part="trigger" type="button"
                  aria-haspopup="listbox" aria-expanded="false"
                  aria-controls="${id}-panel">
            <span class="trigger-text" id="${id}-value"></span>
            <span class="chevron" aria-hidden="true">▾</span>
          </button>
          <div class="panel" part="panel" id="${id}-panel" hidden></div>
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._trigger = this.$('.trigger');
    this._panel = this.$('.panel');
    this._trigger.addEventListener('click', () => {
      if (this.open) this._close();
      else this._openPanel({ focus: true });
    });
    this._trigger.addEventListener('keydown', (event) => {
      if (['ArrowDown', 'ArrowUp'].includes(event.key) && !this.open) {
        event.preventDefault();
        this._openPanel({ focus: true });
      } else if (event.key === 'Escape' && this.open) {
        event.preventDefault();
        this._close();
      }
    });
    this._panel.addEventListener('click', (event) => {
      const option = event.target.closest?.('.option');
      if (option) this._pick(Number(option.dataset.level), option.dataset.value, { focus: true });
    });
    this._panel.addEventListener('pointermove', (event) => {
      const option = event.target.closest?.('.option');
      if (!option || option.getAttribute('aria-disabled') === 'true') return;
      const level = Number(option.dataset.level);
      const node = this._columns()[level]?.find((o) => o.value === option.dataset.value);
      if (node?.children && this._activePath[level] !== node.value) {
        this._activePath = [...this._activePath.slice(0, level), node.value];
        this._paintPanel();
      }
    });
    this._panel.addEventListener('keydown', (event) => this._onPanelKeydown(event));
    document.addEventListener('pointerdown', this._onDocPointer);
    this._paintTrigger();
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  _blocked() { return this.disabled || Boolean(this._formDisabled); }

  _openPanel({ focus = false } = {}) {
    if (this._blocked()) return;
    this._activePath = this._resolve(this.value).map((node) => node.value);
    if (!this.open) this.setAttribute('open', '');
    this._paintPanel();
    this._syncExpanded();
    // Abre para cima se não couber embaixo e houver mais espaço acima.
    const rect = this._trigger.getBoundingClientRect?.();
    const panelHeight = this._panel.offsetHeight || 0;
    if (rect && panelHeight) {
      const below = (globalThis.innerHeight || 0) - rect.bottom;
      this._panel.classList.toggle('up', below < panelHeight && rect.top > below);
    }
    if (focus) {
      const level = Math.max(0, this._activePath.length - 1);
      const target = this._optionEl(level, this._activePath[level])
        || this._panel.querySelector('.option:not([aria-disabled="true"])');
      this._focusOption(target);
    }
  }

  _close({ focusTrigger = false } = {}) {
    if (this.open) this.removeAttribute('open');
    this._syncExpanded();
    if (focusTrigger) this._trigger?.focus();
  }

  _syncExpanded() {
    if (!this._trigger) return;
    const open = this.open && !this._blocked();
    this._trigger.setAttribute('aria-expanded', String(open));
    this._panel.hidden = !open;
  }

  _pick(level, value, { focus = false } = {}) {
    if (this._blocked()) return;
    const node = this._columns()[level]?.find((o) => o.value === value);
    if (!node || node.disabled) return;
    this._activePath = [...this._activePath.slice(0, level), node.value];
    if (node.children) {
      if (this.changeOnSelect) this._commit(this._activePath);
      this._paintPanel();
      if (focus) {
        const first = node.children.find((o) => !o.disabled) || node.children[0];
        this._focusOption(this._optionEl(level + 1, first?.value));
      }
    } else {
      this._commit(this._activePath);
      this._close({ focusTrigger: true });
    }
  }

  _commit(path) {
    this._value = [...path];
    this._paintTrigger();
    this._publish();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: this.value, path: this.path, labels: this.path });
  }

  _optionEl(level, value) {
    if (value == null) return null;
    return [...this._panel.querySelectorAll(`.option[data-level="${level}"]`)]
      .find((el) => el.dataset.value === value) || null;
  }

  _focusOption(el) {
    if (!el) return;
    for (const option of this._panel.querySelectorAll('.option')) {
      option.tabIndex = option === el ? 0 : -1;
      option.classList.toggle('active', option === el);
    }
    el.focus();
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  _paintTrigger() {
    const text = this.$('.trigger-text');
    if (!text) return;
    const labels = this.path;
    const separator = this.getAttribute('separator') || ' / ';
    text.textContent = labels.length
      ? labels.join(separator)
      : (this.getAttribute('placeholder') || 'Select…');
    text.classList.toggle('placeholder', !labels.length);
    const label = this.getAttribute('label');
    if (label) {
      this._trigger.setAttribute('aria-labelledby',
        `${this._fieldId}-label ${this._fieldId}-value`);
      this._trigger.removeAttribute('aria-label');
    } else {
      this._trigger.removeAttribute('aria-labelledby');
      this._trigger.setAttribute('aria-label',
        this.getAttribute('aria-label') || text.textContent);
    }
  }

  _paintPanel() {
    if (!this._panel) return;
    const focused = this._panel.contains(this.shadowRoot.activeElement)
      ? this.shadowRoot.activeElement : null;
    const focusedKey = focused?.dataset
      ? { level: Number(focused.dataset.level), value: focused.dataset.value } : null;
    const columns = this._columns();
    const committed = this.value;
    const submenu = this.getAttribute('submenu-label') || 'has submenu';
    if (!columns[0].length) {
      this._panel.innerHTML = `<div class="empty">${
        esc(this.getAttribute('empty-label') || 'No options')}</div>`;
      return;
    }
    this._panel.innerHTML = columns.map((options, level) => `
      <ul class="column" part="column" role="listbox"
          aria-label="${esc(this._resolve(this._activePath)[level - 1]?.label
            || this.getAttribute('label') || 'Options')}">
        ${options.map((node) => {
          const selected = committed[level] === node.value
            && committed.slice(0, level).join('/') === this._activePath.slice(0, level).join('/');
          const active = this._activePath[level] === node.value;
          return `<li class="option${active ? ' active' : ''}" role="option"
            data-level="${level}" data-value="${esc(node.value)}"
            aria-selected="${String(selected)}"
            ${node.disabled ? 'aria-disabled="true"' : ''}
            ${node.children ? `aria-label="${esc(`${node.label}, ${submenu}`)}"` : ''}
            tabindex="-1">
            <span class="option-label">${esc(node.label)}</span>
            ${node.children ? '<span class="arrow" aria-hidden="true">›</span>' : ''}
          </li>`;
        }).join('')}
      </ul>`).join('');
    // Roving: mantém um focável (o ativo do último nível, ou o primeiro).
    const lastLevel = columns.length - 1;
    const focusable = this._optionEl(lastLevel, this._activePath[lastLevel])
      || this._panel.querySelector('.option:not([aria-disabled="true"])');
    if (focusable) focusable.tabIndex = 0;
    // Reconstruir as colunas (ex.: hover) não derruba o foco de teclado.
    if (focusedKey) {
      const restored = this._optionEl(focusedKey.level, focusedKey.value);
      if (restored) {
        for (const option of this._panel.querySelectorAll('.option')) {
          option.tabIndex = option === restored ? 0 : -1;
        }
        restored.focus();
      }
    }
  }

  _onPanelKeydown(event) {
    const option = event.target.closest?.('.option');
    if (event.key === 'Escape') {
      event.preventDefault();
      this._close({ focusTrigger: true });
      return;
    }
    if (event.key === 'Tab') { this._close(); return; }
    if (!option) return;
    const level = Number(option.dataset.level);
    const options = this._columns()[level] || [];
    const index = options.findIndex((o) => o.value === option.dataset.value);
    const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(index);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        this._focusOption(this._optionEl(level,
          options[enabled[Math.min(enabled.length - 1, pos + 1)]]?.value));
        break;
      case 'ArrowUp':
        this._focusOption(this._optionEl(level,
          options[enabled[Math.max(0, pos - 1)]]?.value));
        break;
      case 'Home':
        this._focusOption(this._optionEl(level, options[enabled[0]]?.value));
        break;
      case 'End':
        this._focusOption(this._optionEl(level,
          options[enabled[enabled.length - 1]]?.value));
        break;
      case 'ArrowRight': {
        const node = options[index];
        if (node?.children && !node.disabled) {
          this._activePath = [...this._activePath.slice(0, level), node.value];
          this._paintPanel();
          const first = node.children.find((o) => !o.disabled) || node.children[0];
          this._focusOption(this._optionEl(level + 1, first?.value));
        }
        break;
      }
      case 'ArrowLeft':
        if (level > 0) {
          this._focusOption(this._optionEl(level - 1, this._activePath[level - 1]));
        }
        break;
      case 'Enter':
      case ' ':
        this._pick(level, option.dataset.value, { focus: true });
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this._typeahead += event.key.toLowerCase();
          clearTimeout(this._typeaheadTimer);
          this._typeaheadTimer = setTimeout(() => { this._typeahead = ''; }, 600);
          const ordered = [...options.slice(index + 1), ...options.slice(0, index + 1)];
          const match = ordered.find((o) => !o.disabled
            && o.label.toLowerCase().startsWith(this._typeahead));
          if (match) this._focusOption(this._optionEl(level, match.value));
        } else handled = false;
    }
    if (handled) event.preventDefault();
  }

  _publish() {
    const value = this.value;
    this._setFormValue(value.length ? JSON.stringify(value) : null);
    if (this._internals?.setValidity) {
      try {
        if (this.required && !value.length) {
          this._internals.setValidity({ valueMissing: true },
            'Please select an option.', this._trigger || undefined);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._trigger) return;
    const optionsAttr = this.getAttribute('options');
    if (optionsAttr !== this._lastOptionsAttr) {
      this._lastOptionsAttr = optionsAttr;
      if (optionsAttr != null) this._options = null;
    }
    const valueAttr = this.getAttribute('value');
    if (valueAttr !== this._lastValueAttr) {
      this._lastValueAttr = valueAttr;
      if (valueAttr != null) this._value = null;
    }
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || '';
    const describedBy = [
      this.$('.hint').textContent ? this.$('.hint').id : '',
      this.$('.error').textContent ? this.$('.error').id : '',
    ].filter(Boolean).join(' ');
    if (describedBy) this._trigger.setAttribute('aria-describedby', describedBy);
    else this._trigger.removeAttribute('aria-describedby');
    this._trigger.setAttribute('aria-invalid', String(Boolean(this.getAttribute('error'))));
    this._trigger.disabled = this._blocked();
    if (this._blocked()) this._close();
    else this._syncExpanded();
    this._paintTrigger();
    if (this.open) this._paintPanel();
    this._publish();
  }

  _resetToAttribute() {
    this._value = null;
    this._paintTrigger();
    this._publish();
  }

  focus(options) { this._trigger?.focus(options); }
  blur() { this._trigger?.blur(); }
}

define('aet-cascader', AetCascader);
