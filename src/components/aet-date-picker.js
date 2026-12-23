/**
 * <aet-date-picker label="Data" name="data" value="2026-12-23" min="..."
 *                  max="..." locale="pt-BR" hint="..." error="..." required>
 * </aet-date-picker>
 * Campo de data form-associated: input de texto (aceita ISO ou formato
 * local DD/MM/AAAA conforme locale) + botão que abre o aet-calendar em
 * painel. Esc fecha e devolve o foco; selecionar fecha e emite
 * `aet-change` { value } (ISO) + input/change nativos.
 */
import { AetFormElement, define, nextId } from '../base.js';
import { fieldStyles, syncField } from './aet-input.js';
import { parseISODate, toISODate } from './aet-calendar.js';

const styles = /* css */ `
  ${fieldStyles}
  .wrap { position: relative; display: flex; gap: var(--aet-space-1); }
  .wrap .control { flex: 1; min-width: 0; }
  .toggle {
    flex: none; width: var(--aet-control-height-md);
    display: inline-flex; align-items: center; justify-content: center;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    cursor: pointer; font-size: var(--aet-size-md); line-height: 1;
  }
  .toggle:hover:not(:disabled) { border-color: var(--aet-color-accent); color: var(--aet-color-accent); }
  .toggle:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .panel {
    position: absolute; z-index: var(--aet-z-dropdown);
    top: calc(100% + var(--aet-space-1)); inset-inline-start: 0;
  }
  .panel[hidden] { display: none; }
  @media (forced-colors: active) { .toggle { border-color: ButtonText; } }
`;

export class AetDatePicker extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'min', 'max', 'locale', 'placeholder', 'open-label', 'open'];

  constructor() {
    super(styles);
    this._value = null;
    this._onDocPointer = (event) => {
      if (!event.composedPath?.().includes(this)) this._close();
    };
  }

  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    if (this._input) this._input.value = this._format(this._value);
    if (this._calendar) this._calendar.value = this._value;
    this._publish();
  }
  get locale() {
    return this.getAttribute('locale') || document.documentElement.lang || 'en';
  }
  get open() { return this.hasAttribute('open'); }

  _format(iso) {
    const date = parseISODate(iso);
    if (!date) return iso || '';
    return new Intl.DateTimeFormat(this.locale, {
      day: '2-digit', month: '2-digit', year: 'numeric',
    }).format(date);
  }

  _parse(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return '';
    if (parseISODate(trimmed)) return trimmed;
    const parts = trimmed.split(/[/.\-]/).map((p) => Number(p));
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      // pt-BR e a maioria dos locales: DD/MM/AAAA; en: MM/DD/YYYY.
      const [a, b, year] = parts;
      const [day, month] = this.locale.toLowerCase().startsWith('en') ? [b, a] : [a, b];
      const date = new Date(year, month - 1, day);
      if (date.getDate() === day && date.getMonth() === month - 1) return toISODate(date);
    }
    return null;
  }

  render() {
    const id = nextId('aet-date-picker');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <label part="label" for="${id}"></label>
        <div class="wrap">
          <input class="control" part="input" id="${id}" type="text"
            inputmode="numeric" autocomplete="off" aria-haspopup="dialog"
            aria-expanded="false">
          <button class="toggle" part="toggle" type="button" aria-haspopup="dialog"
            aria-expanded="false"><span aria-hidden="true">▦</span></button>
          <div class="panel" part="panel" role="dialog" hidden></div>
        </div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._input = this.$('input');
    this._toggle = this.$('.toggle');
    this._panel = this.$('.panel');
    this._calendar = document.createElement('aet-calendar');
    this._panel.append(this._calendar);
    this._toggle.addEventListener('click', () => {
      if (this.open) this._close();
      else this._open({ focusCalendar: true });
    });
    this._input.addEventListener('change', () => {
      const parsed = this._parse(this._input.value);
      if (parsed === null) {
        this._input.value = this._format(this.value);
        this._input.setAttribute('aria-invalid', 'true');
        return;
      }
      this._commit(parsed);
    });
    this._input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' && !this.open) {
        event.preventDefault();
        this._open({ focusCalendar: true });
      } else if (event.key === 'Escape' && this.open) {
        event.preventDefault();
        this._close();
      }
    });
    this._calendar.addEventListener('aet-change', (event) => {
      event.stopPropagation();
      this._commit(event.detail.value);
      this._close();
      this._input.focus();
    });
    this._panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this._close();
        this._toggle.focus();
      }
    });
    document.addEventListener('pointerdown', this._onDocPointer);
    if (this.value) this._input.value = this._format(this.value);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  _commit(iso) {
    const changed = iso !== this.value;
    this.value = iso;
    if (changed) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      this._emit('aet-change', { value: iso });
    }
  }

  _open({ focusCalendar = false } = {}) {
    if (this.disabled || this._formDisabled) return;
    this.setAttribute('open', '');
    this._syncPanel();
    if (focusCalendar) this._calendar.focus();
  }

  _close() {
    if (this.open) this.removeAttribute('open');
    this._syncPanel();
  }

  _syncPanel() {
    if (!this._panel) return;
    const open = this.open && !this.disabled;
    this._panel.hidden = !open;
    this._toggle.setAttribute('aria-expanded', String(open));
    this._input.setAttribute('aria-expanded', String(open));
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._internals?.setValidity) {
      try {
        const min = this.getAttribute('min');
        const max = this.getAttribute('max');
        if (this.required && this.value === '') {
          this._internals.setValidity({ valueMissing: true },
            'Please select a date.', this._input);
        } else if ((min && this.value && this.value < min)
          || (max && this.value && this.value > max)) {
          this._internals.setValidity({ rangeUnderflow: Boolean(min && this.value < min),
            rangeOverflow: Boolean(max && this.value > max) },
            'Date out of range.', this._input);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._input) return;
    this._input.name = this.name;
    this._input.required = this.required;
    this._input.disabled = this.disabled || Boolean(this._formDisabled);
    this._toggle.disabled = this.disabled || Boolean(this._formDisabled);
    this._toggle.setAttribute('aria-label',
      this.getAttribute('open-label') || 'Open calendar');
    const placeholder = this.getAttribute('placeholder') || this._format('2026-12-31');
    this._input.setAttribute('placeholder', placeholder);
    for (const attr of ['min', 'max', 'locale']) {
      const v = this.getAttribute(attr);
      if (v == null) this._calendar.removeAttribute(attr);
      else this._calendar.setAttribute(attr, v);
    }
    const label = this.getAttribute('label');
    if (label) {
      this._calendar.setAttribute('label', label);
      this._panel.setAttribute('aria-label', label);
    }
    if (this._calendar.value !== this.value) this._calendar.value = this.value;
    syncField(this, this._input);
    if (this.disabled) this._close();
    else this._syncPanel();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
  showPicker() { this._open({ focusCalendar: true }); }
}

define('aet-date-picker', AetDatePicker);
