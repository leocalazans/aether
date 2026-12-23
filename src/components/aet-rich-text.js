/**
 * <aet-rich-text label="Descrição" name="descricao" placeholder="..."
 *                hint="..." error="..." required disabled readonly
 *                show-counter maxlength="500" value="<p>Oi <strong>mundo</strong></p>">
 * </aet-rich-text>
 *
 * Editor contenteditable com toolbar acessível (negrito, itálico,
 * sublinhado, listas, link, desfazer/refazer; aria-pressed nos toggles,
 * roving tabindex com setas/Home/End na toolbar). Form-associated:
 * `value` e o valor enviado no form são o HTML **sanitizado**.
 * Eventos `input` (nativo, composed) e `change` (no blur, se mudou).
 *
 * Sanitização sem dependência (`sanitizeRichText`, exportada e testável
 * isolada — parser de string puro, sem DOM): allowlist de tags
 * (p, br, strong, em, u, s, ul, ol, li, a, blockquote, h2, h3, code),
 * b→strong e i→em normalizados, único atributo sobrevivente é
 * a[href] com protocolo http/https/mailto/tel ou relativo (rel=
 * "noopener noreferrer" é forçado); script/style/iframe/object/embed/
 * form/svg/math/template saem com o conteúdo, demais tags são
 * desembrulhadas (texto fica). Handlers on*, style, javascript:/data:/
 * vbscript: (mesmo com entidades ou espaços de controle) não passam.
 * Paste: HTML colado entra sanitizado; sem HTML, entra texto puro.
 * O DOM de edição nunca é reescrito durante a digitação (caret estável);
 * a sanitização acontece na leitura de `value`, no form e ao setar.
 */
import { AetFormElement, define, esc, glassSurface } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';

/* ---------------- Sanitizador (puro, sem DOM) ---------------- */

const ALLOWED = new Set(['p', 'br', 'strong', 'em', 'u', 's', 'ul', 'ol',
  'li', 'a', 'blockquote', 'h2', 'h3', 'code']);
const NORMALIZE = { b: 'strong', i: 'em' };
const DROP_WITH_CONTENT = new Set(['script', 'style', 'iframe', 'object',
  'embed', 'form', 'svg', 'math', 'template', 'noscript', 'title',
  'textarea', 'select', 'button', 'head', 'link', 'meta', 'base']);
const VOID = new Set(['br']);

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
  copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
  laquo: '«', raquo: '»', ccedil: 'ç', atilde: 'ã', otilde: 'õ',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
  agrave: 'à', acirc: 'â', ecirc: 'ê', ocirc: 'ô', uuml: 'ü',
};

function decodeEntities(text) {
  return String(text).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);?/g,
    (whole, body) => {
      if (body[0] === '#') {
        const code = body[1] === 'x' || body[1] === 'X'
          ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code) : '';
      }
      return NAMED_ENTITIES[body.toLowerCase()] ?? whole;
    });
}

const escapeText = (text) => text
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** href seguro ou null. Entidades/controles removidos antes do protocolo. */
function safeHref(raw) {
  if (raw == null) return null;
  const decoded = decodeEntities(raw).replace(/[\u0000-\u0020\u007f]/g, '');
  if (!decoded) return null;
  const scheme = decoded.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (scheme && !['http', 'https', 'mailto', 'tel'].includes(scheme[1].toLowerCase())) {
    return null;
  }
  return decoded;
}

function parseAttributes(source) {
  const attrs = {};
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = re.exec(source))) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

/**
 * Sanitiza HTML por allowlist. Entrada não-string vira ''. Saída sempre
 * bem-formada (tags abertas são fechadas, fechamentos órfãos somem).
 */
