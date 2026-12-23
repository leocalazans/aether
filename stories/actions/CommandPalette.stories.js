import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    open: 'Open palette',
    label: 'Commands',
    placeholder: 'Type a command…',
    newOrder: 'New work order',
    stock: 'Check stock',
    customers: 'Customers',
    reports: 'Reports',
    empty: 'No commands found',
    note: 'Arrow keys navigate, Enter runs, Esc closes. Selection emits aet-select.',
  },
  'pt-BR': {
    open: 'Abrir paleta',
    label: 'Comandos',
    placeholder: 'Digite um comando…',
    newOrder: 'Nova ordem de serviço',
    stock: 'Consultar estoque',
    customers: 'Clientes',
    reports: 'Relatórios',
    empty: 'Nenhum comando encontrado',
    note: 'Setas navegam, Enter executa, Esc fecha. A seleção emite aet-select.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Actions/CommandPalette',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Modal command palette: filterable combobox + listbox. Open it with the button or Ctrl/Cmd+K (shortcut is opt-in).' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(`
      <aet-button id="open-palette">${c.open}</aet-button>
      <aet-command-palette id="palette" label="${c.label}" placeholder="${c.placeholder}"
        empty-label="${c.empty}" shortcut="mod+k">
        <button value="new-order" data-keywords="create order">${c.newOrder}</button>
        <button value="stock">${c.stock}</button>
        <button value="customers">${c.customers}</button>
        <button value="reports">${c.reports}</button>
      </aet-command-palette>`, (root) => {
      root.querySelector('#open-palette')
        .addEventListener('click', () => root.querySelector('#palette').show());
    });
  },
};

export const Playground = {};

export const KeyboardFirst = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(note(c.note));
  },
};
