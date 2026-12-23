import { stack, row, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    openJobs: 'Open work orders',
    waitingPart: '4 waiting for parts',
    monthlyRevenue: 'Revenue this month',
    vsLastMonth: '+12% vs. last month',
    averageTicket: 'Average ticket',
    completedJobs: '69 work orders completed',
    section: 'Content + action footer',
    graxaBody:
      'AI-assisted diagnosis with mechanic validation — a complement, never absolute truth.',
    tokensUsed: '1,840 of 5,000 tokens used this month',
    openGraxa: 'Open GraxaAI',
    configureByok: 'Configure BYOK',
  },
  'pt-BR': {
    openJobs: 'OS abertas',
    waitingPart: '4 aguardando peça',
    monthlyRevenue: 'Faturamento do mês',
    vsLastMonth: '+12% vs. mês anterior',
    averageTicket: 'Ticket médio',
    completedJobs: '69 OS concluídas',
    section: 'Conteúdo + rodapé de ações',
    graxaBody:
      'Diagnóstico assistido por IA com validação do mecânico — complemento, nunca verdade absoluta.',
    tokensUsed: '1.840 de 5.000 tokens usados no mês',
    openGraxa: 'Abrir GraxaAI',
    configureByok: 'Configurar BYOK',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Card',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Surface container for grouped content. Its material is where each design language shows most.',
      },
    },
  },
};

export const Metric = {
  name: 'Metric card',
  render: (args, { globals }) => {
    const c = t(globals);
    return row(`
      <aet-card>
        <h3>${c.openJobs}</h3>
        <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">18</p>
        <p>${c.waitingPart}</p>
      </aet-card>
      <aet-card>
        <h3>${c.monthlyRevenue}</h3>
        <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 42.380</p>
        <p>${c.vsLastMonth}</p>
      </aet-card>
      <aet-card>
        <h3>${c.averageTicket}</h3>
        <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 612</p>
        <p>${c.completedJobs}</p>
      </aet-card>`);
  },
};

export const WithActions = {
  name: 'With actions',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-card>
          <h3>GraxaAI</h3>
          <p>${c.graxaBody}</p>
          <aet-progress value="1840" max="5000"></aet-progress>
          <p>${c.tokensUsed}</p>
          <aet-button variant="primary">${c.openGraxa}</aet-button>
          <aet-button variant="ghost">${c.configureByok}</aet-button>
        </aet-card>`),
    );
  },
};
