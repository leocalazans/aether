/**
 * <aet-input label="Nome" name="nome" type="text" placeholder="..."
 *            hint="..." error="..." required disabled value="...">
 * </aet-input>
 *
 * Controle form-associated: participa de <form>/FormData pelo `name`.
 * Eventos `input`/`change` nativos atravessam o shadow (composed) e chegam
 * ao host já com `host.value` sincronizado.
 */
import { AetFormElement, define, esc, glassSurface, nextId } from '../base.js';

export const fieldStyles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  label {
    font-size: var(--aet-size-sm);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    color: var(--aet-color-text);
  }
  label .req { color: var(--aet-color-danger); }
  .control {
    width: 100%;
    min-height: var(--aet-control-height-md);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-inset);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  .control::placeholder { color: var(--aet-color-text-muted); }
  .control:hover:not(:disabled) {
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity',
      '--aet-effect-highlight-hover-opacity')}
    border-color: var(--aet-color-accent);
  }
  .control:focus {
    outline: var(--aet-border-focus-width) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset);
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-focus), var(--aet-shadow-inset);
  }
  .control:disabled {
    background: var(--aet-color-disabled-bg);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--aet-color-disabled-text);
    cursor: not-allowed; opacity: var(--aet-opacity-disabled);
  }
  :host([error]) .control { border-color: var(--aet-color-danger); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error {
    font-size: var(--aet-size-sm); color: var(--aet-color-danger);
    font-weight: var(--aet-weight-medium);
  }
  .hint:empty, .error:empty, label:empty { display: none; }
  @media (forced-colors: active) {
    .control { border-color: CanvasText; }
    .control:disabled { color: GrayText; border-color: GrayText; }
  }
`;

/** Monta label + controle + hint/error e devolve as referências. */
export function fieldTemplate(host, controlHtml) {
  const id = nextId('aet-field');
  host._fieldId = id;
  return `
    <div class="field">
      <label part="label" for="${id}"></label>
      ${controlHtml.replace('__ID__', id)}
      <span class="hint" id="${id}-hint"></span>
      <span class="error" id="${id}-error" role="alert"></span>
    </div>`;
}

/** Sincroniza label/hint/error/aria-describedby de um campo. */
export function syncField(host, control) {
  const label = host.$('label');
  const hint = host.$('.hint');
  const error = host.$('.error');
  const labelText = host.getAttribute('label') || '';
  label.innerHTML = labelText
    ? `${esc(labelText)}${host.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}`
    : '';
  hint.textContent = host.getAttribute('hint') || '';
  error.textContent = host.getAttribute('error') || '';
  const describedBy = [
    hint.textContent ? hint.id : '',
    error.textContent ? error.id : '',
  ].filter(Boolean).join(' ');
  if (describedBy) control.setAttribute('aria-describedby', describedBy);
  else control.removeAttribute('aria-describedby');
  control.setAttribute('aria-invalid', String(Boolean(error.textContent)));
  if (!labelText && host.getAttribute('aria-label')) {
    control.setAttribute('aria-label', host.getAttribute('aria-label'));
  }
}

const ATTRS = ['label', 'hint', 'error', 'disabled', 'required', 'placeholder',
  'name', 'value', 'type', 'autocomplete', 'readonly', 'min', 'max', 'step',
  'pattern', 'maxlength', 'minlength', 'inputmode'];

export class AetInput extends AetFormElement {
  static observedAttributes = ATTRS;

  constructor() { super(fieldStyles); this._value = null; }

  get value() { return this._input?.value ?? this._value ?? this.getAttribute('value') ?? ''; }
  set value(value) {
    this._value = String(value ?? '');
    if (this._input) this._input.value = this._value;
    this._setFormValue(this._value);
  }

  get type() { return this.getAttribute('type') || 'text'; }
  set type(value) { this.setAttribute('type', value); }

  render() {
    this._appendHtml(fieldTemplate(this, '<input class="control" part="input" id="__ID__">'));
    this._input = this.$('input');
    const onEvent = () => {
      this._value = this._input.value;
      this._setFormValue(this._value);
      this._mirrorValidity(this._input);
    };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', onEvent);
  }

  sync() {
    if (!this._input) return;
    const input = this._input;
    input.type = this.type;
    for (const attr of ['placeholder', 'autocomplete', 'min', 'max', 'step',
      'pattern', 'maxlength', 'minlength', 'inputmode']) {
      const value = this.getAttribute(attr);
      if (value == null) input.removeAttribute(attr);
      else input.setAttribute(attr, value);
    }
    input.name = this.name;
    input.required = this.required;
    input.readOnly = this.hasAttribute('readonly');
    input.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && input.value !== this._value) input.value = this._value;
    syncField(this, input);
    this._setFormValue(this.value);
    this._mirrorValidity(input);
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
  checkValidity() { return this._input?.checkValidity() ?? true; }
  reportValidity() { return this._input?.reportValidity() ?? true; }
}

define('aet-input', AetInput);
