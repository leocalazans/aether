/**
 * <aet-pdf-viewer src="/docs/manual.pdf" label="Workshop manual"
 *                 height="36rem"></aet-pdf-viewer>
 * <aet-pdf-viewer src="/docs/manual.pdf" aspect="4 / 3"></aet-pdf-viewer>
 *
 * Visualizador de PDF embutido usando o renderizador NATIVO do browser
 * (<object type="application/pdf">): sem biblioteca, sem canvas próprio.
 * Barra tokenizada com o nome do arquivo e ações reais de abrir/baixar
 * (<a> de verdade); dentro do <object>, fallback acessível (mensagem +
 * links de abrir/baixar) para browsers/ambientes que não embutem PDF.
 * Sem `src`, mostra estado vazio acessível (role="status"), nunca erro.
 *
 * LIMITE (por desenho): a renderização é do browser — não há API de
 * página atual, zoom, busca ou seleção de texto controlável pelo
 * componente, e a barra de ferramentas interna varia por browser e não
 * é tematizável por tokens. Quem precisa controlar página/zoom deve
 * usar um renderizador próprio (ex.: PDF.js) fora deste componente;
 * aqui o contrato é "mostrar o documento + abrir/baixar".
 *
 * Atributos: `src`, `label` (nome acessível/título do documento;
 * padrão: nome do arquivo derivado do src), `file-name` (sobrescreve o
 * nome exibido na barra), `height` (comprimento CSS, ex. "36rem",
 * "70vh"; número puro vira px), `aspect` (aspect-ratio CSS, ex.
 * "4 / 3"; quando presente, vence `height`), `locale`.
 * Labels personalizáveis (padrão EN; `locale="pt-BR"` troca o padrão):
 * `open-label` ("Open"), `download-label` ("Download"),
 * `empty-label` ("No document to show."),
 * `fallback-label` ("Your browser cannot display this PDF inline.").
 * Propriedades espelham `src`/`label`. Parts: frame, toolbar,
 * file-name, actions, viewport, object, empty.
 */
import { AetElement, define, esc, glassSurface } from '../base.js';

const STRINGS = {
  en: {
    open: 'Open', download: 'Download', empty: 'No document to show.',
    fallback: 'Your browser cannot display this PDF inline.',
    document: 'PDF document',
  },
  pt: {
    open: 'Abrir', download: 'Baixar', empty: 'Nenhum documento para mostrar.',
    fallback: 'Seu navegador não consegue exibir este PDF embutido.',
    document: 'Documento PDF',
  },
};

