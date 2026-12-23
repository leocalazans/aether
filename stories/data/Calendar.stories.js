import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Service date',
    bounded: 'With min/max',
    locale: 'en',
  },
  'pt-BR': {
    label: 'Data do serviço',
    bounded: 'Com min/max',
    locale: 'pt-BR',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Calendar',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Month calendar (APG grid). Arrow keys move by day/week, PageUp/PageDown by month, Enter selects. Value is ISO YYYY-MM-DD.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-calendar label="${c.label}" value="2026-12-23" locale="${c.locale}"></aet-calendar>`;
  },
};

export const Playground = {};

export const Bounded = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.bounded, `
      <aet-calendar label="${c.label}" value="2026-12-23"
        min="2026-12-20" max="2027-01-10" locale="${c.locale}"></aet-calendar>`));
  },
};
