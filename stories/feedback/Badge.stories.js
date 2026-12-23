import { stack, row, section } from '../_helpers.js';

export default {
  title: 'Feedback/Badge',
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
    label: { control: 'text' },
  },
  args: { variant: 'success', label: 'Concluída' },
  render: ({ variant, label }) => `<aet-badge variant="${variant}">${label}</aet-badge>`,
};

export const Playground = {};

export const StatusDeOS = {
  name: 'Status de ordem de serviço',
  render: () => stack(
    section('Variantes', row(`
      <aet-badge variant="neutral">Rascunho</aet-badge>
      <aet-badge variant="info">Em execução</aet-badge>
      <aet-badge variant="success">Concluída</aet-badge>
      <aet-badge variant="warning">Aguardando peça</aet-badge>
      <aet-badge variant="danger">Atrasada</aet-badge>`)),
  ),
};
