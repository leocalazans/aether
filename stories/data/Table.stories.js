import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Table with status badges',
    job: 'Job',
    vehicle: 'Vehicle',
    customer: 'Customer',
    status: 'Status',
    amount: 'Amount',
    inProgress: 'In progress',
    waitingPart: 'Waiting for part',
    completed: 'Completed',
    overdue: 'Overdue',
    note: 'Compact density (toolbar) tightens the table without swapping components — an axis orthogonal to the design language.',
  },
  'pt-BR': {
    section: 'Tabela com badges de status',
    job: 'OS',
    vehicle: 'Veículo',
    customer: 'Cliente',
    status: 'Status',
    amount: 'Valor',
    inProgress: 'Em execução',
    waitingPart: 'Aguardando peça',
    completed: 'Concluída',
    overdue: 'Atrasada',
    note: 'Densidade compacta (toolbar) aperta a tabela sem trocar componente — eixo ortogonal à linguagem.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const rows = (c) => `
  <tr><td>#1042</td><td>Gol 1.6 — ABC1D23</td><td>Maria Silva</td><td><aet-badge variant="info">${c.inProgress}</aet-badge></td><td>R$ 640,00</td></tr>
  <tr><td>#1041</td><td>Onix LT — XYZ9K87</td><td>João Pereira</td><td><aet-badge variant="warning">${c.waitingPart}</aet-badge></td><td>R$ 1.280,00</td></tr>
  <tr><td>#1040</td><td>HB20 — DEF4G56</td><td>Ana Costa</td><td><aet-badge variant="success">${c.completed}</aet-badge></td><td>R$ 390,00</td></tr>
  <tr><td>#1039</td><td>Corolla — GHI7J89</td><td>Carlos Lima</td><td><aet-badge variant="danger">${c.overdue}</aet-badge></td><td>R$ 2.150,00</td></tr>`;

export default {
  title: 'Components/Data/Table',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tabular data with semantic markup. Density is an axis of its own — compact tightens rows in every language.',
      },
    },
  },
};

export const WorkOrders = {
  name: 'Work orders',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-table>
          <table>
            <thead><tr><th>${c.job}</th><th>${c.vehicle}</th><th>${c.customer}</th><th>${c.status}</th><th>${c.amount}</th></tr></thead>
            <tbody>${rows(c)}</tbody>
          </table>
        </aet-table>`) +
      note(c.note),
    );
  },
};
