import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Order actions',
    edit: 'Edit order',
    print: 'Print',
    duplicate: 'Duplicate',
    delete: 'Delete',
  },
  'pt-BR': {
    label: 'Ações da ordem',
    edit: 'Editar ordem',
    print: 'Imprimir',
    duplicate: 'Duplicar',
    delete: 'Excluir',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Menu',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'APG menu: roving tabindex, arrows, Home/End and typeahead. Selection emits aet-select.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-menu label="${c.label}" style="max-width:16rem">
      <button value="edit">${c.edit}</button>
      <button value="print">${c.print}</button>
      <button value="duplicate" disabled>${c.duplicate}</button>
      <hr>
      <button value="delete">${c.delete}</button>
    </aet-menu>`;
  },
};

export const Playground = {};

export const WithLinks = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      <aet-menu label="${c.label}" style="max-width:16rem">
        <a href="#">${c.edit}</a>
        <a href="#">${c.print}</a>
      </aet-menu>`);
  },
};
