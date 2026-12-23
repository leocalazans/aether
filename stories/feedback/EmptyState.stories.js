import { stack, section } from '../_helpers.js';

export default {
  title: 'Feedback/EmptyState',
  tags: ['autodocs'],
};

export const SemOrdensDeServico = {
  name: 'Sem ordens de serviço',
  render: () => stack(
    section('Estado vazio com próxima ação', `
      <aet-empty-state>
        <h3>Nenhuma ordem de serviço ainda</h3>
        <p>Crie a primeira OS para começar a acompanhar a oficina por aqui.</p>
        <aet-button variant="primary">Nova ordem de serviço</aet-button>
      </aet-empty-state>`),
  ),
};

export const SemResultadosDeBusca = {
  name: 'Sem resultados de busca',
  render: () => `
    <aet-empty-state>
      <h3>Nada encontrado para “pastilha xyz”</h3>
      <p>Confira a placa ou o código da peça e tente de novo.</p>
      <aet-button variant="secondary">Limpar busca</aet-button>
    </aet-empty-state>`,
};
