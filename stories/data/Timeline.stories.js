import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Order history',
    created: 'Order created',
    createdDesc: 'Customer reported brake noise.',
    diagnosed: 'Diagnosis done',
    diagnosedDesc: 'Worn front pads.',
    waiting: 'Waiting for part',
    waitingDesc: 'Pads arrive tomorrow.',
  },
  'pt-BR': {
    label: 'Histórico da ordem',
    created: 'Ordem criada',
    createdDesc: 'Cliente relatou ruído no freio.',
    diagnosed: 'Diagnóstico concluído',
    diagnosedDesc: 'Pastilhas dianteiras gastas.',
    waiting: 'Aguardando peça',
    waitingDesc: 'Pastilhas chegam amanhã.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Timeline',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Event timeline with semantic list items and real <time> elements. Dot color reinforces, never carries meaning alone.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-timeline label="${c.label}" style="max-width:32rem">
      <aet-timeline-item title="${c.created}" time="09:12" variant="info">${c.createdDesc}</aet-timeline-item>
      <aet-timeline-item title="${c.diagnosed}" time="10:05" variant="success">${c.diagnosedDesc}</aet-timeline-item>
      <aet-timeline-item title="${c.waiting}" time="10:20" variant="warning">${c.waitingDesc}</aet-timeline-item>
    </aet-timeline>`;
  },
};

export const Playground = {};

export const History = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(note(c.label));
  },
};
