import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    stages: 'Start, middle and end',
    customMax: 'Custom max (GraxaAI token quota)',
  },
  'pt-BR': {
    stages: 'Início, meio e fim',
    customMax: 'Max customizado (quota de tokens da GraxaAI)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Progress',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Determinate progress toward a known total, from quotas to multi-step flows.',
      },
    },
  },
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Current progress value.',
    },
    max: { control: 'number', description: 'Total the value is measured against.' },
  },
  args: { value: 62, max: 100 },
  render: ({ value, max }) => `<aet-progress value="${value}" max="${max}"></aet-progress>`,
};

export const Playground = {};

export const Stages = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.stages, stack(`
        <aet-progress value="0" max="100"></aet-progress>
        <aet-progress value="38" max="100"></aet-progress>
        <aet-progress value="100" max="100"></aet-progress>`)) +
      section(c.customMax, `
        <aet-progress value="1840" max="5000"></aet-progress>`),
    );
  },
};
