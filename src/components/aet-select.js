/**
 * <aet-select label="Estado" name="uf" required>
 *   <option value="">Selecione…</option>
 *   <option value="SP">São Paulo</option>
 *   <optgroup label="Sul"><option value="PR">Paraná</option></optgroup>
 * </aet-select>
 *
 * Opções: filhos <option>/<optgroup> do light DOM são LIDOS (clonados para o
 * <select> interno) no connect e sempre que mudam (MutationObserver). Os
 * filhos originais não são renderizados (não há slot) — são só a fonte de
 * dados, igual ao <select> nativo. `value` pode vir de atributo, propriedade
 * ou do <option selected>.
 * Form-associated; eventos input/change nativos (composed) no host.
 */
import { AetFormElement, define } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

const styles = `${fieldStyles}
  .wrap { position: relative; }
  select.control {
    appearance: none; -webkit-appearance: none;
    padding-right: calc(var(--aet-control-padding-x) + var(--aet-space-6));
    cursor: pointer;
  }
  select.control:disabled { cursor: not-allowed; }
  .chevron {
    position: absolute; right: var(--aet-control-padding-x); top: 50%;
    transform: translateY(-50%); pointer-events: none;
    color: var(--aet-color-text-muted); display: inline-flex;
  }
`;

const CHEVRON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`;

export class AetSelect extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'multiple'];

  constructor() { super(styles); this._value = null; }

  get value() { return this._select?.value ?? this._value ?? this.getAttribute('value') ?? ''; }
  set value(value) {
    this._value = String(value ?? '');
    if (this._select) this._select.value = this._value;
    this._setFormValue(this._select?.value ?? this._value);
  }

  render() {
    this._appendHtml(fieldTemplate(this, `
      <span class="wrap">
        <select class="control" part="select" id="__ID__"></select>
        <span class="chevron">${CHEVRON}</span>
      </span>`));
    this._select = this.$('select');
    const onEvent = () => {
      this._value = this._select.value;
      this._setFormValue(this._value);
      this._mirrorValidity(this._select);
    };
    this._select.addEventListener('input', onEvent);
    this._select.addEventListener('change', onEvent);
    this._syncOptions();
    // Opções podem ser adicionadas/removidas depois do connect.
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver(() => this._syncOptions());
      this._observer.observe(this, { childList: true, subtree: true, attributes: true });
    }
  }

  disconnectedCallback() { this._observer?.disconnect(); }

  _syncOptions() {
    if (!this._select) return;
    const previous = this._value ?? this.getAttribute('value');
    this._select.innerHTML = '';
    for (const child of this.children) {
      if (child.tagName === 'OPTION' || child.tagName === 'OPTGROUP') {
        this._select.append(child.cloneNode(true));
      }
    }
    if (previous != null && previous !== '') this._select.value = previous;
    this._value = this._select.value;
    this._setFormValue(this._value);
  }

  sync() {
    if (!this._select) return;
    // Filhos <option> podem chegar depois do connect (parser declarativo).
    const lightOptions = this.querySelectorAll(':scope > option, :scope > optgroup option').length;
    if (lightOptions !== this._select.querySelectorAll('option').length) {
      this._syncOptions();
    }
    const select = this._select;
    select.name = this.name;
    select.required = this.required;
    select.multiple = this.hasAttribute('multiple');
    select.disabled = this.disabled || Boolean(this._formDisabled);
    const attrValue = this.getAttribute('value');
    if (attrValue != null && this._value !== attrValue && select.value !== attrValue) {
      select.value = attrValue;
      this._value = select.value;
    }
    syncField(this, select);
    this._setFormValue(this.value);
    this._mirrorValidity(select);
  }

  _resetToAttribute() {
    this._syncOptions();
    this.value = this.getAttribute('value') ?? this._select?.value ?? '';
  }
  focus(options) { this._select?.focus(options); }
  blur() { this._select?.blur(); }
  checkValidity() { return this._select?.checkValidity() ?? true; }
  reportValidity() { return this._select?.reportValidity() ?? true; }
}

define('aet-select', AetSelect);
