/**
 * <aet-code-block language="js" label="app.js" line-numbers wrap>
 *   const answer = 42;
 * </aet-code-block>
 * ou <aet-code-block language="css" code="..."></aet-code-block>
 *
 * Bloco de código com header (label/filename + linguagem), botão copiar
 * com feedback visual + aria-live, números de linha opcionais e wrap
 * opcional. Fonte: atributo/propriedade `code` ou o textContent dos
 * filhos (lido no connect; mudanças posteriores via propriedade `code`).
 * `no-copy` esconde o botão.
 *
 * Highlight próprio e leve (`highlightCode`, exportado/testável): um
 * tokenizer por regex ordenada — comentários, strings, números,
 * palavras-chave, tags/atributos (html) e propriedades (css) — para
 * js/ts/jsx, html, css, json, bash e um modo genérico. Não é um parser:
 * regex literals e template literals aninhados podem colorir errado em
 * casos exóticos (documentado, nunca quebra: tudo é escapado antes).
 * Cores só de tokens semânticos (accent/success/warning/info/muted).
 *
 * Acessibilidade: <pre tabindex="0"> rolável por teclado com aria-label,
 * números de linha aria-hidden (não poluem a leitura/cópia).
 */
import { AetElement, define, esc, glassSurface, stateLayer } from '../base.js';

const KEYWORDS = {
  js: 'const let var function return if else for while do switch case break continue new class extends super this typeof instanceof in of await async yield try catch finally throw import from export default delete void null undefined true false',
  css: 'important media supports keyframes from to and or not only',
  bash: 'if then else elif fi for while do done case esac function return echo export local set unset shift in',
  json: 'true false null',
};
const ALIASES = {
  javascript: 'js', typescript: 'js', ts: 'js', jsx: 'js', tsx: 'js',
  mjs: 'js', xml: 'html', svg: 'html', sh: 'bash', shell: 'bash', zsh: 'bash',
};

const span = (cls, text) => `<span class="tok-${cls}">${esc(text)}</span>`;

/** Tokenizer genérico (js/bash/json/texto): comentário> string> número> keyword. */
function highlightGeneric(code, lang) {
  const keywords = new Set((KEYWORDS[lang] ?? KEYWORDS.js).split(' '));
  const comment = lang === 'bash' ? '#[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const re = new RegExp([
    `(?<comment>${comment})`,
    '(?<string>"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)',
    '(?<number>\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b|\\b0[xX][0-9a-fA-F]+\\b)',
    '(?<word>[A-Za-z_$][\\w$]*)',
  ].join('|'), 'g');
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(code))) {
    out += esc(code.slice(last, match.index));
    const { comment: c, string: s, number: n, word: w } = match.groups;
    if (c) out += span('comment', c);
    else if (s) out += span('string', s);
    else if (n) out += span('number', n);
    else if (keywords.has(w)) out += span('keyword', w);
    else if (/^\s*\(/.test(code.slice(match.index + w.length))) out += span('function', w);
    else if (/^[A-Z]/.test(w)) out += span('type', w);
    else out += esc(w);
    last = match.index + match[0].length;
  }
  return out + esc(code.slice(last));
}

function highlightHtml(code) {
  const re = /(?<comment><!--[\s\S]*?-->)|(?<tag><\/?[a-zA-Z][\w-]*|\/?>)|(?<attr>[a-zA-Z-]+)(?=\s*=)|(?<string>"[^"]*"|'[^']*')/g;
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(code))) {
    out += esc(code.slice(last, match.index));
    const { comment, tag, attr, string } = match.groups;
    if (comment) out += span('comment', comment);
    else if (tag) out += span('tag', tag);
    else if (attr) out += span('attr', attr);
    else out += span('string', string);
    last = match.index + match[0].length;
  }
  return out + esc(code.slice(last));
}

