/**
 * <aet-form-field label="Nome" hint="Como aparece na nota"
 *                 error="Campo obrigatório" required>
 *   <input name="nome">
 * </aet-form-field>
 *
 * Wrapper padronizado de label + hint + erro para um controle slotted
 * (nativo ou aet-* sem label/hint/error próprios — quem padroniza é o
 * wrapper). Associa ao controle, quando possível:
 * - nativo (input/select/textarea): `for`/id (gera id se faltar),
 *   aria-invalid, aria-required e aria-description com hint+erro
 *   (ids dentro do shadow não são referenciáveis de fora, por isso a
 *   descrição vai como texto, mesclada com a que o controle já tiver);
 * - custom element: aria-label (se ele não tiver), aria-invalid,
 *   aria-description e `required` refletido.
 * `disabled` no wrapper desabilita o controle. Slots nomeados
 * `label`/`hint`/`error` substituem o texto dos atributos.
 * Não emite eventos próprios: input/change do controle atravessam.
 */
import { AetElement, define, esc, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label {
    font-size: var(--aet-size-sm);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    color: var(--aet-color-text);
    cursor: pointer;
  }
  .label .req { color: var(--aet-color-danger); }
  .label[hidden], .hint[hidden], .error[hidden] { display: none; }
  :host([error]) .label,
  :host([data-has-error]) .label { color: var(--aet-color-danger); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error {
    font-size: var(--aet-size-sm); color: var(--aet-color-danger);
    font-weight: var(--aet-weight-medium);
  }
  :host([disabled]) .label,
  :host([disabled]) .hint { color: var(--aet-color-disabled-text); }
  :host([disabled]) .label { cursor: default; }
  @media (forced-colors: active) {
    .label .req, .error { color: CanvasText; }
  }
`;

const NATIVE = ['INPUT', 'SELECT', 'TEXTAREA'];

export class AetFormField extends AetElement {
  static observedAttributes = ['label', 'hint', 'error', 'required',
    'disabled', 'for'];

  constructor() {
    super(styles);
    this._control = null;
    this._original = null;
  }

  get label() { return this.getAttribute('label') || ''; }
  set label(value) { this.setAttribute('label', value); }
  get hint() { return this.getAttribute('hint') || ''; }
  set hint(value) { this.setAttribute('hint', value); }
  get error() { return this.getAttribute('error') || ''; }
  set error(value) { this.setAttribute('error', value); }
  get required() { return this.hasAttribute('required'); }
  set required(value) { this.toggleAttribute('required', Boolean(value)); }

  render() {
    this._appendHtml(`
      <div class="field">
        <label class="label" part="label"><slot name="label"></slot><span class="req" aria-hidden="true" hidden> *</span></label>
        <slot></slot>
        <span class="hint" part="hint"><slot name="hint"></slot></span>
        <span class="error" part="error" role="alert"><slot name="error"></slot></span>
      </div>`);
    this._labelEl = this.$('.label');
    this._hintEl = this.$('.hint');
    this._errorEl = this.$('.error');
    this._slot = this.shadowRoot.querySelector('slot:not([name])');
    this._slot.addEventListener('slotchange', () => this.sync());
    for (const name of ['label', 'hint', 'error']) {
      this.$(`slot[name="${name}"]`)
        .addEventListener('slotchange', () => this.sync());
    }
    this._labelEl.addEventListener('click', (event) => {
      // Controle customizado não recebe foco pelo `for`: foca na mão.
      if (this._control && !NATIVE.includes(this._control.tagName)) {
        event.preventDefault();
        this._control.focus?.();
      }
    });
  }

  /** Primeiro controle slotted (ou o elemento do atributo `for`). */
  _findControl() {
    const forId = this.getAttribute('for');
    if (forId) {
      const byId = document.getElementById(forId)
        || [...this.querySelectorAll('[id]')].find((el) => el.id === forId);
      if (byId) return byId;
    }
    const assigned = this._slot?.assignedElements() ?? [];
    for (const el of assigned) {
      if (NATIVE.includes(el.tagName) || el.tagName.includes('-')) return el;
      const inner = el.querySelector?.('input, select, textarea');
      if (inner) return inner;
    }
    return assigned[0] || null;
  }

  _slotText(name) {
    const slot = this.$(`slot[name="${name}"]`);
    return slot?.assignedNodes().map((n) => n.textContent).join('').trim() || '';
  }

  sync() {
    if (!this._labelEl) return;
    const label = this._slotText('label') || this.label;
    const hint = this._slotText('hint') || this.hint;
    const error = this._slotText('error') || this.error;

    // Texto dos atributos entra como fallback do slot (some se houver slot).
    this._setFallback('label', this._slotText('label') ? '' : esc(label));
    this._setFallback('hint', this._slotText('hint') ? '' : esc(hint));
    this._setFallback('error', this._slotText('error') ? '' : esc(error));
    this._labelEl.hidden = !label;
    this.$('.label .req').hidden = !this.required;
    this._hintEl.hidden = !hint;
    this._errorEl.hidden = !error;
    this.toggleAttribute('data-has-error', Boolean(error) && !this.hasAttribute('error'));

    const control = this._findControl();
    if (control !== this._control) {
      this._restore();
      this._control = control;
      this._original = control ? {
        id: control.id || '',
        ariaLabel: control.getAttribute('aria-label'),
        ariaDescription: control.getAttribute('aria-description'),
        ariaInvalid: control.getAttribute('aria-invalid'),
        required: control.hasAttribute('required'),
        disabled: control.hasAttribute('disabled'),
      } : null;
    }
    if (!control) { this._labelEl.removeAttribute('for'); return; }

    const native = NATIVE.includes(control.tagName);
    if (native) {
      if (!control.id) control.id = nextId('aet-control');
      this._labelEl.setAttribute('for', control.id);
    } else {
      this._labelEl.removeAttribute('for');
      if (label && !this._original.ariaLabel) {
        control.setAttribute('aria-label', label);
      }
    }

    const description = [this._original.ariaDescription, hint, error]
      .filter(Boolean).join('. ');
    if (description) control.setAttribute('aria-description', description);
    else control.removeAttribute('aria-description');

    if (error) control.setAttribute('aria-invalid', 'true');
    else if (this._original.ariaInvalid) {
      control.setAttribute('aria-invalid', this._original.ariaInvalid);
    } else control.removeAttribute('aria-invalid');

    if (this.required) {
      control.setAttribute('aria-required', 'true');
      control.setAttribute('required', '');
    } else {
      control.removeAttribute('aria-required');
      if (!this._original.required) control.removeAttribute('required');
    }

    if (this.disabled) control.setAttribute('disabled', '');
    else if (!this._original.disabled) control.removeAttribute('disabled');
  }

  _setFallback(name, html) {
    const slot = this.$(`slot[name="${name}"]`);
    if (slot && slot.innerHTML !== html) slot.innerHTML = html;
  }

  /** Desfaz a associação no controle anterior (troca de slot). */
  _restore() {
    const control = this._control;
    const original = this._original;
    if (!control || !original) return;
    const restore = (attr, value) => {
      if (value == null) control.removeAttribute(attr);
      else control.setAttribute(attr, value);
    };
    restore('aria-label', original.ariaLabel);
    restore('aria-description', original.ariaDescription);
    restore('aria-invalid', original.ariaInvalid);
    control.removeAttribute('aria-required');
    if (!original.required) control.removeAttribute('required');
    if (!original.disabled) control.removeAttribute('disabled');
  }

  disconnectedCallback() { this._restore(); }
}

define('aet-form-field', AetFormField);
