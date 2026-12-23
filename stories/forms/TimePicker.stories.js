import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Pickup time',
    hint: 'Workshop hours: 8am to 6pm.',
    states: 'States',
  },
  'pt-BR': {
    label: 'Horário de retirada',
    hint: 'Horário da oficina: 8h às 18h.',
    states: 'Estados',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/TimePicker',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Form-associated time field on the native time input, dressed in AETHER tokens. Value is HH:MM.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-time-picker label="${c.label}" name="pickup" value="09:30"
        min="08:00" max="18:00" step="900" hint="${c.hint}"
        style="max-width:16rem"></aet-time-picker>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.states, stack(`
      <aet-time-picker label="${c.label}" value="14:00" required style="max-width:16rem"></aet-time-picker>
      <aet-time-picker label="${c.label}" value="09:30" disabled style="max-width:16rem"></aet-time-picker>`)));
  },
};
