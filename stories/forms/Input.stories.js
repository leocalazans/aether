import { stack, section, note } from '../_helpers.js';

export default {
  title: 'Forms/Input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Nome da oficina', value: '', disabled: false },
  render: ({ label, value, disabled }) =>
    `<aet-input label="${label}" name="oficina" value="${value}"${disabled ? ' disabled' : ''}></aet-input>`,
};

export const Playground = {};

export const Estados = {
  render: () => stack(
    section('Vazio, preenchido e desabilitado', stack(`
      <aet-input label="Nome da oficina" name="oficina"></aet-input>
      <aet-input label="E-mail" name="email" value="contato@oficina.com.br"></aet-input>
      <aet-input label="CNPJ (somente leitura)" name="cnpj" value="12.345.678/0001-90" disabled></aet-input>`)) +
    note('Label sempre visível e associado ao campo: estado nunca comunicado só por cor, foco sempre perceptível.'),
  ),
};
