/**
 * <aet-rating label="Avaliação" name="nota" value="4" max="5"
 *             readonly disabled required></aet-rating>
 * Avaliação por estrelas: role=radiogroup com radios (roving tabindex,
 * ←/→/↑/↓, Home/End — padrão APG). Form-associated; emite `aet-change`
 * { value } além de input/change nativos. `readonly` mostra sem interagir.
 * value-label="{value} of {max}" personaliza o texto acessível.
 */
import { AetFormElement, define, esc, nextId } from '../base.js';

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';

const styles = /* css */ `
  :host { display: inline-block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .stars { display: inline-flex; gap: var(--aet-space-1); }
  .star {
    display: inline-flex; padding: var(--aet-space-1);
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; cursor: pointer; line-height: 0;
    color: var(--aet-color-border-strong);
    transition: color var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .star svg { width: 1.75rem; height: 1.75rem; fill: currentColor; }
  :host([size="sm"]) .star svg { width: 1.25rem; height: 1.25rem; }
  :host([size="lg"]) .star svg { width: 2.5rem; height: 2.5rem; }
  .star.filled { color: var(--aet-color-warning); }
  .star:hover:not(:disabled) { transform: scale(1.15); }
  .star:disabled { cursor: default; }
  :host([disabled]) .stars { opacity: var(--aet-opacity-disabled); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  @media (forced-colors: active) {
    .star { color: CanvasText; }
    .star.filled { color: Highlight; }
  }
`;

export class AetRating extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'max', 'readonly', 'size', 'value-label'];

  constructor() { super(styles); this._value = null; }

  get max() {
    const n = Number(this.getAttribute('max'));
    return Number.isInteger(n) && n > 0 ? n : 5;
  }
  get value() {
    const raw = this._value ?? this.getAttribute('value') ?? '0';
    const n = Number(raw);
    return Number.isFinite(n) ? Math.min(this.max, Math.max(0, n)) : 0;
  }
  set value(v) {
    this._value = String(v ?? 0);
    this._paint();
    this._publish();
  }
  get readonly() { return this.hasAttribute('readonly'); }

  render() {
    const id = nextId('aet-rating');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="stars" part="stars" role="radiogroup" aria-labelledby="${id}-label"></div>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._group = this.$('.stars');
    this._group.addEventListener('click', (event) => {
      const star = event.target.closest?.('.star');
      if (star && !star.disabled) this._select(Number(star.dataset.value), { focus: true });
    });
    this._group.addEventListener('keydown', (event) => this._onKeydown(event));
    this._group.addEventListener('mouseover', (event) => {
      const star = event.target.closest?.('.star');
      if (star && !star.disabled) this._paint(Number(star.dataset.value));
    });
    this._group.addEventListener('mouseleave', () => this._paint());
    this._build();
  }

  _build() {
    const template = this.getAttribute('value-label') || '{value} of {max}';
    this._group.innerHTML = Array.from({ length: this.max }, (_, i) => {
      const v = i + 1;
      const text = template.replace('{value}', String(v)).replace('{max}', String(this.max));
      return `<button class="star" part="star" type="button" role="radio"
        data-value="${v}" aria-checked="false" aria-label="${esc(text)}"
        tabindex="-1">${STAR}</button>`;
    }).join('');
    this._stars = [...this._group.querySelectorAll('.star')];
    this._paint();
  }

  _paint(preview) {
    if (!this._stars) return;
    const shown = preview ?? this.value;
    const blocked = this.disabled || Boolean(this._formDisabled) || this.readonly;
    this._stars.forEach((star, i) => {
      const v = i + 1;
      star.classList.toggle('filled', v <= shown);
      star.setAttribute('aria-checked', String(v === this.value));
      star.disabled = blocked;
      // Roving: foco no valor atual (ou na primeira estrela se value=0).
      star.tabIndex = blocked ? -1 : (v === Math.max(1, this.value) ? 0 : -1);
    });
  }

  _select(value, { focus = false } = {}) {
    if (this.disabled || this._formDisabled || this.readonly) return;
    this.value = value;
    if (focus) this._stars[value - 1]?.focus();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    this._emit('aet-change', { value: this.value });
  }

  _onKeydown(event) {
    const keys = ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = this.value;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next += 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next -= 1;
    else if (event.key === 'Home') next = 1;
    else if (event.key === 'End') next = this.max;
    next = Math.min(this.max, Math.max(1, next));
    this._select(next, { focus: true });
  }

  _publish() {
    this._setFormValue(this.value > 0 ? String(this.value) : null);
    if (this._internals?.setValidity) {
      try {
        if (this.required && this.value === 0) {
          this._internals.setValidity({ valueMissing: true },
            'Please select a rating.', this._stars?.[0]);
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._group) return;
    if (this._stars?.length !== this.max) this._build();
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    if (!label) this._group.setAttribute('aria-label',
      this.getAttribute('aria-label') || 'Rating');
    else this._group.removeAttribute('aria-label');
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || '';
    const describedBy = [
      this.$('.hint').textContent ? this.$('.hint').id : '',
      this.$('.error').textContent ? this.$('.error').id : '',
    ].filter(Boolean).join(' ');
    if (describedBy) this._group.setAttribute('aria-describedby', describedBy);
    else this._group.removeAttribute('aria-describedby');
    this._group.setAttribute('aria-invalid', String(Boolean(this.getAttribute('error'))));
    this._group.setAttribute('aria-readonly', String(this.readonly));
    this._paint();
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? 0; }
  focus(options) { this._stars?.[Math.max(0, this.value - 1)]?.focus(options); }
}

define('aet-rating', AetRating);
