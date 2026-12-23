import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Tabs with panels',
    summary: 'Summary',
    summaryBody: 'Brake pad replacement and brake inspection. Delivery expected today, 5 PM.',
    partsServices: 'Parts & services',
    partsBody: 'Front brake pads (set), DOT 4 brake fluid, 1.5h of labor.',
    history: 'History',
    historyBody: 'Job opened at 8:12 AM, estimate approved at 9:03 AM, work started at 10:20 AM.',
    customers: 'Customers',
    customersBody: 'List of shop customers.',
    vehicles: 'Vehicles',
    vehiclesBody: 'Vehicles registered by license plate.',
  },
  'pt-BR': {
    section: 'Abas com painéis',
    summary: 'Resumo',
    summaryBody: 'Troca de pastilhas e revisão de freios. Entrega prevista para hoje, 17h.',
    partsServices: 'Peças e serviços',
    partsBody: 'Pastilha dianteira (jogo), fluido de freio DOT 4, mão de obra 1,5h.',
    history: 'Histórico',
    historyBody: 'OS aberta às 8h12, orçamento aprovado às 9h03, execução iniciada às 10h20.',
    customers: 'Clientes',
    customersBody: 'Lista de clientes da oficina.',
    vehicles: 'Veículos',
    vehiclesBody: 'Veículos cadastrados por placa.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Tabs',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tabbed panels for switching between related views of the same record.',
      },
    },
  },
};

export const WorkOrderDetail = {
  name: 'Work order detail',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-tabs>
          <aet-tab label="${c.summary}">
            <p>${c.summaryBody}</p>
          </aet-tab>
          <aet-tab label="${c.partsServices}">
            <p>${c.partsBody}</p>
          </aet-tab>
          <aet-tab label="${c.history}">
            <p>${c.historyBody}</p>
          </aet-tab>
        </aet-tabs>`),
    );
  },
};

export const TwoTabs = {
  name: 'Two tabs',
  render: (args, { globals }) => {
    const c = t(globals);
    return `
      <aet-tabs>
        <aet-tab label="${c.customers}"><p>${c.customersBody}</p></aet-tab>
        <aet-tab label="${c.vehicles}"><p>${c.vehiclesBody}</p></aet-tab>
      </aet-tabs>`;
  },
};
