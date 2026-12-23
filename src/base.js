/**
 * AETHER — base compartilhada dos Web Components `aet-*`.
 *
 * Regras do sistema (válidas para todo componente):
 * - Só tokens semânticos `--aet-*` (definidos em tokens/aether.css).
 *   Nenhum hex/rgb literal em src/ — cada linguagem é um sistema completo
 *   em tokens (geometria, material, tipografia, motion, ritmo, navegação)
 *   e chega aqui só por custom properties: nenhum ramo por linguagem.
 * - Shadow DOM aberto; custom properties herdam através do shadow, então
 *   trocar linguagem/tema no ancestral re-tematiza tudo sem JS.
 * - Foco visível, reduced-motion e forced-colors tratados aqui uma vez.
 */

/** Estilos transversais injetados em todo shadow root. */
export const baseStyles = /* css */ `
  :host {
    box-sizing: border-box;
    font-family: var(--aet-font-body, var(--aet-font-sans));
    font-size: var(--aet-size-md);
    line-height: var(--aet-leading-normal);
    color: var(--aet-color-text);
  }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: inherit; }
  :focus-visible {
    outline: var(--aet-border-focus-width, 2px) solid var(--aet-color-focus);
    outline-offset: var(--aet-border-focus-offset, 2px);
  }
  ::selection {
    background: var(--aet-color-accent-soft);
    color: var(--aet-color-text);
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

/**
 * Superfície material da linguagem. No Glass é vidro líquido de verdade:
 * fundo translúcido (color-mix com a opacidade do token de efeito) +
 * refração simulada (backdrop blur + saturate + brightness) + sheen
 * especular diagonal (gradiente da cor specular com a força do token de
 * highlight) — a luz pegando na superfície. O rim especular das bordas
 * vem dos insets de --aet-shadow-* e da hairline --aet-color-surface-border.
 * Nas demais linguagens opacidade=1, blur=0 e highlight=0: degrada para
 * superfície sólida comum, sem ramo por linguagem.
 * Fallbacks: fundo sólido antes das camadas (sem color-mix, fica sólido);
 * sem backdrop-filter, com prefers-reduced-transparency ou forced-colors,
 * tokens/aether.css zera o efeito e volta as opacidades a 1 (sólido).
 * Uso: ${glassSurface()} ou ${glassSurface('--aet-color-surface-raised',
 * '--aet-effect-surface-raised-opacity')}; em hover, passe
 * '--aet-effect-highlight-hover-opacity' como terceiro argumento para o
 * especular acender junto com --aet-shadow-hover.
 */
export function glassSurface(
  color = '--aet-color-surface',
  opacity = '--aet-effect-surface-opacity',
  highlight = '--aet-effect-highlight-opacity',
) {
  return /* css */ `
  background: var(${color});
  background:
    linear-gradient(135deg,
      color-mix(in srgb, var(--aet-color-specular)
        calc(var(${highlight}, 0) * 100%), transparent),
      transparent 46%),
    color-mix(in srgb,
      var(${color}) calc(var(${opacity}, 1) * 100%),
      transparent);
  -webkit-backdrop-filter: blur(var(--aet-effect-blur, 0px))
    saturate(var(--aet-effect-saturate, 1))
    brightness(var(--aet-effect-brightness, 1));
  backdrop-filter: blur(var(--aet-effect-blur, 0px))
    saturate(var(--aet-effect-saturate, 1))
    brightness(var(--aet-effect-brightness, 1));
`;
}

/**
 * State layer: véu translúcido da linguagem sobre a cor base (hover/
 * pressed sem trocar a cor — é assim que MDL e Glass respondem; no Fun o
 * véu é fraco porque quem responde é a sombra dura + o deslocamento).
 * Uso como background-image sobre um background-color já declarado:
 *   background-image: ${stateLayer('--aet-color-state-hover')};
 */
export function stateLayer(color = '--aet-color-state-hover') {
  return `linear-gradient(var(${color}), var(${color}))`;
}

/** Registra um elemento uma única vez (importar src/index.js 2x é seguro). */
/** getComputedStyle seguro fora do browser (SSR/testes sem window global). */
export function computedStyle(el) {
  const view = el?.ownerDocument?.defaultView;
  const fn = view?.getComputedStyle ?? globalThis.getComputedStyle;
  return fn ? fn.call(view ?? globalThis, el) : {};
}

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