export function sanitizeRichText(html) {
  const input = String(html ?? '');
  const out = [];
  const stack = [];
  const dropStack = [];
  const tokenRe = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>?|[^<]+|</g;
  let token;
  while ((token = tokenRe.exec(input))) {
    const text = token[0];
    if (text.startsWith('<!--') || text.startsWith('<![CDATA[')) continue;
    if (!text.startsWith('<') || text === '<') {
      if (!dropStack.length) out.push(escapeText(decodeEntities(text)));
      continue;
    }
    const tagMatch = text.match(/^<(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)([\s\S]*?)(\/?)>?$/);
    if (!tagMatch) {
      if (!dropStack.length) out.push(escapeText(decodeEntities(text)));
      continue;
    }
    const [, closing, rawName, attrSource, selfClosing] = tagMatch;
    const name = NORMALIZE[rawName.toLowerCase()] ?? rawName.toLowerCase();

    if (dropStack.length) {
      if (!closing && DROP_WITH_CONTENT.has(name) && !selfClosing) dropStack.push(name);
      else if (closing && dropStack.at(-1) === name) dropStack.pop();
      continue;
    }
    if (DROP_WITH_CONTENT.has(name)) {
      if (!closing && !selfClosing) dropStack.push(name);
      continue;
    }
    if (!ALLOWED.has(name)) continue; // desembrulha: mantém o conteúdo
    if (closing) {
      const at = stack.lastIndexOf(name);
      if (at < 0) continue;
      while (stack.length > at) out.push(`</${stack.pop()}>`);
      continue;
    }
    if (VOID.has(name)) { out.push(`<${name}>`); continue; }
    // <li>/<p> novos fecham o irmão aberto do mesmo tipo (HTML implícito).
    if ((name === 'li' || name === 'p') && stack.at(-1) === name) {
      out.push(`</${stack.pop()}>`);
    }
    if (name === 'a') {
      const href = safeHref(parseAttributes(attrSource).href);
      out.push(href
        ? `<a href="${esc(href)}" rel="noopener noreferrer">`
        : '<a>');
    } else {
      out.push(`<${name}>`);
    }
    if (selfClosing) out.push(`</${name}>`);
    else stack.push(name);
  }
  while (stack.length) out.push(`</${stack.pop()}>`);
  return out.join('')
    .replace(/^(?:<p>(?:<br>|\s|&nbsp;)*<\/p>|<br>|\s)+$/i, '');
}

