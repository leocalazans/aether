import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Send estimate via WhatsApp',
    section: 'Customer notifications',
    reminder: 'Send service reminder',
    survey: 'Satisfaction survey (not available on this plan)',
  },
  'pt-BR': {
    label: 'Enviar orçamento por WhatsApp',
    section: 'Notificações ao cliente',
    reminder: 'Enviar lembrete de revisão',
    survey: 'Pesquisa de satisfação (indisponível no plano)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Checkbox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Independent on/off choice that is confirmed later — for immediate effect, use Switch.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible label, always associated with the control. Defaults to the active locale.' },
    checked: { control: 'boolean', description: 'Whether the option starts selected.' },
    disabled: { control: 'boolean', description: 'Disables interaction.' },
  },
  args: { label: copy.en.label, checked: true, disabled: false },
  render: ({ label, checked, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-checkbox label="${text}" name="whatsapp"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-checkbox>`;
  },
};

export const Playground = {};

export const Group = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-checkbox label="${c.label}" name="notif-whatsapp" checked></aet-checkbox>
        <aet-checkbox label="${c.reminder}" name="notif-reminder"></aet-checkbox>
        <aet-checkbox label="${c.survey}" name="notif-survey" disabled></aet-checkbox>`)),
    );
  },
};
