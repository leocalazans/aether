import { stack, section } from '../_helpers.js';

export default {
  title: 'Forms/Radio',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Pix', checked: true, disabled: false },
  render: ({ label, checked, disabled }) =>
    `<aet-radio label="${label}" name="pagamento" value="pix"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-radio>`,
};

export const Playground = {};

export const GrupoExclusivo = {
  name: 'Grupo (escolha única)',
  render: () => stack(
    section('Forma de pagamento', stack(`
      <aet-radio label="Pix" name="pagamento" value="pix" checked></aet-radio>
      <aet-radio label="Cartão de crédito" name="pagamento" value="credito"></aet-radio>
      <aet-radio label="Boleto" name="pagamento" value="boleto"></aet-radio>
      <aet-radio label="Cheque (não aceito)" name="pagamento" value="cheque" disabled></aet-radio>`)),
  ),
};
