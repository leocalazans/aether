import { stack, row, section, note } from '../_helpers.js';

export default {
  title: 'Feedback/Tooltip',
  tags: ['autodocs'],
  argTypes: {
    text: { control: 'text' },
  },
  args: { text: 'Quota mensal de tokens da GraxaAI no plano atual' },
  render: ({ text }) => `
    <aet-tooltip text="${text}">
      <aet-button variant="secondary">Passe o mouse / foque aqui</aet-button>
    </aet-tooltip>`,
};

export const Playground = {};

export const EmContexto = {
  render: () => stack(
    section('Explicação curta, sem esconder o essencial', row(`
      <aet-tooltip text="BYOK: use a sua própria chave de API">
        <aet-badge variant="info">BYOK</aet-badge>
      </aet-tooltip>
      <aet-tooltip text="Última sincronização há 2 minutos">
        <aet-button variant="ghost">Sincronizado</aet-button>
      </aet-tooltip>`)) +
    note('Tooltip complementa — nunca guarda informação indispensável. Acessível por teclado (foco) e toque, não só hover.'),
  ),
};
