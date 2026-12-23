import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'GraxaAI enabled for this shop',
    section: 'Preferences',
    offline: 'POS offline mode',
    fiscal: 'Tax invoicing (certificate required)',
    note: 'A switch is for immediate effect; a checkbox is for a choice that still needs confirmation. Do not swap one for the other.',
  },
  'pt-BR': {
    label: 'GraxaAI ativa nesta oficina',
    section: 'Preferências',
    offline: 'Modo offline do PDV',
    fiscal: 'Emissão fiscal (requer certificado)',
    note: 'Switch é para efeito imediato; checkbox é para escolha que ainda será confirmada. Não troque um pelo outro.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Switch',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Immediate on/off setting. If the choice still needs confirmation, use Checkbox instead.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible setting label. Defaults to the active locale.' },
    checked: { control: 'boolean', description: 'Whether the setting is on.' },
    disabled: { control: 'boolean', description: 'Disables the setting.' },
  },
  args: { label: copy.en.label, checked: true, disabled: false },
  render: ({ label, checked, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-switch label="${text}" name="graxaai"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-switch>`;
  },
};

export const Playground = {};

export const Settings = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-switch label="${c.label}" name="graxaai" checked></aet-switch>
        <aet-switch label="${c.offline}" name="offline"></aet-switch>
        <aet-switch label="${c.fiscal}" name="fiscal" disabled></aet-switch>`)) +
      note(c.note),
    );
  },
};
