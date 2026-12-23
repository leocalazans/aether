import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    threeLevels: 'Three levels',
    shop: 'Shop',
    workOrders: 'Work orders',
    job: 'Job #1042 — Gol 1.6',
    twoLevels: 'Two levels',
    customers: 'Customers',
  },
  'pt-BR': {
    threeLevels: 'Três níveis',
    shop: 'Oficina',
    workOrders: 'Ordens de serviço',
    job: 'OS #1042 — Gol 1.6',
    twoLevels: 'Dois níveis',
    customers: 'Clientes',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Breadcrumb',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Location trail with the current page marked via aria-current.',
      },
    },
  },
};

export const Trail = {
  name: 'Navigation trail',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.threeLevels, `
        <aet-breadcrumb>
          <a href="#">${c.shop}</a>
          <a href="#">${c.workOrders}</a>
          <a href="#" aria-current="page">${c.job}</a>
        </aet-breadcrumb>`) +
      section(c.twoLevels, `
        <aet-breadcrumb>
          <a href="#">${c.customers}</a>
          <a href="#" aria-current="page">Maria Silva</a>
        </aet-breadcrumb>`),
    );
  },
};
