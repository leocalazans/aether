import { stack, section, note } from '../_helpers.js';

const rows = `
  <tr><td>#1042</td><td>Gol 1.6 — ABC1D23</td><td>Maria Silva</td><td><aet-badge variant="info">Em execução</aet-badge></td><td>R$ 640,00</td></tr>
  <tr><td>#1041</td><td>Onix LT — XYZ9K87</td><td>João Pereira</td><td><aet-badge variant="warning">Aguardando peça</aet-badge></td><td>R$ 1.280,00</td></tr>
  <tr><td>#1040</td><td>HB20 — DEF4G56</td><td>Ana Costa</td><td><aet-badge variant="success">Concluída</aet-badge></td><td>R$ 390,00</td></tr>
  <tr><td>#1039</td><td>Corolla — GHI7J89</td><td>Carlos Lima</td><td><aet-badge variant="danger">Atrasada</aet-badge></td><td>R$ 2.150,00</td></tr>`;

export default {
  title: 'Data/Table',
  tags: ['autodocs'],
};

export const OrdensDeServico = {
  name: 'Ordens de serviço',
  render: () => stack(
    section('Tabela com badges de status', `
      <aet-table>
        <table>
          <thead><tr><th>OS</th><th>Veículo</th><th>Cliente</th><th>Status</th><th>Valor</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </aet-table>`) +
    note('Densidade compacta (toolbar) aperta a tabela sem trocar componente — eixo ortogonal à linguagem.'),
  ),
};
