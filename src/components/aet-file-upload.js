/**
 * <aet-file-upload label="Fotos do veículo" name="fotos" accept="image/*"
 *                  multiple max-size="5242880" hint="..." error="..."
 *                  disabled required></aet-file-upload>
 * Upload com arrastar-e-soltar + botão (input file nativo escondido).
 * Lista os arquivos com tamanho e botão de remover; valida max-size
 * (bytes) e emite `aet-change` { files } + input/change nativos.
 * Form-associated: envia os arquivos via FormData (setFormValue).
 * Textos: drop-label, browse-label, remove-label, too-large-label.
 */
import { AetFormElement, define, esc, glassSurface, nextId } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .field { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label { font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium); }
  .label .req { color: var(--aet-color-danger); }
  .label:empty { display: none; }
  .dropzone {
    display: flex; flex-direction: column; align-items: center;
    gap: var(--aet-space-2); text-align: center;
    padding: var(--aet-space-6) var(--aet-space-4);
    ${glassSurface('--aet-color-input-bg', '--aet-effect-input-opacity')}
    border: 2px dashed var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
    color: var(--aet-color-text-muted);
    transition: border-color var(--aet-duration-fast) var(--aet-ease-out),
      background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .dropzone.dragging {
    border-color: var(--aet-color-accent);
    background: var(--aet-color-accent-soft);
    color: var(--aet-color-text);
  }
  :host([error]) .dropzone { border-color: var(--aet-color-danger); }
  :host([disabled]) .dropzone { opacity: var(--aet-opacity-disabled); }
  .icon { font-size: var(--aet-size-xl); line-height: 1; color: var(--aet-color-accent); }
  .browse {
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-space-1) var(--aet-space-4);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text);
    font: inherit; font-size: var(--aet-size-sm);
    font-weight: var(--aet-weight-semibold); cursor: pointer;
    box-shadow: var(--aet-shadow-sm);
  }
  .browse:hover:not(:disabled) { border-color: var(--aet-color-accent); color: var(--aet-color-accent); }
  .browse:disabled { cursor: not-allowed; }
  input[type="file"] {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  .files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .files:empty { display: none; }
  .file {
    display: flex; align-items: center; gap: var(--aet-space-2);
    padding: var(--aet-space-2) var(--aet-space-3);
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-surface-raised); font-size: var(--aet-size-sm);
  }
  .file .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .file .size { color: var(--aet-color-text-muted); font-variant-numeric: tabular-nums; }
  .remove {
    flex: none; width: 1.75rem; height: 1.75rem; padding: 0;
    border: none; border-radius: var(--aet-radius-sm);
    background: transparent; color: var(--aet-color-text-muted);
    cursor: pointer; line-height: 1;
  }
  .remove:hover:not(:disabled) { background: var(--aet-color-danger-soft); color: var(--aet-color-danger); }
  .hint { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .error { font-size: var(--aet-size-sm); color: var(--aet-color-danger); font-weight: var(--aet-weight-medium); }
  .hint:empty, .error:empty { display: none; }
  @media (forced-colors: active) {
    .dropzone, .file { border-color: CanvasText; }
    .browse { border-color: ButtonText; }
  }
`;

function formatSize(bytes) {
  if (!Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export class AetFileUpload extends AetFormElement {
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'required',
    'name', 'accept', 'multiple', 'max-size', 'drop-label', 'browse-label',
    'remove-label', 'too-large-label'];

  constructor() { super(styles); this._files = []; this._rejected = ''; }

  get files() { return [...this._files]; }
  set files(list) { this._setFiles([...(list || [])], { emit: false }); }
  get multiple() { return this.hasAttribute('multiple'); }

  render() {
    const id = nextId('aet-upload');
    this._fieldId = id;
    this._appendHtml(`
      <div class="field">
        <span class="label" id="${id}-label" part="label"></span>
        <div class="dropzone" part="dropzone">
          <span class="icon" aria-hidden="true">⇪</span>
          <span class="drop-text"></span>
          <button class="browse" part="browse" type="button"></button>
          <input type="file" part="input" id="${id}" tabindex="-1" aria-hidden="true">
        </div>
        <ul class="files" part="files"></ul>
        <span class="hint" id="${id}-hint"></span>
        <span class="error" id="${id}-error" role="alert"></span>
      </div>`);
    this._input = this.$('input');
    this._zone = this.$('.dropzone');
    this.$('.browse').addEventListener('click', () => {
      if (!this.disabled && !this._formDisabled) this._input.click();
    });
    this._input.addEventListener('change', () => {
      this._addFiles([...(this._input.files || [])]);
      this._input.value = '';
    });
    for (const type of ['dragenter', 'dragover']) {
      this._zone.addEventListener(type, (event) => {
        event.preventDefault();
        if (!this.disabled) this._zone.classList.add('dragging');
      });
    }
    for (const type of ['dragleave', 'drop']) {
      this._zone.addEventListener(type, (event) => {
        event.preventDefault();
        this._zone.classList.remove('dragging');
      });
    }
    this._zone.addEventListener('drop', (event) => {
      if (this.disabled || this._formDisabled) return;
      this._addFiles([...(event.dataTransfer?.files || [])]);
    });
    this.$('.files').addEventListener('click', (event) => {
      const btn = event.target.closest?.('.remove');
      if (!btn || btn.disabled) return;
      const index = Number(btn.dataset.index);
      this._setFiles(this._files.filter((_, i) => i !== index));
    });
  }

  _addFiles(incoming) {
    if (!incoming.length) return;
    const maxSize = Number(this.getAttribute('max-size'));
    const accepted = [];
    const rejected = [];
    for (const file of incoming) {
      if (Number.isFinite(maxSize) && maxSize > 0 && file.size > maxSize) rejected.push(file);
      else accepted.push(file);
    }
    this._rejected = rejected.length
      ? (this.getAttribute('too-large-label') || 'File too large: {name}')
        .replace('{name}', rejected.map((f) => f.name).join(', '))
      : '';
    // Rejeição total não apaga a seleção atual (single ou multiple).
    if (!accepted.length) { this.sync(); return; }
    const next = this.multiple ? [...this._files, ...accepted] : accepted.slice(0, 1);
    this._setFiles(next);
  }

  _setFiles(files, { emit = true } = {}) {
    this._files = files;
    if (this._input) this.sync();
    else { this._paintFiles(); this._publish(); }
    if (emit) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      this._emit('aet-change', { files: this.files });
    }
  }

  _paintFiles() {
    const list = this.$('.files');
    if (!list) return;
    const removeLabel = this.getAttribute('remove-label') || 'Remove';
    list.innerHTML = this._files.map((file, i) => `
      <li class="file">
        <span class="name">${esc(file.name)}</span>
        <span class="size">${esc(formatSize(file.size))}</span>
        <button class="remove" type="button" data-index="${i}"
          aria-label="${esc(removeLabel)}: ${esc(file.name)}"
          ${this.disabled ? 'disabled' : ''}>
          <span aria-hidden="true">×</span>
        </button>
      </li>`).join('');
  }

  _publish() {
    try {
      if (typeof FormData !== 'undefined' && this._files.length) {
        const data = new FormData();
        for (const file of this._files) data.append(this.name || 'file', file);
        this._setFormValue(data);
      } else this._setFormValue(null);
    } catch { this._setFormValue(null); }
    if (this._internals?.setValidity) {
      try {
        if (this.required && !this._files.length) {
          this._internals.setValidity({ valueMissing: true },
            'Please select a file.', this.$('.browse'));
        } else this._internals.setValidity({});
      } catch { /* sem validação */ }
    }
  }

  sync() {
    if (!this._input) return;
    const label = this.getAttribute('label') || '';
    this.$('.label').innerHTML = label
      ? `${esc(label)}${this.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}` : '';
    this.$('.drop-text').textContent = this.getAttribute('drop-label')
      || 'Drag and drop files here, or';
    this.$('.browse').textContent = this.getAttribute('browse-label') || 'Browse files';
    this.$('.browse').disabled = this.disabled || Boolean(this._formDisabled);
    this.$('.browse').setAttribute('aria-label',
      `${this.getAttribute('browse-label') || 'Browse files'}${label ? `: ${label}` : ''}`);
    const accept = this.getAttribute('accept');
    if (accept) this._input.setAttribute('accept', accept);
    else this._input.removeAttribute('accept');
    this._input.multiple = this.multiple;
    this._input.disabled = this.disabled || Boolean(this._formDisabled);
    this.$('.hint').textContent = this.getAttribute('hint') || '';
    this.$('.error').textContent = this.getAttribute('error') || this._rejected;
    this._paintFiles();
    this._publish();
  }

  _resetToAttribute() { this._setFiles([], { emit: false }); }
  focus(options) { this.$('.browse')?.focus(options); }
  clear() { this._setFiles([]); }
}

define('aet-file-upload', AetFileUpload);
