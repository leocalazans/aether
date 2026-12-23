import { stack, row, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    variants: 'Variants',
    draft: 'Draft',
    inProgress: 'In progress',
    completed: 'Completed',
    waitingPart: 'Waiting for part',
    overdue: 'Overdue',
  },
  'pt-BR': {
    variants: 'Variantes',
    draft: 'Rascunho',
    inProgress: 'Em execução',
    completed: 'Concluída',
    waitingPart: 'Aguardando peça',
    overdue: 'Atrasada',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Badge',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Compact status label. Pairs color with text so meaning never depends on color alone.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'info', 'success', 'warning', 'danger'],
      description: 'Semantic tone of the status.',
    },
    label: { control: 'text', description: 'Badge label. Defaults to the active locale.' },
  },
  args: { variant: 'success', label: copy.en.completed },
  render: ({ variant, label }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.completed ? c.completed : label;
    return `<aet-badge variant="${variant}">${text}</aet-badge>`;
  },
};

export const Playground = {};

export const WorkOrderStatus = {
  name: 'Work order status',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.variants, row(`
        <aet-badge variant="neutral">${c.draft}</aet-badge>
        <aet-badge variant="info">${c.inProgress}</aet-badge>
        <aet-badge variant="success">${c.completed}</aet-badge>
        <aet-badge variant="warning">${c.waitingPart}</aet-badge>
        <aet-badge variant="danger">${c.overdue}</aet-badge>`)),
    );
  },
};
