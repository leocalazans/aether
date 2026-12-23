import { stack, row, section, note, el } from '../_helpers.js';
import '../../src/components/aet-transfer-list.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Workshop permissions',
    source: 'Available',
    target: 'Granted',
    move: 'Move selected',
    moveAll: 'Move all',
    moveBack: 'Move back',
    moveAllBack: 'Move all back',
    search: 'Search',
    empty: 'No items',
    selectedCount: '{checked} selected',
    items: [
      { value: 'orders', label: 'Work orders' },
      { value: 'quotes', label: 'Quotes' },
      { value: 'stock', label: 'Stock' },
      { value: 'finance', label: 'Finance' },
      { value: 'reports', label: 'Reports' },
      { value: 'admin', label: 'Administration', disabled: true },
    ],
    searchable: 'Searchable',
    disabled: 'Disabled',
    note: 'Check items with click or Space, move them with the buttons (or double-click). The value is the right-hand list.',
  },
  'pt-BR': {
    label: 'Permissões da oficina',
    source: 'Disponíveis',
    target: 'Concedidas',
    move: 'Mover selecionadas',
    moveAll: 'Mover todas',
    moveBack: 'Voltar selecionadas',
    moveAllBack: 'Voltar todas',
    search: 'Buscar',
    empty: 'Nenhum item',
    selectedCount: '{checked} selecionadas',
    items: [
      { value: 'orders', label: 'Ordens de serviço' },
      { value: 'quotes', label: 'Orçamentos' },
      { value: 'stock', label: 'Estoque' },
      { value: 'finance', label: 'Financeiro' },
      { value: 'reports', label: 'Relatórios' },
      { value: 'admin', label: 'Administração', disabled: true },
    ],
    searchable: 'Com busca',
    disabled: 'Desabilitado',
    note: 'Marque com clique ou Espaço e mova com os botões (ou duplo clique). O valor é a lista da direita.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const attrs = (c) => `label="${c.label}" name="permissions"
  source-label="${c.source}" target-label="${c.target}"
  move-label="${c.move}" move-all-label="${c.moveAll}"
  move-back-label="${c.moveBack}" move-all-back-label="${c.moveAllBack}"
  search-label="${c.search}" empty-label="${c.empty}"
  selected-count-label="${c.selectedCount}"`;

export default {
  title: 'Components/Forms/TransferList',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Dual listbox: check items and move them between Available and Selected. Form-associated, value is the right-hand list.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(`<aet-transfer-list ${attrs(c)}></aet-transfer-list>` + note(c.note)),
      (root) => {
        const list = root.querySelector('aet-transfer-list');
        list.items = c.items;
        list.value = ['orders', 'quotes'];
      },
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.searchable, `<aet-transfer-list ${attrs(c)} searchable data-state="search"></aet-transfer-list>`) +
        section(c.disabled, `<aet-transfer-list ${attrs(c)} disabled data-state="disabled"></aet-transfer-list>`),
      ),
      (root) => {
        root.querySelectorAll('aet-transfer-list').forEach((list) => {
          list.items = c.items;
          list.value = ['stock'];
        });
      },
    );
  },
};
