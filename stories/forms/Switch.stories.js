import { stack, section, note } from '../_helpers.js';

export default {
  title: 'Forms/Switch',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'GraxaAI ativa nesta oficina', checked: true, disabled: false },
  render: ({ label, checked, disabled }) =>
    `<aet-switch label="${label}" name="graxaai"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-switch>`,
};

export const Playground = {};

export const Configuracoes = {
  render: () => stack(
    section('Preferências', stack(`
      <aet-switch label="GraxaAI ativa nesta oficina" name="graxaai" checked></aet-switch>
      <aet-switch label="Modo offline do PDV" name="offline"></aet-switch>
      <aet-switch label="Emissão fiscal (requer certificado)" name="fiscal" disabled></aet-switch>`)) +
    note('Switch é para efeito imediato; checkbox é para escolha que ainda será confirmada. Não troque um pelo outro.'),
  ),
};
