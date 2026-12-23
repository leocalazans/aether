import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Order actions',
    trigger: 'Actions',
    edit: 'Edit order',
    print: 'Print',
    delete: 'Delete',
    placements: 'Placements',
    end: 'Bottom end',
  },
  'pt-BR': {
    label: 'Ações da ordem',
    trigger: 'Ações',
    edit: 'Editar ordem',
    print: 'Imprimir',
    delete: 'Excluir',
    placements: 'Posições',
    end: 'Abaixo, à direita',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/DropdownMenu',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Dropdown menu (APG): trigger with aria-haspopup=menu; arrows open and navigate, Esc returns focus.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<div style="padding-bottom:var(--aet-space-16)">
      <aet-dropdown-menu label="${c.label}">
        <aet-button slot="trigger" variant="secondary">${c.trigger} ▾</aet-button>
        <button value="edit">${c.edit}</button>
        <button value="print">${c.print}</button>
        <hr>
        <button value="delete">${c.delete}</button>
      </aet-dropdown-menu>
    </div>`;
  },
};

export const Playground = {};

export const Placements = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.placements, `
      <div style="padding-bottom:var(--aet-space-16);display:flex;justify-content:flex-end;max-width:28rem">
        <aet-dropdown-menu label="${c.label}" placement="bottom-end">
          <aet-button slot="trigger" variant="secondary">${c.end} ▾</aet-button>
          <button value="edit">${c.edit}</button>
          <button value="delete">${c.delete}</button>
        </aet-dropdown-menu>
      </div>`));
  },
};
