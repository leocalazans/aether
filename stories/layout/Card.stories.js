import { stack, row, section } from '../_helpers.js';

export default {
  title: 'Layout/Card',
  tags: ['autodocs'],
};

export const Metrica = {
  name: 'Card de métrica',
  render: () => row(`
    <aet-card>
      <h3>OS abertas</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">18</p>
      <p>4 aguardando peça</p>
    </aet-card>
    <aet-card>
      <h3>Faturamento do mês</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 42.380</p>
      <p>+12% vs. mês anterior</p>
    </aet-card>
    <aet-card>
      <h3>Ticket médio</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 612</p>
      <p>69 OS concluídas</p>
    </aet-card>`),
};

export const ComAcoes = {
  name: 'Com ações',
  render: () => stack(
    section('Conteúdo + rodapé de ações', `
      <aet-card>
        <h3>GraxaAI</h3>
        <p>Diagnóstico assistido por IA com validação do mecânico — complemento, nunca verdade absoluta.</p>
        <aet-progress value="1840" max="5000"></aet-progress>
        <p>1.840 de 5.000 tokens usados no mês</p>
        <aet-button variant="primary">Abrir GraxaAI</aet-button>
        <aet-button variant="ghost">Configurar BYOK</aet-button>
      </aet-card>`),
  ),
};
