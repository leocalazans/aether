import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    native: 'Native control',
    custom: 'AETHER control (no label of its own)',
    states: 'Required, error and disabled',
    name: 'Shop name',
    nameHint: 'As it appears on the invoice.',
    email: 'Email',
    taxId: 'Tax ID',
    error: 'Enter a valid email.',
    note: 'The wrapper owns label, hint and error, and associates them with the slotted control: for/id and aria-invalid/aria-description on native controls, aria-label/aria-invalid on custom elements.',
  },
  'pt-BR': {
    native: 'Controle nativo',
    custom: 'Controle AETHER (sem label próprio)',
    states: 'Obrigatório, erro e desabilitado',
    name: 'Nome da oficina',
    nameHint: 'Como aparece na nota.',
    email: 'E-mail',
    taxId: 'CNPJ',
    error: 'Informe um e-mail válido.',
    note: 'O wrapper é dono de label, hint e erro, e os associa ao controle slotted: for/id e aria-invalid/aria-description em controles nativos, aria-label/aria-invalid em custom elements.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/FormField',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Standard label + hint + error wrapper that associates itself with the slotted control (native or aet-*).',
      },
    },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-form-field label="${c.name}" hint="${c.nameHint}" required>
      <aet-input name="shop"></aet-input>
    </aet-form-field>`;
  },
};

export const Playground = {};

export const Controls = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.native, `
        <aet-form-field label="${c.email}" hint="${c.nameHint}">
          <input type="email" name="email" autocomplete="email"
            style="min-height:var(--aet-control-height-md);padding:var(--aet-control-padding-y) var(--aet-control-padding-x);border:var(--aet-border-width) solid var(--aet-color-border-strong);border-radius:var(--aet-radius-md);background:var(--aet-color-input-bg);color:var(--aet-color-text)">
        </aet-form-field>`) +
      section(c.custom, `
        <aet-form-field label="${c.name}" hint="${c.nameHint}">
          <aet-input name="shop-2"></aet-input>
        </aet-form-field>`) +
      note(c.note),
    );
  },
};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.states, stack(`
        <aet-form-field label="${c.email}" error="${c.error}" required>
          <aet-input name="email-error" type="email" value="oficina@"></aet-input>
        </aet-form-field>
        <aet-form-field label="${c.taxId}" disabled>
          <aet-input name="tax-id" value="12.345.678/0001-90"></aet-input>
        </aet-form-field>`)),
    );
  },
};
