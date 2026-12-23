import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Service date',
    hint: 'Type or pick from the calendar.',
    open: 'Open calendar',
    locale: 'en',
    states: 'States',
  },
  'pt-BR': {
    label: 'Data do serviço',
    hint: 'Digite ou escolha no calendário.',
    open: 'Abrir calendário',
    locale: 'pt-BR',
    states: 'Estados',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/DatePicker',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Form-associated date field: type a date or pick from the calendar panel. Value is ISO YYYY-MM-DD.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-date-picker label="${c.label}" name="date" value="2026-12-23"
        locale="${c.locale}" hint="${c.hint}" open-label="${c.open}"
        style="max-width:20rem"></aet-date-picker>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.states, stack(`
      <aet-date-picker label="${c.label}" locale="${c.locale}" required
        open-label="${c.open}" style="max-width:20rem"></aet-date-picker>
      <aet-date-picker label="${c.label}" value="2026-12-23" locale="${c.locale}"
        disabled open-label="${c.open}" style="max-width:20rem"></aet-date-picker>`)));
  },
};
