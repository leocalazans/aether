import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Product (auto shop)',
    workOrders: 'Work orders',
    estimates: 'Estimates',
    customers: 'Customers',
    inventory: 'Inventory',
    settings: 'Settings',
    reports: 'Reports',
    newJob: 'New job',
  },
  'pt-BR': {
    section: 'Produto (oficina)',
    workOrders: 'Ordens de serviço',
    estimates: 'Orçamentos',
    customers: 'Clientes',
    inventory: 'Estoque',
    settings: 'Configurações',
    reports: 'Relatórios',
    newJob: 'Nova OS',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Nav',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Primary navigation bar with the current section marked via aria-current.',
      },
    },
  },
};

export const PrimaryNavigation = {
  name: 'Primary navigation',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-nav>
          <a href="#" aria-current="page">${c.workOrders}</a>
          <a href="#">${c.estimates}</a>
          <a href="#">${c.customers}</a>
          <a href="#">${c.inventory}</a>
          <a href="#">GraxaAI</a>
          <a href="#">${c.settings}</a>
        </aet-nav>`),
    );
  },
};

export const WithPrimaryAction = {
  name: 'With primary action',
  render: (args, { globals }) => {
    const c = t(globals);
    return `
      <aet-nav>
        <a href="#" aria-current="page">Dashboard</a>
        <a href="#">${c.reports}</a>
        <aet-button variant="primary" size="sm">${c.newJob}</aet-button>
      </aet-nav>`;
  },
};
