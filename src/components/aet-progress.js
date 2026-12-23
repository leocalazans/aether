/**
 * <aet-progress value="40" max="100" label="Importando peças"></aet-progress>
 * <aet-progress indeterminate label="Carregando"></aet-progress>
 * role="progressbar" com aria-valuenow/min/max; indeterminado omite o now.
 * Mostra o percentual ao lado salvo atributo `hide-value`.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .row { display: flex; align-items: center; gap: var(--aet-space-3); }
  .track {
    flex: 1; height: var(--aet-layout-progress-height); overflow: hidden;
    background: var(--aet-color-surface-sunken);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-sm);
    box-shadow: var(--aet-shadow-inset);
  }
  .bar {
    height: 100%; width: 0;
    background: var(--aet-color-accent);
    background-image: linear-gradient(180deg,
      color-mix(in srgb, var(--aet-color-specular)
        calc(var(--aet-effect-highlight-opacity) * 100%), transparent),
      transparent 60%);
    border-radius: var(--aet-radius-sm);
    transition: width var(--aet-duration-normal) var(--aet-ease-out);
  }
  :host([variant="success"]) .bar { background: var(--aet-color-success); }
  :host([variant="warning"]) .bar { background: var(--aet-color-warning); }
  :host([variant="danger"]) .bar { background: var(--aet-color-danger); }
  :host([indeterminate]) .bar {
    width: 40%;
    animation: aet-progress-slide var(--aet-duration-slow) var(--aet-ease-out) infinite alternate;
  }
  @keyframes aet-progress-slide {
    from { transform: translateX(-60%); }
    to { transform: translateX(210%); }
  }
  .value {
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
    font-family: var(--aet-font-mono); min-width: 3ch; text-align: right;
  }
  :host([hide-value]) .value, :host([indeterminate]) .value { display: none; }
  @media (forced-colors: active) {
    .track { border-color: CanvasText; }
    .bar { background: Highlight; forced-color-adjust: none; }
  }
`;

export class AetProgress extends AetElement {
  static observedAttributes = ['value', 'max', 'label', 'indeterminate',
    'variant', 'hide-value'];
  constructor() { super(styles); }

  get max() { return Math.max(0, Number(this.getAttribute('max')) || 100); }
  set max(value) { this.setAttribute('max', String(value)); }

  get value() {
    return Math.min(this.max, Math.max(0, Number(this.getAttribute('value')) || 0));
  }
  set value(value) { this.setAttribute('value', String(value)); }

  get indeterminate() { return this.hasAttribute('indeterminate'); }
  set indeterminate(value) { this.toggleAttribute('indeterminate', Boolean(value)); }

  render() {
    this._appendHtml(`
      <div class="row">
        <div class="track" part="track" role="progressbar"
             aria-valuemin="0" aria-valuemax="100">
          <div class="bar" part="bar"></div>
        </div>
        <span class="value" aria-hidden="true"></span>
      </div>`);
  }

  sync() {
    const track = this.$('.track');
    if (!track) return;
    const { value, max } = this;
    const percent = max > 0 ? Math.round((value / max) * 100) : 0;
    track.setAttribute('aria-valuemax', String(max));
    track.setAttribute('aria-label', this.getAttribute('label') || 'Progresso');
    if (this.indeterminate) {
      track.removeAttribute('aria-valuenow');
      track.removeAttribute('aria-valuetext');
    } else {
      track.setAttribute('aria-valuenow', String(value));
      track.setAttribute('aria-valuetext', `${percent}%`);
      this.$('.bar').style.width = `${percent}%`;
    }
    this.$('.value').textContent = `${percent}%`;
  }
}

define('aet-progress', AetProgress);