function highlightCss(code) {
  const re = /(?<comment>\/\*[\s\S]*?\*\/)|(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<at>@[\w-]+)|(?<prop>--[\w-]+|[a-z-]+)(?=\s*:)|(?<number>\b\d[\d.]*(?:px|rem|em|%|vh|vw|s|ms|fr|deg)?\b)|(?<fn>[a-z-]+)(?=\()/g;
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(code))) {
    out += esc(code.slice(last, match.index));
    const { comment, string, at, prop, number, fn } = match.groups;
    if (comment) out += span('comment', comment);
    else if (string) out += span('string', string);
    else if (at) out += span('keyword', at);
    else if (prop) out += span('attr', prop);
    else if (number) out += span('number', number);
    else out += span('function', fn);
    last = match.index + match[0].length;
  }
  return out + esc(code.slice(last));
}

/** HTML escapado + spans .tok-* para `code` na linguagem dada. */
export function highlightCode(code, language = '') {
  const lang = ALIASES[String(language).toLowerCase()] ?? String(language).toLowerCase();
  const source = String(code ?? '');
  if (lang === 'html') return highlightHtml(source);
  if (lang === 'css') return highlightCss(source);
  return highlightGeneric(source, lang);
}

/** Divide HTML destacado em linhas, fechando/reabrindo spans abertos. */
function splitHighlightedLines(html) {
  const lines = [];
  const open = [];
  let current = '';
  const tokenRe = /<span class="tok-[a-z]+">|<\/span>|\n|[^<\n]+|</g;
  let token;
  while ((token = tokenRe.exec(html))) {
    const text = token[0];
    if (text === '\n') {
      lines.push(current + '</span>'.repeat(open.length));
      current = open.join('');
    } else if (text.startsWith('<span')) {
      open.push(text); current += text;
    } else if (text === '</span>') {
      open.pop(); current += text;
    } else {
      current += text;
    }
  }
  lines.push(current);
  return lines;
}

const styles = /* css */ `
  :host { display: block; }
  .frame {
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    ${glassSurface('--aet-color-surface-sunken', '--aet-effect-surface-opacity')}
    box-shadow: var(--aet-shadow-sm);
    overflow: hidden;
  }
  .header {
    display: flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-1) var(--aet-space-2) var(--aet-space-1) var(--aet-space-4);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
    font-size: var(--aet-size-xs);
  }
  .label { font-weight: var(--aet-weight-semibold); color: var(--aet-color-text);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .lang { color: var(--aet-color-text-muted); text-transform: uppercase;
    letter-spacing: var(--aet-tracking-wide); }
  .spacer { flex: 1; }
  .copy {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    min-height: var(--aet-control-height-sm); padding: 0 var(--aet-space-2);
    background: transparent; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) solid transparent;
    border-radius: var(--aet-radius-sm); cursor: pointer;
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-medium);
    transition: background var(--aet-duration-fast) var(--aet-ease-out),
      color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .copy:hover { background-image: ${stateLayer()}; color: var(--aet-color-text); }
  .copy[data-copied="true"] { color: var(--aet-color-success);
    border-color: var(--aet-color-success); }
  pre {
    margin: 0; padding: var(--aet-space-4);
    overflow-x: auto; font-family: var(--aet-font-mono);
    font-size: var(--aet-size-sm); line-height: var(--aet-leading-normal);
    color: var(--aet-color-text); tab-size: 2;
  }
  :host([wrap]) pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  .line { display: flex; gap: var(--aet-space-4); width: max-content; min-width: 100%; }
  :host([wrap]) .line { width: auto; }
  .line .no {
    flex: 0 0 auto; min-width: 2ch; text-align: right; user-select: none;
    color: var(--aet-color-text-muted);
  }
  .line .src { flex: 1; min-width: 0; }
  .tok-keyword, .tok-tag { color: var(--aet-color-accent);
    font-weight: var(--aet-weight-semibold); }
  .tok-string { color: var(--aet-color-success); }
  .tok-number { color: var(--aet-color-warning); }
  .tok-comment { color: var(--aet-color-text-muted); font-style: italic; }
  .tok-attr, .tok-function, .tok-type { color: var(--aet-color-info); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; }
  @media (forced-colors: active) {
    .frame, .header { border-color: CanvasText; }
    .tok-keyword, .tok-tag, .tok-string, .tok-number, .tok-comment,
    .tok-attr, .tok-function, .tok-type { color: CanvasText; }
    .copy[data-copied="true"] { border-color: Highlight; color: CanvasText; }
  }
`;

