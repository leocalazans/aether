/**
 * <aet-textarea label="Observações" name="obs" rows="4" placeholder="..."
 *               hint="..." error="..." required disabled value="...">
 * </aet-textarea>
 * Form-associated; eventos input/change nativos (composed) no host.
 */
import { AetFormElement, define } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

const styles = `${fieldStyles}
  textarea.control { resize: vertical; min-height: calc(var(--aet-control-height-md) * 2); }
`;

export class AetTextarea extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'placeholder', 'name', 'value', 'rows', 'maxlength', 'readonly', 'autocomplete'];

  constructor() { super(styles); this._value = null; }

  get value() { return this._ta?.value ?? this._value ?? this.getAttribute('value') ?? ''; }
  set value(value) {
    this._value = String(value ?? '');
    if (this._ta) this._ta.value = this._value;
    this._setFormValue(this._value);
  }

  render() {
    this._appendHtml(fieldTemplate(this, '<textarea class="control" part="textarea" id="__ID__"></textarea>'));
    this._ta = this.$('textarea');
    const onEvent = () => {
      this._value = this._ta.value;
      this._setFormValue(this._value);
      this._mirrorValidity(this._ta);
    };
    this._ta.addEventListener('input', onEvent);
    this._ta.addEventListener('change', onEvent);
  }

  sync() {
    if (!this._ta) return;
    const ta = this._ta;
    ta.rows = Number(this.getAttribute('rows')) || 4;
    for (const attr of ['placeholder', 'maxlength', 'autocomplete']) {
      const value = this.getAttribute(attr);
      if (value == null) ta.removeAttribute(attr);
      else ta.setAttribute(attr, value);
    }
    ta.name = this.name;
    ta.required = this.required;
    ta.readOnly = this.hasAttribute('readonly');
    ta.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && ta.value !== this._value) ta.value = this._value;
    syncField(this, ta);
    this._setFormValue(this.value);
    this._mirrorValidity(ta);
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._ta?.focus(options); }
  blur() { this._ta?.blur(); }
  checkValidity() { return this._ta?.checkValidity() ?? true; }
  reportValidity() { return this._ta?.reportValidity() ?? true; }
}

define('aet-textarea', AetTextarea);
