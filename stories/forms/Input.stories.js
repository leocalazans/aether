import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Shop name',
    section: 'Empty, filled and disabled',
    email: 'Email',
    taxId: 'Tax ID (read-only)',
    note: 'Label always visible and associated with the field: state is never communicated by color alone, and focus is always perceptible.',
  },
  'pt-BR': {
    label: 'Nome da oficina',
    section: 'Vazio, preenchido e desabilitado',
    email: 'E-mail',
    taxId: 'CNPJ (somente leitura)',
    note: 'Label sempre visível e associado ao campo: estado nunca comunicado só por cor, foco sempre perceptível.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Input',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Single-line text field with a persistent, associated label in every language.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible field label. Defaults to the active locale.' },
    value: { control: 'text', description: 'Current field value.' },
    disabled: { control: 'boolean', description: 'Disables editing and interaction.' },
  },
  args: { label: copy.en.label, value: '', disabled: false },
  render: ({ label, value, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-input label="${text}" name="shop" value="${value}"${disabled ? ' disabled' : ''}></aet-input>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-input label="${c.label}" name="shop"></aet-input>
        <aet-input label="${c.email}" name="email" value="contato@oficina.com.br"></aet-input>
        <aet-input label="${c.taxId}" name="tax-id" value="12.345.678/0001-90" disabled></aet-input>`)) +
      note(c.note),
    );
  },
};
