/**
 * <aet-stat label="Ordens no mês" value="128" delta="+12%"
 *           trend="up|down|flat" description="vs. mês anterior"></aet-stat>
 * Número de destaque (KPI). A tendência nunca é só cor/seta: o delta carrega
 * texto e o aria-label resume "label: value, delta (up/down)".
 * Slots: default substitui a descrição; "icon" ao lado do label.
 */
import { AetElement, define, esc } from '../base.js';

const ARROWS = { up: '↑', down: '↓', flat: '→' };

const styles = /* css */ `
  :host { display: block; }
  .stat { display: flex; flex-direction: column; gap: var(--aet-space-1); }
  .label {
    display: flex; align-items: center; gap: var(--aet-space-2);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
    color: var(--aet-color-text-muted);
    letter-spacing: var(--aet-tracking-wide); text-transform: uppercase;
  }
  .value {
    font-family: var(--aet-font-display); font-size: var(--aet-size-display);
    font-weight: var(--aet-weight-bold); line-height: var(--aet-leading-tight);
    color: var(--aet-color-text);
  }
  .delta {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-semibold);
    color: var(--aet-color-text-muted);
  }
  .delta:empty { display: none; }
  :host([trend="up"]) .delta { color: var(--aet-color-success); }
  :host([trend="down"]) .delta { color: var(--aet-color-danger); }
  .description { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  .description:empty { display: none; }
  @media (forced-colors: active) { .delta { color: CanvasText; } }
`;

export class AetStat extends AetElement {
  static observedAttributes = ['label', 'value', 'delta', 'trend', 'description'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <div class="stat" part="stat">
        <div class="label" part="label"><slot name="icon"></slot><span class="label-text"></span></div>
        <div class="value" part="value"></div>
        <div class="delta" part="delta"></div>
        <div class="description"><slot></slot><span class="description-text"></span></div>
      </div>`);
  }

  sync() {
    if (!this.$('.stat')) return;
    const label = this.getAttribute('label') || '';
    const value = this.getAttribute('value') || '';
    const delta = this.getAttribute('delta') || '';
    const trend = this.getAttribute('trend') || '';
    this.$('.label-text').textContent = label;
    this.$('.value').textContent = value;
    this.$('.delta').innerHTML = delta
      ? `<span aria-hidden="true">${ARROWS[trend] || ''}</span> ${esc(delta)}`
      : '';
    this.$('.description-text').textContent = this.getAttribute('description') || '';
    const summary = [label && value ? `${label}: ${value}` : value,
      delta ? `${delta}${trend ? ` (${trend})` : ''}` : ''].filter(Boolean).join(', ');
    if (summary) {
      this.setAttribute('role', 'group');
      this.setAttribute('aria-label', summary);
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
    }
  }
}

define('aet-stat', AetStat);
