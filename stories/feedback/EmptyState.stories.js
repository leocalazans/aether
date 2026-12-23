import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Empty state with a next action',
    noOrdersTitle: 'No work orders yet',
    noOrdersBody: 'Create the first work order to start tracking the shop from here.',
    newWorkOrder: 'New work order',
    noResultsTitle: 'Nothing found for “brake pad xyz”',
    noResultsBody: 'Check the license plate or the part code and try again.',
    clearSearch: 'Clear search',
  },
  'pt-BR': {
    section: 'Estado vazio com próxima ação',
    noOrdersTitle: 'Nenhuma ordem de serviço ainda',
    noOrdersBody: 'Crie a primeira OS para começar a acompanhar a oficina por aqui.',
    newWorkOrder: 'Nova ordem de serviço',
    noResultsTitle: 'Nada encontrado para “pastilha xyz”',
    noResultsBody: 'Confira a placa ou o código da peça e tente de novo.',
    clearSearch: 'Limpar busca',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/EmptyState',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Placeholder for empty lists and searches — always with an explanation and a next action.',
      },
    },
  },
};

export const NoWorkOrders = {
  name: 'No work orders',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-empty-state>
          <h3>${c.noOrdersTitle}</h3>
          <p>${c.noOrdersBody}</p>
          <aet-button variant="primary">${c.newWorkOrder}</aet-button>
        </aet-empty-state>`),
    );
  },
};

export const NoSearchResults = {
  name: 'No search results',
  render: (args, { globals }) => {
    const c = t(globals);
    return `
      <aet-empty-state>
        <h3>${c.noResultsTitle}</h3>
        <p>${c.noResultsBody}</p>
        <aet-button variant="secondary">${c.clearSearch}</aet-button>
      </aet-empty-state>`;
  },
};
