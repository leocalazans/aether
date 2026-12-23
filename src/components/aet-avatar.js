/**
 * <aet-avatar name="Leonardo Calazans" src="/foto.jpg" size="sm|md|lg|xl">
 * `initials="LC"` força as iniciais (sem `name`).
 * </aet-avatar>
 * Com `src`, mostra a imagem (alt = name); sem imagem (ou se ela falhar),
 * mostra as iniciais do nome. Decorativo quando `name` está vazio.
 */
import { AetElement, define, esc } from '../base.js';

const styles = /* css */ `
  :host { display: inline-block; }
  .avatar {
    display: inline-flex; align-items: center; justify-content: center;
    width: 2.5rem; height: 2.5rem; flex: none; overflow: hidden;
    border-radius: var(--aet-radius-avatar);
    background: var(--aet-color-accent-soft);
    color: var(--aet-color-accent);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    box-shadow: var(--aet-shadow-sm);
    font-family: var(--aet-font-display);
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    font-size: var(--aet-size-sm); line-height: 1; user-select: none;
  }
  :host([size="sm"]) .avatar { width: 1.75rem; height: 1.75rem; font-size: var(--aet-size-xs); }
  :host([size="lg"]) .avatar { width: 3.5rem; height: 3.5rem; font-size: var(--aet-size-lg); }
  :host([size="xl"]) .avatar { width: 5rem; height: 5rem; font-size: var(--aet-size-xl); }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  @media (forced-colors: active) {
    .avatar { border-color: CanvasText; }
  }
`;

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export class AetAvatar extends AetElement {
  static observedAttributes = ['name', 'src', 'size', 'initials'];
  constructor() { super(styles); this._imgFailed = false; }

  render() {
    this._appendHtml('<span class="avatar" part="avatar"></span>');
  }

  sync() {
    const box = this.$('.avatar');
    if (!box) return;
    const name = this.getAttribute('name') || '';
    const src = this.getAttribute('src');
    if (name) {
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', name);
      box.removeAttribute('aria-hidden');
    } else {
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
      box.setAttribute('aria-hidden', 'true');
    }
    if (src && !this._imgFailed) {
      box.innerHTML = `<img src="${esc(src)}" alt="">`;
      box.querySelector('img').addEventListener('error', () => {
        this._imgFailed = true;
        this.sync();
      }, { once: true });
    } else {
      box.textContent = this.getAttribute('initials') || initials(name);
    }
  }
}

define('aet-avatar', AetAvatar);
