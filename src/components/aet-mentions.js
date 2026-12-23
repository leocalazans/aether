/**
 * <aet-mentions label="Comment" name="comment" rows="3" placeholder="..."
 *               hint="..." error="..." required disabled readonly
 *               users='[{"id":"ana","label":"Ana Souza"}]'
 *               empty-label="No people found" value="...">
 * </aet-mentions>
 * Textarea com menções: digitar `@` abre listbox acessível (combobox APG:
 * aria-expanded/aria-activedescendant, ↓/↑ navegam, Enter insere
 * `@label `, Esc fecha, clique seleciona). Usuários vêm do atributo
 * `users` (JSON [{ id, label }]) ou da propriedade `.users` (mesmo formato;
 * strings viram { id, label } iguais). Form-associated: `value` é o texto.
 * Emite `aet-mention` { user: { id, label }, value } ao inserir,
 * `aet-input`/`aet-change` { value }, além de input/change nativos.
 */
import { AetFormElement, define, esc, glassSurface } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

const styles = /* css */ `
  ${fieldStyles}
  .wrap { position: relative; }
  textarea.control { resize: vertical; min-height: calc(var(--aet-control-height-md) * 2); }
  .listbox {
    position: absolute; z-index: var(--aet-z-dropdown);
    top: calc(100% + var(--aet-space-1)); inset-inline: 0;
    max-height: 16rem; overflow: auto; margin: 0; padding: var(--aet-space-1);
    list-style: none;
    ${glassSurface('--aet-color-surface-raised', '--aet-effect-surface-raised-opacity')}
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
  }
  .listbox[hidden] { display: none; }
  .option {
    display: flex; align-items: baseline; gap: var(--aet-space-2);
    padding: var(--aet-space-2) var(--aet-space-3);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    line-height: var(--aet-leading-tight);
  }
  .option .at { color: var(--aet-color-accent); font-weight: var(--aet-weight-semibold); }
  .option .id { color: var(--aet-color-text-muted); font-size: var(--aet-size-sm); }
  .option.active { background: var(--aet-color-accent-soft); color: var(--aet-color-text); }
  .empty {
    padding: var(--aet-space-2) var(--aet-space-3);
    color: var(--aet-color-text-muted); font-size: var(--aet-size-sm);
  }
  @media (forced-colors: active) {
    .listbox { border-color: CanvasText; }
    .option.active { background: Highlight; color: HighlightText; }
    .option.active .at, .option.active .id { color: HighlightText; }
  }
`;

function normalizeUsers(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((user) => (typeof user === 'string'
      ? { id: user, label: user }
      : {
        id: String(user?.id ?? user?.label ?? ''),
        label: String(user?.label ?? user?.id ?? ''),
      }))
    .filter((user) => user.label);
}

