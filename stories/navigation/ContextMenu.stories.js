import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'File actions',
    hint: 'Right-click the file (or focus it and press Menu / Shift+F10). Arrows, Home/End and typeahead navigate; Esc returns focus.',
    file: 'service-order-1042.pdf',
    meta: 'PDF · 248 KB · updated today',
    open: 'Open',
    rename: 'Rename',
    duplicate: 'Duplicate',
    download: 'Download',
    delete: 'Delete',
    selected: 'Selected',
    none: 'Nothing selected yet.',
    list: 'On a list row',
    rows: ['Order #1042 — brake pads', 'Order #1043 — oil change', 'Order #1044 — alignment'],
  },
  'pt-BR': {
    label: 'Ações do arquivo',
    hint: 'Clique com o botão direito no arquivo (ou foque e aperte Menu / Shift+F10). Setas, Home/End e typeahead navegam; Esc devolve o foco.',
    file: 'ordem-de-servico-1042.pdf',
    meta: 'PDF · 248 KB · atualizado hoje',
    open: 'Abrir',
    rename: 'Renomear',
    duplicate: 'Duplicar',
    download: 'Baixar',
    delete: 'Excluir',
    selected: 'Selecionado',
    none: 'Nada selecionado ainda.',
    list: 'Numa linha de lista',
    rows: ['Ordem #1042 — pastilhas de freio', 'Ordem #1043 — troca de óleo', 'Ordem #1044 — alinhamento'],
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const targetStyle = 'padding:var(--aet-space-4);border:var(--aet-border-width) solid var(--aet-color-border);'
  + 'border-radius:var(--aet-radius-md);background:var(--aet-color-surface);max-width:24rem;cursor:context-menu';

const items = (c) => `
  <button value="open">${c.open}</button>
  <button value="rename">${c.rename}</button>
  <button value="duplicate">${c.duplicate}</button>
  <button value="download" disabled>${c.download}</button>
  <hr>
  <button value="delete">${c.delete}</button>`;

export default {
  title: 'Components/Navigation/ContextMenu',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Context menu (APG) on a slotted target: right-click or Menu/Shift+F10 opens at the pointer, clamped to the viewport; same items contract as aet-menu.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(stack(`
      ${note(c.hint)}
      <aet-context-menu label="${c.label}">
        <div slot="target" tabindex="0" style="${targetStyle}">
          <strong>${c.file}</strong>
          <div style="color:var(--aet-color-text-muted);font-size:var(--aet-size-sm)">${c.meta}</div>
        </div>
        ${items(c)}
      </aet-context-menu>
      <p id="result" role="status" style="margin:0;color:var(--aet-color-text-muted)">${c.none}</p>`),
    (root) => {
      root.querySelector('aet-context-menu').addEventListener('aet-select', (event) => {
        root.querySelector('#result').textContent = `${c.selected}: ${event.detail.label} (${event.detail.value})`;
      });
    });
  },
};

export const Playground = {};

export const OnListRows = {
  render: (args, { globals }) => {
    const c = t(globals);
    const rows = c.rows.map((row) => `
      <aet-context-menu label="${c.label}">
        <div slot="target" tabindex="0" style="${targetStyle};max-width:none">${row}</div>
        ${items(c)}
      </aet-context-menu>`).join('');
    return stack(section(c.list, `<div style="display:flex;flex-direction:column;gap:var(--aet-space-2);max-width:32rem">${rows}</div>`));
  },
};
