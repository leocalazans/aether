import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Period',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    sizes: 'Sizes',
  },
  'pt-BR': {
    label: 'Período',
    day: 'Dia',
    week: 'Semana',
    month: 'Mês',
    sizes: 'Tamanhos',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/SegmentedControl',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Single choice in a segmented pill: radiogroup semantics, arrow keys, form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-segmented-control label="${c.label}" name="period" value="week">
      <button value="day">${c.day}</button>
      <button value="week">${c.week}</button>
      <button value="month">${c.month}</button>
    </aet-segmented-control>`;
  },
};

export const Playground = {};

export const Sizes = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.sizes, stack(`
      <aet-segmented-control label="${c.label}" value="day" size="sm">
        <button value="day">${c.day}</button><button value="month">${c.month}</button>
      </aet-segmented-control>
      <aet-segmented-control label="${c.label}" value="month" size="lg">
        <button value="day">${c.day}</button><button value="month">${c.month}</button>
      </aet-segmented-control>`)));
  },
};