export class AetMentions extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'value', 'placeholder', 'rows', 'maxlength', 'readonly', 'users',
    'empty-label', 'open'];

  constructor() {
    super(styles);
    this._value = null;
    this._users = null;
    this._usersAttr = undefined;
    this._filtered = [];
    this._activeIndex = -1;
    this._trigger = null; // { start, query } do `@...` sob o cursor
    this._dismissed = null; // chave do trigger fechado com Esc
    this._onDocPointer = (event) => {
      if (!event.composedPath?.().includes(this)) this._close();
    };
  }

  get value() {
    return this._ta?.value ?? this._value ?? this.getAttribute('value') ?? '';
  }
  set value(v) {
    this._value = String(v ?? '');
    if (this._ta) this._ta.value = this._value;
    this._publish();
  }
  get users() {
    if (this._users) return this._users;
    const attr = this.getAttribute('users');
    if (attr !== this._usersAttr) {
      this._usersAttr = attr;
      try { this._usersFromAttr = normalizeUsers(JSON.parse(attr ?? '[]')); }
      catch { this._usersFromAttr = []; }
    }
    return this._usersFromAttr ?? [];
  }
  set users(list) {
    this._users = normalizeUsers(list);
    if (this.open) this._renderOptions();
  }
  get open() { return this.hasAttribute('open'); }

  attributeChangedCallback(name, oldValue, newValue) {
    // Atributo `users` novo volta a mandar sobre a propriedade anterior.
    if (name === 'users' && this._rendered) this._users = null;
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  render() {
    this._appendHtml(fieldTemplate(this, `
      <div class="wrap">
        <textarea class="control" part="textarea" id="__ID__" role="combobox"
          aria-expanded="false" aria-haspopup="listbox"
          aria-autocomplete="list" autocomplete="off"></textarea>
        <ul class="listbox" part="listbox" role="listbox" hidden></ul>
      </div>`));
    this._ta = this.$('textarea');
    this._listbox = this.$('.listbox');
    this._listbox.id = `${this._fieldId}-listbox`;
    this._ta.setAttribute('aria-controls', this._listbox.id);
    this._ta.addEventListener('input', () => {
      this._value = this._ta.value;
      this._publish();
      this._updateTrigger();
      this._emit('aet-input', { value: this.value });
    });
    this._ta.addEventListener('change', () => {
      this._value = this._ta.value;
      this._publish();
      this._emit('aet-change', { value: this.value });
    });
    this._ta.addEventListener('keydown', (event) => this._onKeydown(event));
    this._ta.addEventListener('click', () => this._updateTrigger());
    this._ta.addEventListener('blur', () => this._close());
    this._listbox.addEventListener('pointerdown', (event) => {
      const option = event.target.closest?.('.option');
      if (!option) return;
      event.preventDefault(); // mantém o foco/cursor no textarea
      this._select(this._filtered[Number(option.dataset.index)]);
    });
    this._listbox.addEventListener('pointermove', (event) => {
      const option = event.target.closest?.('.option');
      if (option) this._setActive(Number(option.dataset.index));
    });
    document.addEventListener('pointerdown', this._onDocPointer);
  }

  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDocPointer);
  }

  /** Detecta `@query` imediatamente antes do cursor. */
  _updateTrigger() {
    if (this.disabled || this._formDisabled || this.hasAttribute('readonly')) {
      this._close();
      return;
    }
    const caret = this._ta.selectionStart ?? this._ta.value.length;
    const before = this._ta.value.slice(0, caret);
    const match = before.match(/(^|\s)@([^\s@]*)$/);
    if (!match) {
      this._trigger = null;
      this._dismissed = null;
      this._close();
      return;
    }
    const query = match[2];
    const start = caret - query.length - 1;
    this._trigger = { start, query };
    if (this._dismissed === `${start}:${query}`) {
      this._close();
      return;
    }
    this._dismissed = null;
    if (!this.open) this.setAttribute('open', '');
    this._renderOptions();
  }

  _renderOptions() {
    if (!this._listbox) return;
    const query = (this._trigger?.query ?? '').toLowerCase();
    const matches = this.users.filter(
      (user) => user.label.toLowerCase().includes(query)
        || user.id.toLowerCase().includes(query));
    // Quem começa com a query vem primeiro.
    this._filtered = [
      ...matches.filter((u) => u.label.toLowerCase().startsWith(query)),
      ...matches.filter((u) => !u.label.toLowerCase().startsWith(query)),
    ];
    if (!this._filtered.length) {
      this._listbox.innerHTML = `<li class="empty" role="presentation">${
        esc(this.getAttribute('empty-label') || 'No people found')}</li>`;
      this._activeIndex = -1;
      this._ta.removeAttribute('aria-activedescendant');
    } else {
      this._listbox.innerHTML = this._filtered.map((user, i) => `
        <li class="option" role="option" id="${this._fieldId}-option-${i}"
          data-index="${i}" aria-selected="false">
          <span class="at" aria-hidden="true">@</span><span>${esc(user.label)}</span>
          ${user.id !== user.label ? `<span class="id">${esc(user.id)}</span>` : ''}
        </li>`).join('');
      this._setActive(0);
    }
    this._syncExpanded();
  }

  _setActive(index) {
    this._activeIndex = index;
    [...this._listbox.querySelectorAll('.option')].forEach((el, i) => {
      el.classList.toggle('active', i === index);
      el.setAttribute('aria-selected', String(i === index));
    });
    if (index >= 0) {
      this._ta.setAttribute('aria-activedescendant', `${this._fieldId}-option-${index}`);
      this._listbox.querySelectorAll('.option')[index]
        ?.scrollIntoView?.({ block: 'nearest' });
    } else this._ta.removeAttribute('aria-activedescendant');
  }

  _move(delta) {
    if (!this._filtered.length) return;
    const next = (this._activeIndex + delta + this._filtered.length)
      % this._filtered.length;
    this._setActive(next);
  }

  _close() {
    if (this.open) this.removeAttribute('open');
    this._syncExpanded();
  }

  _syncExpanded() {
    if (!this._ta) return;
    const open = this.open && !this.disabled && !this._formDisabled;
    this._ta.setAttribute('aria-expanded', String(open));
    this._listbox.hidden = !open;
    if (!open) this._ta.removeAttribute('aria-activedescendant');
  }

  _select(user) {
    if (!user || !this._trigger) return;
    const { start, query } = this._trigger;
    const caret = this._ta.selectionStart ?? start + query.length + 1;
    const insertion = `@${user.label} `;
    const next = this._ta.value.slice(0, start) + insertion
      + this._ta.value.slice(caret);
    this._ta.value = next;
    this._value = next;
    const position = start + insertion.length;
    this._ta.focus();
    this._ta.setSelectionRange?.(position, position);
    this._trigger = null;
    this._close();
    this._publish();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this._emit('aet-input', { value: this.value });
    this._emit('aet-mention', { user: { id: user.id, label: user.label }, value: this.value });
  }

  _onKeydown(event) {
    if (!this.open) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this._move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this._move(-1);
        break;
      case 'Enter':
        if (this._activeIndex >= 0) {
          event.preventDefault();
          this._select(this._filtered[this._activeIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        if (this._trigger) {
          this._dismissed = `${this._trigger.start}:${this._trigger.query}`;
        }
        this._close();
        break;
      case 'Tab':
        this._close();
        break;
      default:
        break;
    }
  }

  _publish() {
    this._setFormValue(this.value);
    if (this._ta) this._mirrorValidity(this._ta);
  }

  sync() {
    if (!this._ta) return;
    const ta = this._ta;
    ta.rows = Number(this.getAttribute('rows')) || 3;
    for (const attr of ['placeholder', 'maxlength']) {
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
    if (ta.disabled) this._close();
    else this._syncExpanded();
    this._publish();
  }

  _resetToAttribute() {
    this._close();
    this.value = this.getAttribute('value') ?? '';
  }
  focus(options) { this._ta?.focus(options); }
  blur() { this._ta?.blur(); }
  checkValidity() { return this._ta?.checkValidity() ?? true; }
  reportValidity() { return this._ta?.reportValidity() ?? true; }
}

define('aet-mentions', AetMentions);
