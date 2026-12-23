/**
 * <aet-calendar label="Data da revisão" name="data" value="2026-12-23"
 *               min="2026-12-01" max="2027-01-31" locale="pt-BR"
 *               first-day="1" disabled required></aet-calendar>
 * Calendário mensal APG (role=grid): ←/→ dia, ↑/↓ semana, Home/End início/
 * fim da semana, PgUp/PgDn mês (Shift = ano). value em ISO "YYYY-MM-DD";
 * form-associated. Emite `aet-change` { value } + input/change nativos.
 * Mês/ano e dias da semana via Intl no `locale` (padrão: lang do documento).
 */
import { AetFormElement, define, esc } from '../base.js';

const styles = /* css */ `
  :host { display: block; max-width: 22rem; }
  .calendar {
    padding: var(--aet-space-3);
    background: var(--aet-color-surface-raised);
    background: color-mix(in srgb,
      var(--aet-color-surface-raised) calc(var(--aet-effect-surface-raised-opacity, 1) * 100%),
      transparent);
    -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    backdrop-filter: blur(var(--aet-effect-blur, 0px)) saturate(var(--aet-effect-saturate, 1));
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-sm);
  }
  .head { display: flex; align-items: center; gap: var(--aet-space-2); margin-bottom: var(--aet-space-2); }
  .title {
    flex: 1; text-align: center; font-family: var(--aet-font-display);
    font-weight: var(--aet-weight-semibold); text-transform: capitalize;
  }
  .nav-btn {
    flex: none; width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    display: inline-flex; align-items: center; justify-content: center;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-pill);
    background: transparent; color: var(--aet-color-text); cursor: pointer;
  }
  .nav-btn:hover:not(:disabled) { border-color: var(--aet-color-accent); color: var(--aet-color-accent); }
  .nav-btn:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  table { width: 100%; border-collapse: collapse; }
  th {
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
    color: var(--aet-color-text-muted); text-transform: uppercase;
    letter-spacing: var(--aet-tracking-wide); padding: var(--aet-space-1) 0;
  }
  td { padding: 1px; text-align: center; }
  .day {
    width: 2.5rem; height: 2.5rem; padding: 0;
    border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-pill);
    background: transparent; color: var(--aet-color-text);
    font: inherit; font-size: var(--aet-size-sm); cursor: pointer;
    font-variant-numeric: tabular-nums;
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out),
      border-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .day:hover:not(:disabled) { background: var(--aet-color-accent-soft); }
  .day.outside { color: var(--aet-color-text-muted); opacity: 0.55; }
  .day.today { border-color: var(--aet-color-accent); font-weight: var(--aet-weight-bold); }
  .day[aria-selected="true"] {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    font-weight: var(--aet-weight-bold);
  }
  .day:disabled { cursor: not-allowed; color: var(--aet-color-disabled-text); opacity: var(--aet-opacity-disabled); }
  @media (forced-colors: active) {
    .calendar, .nav-btn { border-color: CanvasText; }
    .day[aria-selected="true"] { background: Highlight; color: HighlightText; }
    .day.today { border-color: Highlight; }
  }
`;

