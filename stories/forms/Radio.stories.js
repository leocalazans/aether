import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Payment method',
    creditCard: 'Credit card',
    bankSlip: 'Bank slip (boleto)',
    check: 'Check (not accepted)',
  },
  'pt-BR': {
    section: 'Forma de pagamento',
    creditCard: 'Cartão de crédito',
    bankSlip: 'Boleto',
    check: 'Cheque (não aceito)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Radio',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'One choice from a mutually exclusive group, sharing a single name.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible option label.' },
    checked: { control: 'boolean', description: 'Whether this option is the selected one.' },
    disabled: { control: 'boolean', description: 'Disables this option.' },
  },
  args: { label: 'Pix', checked: true, disabled: false },
  render: ({ label, checked, disabled }) =>
    `<aet-radio label="${label}" name="payment" value="pix"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-radio>`,
};

export const Playground = {};

export const ExclusiveGroup = {
  name: 'Group (single choice)',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-radio label="Pix" name="payment" value="pix" checked></aet-radio>
        <aet-radio label="${c.creditCard}" name="payment" value="credit"></aet-radio>
        <aet-radio label="${c.bankSlip}" name="payment" value="bank-slip"></aet-radio>
        <aet-radio label="${c.check}" name="payment" value="check" disabled></aet-radio>`)),
    );
  },
};
