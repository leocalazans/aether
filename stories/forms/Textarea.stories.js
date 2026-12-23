import { stack, section } from '../_helpers.js';

export default {
  title: 'Forms/Textarea',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Observações do serviço', value: '', disabled: false },
  render: ({ label, value, disabled }) =>
    `<aet-textarea label="${label}" name="observacoes" value="${value}"${disabled ? ' disabled' : ''}></aet-textarea>`,
};

export const Playground = {};

export const PreenchidoEDesabilitado = {
  render: () => stack(
    section('Com conteúdo', `
      <aet-textarea label="Diagnóstico" name="diagnostico"
        value="Cliente relatou ruído ao frear. Pastilhas dianteiras no limite; disco com sulco leve."></aet-textarea>`) +
    section('Desabilitado', `
      <aet-textarea label="Histórico (arquivado)" name="historico"
        value="Ordem de serviço encerrada em 12/12/2026." disabled></aet-textarea>`),
  ),
};
