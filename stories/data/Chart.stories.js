import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    locale: 'en',
    bar: 'Bar — jobs per month',
    line: 'Line — revenue per month',
    donut: 'Donut — jobs by service',
    months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    completed: 'Completed', overdue: 'Overdue',
    ordersLabel: 'Jobs per month',
    revenueLabel: 'Revenue per month',
    servicesLabel: 'Jobs by service',
    services: ['Brakes', 'Engine', 'Electrical', 'Suspension', 'Inspection'],
    note: 'Tab reaches every bar, point and slice with its own label and tooltip; the legend toggles series, and the data-table button exposes the full numbers — never color alone.',
  },
  'pt-BR': {
    locale: 'pt-BR',
    bar: 'Barras — ordens por mês',
    line: 'Linha — faturamento por mês',
    donut: 'Donut — ordens por serviço',
    months: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    completed: 'Concluídas', overdue: 'Atrasadas',
    ordersLabel: 'Ordens por mês',
    revenueLabel: 'Faturamento por mês',
    servicesLabel: 'Ordens por serviço',
    services: ['Freios', 'Motor', 'Elétrica', 'Suspensão', 'Revisão'],
    note: 'Tab alcança cada barra, ponto e fatia com rótulo próprio e tooltip; a legenda liga/desliga séries e o botão de tabela expõe os números completos — nunca só cor.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Chart',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Accessible SVG chart (bar, line, donut) with no external library: summary aria-label, focusable data points, toggleable legend and a real data table.',
      },
    },
  },
};

export const Bar = {
  name: 'Bar (two series)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.bar, `
          <aet-chart type="bar" label="${c.ordersLabel}" locale="${c.locale}"></aet-chart>`) +
        note(c.note),
      ),
      (root) => {
        root.querySelector('aet-chart').data = {
          labels: c.months,
          series: [
            { name: c.completed, values: [86, 92, 104, 97, 112, 128] },
            { name: c.overdue, values: [6, 4, 9, 5, 3, 7] },
          ],
        };
      },
    );
  },
};

export const Line = {
  name: 'Line (show values)',
  render: (args, { globals }) => {
    const c = t(globals);
    const money = new Intl.NumberFormat(c.locale,
      { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    return el(
      stack(section(c.line, `
        <aet-chart type="line" label="${c.revenueLabel}" show-values
                   locale="${c.locale}"></aet-chart>`)),
      (root) => {
        const chart = root.querySelector('aet-chart');
        chart.formatValue = (value) => money.format(value);
        chart.data = c.months.map((label, i) => ({
          label,
          value: [32400, 35100, 39800, 37600, 42900, 48200][i],
        }));
      },
    );
  },
};

export const Donut = {
  name: 'Donut (data table open)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(section(c.donut, `
        <aet-chart type="donut" label="${c.servicesLabel}" show-table
                   locale="${c.locale}"></aet-chart>`)),
      (root) => {
        root.querySelector('aet-chart').data = c.services.map((label, i) => ({
          label,
          value: [42, 31, 24, 18, 13][i],
        }));
      },
    );
  },
};
