/**
 * <aet-time-picker label="Horário" name="hora" value="09:30" min="08:00"
 *                  max="18:00" step="900" hint="..." error="..." required>
 * </aet-time-picker>
 * Seletor de hora form-associated sobre <input type=time> nativo — teclado,
 * validação e UI do sistema de graça, vestido com os tokens do AETHER.
 * value em "HH:MM" (24h, como o nativo). input/change nativos no host.
 */
import { AetFormElement, define } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

export class AetTimePicker extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'min', 'max', 'step', 'readonly'];
  constructor() { super(fieldStyles); this._value = null; }

  get value() { return this._input?.value ?? this._value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    if (this._input) this._input.value = this._value;
    this._publish();
  }

  render() {
    this._appendHtml(fieldTemplate(this,
      '<input class="control" part="input" id="__ID__" type="time">'));
    this._input = this.$('input');
    const onEvent = () => { this._value = this._input.value; this._publish(); };
    this._input.addEventListener('input', onEvent);
    this._input.addEventListener('change', onEvent);
  }

  _publish() {
    this._setFormValue(this.value === '' ? null : this.value);
    if (this._input) this._mirrorValidity(this._input);
  }

  sync() {
    if (!this._input) return;
    const input = this._input;
    for (const attr of ['min', 'max', 'step']) {
      const v = this.getAttribute(attr);
      if (v == null) input.removeAttribute(attr); else input.setAttribute(attr, v);
    }
    input.name = this.name;
    input.required = this.required;
    input.readOnly = this.hasAttribute('readonly');
    input.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) this._value = attrValue;
    if (this._value != null && input.value !== this._value) input.value = this._value;
    syncField(this, input);
    this._publish();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._input?.focus(options); }
  blur() { this._input?.blur(); }
  showPicker() { try { this._input?.showPicker?.(); } catch { this._input?.focus(); } }
}

define('aet-time-picker', AetTimePicker);