const COPY_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

export class AetCodeBlock extends AetElement {
  static observedAttributes = ['language', 'label', 'code', 'line-numbers',
    'wrap', 'no-copy'];

  constructor() { super(styles); this._code = null; this._copyTimer = 0; }

  get code() {
    return this._code ?? this.getAttribute('code') ?? this._lightCode ?? '';
  }
  set code(value) { this._code = String(value ?? ''); if (this._rendered) this.sync(); }

  get language() { return this.getAttribute('language') || ''; }
  set language(value) { this.setAttribute('language', value); }

  render() {
    this._appendHtml(`
      <div class="frame" part="frame">
        <div class="header" part="header">
          <span class="label" part="label"></span>
          <span class="lang" part="language"></span>
          <span class="spacer"></span>
          <button type="button" class="copy" part="copy"></button>
        </div>
        <pre part="pre" tabindex="0"><code part="code"></code></pre>
        <span class="sr-only" role="status" aria-live="polite"></span>
      </div>`);
    this._pre = this.$('pre');
    this._codeEl = this.$('code');
    this._copyButton = this.$('.copy');
    this._status = this.$('[role="status"]');
    this._copyButton.addEventListener('click', () => this._copy());
  }

  get _pt() { return (this.closest('[lang]')?.lang || '').startsWith('pt'); }

  async _copy() {
    const text = this.code;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    const label = ok
      ? (this._pt ? 'Copiado' : 'Copied')
      : (this._pt ? 'Falhou ao copiar' : 'Copy failed');
    this._copyButton.dataset.copied = String(ok);
    this._copyButton.innerHTML = `${ok ? CHECK_ICON : COPY_ICON}<span>${label}</span>`;
    this._status.textContent = label;
    this._emit('aet-copy', { code: text, ok });
    clearTimeout(this._copyTimer);
    this._copyTimer = setTimeout(() => this._syncCopyButton(), 2000);
  }

  _syncCopyButton() {
    if (!this._copyButton) return;
    const label = this._pt ? 'Copiar' : 'Copy';
    this._copyButton.dataset.copied = 'false';
    this._copyButton.setAttribute('aria-label',
      this._pt ? 'Copiar código' : 'Copy code');
    this._copyButton.innerHTML = `${COPY_ICON}<span>${label}</span>`;
  }

  sync() {
    if (!this._codeEl) return;
    if (!this._lightCode && this._code == null && !this.hasAttribute('code')) {
      const raw = this.textContent.replace(/^\n/, '').replace(/\s+$/, '');
      const lines = raw.split('\n');
      const indent = Math.min(...lines.filter((l) => l.trim())
        .map((l) => l.match(/^\s*/)[0].length), Infinity);
      this._lightCode = Number.isFinite(indent) && indent > 0
        ? lines.map((l) => l.slice(indent)).join('\n') : raw;
    }
    const language = this.language;
    const label = this.getAttribute('label') || '';
    this.$('.label').textContent = label;
    this.$('.lang').textContent = language;
    this.$('.header').style.display = label || language || !this.hasAttribute('no-copy')
      ? '' : 'none';
    this._copyButton.style.display = this.hasAttribute('no-copy') ? 'none' : '';
    if (!this._copyButton.innerHTML) this._syncCopyButton();
    this._pre.setAttribute('aria-label',
      label || (language
        ? (this._pt ? `Código ${language}` : `${language} code`)
        : (this._pt ? 'Código' : 'Code')));
    const highlighted = highlightCode(this.code, language);
    if (this.hasAttribute('line-numbers')) {
      const lines = splitHighlightedLines(highlighted);
      this._codeEl.innerHTML = lines.map((line, i) => (
        `<span class="line"><span class="no" aria-hidden="true">${i + 1}</span>`
        + `<span class="src">${line || ' '}</span></span>`
      )).join('');
    } else {
      this._codeEl.innerHTML = highlighted;
    }
  }
}

define('aet-code-block', AetCodeBlock);
