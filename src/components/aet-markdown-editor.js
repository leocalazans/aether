/**
 * <aet-markdown-editor label="Notes" name="notes" mode="split|tabs|edit|preview" rows="8"
 *   placeholder="Write in Markdown…" hint="…" error="…" required
 *   disabled readonly maxlength="2000" show-counter
 *   value="# Hello&#10;&#10;Some **bold** text.">
 * </aet-markdown-editor>
 *
 * Editor Markdown form-associated: textarea + preview, `value` é o
 * Markdown cru (é o que vai no form). `mode`: `split` (padrão, lado a
 * lado; empilha em largura estreita), `tabs` (abas Write/Preview com
 * setas/Home/End), `edit` ou `preview`. Toolbar acessível (roving
 * tabindex) insere Markdown na seleção: negrito, itálico, título, link,
 * listas, citação, código e separador; Ctrl/Cmd+B/I/K também. Eventos:
 * `input`/`change` nativos no host + `aet-input`/`aet-change` { value }.
 *
 * Parser próprio e leve, sem biblioteca: `parseMarkdown(md) -> html`
 * (exportada, pura, testável). A saída SEMPRE passa por
 * `sanitizeRichText` (aet-rich-text), então o HTML final é só a
 * allowlist dele. Subconjunto suportado:
 * - títulos ATX `#`–`######` e setext (`===`/`---`); como a allowlist só
 *   tem h2/h3, `#`→h2, `##`→h3 e `###`+→h3;
 * - parágrafos, quebra dura (dois espaços ou `\` no fim da linha);
 * - **negrito**, *itálico* (também `__`/`_`, `***ambos***`), ~~tachado~~;
 * - `código inline` e bloco cercado ``` (info string ignorada; vira
 *   <code> com <br>, pois <pre> não está na allowlist);
 * - links `[texto](url)` e URLs soltas http(s) — só http/https/mailto/
 *   tel/relativo; esquema perigoso vira texto puro. Imagem
 *   `![alt](url)` vira link com o alt (img fora da allowlist);
 * - listas `-`/`*`/`+` e `1.`/`1)`, aninhadas por indentação, itens de
 *   tarefa `- [ ]`/`- [x]` (☐/☑); numeração sempre começa em 1;
 * - citação `>` (conteúdo parseado recursivamente);
 * - separador `---`/`***`/`___` vira o dinkus visível "• • •"
 *   (<hr> fora da allowlist).
 * Fora do subconjunto (vira texto de parágrafo, nunca quebra): tabelas,
 * notas de rodapé, links por referência, HTML cru (escapado e exibido
 * como texto), título dentro de item de lista. URL pode ter um nível de
 * parênteses balanceados.
 *
 * Labels EN personalizáveis: label, toolbar-label, bold-label,
 * italic-label, heading-label, link-label, link-text-label,
 * bullet-list-label, ordered-list-label, quote-label, code-label,
 * divider-label, write-label, preview-label, preview-empty-label,
 * required-label.
 */
import { AetFormElement, define, esc, glassSurface } from '../base.js';
import { fieldStyles, fieldTemplate, syncField } from './aet-input.js';
import { sanitizeRichText } from './aet-rich-text.js';

/* ---------------- Parser Markdown (puro, sem DOM) ---------------- */

