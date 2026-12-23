/**
 * <aet-empty-state title="Nenhuma ordem ainda"
 *                  description="Crie a primeira ordem de serviço para começar.">
 *   <svg slot="icon" …></svg>            (opcional)
 *   <aet-button slot="action">Nova ordem</aet-button>
 * </aet-empty-state>
 * Descrição também pode vir pelo slot padrão (substitui o atributo).
 */
import { AetElement, define, glassSurface } from '../base.js';

const styles = /* css */ `
  :host { display: block; }
  .empty {
    display: flex; flex-direction: column; align-items: center;
    text-align: center; gap: var(--aet-space-2);
    padding: calc(var(--aet-layout-stack-gap) * 2) var(--aet-layout-card-pad-x);
    border: var(--aet-border-width) dashed var(--aet-color-border-strong);
    box-shadow: var(--aet-shadow-inset);
    border-radius: var(--aet-radius-lg);
    ${glassSurface()}
  }
  .icon {
    display: inline-flex; color: var(--aet-color-text-muted);
    margin-bottom: var(--aet-space-2);
    padding: var(--aet-space-3);
    background: var(--aet-color-surface-sunken);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-avatar);
    box-shadow: var(--aet-shadow-inset);
  }
  .icon:empty { display: none; }
  .title {
    margin: 0; font-family: var(--aet-font-display);
    font-size: calc(var(--aet-size-lg) * var(--aet-type-heading-scale));
    font-weight: var(--aet-type-heading-weight);
    letter-spacing: var(--aet-type-heading-tracking);
    line-height: var(--aet-leading-tight); color: var(--aet-color-text);
  }
  .title:empty { display: none; }
  .description {
    margin: 0; color: var(--aet-color-text-muted);
    max-width: 42ch;
  }
  .description:empty { display: none; }
  .action { margin-top: var(--aet-space-4); display: flex; gap: var(--aet-space-2); flex-wrap: wrap; justify-content: center; }
  .action:empty { display: none; }
  @media (forced-colors: active) {
    .empty { border-color: CanvasText; }
  }
`;

export class AetEmptyState extends AetElement {
  static observedAttributes = ['title', 'description'];
  constructor() { super(styles); }

  render() {
    this._appendHtml(`
      <div class="empty" part="empty">
        <span class="icon" aria-hidden="true"><slot name="icon"></slot></span>
        <p class="title" part="title"></p>
        <p class="description" part="description"><slot></slot></p>
        <div class="action" part="action"><slot name="action"></slot></div>
      </div>`);
    for (const name of ['icon', 'action']) {
      const slot = this.$(`slot[name="${name}"]`);
      const update = () => {
        slot.parentElement.style.display =
          slot.assignedNodes({ flatten: true }).length ? '' : 'none';
      };
      slot.addEventListener('slotchange', update);
      update();
    }
    // Descrição por atributo só entra se o slot padrão estiver vazio.
    this._descSlot = this.$('.description slot');
    this._descSlot.addEventListener('slotchange', () => this.sync());
  }

  sync() {
    const title = this.$('.title');
    if (!title) return;
    title.textContent = this.getAttribute('title') || '';
    const description = this.$('.description');
    const hasSlotted = this._descSlot?.assignedNodes({ flatten: true })
      .some((node) => node.textContent.trim());
    if (!hasSlotted) {
      const text = this.getAttribute('description') || '';
      // Mantém o slot no DOM; o texto do atributo vai como nó irmão.
      let attrNode = description.querySelector('.attr-description');
      if (text && !attrNode) {
        attrNode = document.createElement('span');
        attrNode.className = 'attr-description';
        description.append(attrNode);
      }
      if (attrNode) attrNode.textContent = text;
      description.style.display = text ? '' : 'none';
    } else {
      description.style.display = '';
      description.querySelector('.attr-description')?.remove();
    }
  }
}

define('aet-empty-state', AetEmptyState);
