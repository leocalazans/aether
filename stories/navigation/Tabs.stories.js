import { stack, section } from '../_helpers.js';

export default {
  title: 'Navigation/Tabs',
  tags: ['autodocs'],
};

export const DetalheDaOS = {
  name: 'Detalhe da OS',
  render: () => stack(
    section('Abas com painéis', `
      <aet-tabs>
        <aet-tab label="Resumo">
          <p>Troca de pastilhas e revisão de freios. Entrega prevista para hoje, 17h.</p>
        </aet-tab>
        <aet-tab label="Peças e serviços">
          <p>Pastilha dianteira (jogo), fluido de freio DOT 4, mão de obra 1,5h.</p>
        </aet-tab>
        <aet-tab label="Histórico">
          <p>OS aberta às 8h12, orçamento aprovado às 9h03, execução iniciada às 10h20.</p>
        </aet-tab>
      </aet-tabs>`),
  ),
};

export const DuasAbas = {
  render: () => `
    <aet-tabs>
      <aet-tab label="Clientes"><p>Lista de clientes da oficina.</p></aet-tab>
      <aet-tab label="Veículos"><p>Veículos cadastrados por placa.</p></aet-tab>
    </aet-tabs>`,
};