const escapeText = (text) => String(text)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** URL segura p/ href ou null (mesma política do sanitizador). */
function safeUrl(raw) {
  const url = String(raw ?? '').replaceAll('&amp;', '&').trim();
  if (!url || /[\u0000-\u0020\u007f<>"']/.test(url)) return null;
  const scheme = url.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (scheme && !['http', 'https', 'mailto', 'tel'].includes(scheme[1].toLowerCase())) {
    return null;
  }
  if (url.startsWith('//')) return null; // protocol-relative: fora
  return url;
}

/**
 * Inline sobre texto JÁ escapado. Código e links viram placeholders
 * antes das ênfases para o conteúdo deles não ser reprocessado.
 */
function parseInline(escaped, { links = true } = {}) {
  const stash = [];
  const keep = (html) => `\u0001${stash.push(html) - 1}\u0002`;
  let text = escaped;

  // Código inline: `x`, ``x`y`` — conteúdo literal.
  text = text.replace(/(`+)([\s\S]*?)\1/g, (whole, ticks, code) => {
    const content = code.length > 1 && code.startsWith(' ') && code.endsWith(' ')
      && code.trim() ? code.slice(1, -1) : code;
    return keep(`<code>${content}</code>`);
  });

  if (links) {
    // Imagem vira link com o alt; link normal; título opcional ignorado.
    text = text.replace(/(!?)\[([^\]]*)\]\(\s*((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:"[^"]*"|&quot;[^&]*?&quot;|'[^']*'))?\s*\)/g,
      (whole, bang, label, rawUrl) => {
        const url = safeUrl(rawUrl);
        const inner = parseInline(label || rawUrl, { links: false });
        if (!url) return keep(inner);
        return keep(`<a href="${esc(url)}">${inner}</a>`);
      });
    // URL solta http(s), sem engolir pontuação final.
    text = text.replace(/\bhttps?:\/\/[^\s<]+/g, (whole) => {
      let url = whole;
      let tail = '';
      while (/[.,;:!?]$/.test(url)) { tail = url.at(-1) + tail; url = url.slice(0, -1); }
      while (url.endsWith(')') && !url.includes('(')) {
        tail = `)${tail}`; url = url.slice(0, -1);
      }
      const safe = safeUrl(url);
      return safe ? keep(`<a href="${esc(safe)}">${url}</a>`) + tail : whole;
    });
  }

  text = text
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<s>$1</s>')
    .replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/__(?=\S)([\s\S]*?\S)__/g, '<strong>$1</strong>')
    .replace(/\*(?=\S)([^*]*?\S)\*/g, '<em>$1</em>')
    .replace(/(?<![\w])_(?=\S)([^_]*?\S)_(?![\w])/g, '<em>$1</em>');

  // Restaura placeholders (podem conter outros: link com código dentro).
  let previous;
  do {
    previous = text;
    text = text.replace(/\u0001(\d+)\u0002/g, (whole, i) => stash[Number(i)] ?? whole);
  } while (text !== previous);
  return text;
}

const inline = (raw, options) => parseInline(escapeText(raw), options);

const RE = {
  fence: /^\s{0,3}```/,
  heading: /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,
  hr: /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/,
  quote: /^\s{0,3}>\s?(.*)$/,
  item: /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/,
  setext: /^\s{0,3}(=+|-+)\s*$/,
};

function isBlockStart(line) {
  return RE.fence.test(line) || RE.heading.test(line) || RE.hr.test(line)
    || RE.quote.test(line) || RE.item.test(line);
}

/** Lista (aninhada por indentação) a partir de lines[start]. */
function parseList(lines, start) {
  const first = lines[start].match(RE.item);
  const baseIndent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const items = [];
  let i = start;
  while (i < lines.length) {
    const match = lines[i].match(RE.item);
    if (!match || match[1].length !== baseIndent
      || /\d/.test(match[2]) !== ordered) break;
    let content = match[3];
    i += 1;
    let nested = '';
    // Continuação indentada e sublistas pertencem ao item.
    while (i < lines.length && lines[i].trim() !== '') {
      const sub = lines[i].match(RE.item);
      const indent = lines[i].match(/^\s*/)[0].length;
      if (sub && sub[1].length > baseIndent) {
        const [html, next] = parseList(lines, i);
        nested += html;
        i = next;
      } else if (indent > baseIndent && !isBlockStart(lines[i].trimStart())) {
        content += ` ${lines[i].trim()}`;
        i += 1;
      } else break;
    }
    const task = content.match(/^\[([ xX])\]\s+(.*)$/);
    const prefix = task ? `${task[1].toLowerCase() === 'x' ? '☑' : '☐'} ` : '';
    items.push(`<li>${prefix}${inline(task ? task[2] : content)}${nested}</li>`);
    // Linha em branco entre itens da mesma lista não a encerra.
    if (i < lines.length && lines[i].trim() === '') {
      const next = lines[i + 1]?.match(RE.item);
      if (next && next[1].length === baseIndent
        && /\d/.test(next[2]) === ordered) i += 1;
      else break;
    }
  }
  const tag = ordered ? 'ol' : 'ul';
  return [`<${tag}>${items.join('')}</${tag}>`, i];
}

/** Markdown (subconjunto do header) -> HTML sanitizado. */
export function parseMarkdown(markdown) {
  const lines = String(markdown ?? '')
    .replace(/[\u0001\u0002]/g, '') // reservados aos placeholders inline
    .replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i += 1; continue; }

    if (RE.fence.test(line)) {
      i += 1;
      const code = [];
      while (i < lines.length && !RE.fence.test(lines[i])) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // cerca de fechamento (ou EOF)
      blocks.push(`<p><code>${code.map(escapeText).join('<br>') || ' '}</code></p>`);
      continue;
    }
    const heading = line.match(RE.heading);
    if (heading) {
      const tag = heading[1].length === 1 ? 'h2' : 'h3';
      blocks.push(`<${tag}>${inline(heading[2])}</${tag}>`);
      i += 1;
      continue;
    }
    if (RE.hr.test(line)) {
      blocks.push('<p>• • •</p>');
      i += 1;
      continue;
    }
    if (RE.quote.test(line)) {
      const inner = [];
      while (i < lines.length && RE.quote.test(lines[i])) {
        inner.push(lines[i].match(RE.quote)[1]);
        i += 1;
      }
      blocks.push(`<blockquote>${parseMarkdown(inner.join('\n'))}</blockquote>`);
      continue;
    }
    if (RE.item.test(line)) {
      const [html, next] = parseList(lines, i);
      blocks.push(html);
      i = next;
      continue;
    }
    // Parágrafo (com setext se a linha seguinte for ===/---).
    const setext = lines[i + 1]?.match(RE.setext);
    if (setext && !RE.item.test(line)) {
      const tag = setext[1].startsWith('=') ? 'h2' : 'h3';
      blocks.push(`<${tag}>${inline(line.trim())}</${tag}>`);
      i += 2;
      continue;
    }
    const paragraph = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() !== ''
      && !isBlockStart(lines[i]) && !RE.setext.test(lines[i])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    const html = paragraph.map((part, index) => {
      const hardBreak = /(?:\s{2,}|\\)$/.test(part) && index < paragraph.length - 1;
      const text = inline(part.trim().replace(/(?:\s{2,}|\\)$/, ''));
      return hardBreak ? `${text}<br>` : text;
    }).join(' ');
    blocks.push(`<p>${html}</p>`);
  }
  return sanitizeRichText(blocks.join(''));
}

/* ---------------- Componente ---------------- */

const ACTIONS = [
  { action: 'bold', label: 'bold-label', fallback: 'Bold', glyph: '<strong>B</strong>' },
  { action: 'italic', label: 'italic-label', fallback: 'Italic', glyph: '<em>I</em>' },
  { action: 'heading', label: 'heading-label', fallback: 'Heading', glyph: '<strong>H</strong>' },
  { sep: true },
  { action: 'link', label: 'link-label', fallback: 'Insert link',
    glyph: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7-7.1L11.5 5.5"/><path d="M14 10a5 5 0 0 0-7.1 0L4.1 12.8a5 5 0 0 0 7 7.1l1.4-1.4"/></svg>' },
  { action: 'bullet', label: 'bullet-list-label', fallback: 'Bulleted list', glyph: '•≡' },
  { action: 'ordered', label: 'ordered-list-label', fallback: 'Numbered list', glyph: '1≡' },
  { action: 'quote', label: 'quote-label', fallback: 'Quote', glyph: '❝' },
  { sep: true },
  { action: 'code', label: 'code-label', fallback: 'Code', glyph: '&lt;/&gt;' },
  { action: 'divider', label: 'divider-label', fallback: 'Divider', glyph: '—' },
];

const styles = `${fieldStyles}
  .wrap {
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    box-shadow: var(--aet-shadow-inset);
    overflow: hidden;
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
  .toolbar[hidden] { display: none; }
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
  .toolbar button:disabled { color: var(--aet-color-disabled-text); cursor: not-allowed; }
  .sep { width: var(--aet-border-width); align-self: stretch;
    margin: var(--aet-space-1); background: var(--aet-color-border); }
  .tabs {
    display: flex; gap: var(--aet-space-1);
    padding: var(--aet-space-1) var(--aet-space-2) 0;
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
  }
  .tabs[hidden] { display: none; }
  .tabs [role="tab"] {
    min-height: var(--aet-control-height-sm);
    padding: 0 var(--aet-space-3);
    background: transparent; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) solid transparent; border-bottom: none;
    border-radius: var(--aet-radius-sm) var(--aet-radius-sm) 0 0;
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
    cursor: pointer;
  }
  .tabs [role="tab"][aria-selected="true"] {
    background: var(--aet-color-tab-selected-bg);
    color: var(--aet-color-tab-selected-text);
    border-color: var(--aet-color-border);
    font-weight: var(--aet-weight-semibold);
  }
  .panes {
    display: grid; grid-template-columns: 1fr;
  }
  :host([mode="split"]) .panes,
  :host(:not([mode])) .panes {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  }
  .editor-pane, .preview-pane { min-width: 0; }
  .preview-pane {
    border-top: var(--aet-border-width) solid var(--aet-color-border);
  }
  @media (min-width: 40rem) {
    :host([mode="split"]) .preview-pane,
    :host(:not([mode])) .preview-pane {
      border-top: none;
      border-inline-start: var(--aet-border-width) solid var(--aet-color-border);
    }
  }
  [hidden].editor-pane, [hidden].preview-pane { display: none; }
  textarea {
    display: block; width: 100%; height: 100%; resize: vertical;
    min-height: calc(var(--aet-control-height-md) * 3);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    background: transparent; color: var(--aet-color-text);
    border: none; font-family: var(--aet-font-mono);
    font-size: var(--aet-size-sm); line-height: var(--aet-leading-normal);
  }
  textarea::placeholder { color: var(--aet-color-text-muted); }
  textarea:focus { outline: none; }
  .wrap:focus-within { outline: var(--aet-border-focus-width) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset); }
  textarea:disabled { color: var(--aet-color-disabled-text); cursor: not-allowed; }
  .preview {
    height: 100%; overflow: auto;
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    color: var(--aet-color-text); overflow-wrap: anywhere;
  }
  .preview .empty { color: var(--aet-color-text-muted); }
  .preview p, .preview ul, .preview ol, .preview blockquote,
  .preview h2, .preview h3 { margin: 0 0 var(--aet-space-2); }
  .preview h2 { font-size: var(--aet-size-lg); }
  .preview h3 { font-size: var(--aet-size-md); }
  .preview a { color: var(--aet-color-link); }
  .preview code { font-family: var(--aet-font-mono); font-size: var(--aet-size-sm);
    background: var(--aet-color-surface-sunken);
    padding: 0 var(--aet-space-1); border-radius: var(--aet-radius-sm); }
  .preview blockquote { border-inline-start: 3px solid var(--aet-color-border-strong);
    padding-inline-start: var(--aet-space-3); color: var(--aet-color-text-muted); }
  .counter { font-size: var(--aet-size-xs); color: var(--aet-color-text-muted);
    text-align: end; }
  .counter.over { color: var(--aet-color-danger); font-weight: var(--aet-weight-semibold); }
  .counter:empty { display: none; }
  @media (forced-colors: active) {
    .wrap, .toolbar, .tabs, .preview-pane { border-color: CanvasText; }
    .tabs [role="tab"][aria-selected="true"] { border-color: Highlight; }
    .toolbar button:disabled { color: GrayText; }
  }
`;

export class AetMarkdownEditor extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'placeholder', 'name', 'value', 'readonly', 'mode', 'rows', 'maxlength',
    'show-counter', 'toolbar-label', 'bold-label', 'italic-label',
    'heading-label', 'link-label', 'link-text-label', 'bullet-list-label',
    'ordered-list-label', 'quote-label', 'code-label', 'divider-label',
    'write-label', 'preview-label', 'preview-empty-label', 'required-label'];

  constructor() {
    super(styles);
    this._value = null;
    this._appliedAttr = null;
    this._lastChangeValue = '';
    this._tab = 'write';
  }

  get mode() {
    const mode = this.getAttribute('mode');
    return ['split', 'tabs', 'edit', 'preview'].includes(mode) ? mode : 'split';
  }
  set mode(value) { this.setAttribute('mode', value); }
  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(value) { this.toggleAttribute('readonly', Boolean(value)); }
  get _locked() { return this.disabled || this.readonly || Boolean(this._formDisabled); }

  get value() {
    return this._textarea?.value ?? this._value
      ?? this.getAttribute('value') ?? '';
  }
  set value(next) {
    this._value = String(next ?? '');
    this._lastChangeValue = this._value;
    if (this._textarea && this._textarea.value !== this._value) {
      this._textarea.value = this._value;
    }
    this._afterChange();
  }

  render() {
    const buttons = ACTIONS.map((item) => (item.sep
      ? '<span class="sep" aria-hidden="true"></span>'
      : `<button type="button" part="toolbar-button" data-action="${item.action}"
           tabindex="-1">${item.glyph}</button>`)).join('');
    this._appendHtml(fieldTemplate(this, `
      <div class="wrap" part="wrap">
        <div class="toolbar" part="toolbar" role="toolbar">${buttons}</div>
        <div class="tabs" part="tabs" role="tablist" hidden>
          <button type="button" role="tab" part="tab" data-tab="write"
            aria-selected="true"></button>
          <button type="button" role="tab" part="tab" data-tab="preview"
            aria-selected="false" tabindex="-1"></button>
        </div>
        <div class="panes">
          <div class="editor-pane" part="editor-pane">
            <textarea part="textarea" id="__ID__"></textarea>
          </div>
          <div class="preview-pane" part="preview-pane">
            <div class="preview" part="preview" role="region" tabindex="0"></div>
          </div>
        </div>
      </div>
      <span class="counter" part="counter" aria-hidden="true"></span>`));
    this._textarea = this.$('textarea');
    this._toolbar = this.$('.toolbar');
    this._buttons = [...this.shadowRoot.querySelectorAll('.toolbar button')];
    this._tabs = [...this.shadowRoot.querySelectorAll('[role="tab"]')];
    this._preview = this.$('.preview');
    this._counter = this.$('.counter');
    this.$('label').addEventListener('click', () => this.focus());

    // Roving tabindex na toolbar (setas/Home/End), como no rich-text.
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
    // mousedown preventDefault mantém a seleção do textarea ao clicar.
    this._toolbar.addEventListener('mousedown', (e) => e.preventDefault());
    this._toolbar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (button) this._runAction(button.dataset.action);
    });

    this.$('.tabs').addEventListener('click', (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) this._selectTab(tab.dataset.tab, { focus: false });
    });
    this.$('.tabs').addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const current = this._tabs.findIndex((t) => t.dataset.tab === this._tab);
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % this._tabs.length;
      if (event.key === 'ArrowLeft') {
        next = (current - 1 + this._tabs.length) % this._tabs.length;
      }
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = this._tabs.length - 1;
      this._selectTab(this._tabs[next].dataset.tab, { focus: true });
    });

    // input/change nativos sobem (composed) retargetados ao host; aqui
    // sincronizamos valor/preview/validade antes de quem escuta no host.
    this._textarea.addEventListener('input', () => {
      this._value = this._textarea.value;
      this._afterChange();
      this._emit('aet-input', { value: this._value });
    });
    this._textarea.addEventListener('change', () => this._commitChange());
    this._textarea.addEventListener('blur', () => this._commitChange());
    this._textarea.addEventListener('keydown', (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const action = key === 'b' ? 'bold' : key === 'i' ? 'italic'
        : key === 'k' ? 'link' : null;
      if (action) { event.preventDefault(); this._runAction(action); }
    });
  }

  _selectTab(tab, { focus }) {
    this._tab = tab;
    this._syncPanes();
    if (focus) this._tabs.find((t) => t.dataset.tab === tab)?.focus();
  }

  _syncPanes() {
    const mode = this.mode;
    const showEditor = mode === 'split' || mode === 'edit'
      || (mode === 'tabs' && this._tab === 'write');
    const showPreview = mode === 'split' || mode === 'preview'
      || (mode === 'tabs' && this._tab === 'preview');
    this.$('.editor-pane').hidden = !showEditor;
    this.$('.preview-pane').hidden = !showPreview;
    this._toolbar.hidden = mode === 'preview'
      || (mode === 'tabs' && this._tab === 'preview');
    this.$('.tabs').hidden = mode !== 'tabs';
    for (const tab of this._tabs) {
      const selected = tab.dataset.tab === this._tab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
  }

  /* --- ações da toolbar: inserem Markdown na seleção --- */

  _replaceSelection(text, selectStart, selectEnd) {
    const area = this._textarea;
    const start = area.selectionStart ?? area.value.length;
    const end = area.selectionEnd ?? start;
    area.value = area.value.slice(0, start) + text + area.value.slice(end);
    area.focus();
    try { area.setSelectionRange(selectStart, selectEnd); } catch { /* sem seleção */ }
    this._value = area.value;
    this._afterChange();
    area.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  _wrap(marker, placeholder) {
    const area = this._textarea;
    const start = area.selectionStart ?? 0;
    const end = area.selectionEnd ?? start;
    const selected = area.value.slice(start, end);
    // Já envolvido (dentro ou fora da seleção): desembrulha (toggle).
    if (selected.startsWith(marker) && selected.endsWith(marker)
      && selected.length > marker.length * 2) {
      const inner = selected.slice(marker.length, -marker.length);
      this._replaceSelection(inner, start, start + inner.length);
      return;
    }
    const before = area.value.slice(Math.max(0, start - marker.length), start);
    const after = area.value.slice(end, end + marker.length);
    if (selected && before === marker && after === marker) {
      area.value = area.value.slice(0, start - marker.length) + selected
        + area.value.slice(end + marker.length);
      area.focus();
      try {
        area.setSelectionRange(start - marker.length,
          start - marker.length + selected.length);
      } catch { /* sem seleção */ }
      this._value = area.value;
      this._afterChange();
      area.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      return;
    }
    const content = selected || placeholder;
    this._replaceSelection(`${marker}${content}${marker}`,
      start + marker.length, start + marker.length + content.length);
  }

  _prefixLines(makePrefix, stripRe) {
    const area = this._textarea;
    const start = area.selectionStart ?? 0;
    const end = area.selectionEnd ?? start;
    const lineStart = area.value.lastIndexOf('\n', start - 1) + 1;
    let lineEnd = area.value.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = area.value.length;
    const lines = area.value.slice(lineStart, lineEnd).split('\n');
    const allPrefixed = lines.every((line) => stripRe.test(line) || line.trim() === '');
    const next = lines.map((line, index) => {
      if (line.trim() === '') return line;
      const bare = line.replace(stripRe, '');
      return allPrefixed ? bare : makePrefix(index) + bare;
    }).join('\n');
    area.value = area.value.slice(0, lineStart) + next + area.value.slice(lineEnd);
    area.focus();
    try { area.setSelectionRange(lineStart, lineStart + next.length); } catch { /* ok */ }
    this._value = area.value;
    this._afterChange();
    area.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  _runAction(action) {
    if (this._locked) return;
    const area = this._textarea;
    const start = area.selectionStart ?? 0;
    const end = area.selectionEnd ?? start;
    const selected = area.value.slice(start, end);
    switch (action) {
      case 'bold': this._wrap('**', 'bold text'); break;
      case 'italic': this._wrap('*', 'italic text'); break;
      case 'code':
        if (selected.includes('\n')) {
          const text = `\`\`\`\n${selected}\n\`\`\``;
          this._replaceSelection(text, start + 4, start + 4 + selected.length);
        } else this._wrap('`', 'code');
        break;
      case 'heading':
        this._prefixLines(() => '## ', /^\s{0,3}#{1,6}\s+/);
        break;
      case 'bullet':
        this._prefixLines(() => '- ', /^\s*[-*+]\s+/);
        break;
      case 'ordered':
        this._prefixLines((index) => `${index + 1}. `, /^\s*\d{1,9}[.)]\s+/);
        break;
      case 'quote':
        this._prefixLines(() => '> ', /^\s{0,3}>\s?/);
        break;
      case 'link': {
        const label = selected
          || this.getAttribute('link-text-label') || 'link text';
        const text = `[${label}](https://)`;
        // Seleciona a URL p/ digitar por cima.
        this._replaceSelection(text, start + label.length + 3,
          start + label.length + 3 + 'https://'.length);
        break;
      }
      case 'divider': {
        const before = start > 0 && !area.value.slice(0, start).endsWith('\n\n')
          ? '\n\n' : '';
        const text = `${before}---\n\n`;
        this._replaceSelection(text, start + text.length, start + text.length);
        break;
      }
      default: break;
    }
  }

  /* --- estado / form --- */

  _commitChange() {
    const current = this.value;
    if (current === this._lastChangeValue) return;
    this._lastChangeValue = current;
    this._emit('aet-change', { value: current });
  }

  _afterChange() {
    if (!this._textarea) return;
    const value = this.value;
    this._setFormValue(value);
    const html = parseMarkdown(value);
    this._preview.innerHTML = html
      || `<p class="empty">${esc(
        this.getAttribute('preview-empty-label') || 'Nothing to preview yet.')}</p>`;
    const max = Number(this.getAttribute('maxlength')) || 0;
    if (this.hasAttribute('show-counter')) {
      this._counter.textContent = max ? `${value.length} / ${max}` : `${value.length}`;
      this._counter.classList.toggle('over', Boolean(max && value.length > max));
    } else this._counter.textContent = '';
    if (this._internals?.setValidity) {
      try {
        if (this.required && !value.trim()) {
          this._internals.setValidity({ valueMissing: true },
            this.getAttribute('required-label') || 'Please fill in this field.',
            this._textarea);
        } else if (max && value.length > max) {
          this._internals.setValidity({ tooLong: true },
            `${value.length} / ${max}`, this._textarea);
        } else this._internals.setValidity({});
      } catch { /* ambiente sem validação */ }
    }
  }

  sync() {
    if (!this._textarea) return;
    const attrValue = this.getAttribute('value');
    if (attrValue !== null && attrValue !== this._appliedAttr) {
      this._appliedAttr = attrValue;
      this._value = attrValue;
      this._lastChangeValue = attrValue;
      if (this._textarea.value !== attrValue) this._textarea.value = attrValue;
    } else if (this._value !== null && this._textarea.value !== this._value
      && this.shadowRoot.activeElement !== this._textarea) {
      this._textarea.value = this._value;
    }
    const rows = Number(this.getAttribute('rows'));
    this._textarea.rows = Number.isFinite(rows) && rows > 0
      ? Math.min(40, Math.max(2, Math.floor(rows))) : 6;
    const placeholder = this.getAttribute('placeholder');
    if (placeholder) this._textarea.setAttribute('placeholder', placeholder);
    else this._textarea.removeAttribute('placeholder');
    const max = Number(this.getAttribute('maxlength')) || 0;
    if (max) this._textarea.setAttribute('maxlength', String(max));
    else this._textarea.removeAttribute('maxlength');
    this._textarea.disabled = this.disabled || Boolean(this._formDisabled);
    this._textarea.readOnly = this.readonly;
    this._toolbar.setAttribute('aria-label',
      this.getAttribute('toolbar-label') || 'Markdown formatting');
    for (const button of this._buttons) {
      const item = ACTIONS.find((a) => a.action === button.dataset.action);
      const label = this.getAttribute(item.label) || item.fallback;
      button.setAttribute('aria-label', label);
      button.title = label;
      button.disabled = this._locked;
    }
    this._tabs[0].textContent = this.getAttribute('write-label') || 'Write';
    this._tabs[1].textContent = this.getAttribute('preview-label') || 'Preview';
    this._preview.setAttribute('aria-label',
      this.getAttribute('preview-label') || 'Preview');
    syncField(this, this._textarea);
    this._syncPanes();
    this._afterChange();
  }

  _resetToAttribute() {
    const initial = this.getAttribute('value') ?? '';
    this._appliedAttr = initial;
    this.value = initial;
  }

  focus(options) {
    if (this.mode === 'preview') this._preview?.focus(options);
    else this._textarea?.focus(options);
  }
  blur() { this._textarea?.blur(); }
  checkValidity() { return this._internals?.checkValidity?.() ?? true; }
  reportValidity() { return this._internals?.reportValidity?.() ?? true; }
}

define('aet-markdown-editor', AetMarkdownEditor);
