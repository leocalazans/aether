import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    orders: 'Orders this month',
    vs: 'vs. last month',
    revenue: 'Revenue',
    pending: 'Pending pickups',
    trends: 'Trends',
  },
  'pt-BR': {
    orders: 'Ordens no mês',
    vs: 'vs. mês anterior',
    revenue: 'Faturamento',
    pending: 'Retiradas pendentes',
    trends: 'Tendências',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Stat',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'KPI number with trend. The delta is text first; arrow and color only reinforce it.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-stat label="${c.orders}" value="128" delta="+12%" trend="up" description="${c.vs}"></aet-stat>`;
  },
};

export const Playground = {};

export const Trends = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.trends, row(`
      <aet-stat label="${c.orders}" value="128" delta="+12%" trend="up" description="${c.vs}"></aet-stat>
      <aet-stat label="${c.revenue}" value="R$ 48,2 mil" delta="-3%" trend="down" description="${c.vs}"></aet-stat>
      <aet-stat label="${c.pending}" value="7" delta="0%" trend="flat" description="${c.vs}"></aet-stat>`)));
  },
};