/** Texto puro do HTML sanitizado (contador, checagem de vazio). */
export function richTextToPlainText(html) {
  return decodeEntities(
    sanitizeRichText(html)
      .replace(/<br>/g, '\n')
      .replace(/<\/(?:p|li|h2|h3|blockquote)>/g, '\n')
      .replace(/<[^>]+>/g, ''),
  ).replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------------- Componente ---------------- */

const STRINGS = {
  en: {
    toolbar: 'Formatting', bold: 'Bold', italic: 'Italic',
    underline: 'Underline', bulletList: 'Bulleted list',
    orderedList: 'Numbered list', link: 'Insert link', undo: 'Undo',
    redo: 'Redo', linkUrl: 'Link URL', apply: 'Apply', cancel: 'Cancel',
    characters: (n, max) => (max ? `${n} of ${max} characters` : `${n} characters`),
    required: 'Please fill in this field.',
  },
  pt: {
    toolbar: 'Formatação', bold: 'Negrito', italic: 'Itálico',
    underline: 'Sublinhado', bulletList: 'Lista com marcadores',
    orderedList: 'Lista numerada', link: 'Inserir link', undo: 'Desfazer',
    redo: 'Refazer', linkUrl: 'URL do link', apply: 'Aplicar',
    cancel: 'Cancelar',
    characters: (n, max) => (max ? `${n} de ${max} caracteres` : `${n} caracteres`),
    required: 'Preencha este campo.',
  },
};

const COMMANDS = [
  { cmd: 'bold', key: 'bold', glyph: '<strong>B</strong>', toggle: true },
  { cmd: 'italic', key: 'italic', glyph: '<em>I</em>', toggle: true },
  { cmd: 'underline', key: 'underline', glyph: '<u>U</u>', toggle: true },
  { sep: true },
  { cmd: 'insertUnorderedList', key: 'bulletList', glyph: '•≡', toggle: true },
  { cmd: 'insertOrderedList', key: 'orderedList', glyph: '1≡', toggle: true },
  { cmd: 'link', key: 'link', glyph: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7-7.1L11.5 5.5"/><path d="M14 10a5 5 0 0 0-7.1 0L4.1 12.8a5 5 0 0 0 7 7.1l1.4-1.4"/></svg>', toggle: false },
  { sep: true },
  { cmd: 'undo', key: 'undo', glyph: '↩', toggle: false },
  { cmd: 'redo', key: 'redo', glyph: '↪', toggle: false },
];

const styles = `${fieldStyles}
  .wrap {
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    box-shadow: var(--aet-shadow-inset);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      box-shadow var(--aet-duration-fast) var(--aet-ease-out);
  }
  .wrap:focus-within {
    border-color: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-focus), var(--aet-shadow-inset);
  }
  :host([error]) .wrap { border-color: var(--aet-color-danger); }
  :host([disabled]) .wrap {
    background: var(--aet-color-disabled-bg);
    -webkit-backdrop-filter: none; backdrop-filter: none;
    color: var(--aet-color-disabled-text); opacity: var(--aet-opacity-disabled);
  }
  .toolbar {
    display: flex; flex-wrap: wrap; align-items: center;
    gap: var(--aet-space-1); padding: var(--aet-space-1) var(--aet-space-2);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .toolbar button {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: var(--aet-control-height-sm); height: var(--aet-control-height-sm);
    padding: 0 var(--aet-space-2);
    background: transparent; border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-sm); cursor: pointer;
    color: var(--aet-color-text); font-size: var(--aet-size-sm);
    transition: background var(--aet-duration-fast) var(--aet-ease-out);
  }
  .toolbar button:hover:not(:disabled) {
    background-image: linear-gradient(var(--aet-color-state-hover), var(--aet-color-state-hover));
  }
  .toolbar button[aria-pressed="true"] {
    background: var(--aet-color-accent-soft);
    border-color: var(--aet-color-accent);
    color: var(--aet-color-text); font-weight: var(--aet-weight-semibold);
  }
  .toolbar button:disabled { color: var(--aet-color-disabled-text); cursor: not-allowed; }
  .sep { width: var(--aet-border-width); align-self: stretch;
    margin: var(--aet-space-1); background: var(--aet-color-border); }
  .linkbar {
    display: none; gap: var(--aet-space-2); align-items: center;
    padding: var(--aet-space-2);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .linkbar.open { display: flex; }
  .linkbar input {
    flex: 1; min-width: 0; min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-2);
    background: var(--aet-color-surface); color: var(--aet-color-text);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-sm);
  }
  .linkbar button {
    min-height: var(--aet-control-height-sm); padding: 0 var(--aet-space-3);
    border-radius: var(--aet-radius-sm); cursor: pointer;
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
  }
  .linkbar .apply {
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    border-color: var(--aet-color-accent);
  }
  .editor {
    min-height: calc(var(--aet-control-height-md) * 3);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    color: var(--aet-color-text); overflow-wrap: anywhere;
  }
  .editor:focus { outline: none; }
  .wrap:focus-within { outline: var(--aet-border-focus-width) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset); }
  .editor[data-empty="true"]::before {
    content: attr(data-placeholder); color: var(--aet-color-text-muted);
    pointer-events: none; float: left; height: 0;
  }
  .editor p, .editor ul, .editor ol, .editor blockquote,
  .editor h2, .editor h3 { margin: 0 0 var(--aet-space-2); }
  .editor a { color: var(--aet-color-link); }
  .editor code { font-family: var(--aet-font-mono); font-size: var(--aet-size-sm);
    background: var(--aet-color-surface-sunken);
    padding: 0 var(--aet-space-1); border-radius: var(--aet-radius-sm); }
  .editor blockquote { border-left: 3px solid var(--aet-color-border-strong);
    padding-left: var(--aet-space-3); color: var(--aet-color-text-muted); }
  .counter { font-size: var(--aet-size-xs); color: var(--aet-color-text-muted);
    text-align: right; }
  .counter.over { color: var(--aet-color-danger); font-weight: var(--aet-weight-semibold); }
  @media (forced-colors: active) {
    .wrap, .toolbar, .linkbar { border-color: CanvasText; }
    .toolbar button[aria-pressed="true"] { border-color: Highlight; }
    .toolbar button:disabled { color: GrayText; }
  }
`;

export class AetRichText extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'placeholder', 'name', 'value', 'readonly', 'show-counter', 'maxlength'];

  constructor() { super(styles); this._value = null; this._lastChangeValue = ''; }

  get _t() {
    return (this.closest('[lang]')?.lang || '').startsWith('pt')
      ? STRINGS.pt : STRINGS.en;
  }

  get value() {
    if (this._editor) return sanitizeRichText(this._editor.innerHTML);
    return sanitizeRichText(this._value ?? this.getAttribute('value') ?? '');
  }
  set value(value) {
    this._value = sanitizeRichText(value ?? '');
    if (this._editor && sanitizeRichText(this._editor.innerHTML) !== this._value) {
      this._editor.innerHTML = this._value;
    }
    this._lastChangeValue = this._value;
    this._afterChange();
  }

  render() {
    const t = this._t;
    const buttons = COMMANDS.map((item) => (item.sep
      ? '<span class="sep" aria-hidden="true"></span>'
      : `<button type="button" part="toolbar-button" data-cmd="${item.cmd}"
           aria-label="${esc(t[item.key])}" title="${esc(t[item.key])}"
           ${item.toggle ? 'aria-pressed="false"' : ''} tabindex="-1">${item.glyph}</button>`),
    ).join('');
    this._appendHtml(fieldTemplate(this, `
      <div class="wrap" part="wrap">
        <div class="toolbar" part="toolbar" role="toolbar" aria-label="${esc(t.toolbar)}">${buttons}</div>
        <div class="linkbar" part="linkbar">
          <input type="url" part="link-input" aria-label="${esc(t.linkUrl)}"
                 placeholder="https://…" autocomplete="off">
          <button type="button" class="apply">${esc(t.apply)}</button>
          <button type="button" class="cancel">${esc(t.cancel)}</button>
        </div>
        <div class="editor" part="editor" id="__ID__" role="textbox"
             aria-multiline="true" contenteditable="true"></div>
      </div>
      <span class="counter" part="counter" aria-hidden="true"></span>`));
    this._editor = this.$('.editor');
    this._toolbar = this.$('.toolbar');
    this._buttons = [...this.shadowRoot.querySelectorAll('.toolbar button')];
    this._linkbar = this.$('.linkbar');
    this._linkInput = this.$('.linkbar input');
    this._counter = this.$('.counter');
    const label = this.$('label');
    label.id = `${this._fieldId}-label`;
    this._editor.setAttribute('aria-labelledby', label.id);
    label.addEventListener('click', () => this.focus());

    // Roving tabindex: um tab stop na toolbar, setas navegam.
    this._buttons[0].tabIndex = 0;
    this._toolbar.addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const current = this._buttons.indexOf(this.shadowRoot.activeElement);
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % this._buttons.length;
      if (event.key === 'ArrowLeft') {
        next = (current - 1 + this._buttons.length) % this._buttons.length;
      }
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = this._buttons.length - 1;
      this._buttons.forEach((b, i) => { b.tabIndex = i === next ? 0 : -1; });
      this._buttons[next].focus();
    });
    // mousedown preventDefault mantém a seleção do editor ao clicar.
    this._toolbar.addEventListener('mousedown', (e) => e.preventDefault());
    this._toolbar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-cmd]');
      if (button) this._runCommand(button.dataset.cmd);
    });
    this.$('.linkbar .apply').addEventListener('click', () => this._applyLink());
    this.$('.linkbar .cancel').addEventListener('click', () => this._closeLinkbar());
    this._linkInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); this._applyLink(); }
      if (event.key === 'Escape') this._closeLinkbar();
    });

    this._editor.addEventListener('input', () => this._afterChange());
    this._editor.addEventListener('keyup', () => this._syncPressed());
    this._editor.addEventListener('mouseup', () => this._syncPressed());
    this._editor.addEventListener('focus', () => this._syncPressed());
    this._editor.addEventListener('blur', () => {
      const current = this.value;
      if (current !== this._lastChangeValue) {
        this._lastChangeValue = current;
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      }
    });
    this._editor.addEventListener('paste', (event) => {
      event.preventDefault();
      const html = event.clipboardData?.getData('text/html');
      const text = event.clipboardData?.getData('text/plain') ?? '';
      if (html) this._insertHtml(sanitizeRichText(html));
      else if (text) document.execCommand('insertText', false, text);
      this._afterChange();
    });
    this._editor.addEventListener('drop', (event) => {
      const html = event.dataTransfer?.getData('text/html');
      if (html) {
        event.preventDefault();
        this._insertHtml(sanitizeRichText(html));
        this._afterChange();
      }
    });
  }

  _insertHtml(html) {
    if (!document.execCommand('insertHTML', false, html)) {
      const selection = this.shadowRoot.getSelection?.() ?? document.getSelection();
      if (selection?.rangeCount) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const template = document.createElement('template');
        template.innerHTML = html;
        range.insertNode(template.content);
      }
    }
  }

  _runCommand(cmd) {
    if (this.disabled || this.hasAttribute('readonly')) return;
    if (cmd === 'link') {
      this._savedRange = this._currentRange();
      this._linkbar.classList.add('open');
      this._linkInput.value = '';
      this._linkInput.focus();
      return;
    }
    this._editor.focus();
    document.execCommand('styleWithCSS', false, false);
    document.execCommand(cmd, false, null);
    this._afterChange();
    this._syncPressed();
  }

  _currentRange() {
    const selection = document.getSelection();
    return selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
  }

  _applyLink() {
    const href = safeHref(this._linkInput.value.trim());
    this._closeLinkbar();
    if (!href) return;
    this._editor.focus();
    if (this._savedRange) {
      const selection = document.getSelection();
      selection.removeAllRanges();
      selection.addRange(this._savedRange);
    }
    const selection = document.getSelection();
    if (selection?.isCollapsed) {
      this._insertHtml(`<a href="${esc(href)}" rel="noopener noreferrer">${esc(href)}</a>`);
    } else {
      document.execCommand('createLink', false, href);
    }
    this._afterChange();
  }

  _closeLinkbar() {
    this._linkbar.classList.remove('open');
    this._editor.focus();
  }

  _syncPressed() {
    for (const button of this._buttons) {
      if (!button.hasAttribute('aria-pressed')) continue;
      let pressed = false;
      try { pressed = document.queryCommandState(button.dataset.cmd); } catch { /* noop */ }
      button.setAttribute('aria-pressed', String(Boolean(pressed)));
    }
  }

  _afterChange() {
    if (!this._editor) return;
    const value = this.value;
    this._editor.dataset.empty = String(!richTextToPlainText(value));
    this._editor.dataset.placeholder = this.getAttribute('placeholder') || '';
    this._setFormValue(value);
    this._syncValidity();
    const max = Number(this.getAttribute('maxlength')) || 0;
    const count = richTextToPlainText(value).length;
    if (this.hasAttribute('show-counter')) {
      this._counter.textContent = this._t.characters(count, max);
      this._counter.classList.toggle('over', Boolean(max && count > max));
    } else {
      this._counter.textContent = '';
    }
  }

  _syncValidity() {
    if (!this._internals?.setValidity) return;
    try {
      const empty = !richTextToPlainText(this.value);
      const max = Number(this.getAttribute('maxlength')) || 0;
      const count = richTextToPlainText(this.value).length;
      if (this.required && empty) {
        this._internals.setValidity({ valueMissing: true }, this._t.required, this._editor);
      } else if (max && count > max) {
        this._internals.setValidity({ tooLong: true }, this._t.characters(count, max), this._editor);
      } else {
        this._internals.setValidity({});
      }
    } catch { /* ambiente sem validação */ }
  }

  sync() {
    if (!this._editor) return;
    const disabled = this.disabled || Boolean(this._formDisabled);
    const readonly = this.hasAttribute('readonly');
    this._editor.contentEditable = String(!disabled && !readonly);
    this._editor.setAttribute('aria-readonly', String(readonly));
    this._editor.setAttribute('aria-required', String(this.required));
    for (const button of this._buttons) button.disabled = disabled || readonly;
    const attrValue = this.getAttribute('value');
    if (this._value == null && attrValue != null) {
      this._value = sanitizeRichText(attrValue);
      this._editor.innerHTML = this._value;
      this._lastChangeValue = this._value;
    }
    syncField(this, this._editor);
    if (this.getAttribute('label')) {
      this._editor.setAttribute('aria-labelledby', `${this._fieldId}-label`);
      this._editor.removeAttribute('aria-label');
    } else {
      this._editor.removeAttribute('aria-labelledby');
    }
    this._afterChange();
  }

  _resetToAttribute() { this.value = this.getAttribute('value') ?? ''; }
  focus(options) { this._editor?.focus(options); }
  blur() { this._editor?.blur(); }
  checkValidity() { return this._internals?.checkValidity?.() ?? true; }
  reportValidity() { return this._internals?.reportValidity?.() ?? true; }
}

define('aet-rich-text', AetRichText);
