/**
 * <div aria-busy="true" aria-label="Carregando ordens">
 *   <aet-skeleton variant="text" lines="3"></aet-skeleton>
 *   <aet-skeleton variant="circle"></aet-skeleton>
 *   <aet-skeleton variant="rect" width="100%" height="8rem"></aet-skeleton>
 * </div>
 *
 * O skeleton em si é aria-hidden (é enfeite); quem anuncia o carregamento é
 * o PAI com aria-busy="true" (+ aria-label/role=status conforme o caso) —
 * retire o aria-busy quando o conteúdo real chegar. Animação desliga com
 * prefers-reduced-motion (baseStyles).
 */
import { AetElement, define } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .lines { display: flex; flex-direction: column; gap: var(--aet-space-2); }
  .bone {
    background: var(--aet-color-surface-sunken);
    background-image: linear-gradient(100deg, transparent 30%,
      var(--aet-color-state-hover) 50%, transparent 70%);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-sm);
    animation: aet-skeleton-pulse calc(var(--aet-duration-slow) * 3)
      var(--aet-ease-out) infinite alternate;
  }
  .bone.text { height: 1em; width: 100%; }
  .bone.text:last-child { width: 60%; }
  .bone.circle {
    width: 2.5rem; height: 2.5rem; border-radius: var(--aet-radius-avatar);
  }
  .bone.rect { width: 100%; height: 6rem; border-radius: var(--aet-radius-md); }
  @keyframes aet-skeleton-pulse {
    from { opacity: 0.45; }
    to { opacity: 1; }
  }
  @media (forced-colors: active) {
    .bone { border: var(--aet-border-width) solid CanvasText; animation: none; }
  }
`;

export class AetSkeleton extends AetElement {
  static observedAttributes = ['variant', 'lines', 'width', 'height'];
  constructor() { super(styles); }

  render() {
    this.setAttribute('aria-hidden', 'true');
    this._appendHtml('<div class="lines"></div>');
  }

  sync() {
    const box = this.$('.lines');
    if (!box) return;
    const variant = this.getAttribute('variant') || 'text';
    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    const sizeStyle = [
      width ? `width:${width}` : '',
      height ? `height:${height}` : '',
    ].filter(Boolean).join(';');
    if (variant === 'text') {
      const lines = Math.min(20, Math.max(1, Number(this.getAttribute('lines')) || 1));
      box.innerHTML = Array.from({ length: lines },
        () => `<span class="bone text" style="${sizeStyle}"></span>`).join('');
    } else {
      box.innerHTML = `<span class="bone ${variant === 'circle' ? 'circle' : 'rect'}"
        style="${sizeStyle}"></span>`;
    }
  }
}

define('aet-skeleton', AetSkeleton);
