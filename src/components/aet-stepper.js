/**
 * <aet-stepper orientation="horizontal|vertical" label="Progresso" clickable>
 *   <aet-step label="Recebido" state="complete|current|upcoming|error"
 *             description="09:12"></aet-step>
 * </aet-stepper>
 * Indicador de etapas (role=list/listitem, aria-current="step" na atual).
 * Estado nunca é só cor: ícone + texto sr-only do estado. Com `clickable`,
 * etapas viram botões e emitem `aet-step-select` { index, label }.
 */
import { AetElement, baseStyles, define, esc } from '../base.js';

const ICONS = { complete: '✓', error: '!', current: '', upcoming: '' };

const stepStyles = /* css */ `
  :host { display: block; flex: 1; position: relative; }
  .step {
    display: flex; align-items: center; gap: var(--aet-space-2);
    width: 100%; padding: var(--aet-space-1);
    background: transparent; border: none; font: inherit; text-align: start;
    color: var(--aet-color-text-muted);
  }
  button.step { cursor: pointer; border-radius: var(--aet-radius-md); }
  button.step:hover:not(:disabled) { background: var(--aet-color-accent-soft); }
  button.step:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .marker {
    flex: none; display: inline-flex; align-items: center; justify-content: center;
    width: 2rem; height: 2rem; border-radius: var(--aet-radius-pill);
    border: 2px solid var(--aet-color-border-strong);
    background: var(--aet-color-surface-raised);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-semibold);
  }
  :host([state="complete"]) .marker {
    background: var(--aet-color-success); border-color: var(--aet-color-success);
    color: var(--aet-color-on-success);
  }
  :host([state="current"]) .marker {
    border-color: var(--aet-color-accent); color: var(--aet-color-accent);
    background: var(--aet-color-accent-soft);
    box-shadow: 0 0 0 3px var(--aet-color-accent-soft);
  }
  :host([state="error"]) .marker {
    background: var(--aet-color-danger); border-color: var(--aet-color-danger);
    color: var(--aet-color-on-danger);
  }
  .text { display: flex; flex-direction: column; min-width: 0; }
  .label { font-weight: var(--aet-weight-medium); line-height: var(--aet-leading-tight); }
  :host([state="current"]) .label { color: var(--aet-color-text); font-weight: var(--aet-weight-semibold); }
  :host([state="complete"]) .label { color: var(--aet-color-text); }
  .description { font-size: var(--aet-size-xs); color: var(--aet-color-text-muted); }
  .description:empty { display: none; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .marker { border-color: CanvasText; }
    :host([state="current"]) .marker { border-color: Highlight; }
  }
`;

export class AetStep extends AetElement {
  static observedAttributes = ['label', 'description', 'state', 'disabled'];
  constructor() { super(stepStyles); }

  get state() { return this.getAttribute('state') || 'upcoming'; }

  render() { this._build(); }

  _build() {
    const clickable = this.closest('aet-stepper')?.hasAttribute('clickable');
    const tag = clickable ? 'button' : 'div';
    this.shadowRoot.innerHTML = `<style>${baseStyles}${this._styles}</style>`;
    this._appendHtml(`
      <${tag} class="step" part="step" ${tag === 'button' ? 'type="button"' : ''}>
        <span class="marker" part="marker" aria-hidden="true"></span>
        <span class="text">
          <span class="label"></span>
          <span class="description"></span>
          <slot></slot>
        </span>
        <span class="sr-only state-text"></span>
      </${tag}>`);
    this._step = this.$('.step');
    this._step.addEventListener('click', () => {
      const stepper = this.closest('aet-stepper');
      if (!stepper?.hasAttribute('clickable') || this.disabled) return;
      const index = [...stepper.querySelectorAll(':scope > aet-step')].indexOf(this);
      stepper._emit('aet-step-select', { index, label: this.getAttribute('label') || '' });
    });
    this._syncStep();
  }

  _syncStep() {
    if (!this._step) return;
    const stepper = this.closest('aet-stepper');
    const index = stepper
      ? [...stepper.querySelectorAll(':scope > aet-step')].indexOf(this) : 0;
    const icon = ICONS[this.state];
    this.$('.marker').textContent = icon || String(index + 1);
    this.$('.label').innerHTML = esc(this.getAttribute('label') || '');
    this.$('.description').textContent = this.getAttribute('description') || '';
    this.$('.state-text').textContent = `(${this.state})`;
    if (this.state === 'current') this.setAttribute('aria-current', 'step');
    else this.removeAttribute('aria-current');
    if (this._step.tagName === 'BUTTON') this._step.disabled = this.disabled;
  }

  sync() {
    this.setAttribute('role', 'listitem');
    const clickable = this.closest('aet-stepper')?.hasAttribute('clickable');
    const wanted = clickable ? 'BUTTON' : 'DIV';
    if (this._rendered && this._step && this._step.tagName !== wanted) this._build();
    else this._syncStep();
  }
}
define('aet-step', AetStep);

const styles = /* css */ `
  :host { display: block; }
  .stepper { display: flex; gap: var(--aet-space-2); align-items: flex-start; }
  :host([orientation="vertical"]) .stepper { flex-direction: column; }
  ::slotted(aet-step) { position: relative; }
  ::slotted(aet-step:not(:last-child))::after {
    content: ""; position: absolute; top: 1.125rem;
    inset-inline-start: calc(2rem + var(--aet-space-2));
    inset-inline-end: calc(var(--aet-space-2) * -1);
    height: 2px; background: var(--aet-color-border);
  }
  :host([orientation="vertical"]) ::slotted(aet-step:not(:last-child))::after {
    top: calc(2rem + var(--aet-space-2)); bottom: calc(var(--aet-space-2) * -1);
    inset-inline-start: 1.125rem; inset-inline-end: auto;
    width: 2px; height: auto;
  }
  @media (forced-colors: active) {
    ::slotted(aet-step:not(:last-child))::after { background: CanvasText; }
  }
`;

export class AetStepper extends AetElement {
  static observedAttributes = ['orientation', 'label', 'clickable'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<div class="stepper" part="stepper" role="list"><slot></slot></div>');
    this.$('slot').addEventListener('slotchange', () => this._syncSteps());
  }

  _syncSteps() {
    for (const step of this.querySelectorAll(':scope > aet-step')) step.sync?.();
  }

  sync() {
    const el = this.$('.stepper');
    if (!el) return;
    const label = this.getAttribute('label');
    if (label) el.setAttribute('aria-label', label);
    else el.removeAttribute('aria-label');
    this._syncSteps();
  }
}

define('aet-stepper', AetStepper);
