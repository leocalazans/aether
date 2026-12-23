/**
 * <aet-timeline label="Histórico da ordem">
 *   <aet-timeline-item title="Ordem criada" time="09:12" datetime="2026-12-23T09:12"
 *                      variant="success|warning|danger|info|neutral">
 *     Descrição do evento.
 *   </aet-timeline-item>
 * </aet-timeline>
 * Linha do tempo semântica (role=list/listitem, <time datetime> quando dado).
 * O ponto colorido é reforço — título/horário carregam o significado.
 * Slot "icon" substitui o ponto.
 */
import { AetElement, define, esc } from '../base.js';

const itemStyles = /* css */ `
  :host { display: block; position: relative; padding-inline-start: var(--aet-space-8); }
  .rail {
    position: absolute; inset-inline-start: calc(var(--aet-space-3) - 1px);
    top: 1.5rem; bottom: calc(var(--aet-space-4) * -1);
    width: 2px; background: var(--aet-color-border);
  }
  :host(:last-child) .rail { display: none; }
  .dot {
    position: absolute; inset-inline-start: 0; top: 0;
    display: inline-flex; align-items: center; justify-content: center;
    width: 1.5rem; height: 1.5rem; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text-muted);
    border: 2px solid var(--aet-color-border-strong);
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-bold);
  }
  :host([variant="success"]) .dot { border-color: var(--aet-color-success); color: var(--aet-color-success); background: var(--aet-color-success-soft); }
  :host([variant="warning"]) .dot { border-color: var(--aet-color-warning); color: var(--aet-color-warning); background: var(--aet-color-warning-soft); }
  :host([variant="danger"]) .dot { border-color: var(--aet-color-danger); color: var(--aet-color-danger); background: var(--aet-color-danger-soft); }
  :host([variant="info"]) .dot { border-color: var(--aet-color-info); color: var(--aet-color-info); background: var(--aet-color-info-soft); }
  .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--aet-space-2); }
  .title { font-weight: var(--aet-weight-semibold); line-height: var(--aet-leading-tight); }
  .title:empty { display: none; }
  time { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted); }
  time:empty { display: none; }
  .body { color: var(--aet-color-text-muted); font-size: var(--aet-size-sm); }
  @media (forced-colors: active) {
    .dot { border-color: CanvasText; }
    .rail { background: CanvasText; }
  }
`;

export class AetTimelineItem extends AetElement {
  static observedAttributes = ['title', 'time', 'datetime', 'variant'];
  constructor() { super(itemStyles); }

  render() {
    this._appendHtml(`
      <span class="rail" aria-hidden="true"></span>
      <span class="dot" part="dot" aria-hidden="true"><slot name="icon"></slot></span>
      <div class="head">
        <span class="title" part="title"></span>
        <time part="time"></time>
      </div>
      <div class="body"><slot></slot></div>`);
  }

  sync() {
    this.setAttribute('role', 'listitem');
    if (!this.$('.title')) return;
    this.$('.title').innerHTML = esc(this.getAttribute('title') || '');
    const time = this.$('time');
    time.textContent = this.getAttribute('time') || '';
    const datetime = this.getAttribute('datetime');
    if (datetime) time.setAttribute('datetime', datetime);
    else time.removeAttribute('datetime');
  }
}
define('aet-timeline-item', AetTimelineItem);

const styles = /* css */ `
  :host { display: block; }
  .timeline { display: flex; flex-direction: column; gap: var(--aet-space-4); }
`;

export class AetTimeline extends AetElement {
  static observedAttributes = ['label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml('<div class="timeline" part="timeline" role="list"><slot></slot></div>');
  }

  sync() {
    const el = this.$('.timeline');
    if (!el) return;
    const label = this.getAttribute('label');
    if (label) el.setAttribute('aria-label', label);
    else el.removeAttribute('aria-label');
  }
}

define('aet-timeline', AetTimeline);