const pad = (n) => String(n).padStart(2, '0');
export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export function parseISODate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export class AetCalendar extends AetFormElement {
  static observedAttributes = ['label', 'name', 'value', 'min', 'max', 'locale',
    'first-day', 'disabled', 'required', 'previous-label', 'next-label'];

  constructor() {
    super(styles);
    this._value = null;
    this._view = null; // Date no mês exibido
    this._focusDate = null;
  }

  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    const date = parseISODate(this._value);
    if (date) { this._view = date; this._focusDate = date; }
    this._paint();
    this._publish();
  }
  get locale() {
    return this.getAttribute('locale')
      || document.documentElement.lang || 'en';
  }
  get firstDay() {
    const n = Number(this.getAttribute('first-day'));
    return Number.isInteger(n) && n >= 0 && n <= 6 ? n : 0;
  }

  render() {
    this._appendHtml(`
      <div class="calendar" part="calendar">
        <div class="head">
          <button class="nav-btn prev" part="previous" type="button">
            <span aria-hidden="true">‹</span>
          </button>
          <div class="title" part="title" aria-live="polite"></div>
          <button class="nav-btn next" part="next" type="button">
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <table part="grid" role="grid"></table>
      </div>`);
    this._table = this.$('table');
    this.$('.prev').addEventListener('click', () => this._shiftMonth(-1));
    this.$('.next').addEventListener('click', () => this._shiftMonth(1));
    this._table.addEventListener('click', (event) => {
      const day = event.target.closest?.('.day');
      if (day && !day.disabled) this._select(day.dataset.date, { focus: true });
    });
    this._table.addEventListener('keydown', (event) => this._onKeydown(event));
    const initial = parseISODate(this.value) || new Date();
    this._view = initial;
    this._focusDate = parseISODate(this.value) || initial;
    this._paint();
  }

  _inRange(iso) {
    const min = this.getAttribute('min');
    const max = this.getAttribute('max');
    if (min && iso < min) return false;
    if (max && iso > max) return false;
    return true;
  }

  _shiftMonth(delta) {
    const view = this._view || new Date();
    this._view = new Date(view.getFullYear(), view.getMonth() + delta, 1);
    this._focusDate = new Date(this._view);
    this._paint();
  }

  _paint() {
    if (!this._table) return;
    const view = this._view || new Date();
    const year = view.getFullYear();
    const month = view.getMonth();
    const locale = this.locale;
    this.$('.title').textContent = new Intl.DateTimeFormat(locale, {
      month: 'long', year: 'numeric',
    }).format(view);
    this.$('.prev').setAttribute('aria-label',
      this.getAttribute('previous-label') || 'Previous month');
    this.$('.next').setAttribute('aria-label',
      this.getAttribute('next-label') || 'Next month');
    const blocked = this.disabled || Boolean(this._formDisabled);
    this.$('.prev').disabled = blocked;
    this.$('.next').disabled = blocked;
    const label = this.getAttribute('label');
    if (label) this._table.setAttribute('aria-label', label);
    else this._table.removeAttribute('aria-label');

    const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const fullFmt = new Intl.DateTimeFormat(locale, {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    const first = new Date(year, month, 1);
    const offset = (first.getDay() - this.firstDay + 7) % 7;
    const start = new Date(year, month, 1 - offset);
    const todayISO = toISODate(new Date());
    const focusISO = toISODate(this._focusDate || view);

    let html = '<thead><tr>';
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      html += `<th scope="col" abbr="${esc(fullFmt.format(d).split(',')[0])}">${
        esc(weekdayFmt.format(d).replace('.', ''))}</th>`;
    }
    html += '</tr></thead><tbody>';
    for (let week = 0; week < 6; week += 1) {
      html += '<tr>';
      for (let dow = 0; dow < 7; dow += 1) {
        const date = new Date(start.getFullYear(), start.getMonth(),
          start.getDate() + week * 7 + dow);
        const iso = toISODate(date);
        const outside = date.getMonth() !== month;
        const selected = iso === this.value;
        const dayDisabled = blocked || !this._inRange(iso);
        html += `<td role="gridcell" aria-selected="${String(selected)}">
          <button class="day${outside ? ' outside' : ''}${iso === todayISO ? ' today' : ''}"
            part="day" type="button" data-date="${iso}"
            aria-label="${esc(fullFmt.format(date))}"
            ${iso === todayISO ? 'aria-current="date"' : ''}
            tabindex="${iso === focusISO && !dayDisabled ? '0' : '-1'}"
            ${dayDisabled ? 'disabled' : ''}>${date.getDate()}</button>
        </td>`;
      }
      html += '</tr>';
    }
    html += '</tbody>';
    this._table.innerHTML = html;
  }

  _select(iso, { focus = false } = {}) {
    if (this.disabled || this._formDisabled || !this._inRange(iso)) return;
    const changed = iso !== this.value;
    this.value = iso;
    if (focus) this._focusDay(iso);
    if (changed) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      this._emit('aet-change', { value: iso });
    }
  }

  _focusDay(iso) {
    this._table.querySelector(`[data-date="${iso}"]`)?.focus();
  }

  _onKeydown(event) {
    const day = event.target.closest?.('.day');
    if (!day) return;
    const current = parseISODate(day.dataset.date);
    if (!current) return;
    let next = null;
    const addDays = (n) => new Date(current.getFullYear(), current.getMonth(), current.getDate() + n);
    switch (event.key) {
      case 'ArrowLeft': next = addDays(-1); break;
      case 'ArrowRight': next = addDays(1); break;
      case 'ArrowUp': next = addDays(-7); break;
      case 'ArrowDown': next = addDays(7); break;
      case 'Home': next = addDays(-((current.getDay() - this.firstDay + 7) % 7)); break;
      case 'End': next = addDays(6 - ((current.getDay() - this.firstDay + 7) % 7)); break;
      case 'PageUp':
        next = new Date(current.getFullYear() - (event.shiftKey ? 1 : 0),
          current.getMonth() - (event.shiftKey ? 0 : 1), current.getDate());
        break;
      case 'PageDown':
        next = new Date(current.getFullYear() + (event.shiftKey ? 1 : 0),
          current.getMonth() + (event.shiftKey ? 0 : 1), current.getDate());
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this._select(day.dataset.date, { focus: true });
        return;
      default:
        return;
    }
    event.preventDefault();
    const iso = toISODate(next);
    // Não navega para fora de min/max.
    const min = this.getAttribute('min');
    const max = this.getAttribute('max');
    const clamped = min && iso < min ? min : max && iso > max ? max : iso;
    const target = parseISODate(clamped);
    this._view = target;
    this._focusDate = target;
    this._paint();
    this._focusDay(clamped);
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._internals?.setValidity) {
      try {
        if (this.required && this.value === '') {
          this._internals.setValidity({ valueMissing: true },
            'Please select a date.', this._table?.querySelector('.day'));
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._table) return;
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) {
      this._value = attrValue;
      const date = parseISODate(attrValue);
      if (date) { this._view = date; this._focusDate = date; }
    }
    this._paint();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) {
    const target = this._table?.querySelector('.day[tabindex="0"]')
      || this._table?.querySelector('.day:not(:disabled)');
    target?.focus(options);
  }
}

define('aet-calendar', AetCalendar);
