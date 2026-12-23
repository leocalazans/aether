import { stack, section } from '../_helpers.js';

const options = `
  <option value="aberta">Aberta</option>
  <option value="em-execucao">Em execução</option>
  <option value="aguardando-peca">Aguardando peça</option>
  <option value="concluida">Concluída</option>`;

export default {
  title: 'Forms/Select',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Status da ordem de serviço', disabled: false },
  render: ({ label, disabled }) =>
    `<aet-select label="${label}" name="status" value="em-execucao"${disabled ? ' disabled' : ''}>${options}</aet-select>`,
};

export const Playground = {};

export const Estados = {
  render: () => stack(
    section('Selecionado', `<aet-select label="Status" name="status" value="aguardando-peca">${options}</aet-select>`) +
    section('Desabilitado', `<aet-select label="Status (bloqueado)" name="status-bloqueado" value="concluida" disabled>${options}</aet-select>`),
  ),
};
