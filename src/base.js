/**
 * AETHER — base compartilhada dos Web Components `aet-*`.
 *
 * Regras do sistema (válidas para todo componente):
 * - Só tokens semânticos `--aet-*` (definidos em tokens/aether.css por outra
 *   frente). Nenhum hex/rgb literal em src/ — temperamento por linguagem
 *   (glass/fun/mdl/minimal), tema e densidade chegam pelos tokens.
 * - Shadow DOM aberto; custom properties herdam através do shadow, então
 *   trocar linguagem/tema no ancestral re-tematiza tudo sem JS.
 * - Foco visível, reduced-motion e forced-colors tratados aqui uma vez.
 */

/** Estilos transversais injetados em todo shadow root. */
export const baseStyles = /* css */ `
  :host {
    box-sizing: border-box;
    font-family: var(--aet-font-sans);
    font-size: var(--aet-size-md);
    line-height: var(--aet-leading-normal);
    color: var(--aet-color-text);
  }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: inherit; }
  :focus-visible {
    outline: 2px solid var(--aet-color-focus);
    outline-offset: 2px;
  }
  button, input, select, textarea { font: inherit; color: inherit; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
  @media (forced-colors: active) {
    :focus-visible { outline-color: Highlight; }
  }
`;

/** Superfície "vidro": opacidade + blur vêm dos tokens da linguagem. */
export const glassSurface = /* css */ `
  background: color-mix(in srgb,
    var(--aet-color-surface) calc(var(--aet-effect-surface-opacity, 1) * 100%),
    transparent);
  backdrop-filter: blur(var(--aet-effect-blur, 0px));
  -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px));
`;

/** Registra um elemento uma única vez (importar src/index.js 2x é seguro). */
export function define(name, ctor) {
  if (typeof customElements !== 'undefined' && !customElements.get(name)) {
    customElements.define(name, ctor);
  }
}

/** Escapa texto vindo de atributo antes de interpolar em innerHTML. */
export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

let uid = 0;
/** Id único p/ associar label/hint/error/tooltip dentro do shadow. */
export function nextId(prefix = 'aet') {
  uid += 1;
  return `${prefix}-${uid}`;
}

/**
 * Classe base: cria o shadow root, renderiza uma vez no connect e chama
 * `sync()` a cada mudança de atributo observado. Subclasses implementam
 * `render()` (monta o DOM interno e liga listeners) e `sync()` (reflete
 * atributos/propriedades no DOM interno sem remontar).
 */
export class AetElement extends HTMLElement {
  constructor(styles = '') {
    super();
    this._styles = styles;
    this._rendered = false;
    this.attachShadow({ mode: 'open' });
    // ElementInternals é opcional: sem suporte, o componente continua
    // funcionando (só não participa de <form>/validação nativa).
    try {
      this._internals = typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : null;
    } catch {
      this._internals = null;
    }
  }

  connectedCallback() {
    if (!this._rendered) {
      this._rendered = true;
      this.shadowRoot.innerHTML = `<style>${baseStyles}${this._styles}</style>`;
      this.render();
    }
    this.sync();
    // Via parser (HTML declarativo), os filhos podem ainda não existir no
    // connectedCallback; um segundo sync no microtask pega o DOM completo.
    queueMicrotask(() => { if (this.isConnected && this._rendered) this.sync(); });
  }

  attributeChangedCallback() {
    if (this._rendered) this.sync();
  }

  /** Sobrescrever: montar DOM interno (append no shadowRoot) + listeners. */
  render() {}

  /** Sobrescrever: refletir estado atual no DOM interno. */
  sync() {}

  /**
   * Acrescenta markup ao shadow root. (ShadowRoot.insertAdjacentHTML não
   * existe em todo ambiente — ex.: happy-dom — então vai via <template>.)
   */
  _appendHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    this.shadowRoot.append(template.content.cloneNode(true));
  }

  /** Atalho: elemento interno por seletor. */
  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }

  /** Publica valor no form associado, se houver suporte. */
  _setFormValue(value) {
    try { this._internals?.setFormValue?.(value); } catch { /* sem form */ }
  }

  /** Espelha a validade do controle interno no host (form-associated). */
  _mirrorValidity(control) {
    if (!this._internals?.setValidity || !control?.validity) return;
    try {
      if (control.validity.valid) this._internals.setValidity({});
      else this._internals.setValidity(control.validity, control.validationMessage, control);
    } catch { /* ambiente sem validação */ }
  }

  /** Dispara evento customizado que atravessa o shadow (bubbles+composed). */
  _emit(type, detail) {
    return this.dispatchEvent(new CustomEvent(type, {
      bubbles: true, composed: true, cancelable: true, detail,
    }));
  }
}

/**
 * Base dos controles de formulário (input/textarea/select/checkbox/switch/
 * radio/button): formAssociated + ElementInternals com fallback gracioso.
 * Eventos nativos `input`/`change` do controle interno são composed e
 * retargetados para o host — quem escuta no host recebe o evento uma vez,
 * já com `value`/`checked` do host sincronizados (nosso listener interno
 * roda antes na fase de bubble).
 */
export class AetFormElement extends AetElement {
  static formAssociated = true;

  get name() { return this.getAttribute('name') ?? ''; }
  set name(value) { this.setAttribute('name', value); }

  get required() { return this.hasAttribute('required'); }
  set required(value) { this.toggleAttribute('required', Boolean(value)); }

  get form() { return this._internals?.form ?? null; }

  /** Chamado pelo browser ao resetar o form: volta ao atributo inicial. */
  formResetCallback() {
    this._resetToAttribute?.();
  }

  /** Chamado quando um fieldset ancestral é desabilitado/habilitado. */
  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
    if (this._rendered) this.sync();
  }
}
