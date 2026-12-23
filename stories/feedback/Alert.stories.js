import { stack, section, note } from '../_helpers.js';

export default {
  title: 'Feedback/Alert',
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['info', 'success', 'warning', 'danger'] },
    message: { control: 'text' },
  },
  args: { variant: 'info', message: 'A sincronização offline termina em alguns segundos.' },
  render: ({ variant, message }) => `<aet-alert variant="${variant}">${message}</aet-alert>`,
};

export const Playground = {};

export const Variantes = {
  render: () => stack(
    section('As quatro variantes', stack(`
      <aet-alert variant="info">Nova versão do PDV disponível para atualização.</aet-alert>
      <aet-alert variant="success">Orçamento aprovado pelo cliente.</aet-alert>
      <aet-alert variant="warning">Estoque da pastilha dianteira abaixo do mínimo.</aet-alert>
      <aet-alert variant="danger">Falha ao emitir a nota: certificado vencido.</aet-alert>`)) +
    note('Estado nunca só por cor: variante = cor + ícone + texto, em qualquer linguagem.'),
  ),
};
