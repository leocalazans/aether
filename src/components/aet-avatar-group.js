/**
 * <aet-avatar-group max="4" size="sm|md|lg" label="Equipe da oficina">
 *   <aet-avatar name="Ana Souza"></aet-avatar> ...
 * </aet-avatar-group>
 * Pilha de avatares sobrepostos. Acima de `max`, o excedente vira "+N"
 * (com aria-label listando quantos ficaram ocultos). `size` é aplicado aos
 * filhos que não declaram o próprio. O grupo tem role="group" + label.
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .group { display: inline-flex; align-items: center; }
  ::slotted(aet-avatar) {
    margin-inline-start: calc(var(--aet-space-2) * -1);
    border-radius: var(--aet-radius-pill);
    box-shadow: 0 0 0 2px var(--aet-color-bg);
  }
  ::slotted(aet-avatar:first-child) { margin-inline-start: 0; }
  .overflow {
    display: none; align-items: center; justify-content: center;
    margin-inline-start: calc(var(--aet-space-2) * -1);
    width: 2.5rem; height: 2.5rem; flex: none;
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised); color: var(--aet-color-text-muted);
    border: var(--aet-border-width) solid var(--aet-color-border-strong);
    box-shadow: 0 0 0 2px var(--aet-color-bg);
    font-size: var(--aet-size-xs); font-weight: var(--aet-weight-semibold);
  }
  :host([size="sm"]) .overflow { width: 1.75rem; height: 1.75rem; }
  :host([size="lg"]) .overflow { width: 3.5rem; height: 3.5rem; font-size: var(--aet-size-sm); }
  @media (forced-colors: active) { .overflow { border-color: CanvasText; } }
`;

export class AetAvatarGroup extends AetElement {
  static observedAttributes = ['max', 'size', 'label', 'overflow-label'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <span class="group" part="group" role="group">
        <slot></slot>
        <span class="overflow" part="overflow" role="img"></span>
      </span>`);
    this.$('slot').addEventListener('slotchange', () => this.sync());
  }

  sync() {
    const group = this.$('.group');
    if (!group) return;
    const label = this.getAttribute('label');
    if (label) group.setAttribute('aria-label', label);
    else group.removeAttribute('aria-label');
    const avatars = [...this.querySelectorAll(':scope > aet-avatar')];
    const size = this.getAttribute('size');
    if (size) {
      for (const avatar of avatars) {
        if (!avatar.hasAttribute('size')) avatar.setAttribute('size', size);
      }
    }
    const max = Number(this.getAttribute('max'));
    const overflow = this.$('.overflow');
    if (Number.isInteger(max) && max > 0 && avatars.length > max) {
      avatars.forEach((avatar, i) => { avatar.hidden = i >= max; });
      const hidden = avatars.length - max;
      overflow.style.display = 'inline-flex';
      overflow.textContent = `+${hidden}`;
      const template = this.getAttribute('overflow-label') || '{count} more';
      overflow.setAttribute('aria-label', template.replace('{count}', String(hidden)));
    } else {
      avatars.forEach((avatar) => { avatar.hidden = false; });
      overflow.style.display = 'none';
      overflow.removeAttribute('aria-label');
    }
  }
}

define('aet-avatar-group', AetAvatarGroup);