/** Nome de arquivo legível a partir do src (sem query/hash, decodificado). */
export function pdfFileName(src) {
  if (!src) return '';
  try {
    const path = String(src).split(/[?#]/)[0];
    const last = path.split('/').filter(Boolean).pop() || '';
    return decodeURIComponent(last);
  } catch {
    return '';
  }
}

const LENGTH = /^\d+(?:\.\d+)?(?:px|rem|em|vh|vw|svh|dvh|%)$/;
const ASPECT = /^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?$/;

const styles = /* css */ `
  :host { display: block; }
  .frame {
    ${glassSurface()}
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    overflow: hidden;
  }
  .toolbar {
    display: flex; align-items: center; gap: var(--aet-space-3);
    padding: var(--aet-space-2) var(--aet-space-4);
    border-bottom: var(--aet-border-width) solid var(--aet-color-border);
    background: var(--aet-color-surface-raised);
  }
  .file-name {
    flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; color: var(--aet-color-text);
    font-family: var(--aet-font-display);
    font-size: var(--aet-size-sm);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
  }
  .actions { display: inline-flex; gap: var(--aet-space-2); flex: none; }
  .action {
    display: inline-flex; align-items: center;
    min-height: var(--aet-control-height-sm);
    padding: var(--aet-control-padding-y) var(--aet-control-padding-x);
    border: var(--aet-nav-item-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-nav-item-radius);
    background: var(--aet-color-surface); color: var(--aet-color-link);
    font-family: var(--aet-font-display); font-size: var(--aet-size-sm);
    font-weight: var(--aet-type-nav-weight);
    letter-spacing: var(--aet-type-nav-tracking);
    text-decoration: none; box-shadow: var(--aet-shadow-sm);
    transition: background-color var(--aet-duration-fast) var(--aet-ease-out);
  }
  .action:hover { background: var(--aet-color-nav-hover-bg); }
  .viewport {
    height: var(--_height, calc(var(--aet-space-16) * 4));
    background: var(--aet-color-surface-sunken);
  }
  .viewport.aspect { height: auto; aspect-ratio: var(--_aspect); }
  object { display: block; width: 100%; height: 100%; border: none; }
  .fallback {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: var(--aet-space-3); height: 100%;
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    text-align: center; color: var(--aet-color-text-muted);
  }
  .fallback p { margin: 0; }
  .fallback .actions { justify-content: center; }
  .empty {
    padding: calc(var(--aet-layout-stack-gap) * 2) var(--aet-layout-card-pad-x);
    text-align: center; color: var(--aet-color-text-muted);
    border: var(--aet-border-width) dashed var(--aet-color-border-strong);
    border-radius: var(--aet-radius-lg);
  }
  @media (forced-colors: active) {
    .frame, .toolbar { border-color: CanvasText; box-shadow: none; }
    .action { border-color: ButtonText; color: LinkText; }
    .empty { border-color: CanvasText; }
  }
`;

export class AetPdfViewer extends AetElement {
  static observedAttributes = ['src', 'label', 'file-name', 'height', 'aspect',
    'locale', 'open-label', 'download-label', 'empty-label', 'fallback-label'];

  constructor() { super(styles); }

  get src() { return this.getAttribute('src') || ''; }
  set src(value) {
    if (value) this.setAttribute('src', value);
    else this.removeAttribute('src');
  }
  get label() { return this.getAttribute('label') || ''; }
  set label(value) { this.setAttribute('label', value); }
  get locale() {
    return this.getAttribute('locale')
      || (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  }
  get _t() { return this.locale.toLowerCase().startsWith('pt') ? STRINGS.pt : STRINGS.en; }

  render() {
    this._appendHtml('<div class="host" part="frame"></div>');
    this._host = this.$('.host');
  }

  sync() {
    if (!this._host) return;
    const t = this._t;
    const src = this.src.trim();
    if (!src) {
      this._host.innerHTML =
        `<div class="empty" part="empty" role="status">${esc(this.getAttribute('empty-label') || t.empty)}</div>`;
      return;
    }
    const fileName = this.getAttribute('file-name') || pdfFileName(src) || t.document;
    const title = this.label || fileName;
    const openLabel = this.getAttribute('open-label') || t.open;
    const downloadLabel = this.getAttribute('download-label') || t.download;
    const fallbackLabel = this.getAttribute('fallback-label') || t.fallback;
    const actions = `
      <span class="actions" part="actions">
        <a class="action" href="${esc(src)}" target="_blank" rel="noopener noreferrer"
           aria-label="${esc(`${openLabel}: ${fileName}`)}">${esc(openLabel)}</a>
        <a class="action" href="${esc(src)}" download="${esc(fileName)}"
           aria-label="${esc(`${downloadLabel}: ${fileName}`)}">${esc(downloadLabel)}</a>
      </span>`;

    const height = this.getAttribute('height')?.trim() || '';
    const aspect = this.getAttribute('aspect')?.trim() || '';
    const useAspect = ASPECT.test(aspect);
    const heightCss = /^\d+(?:\.\d+)?$/.test(height) ? `${height}px`
      : LENGTH.test(height) ? height : '';
    const viewportStyle = useAspect ? `--_aspect:${aspect.replace(/\s+/g, '')}`
      : heightCss ? `--_height:${heightCss}` : '';

    this._host.innerHTML = `
      <div class="frame">
        <div class="toolbar" part="toolbar">
          <span class="file-name" part="file-name" title="${esc(fileName)}">${esc(fileName)}</span>
          ${actions}
        </div>
        <div class="viewport${useAspect ? ' aspect' : ''}" part="viewport"
             ${viewportStyle ? `style="${esc(viewportStyle)}"` : ''}>
          <object part="object" data="${esc(src)}" type="application/pdf"
                  title="${esc(title)}" aria-label="${esc(title)}">
            <div class="fallback">
              <p>${esc(fallbackLabel)}</p>
              ${actions}
            </div>
          </object>
        </div>
      </div>`;
  }
}

define('aet-pdf-viewer', AetPdfViewer);
