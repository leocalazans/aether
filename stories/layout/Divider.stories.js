import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Financial summary',
    parts: 'Parts: R$ 420,00',
    labor: 'Labor: R$ 220,00',
    total: 'Total: R$ 640,00',
  },
  'pt-BR': {
    section: 'Resumo financeiro',
    parts: 'Peças: R$ 420,00',
    labor: 'Mão de obra: R$ 220,00',
    total: 'Total: R$ 640,00',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Divider',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Quiet separator between content groups — spacing does the work, the line just confirms it.',
      },
    },
  },
};

export const SeparatingSections = {
  name: 'Separating sections',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <p>${c.parts}</p>
        <aet-divider></aet-divider>
        <p>${c.labor}</p>
        <aet-divider></aet-divider>
        <p><strong>${c.total}</strong></p>`),
    );
  },
};
