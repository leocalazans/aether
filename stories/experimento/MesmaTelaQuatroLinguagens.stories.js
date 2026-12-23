/**
 * EXPERIMENTO — Mesma tela, 4 linguagens.
 *
 * A prova recomendada na origem do AETHER (26/11/2026): um dashboard
 * realista renderizado uma vez por linguagem (+ Fun em modo cartoon),
 * com EXATAMENTE o mesmo HTML e os mesmos componentes. Só muda o
 * atributo data-aether-language (e data-aether-mode no quinto bloco).
 * Se a tela continua bonita, consistente e usável nas cinco versões,
 * o Core único está provado: um contrato, quatro identidades.
 */

const dashboard = () => `
  <aet-nav>
    <strong>AutoControl</strong>
    <a href="#" aria-current="page">Dashboard</a>
    <a href="#">Ordens de serviço</a>
    <a href="#">Clientes</a>
    <a href="#">Estoque</a>
    <aet-avatar initials="LC"></aet-avatar>
    <aet-button variant="primary" size="sm">Nova OS</aet-button>
  </aet-nav>

  <aet-breadcrumb>
    <a href="#">Oficina Central</a>
    <a href="#" aria-current="page">Dashboard</a>
  </aet-breadcrumb>

  <h2 style="margin:0">Bom dia, Leo</h2>
  <p style="margin:0;color:var(--aet-color-text-muted,var(--aether-color-text-muted))">
    Terça-feira, 23 de dezembro — 18 ordens de serviço abertas.
  </p>

  <aet-alert variant="warning">
    Estoque da pastilha dianteira abaixo do mínimo: 3 jogos restantes.
  </aet-alert>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:var(--aet-space-4,1rem)">
    <aet-card>
      <h3>OS abertas</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">18</p>
      <aet-badge variant="warning">4 aguardando peça</aet-badge>
    </aet-card>
    <aet-card>
      <h3>Faturamento do mês</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 42.380</p>
      <aet-badge variant="success">+12% vs. novembro</aet-badge>
    </aet-card>
    <aet-card>
      <h3>Ticket médio</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">R$ 612</p>
      <aet-badge variant="info">69 OS concluídas</aet-badge>
    </aet-card>
    <aet-card>
      <h3>GraxaAI — tokens</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">1.840</p>
      <aet-progress value="1840" max="5000"></aet-progress>
      <p>de 5.000 no plano</p>
    </aet-card>
  </div>

  <aet-table>
    <table>
      <thead><tr><th>OS</th><th>Veículo</th><th>Cliente</th><th>Status</th><th>Valor</th></tr></thead>
      <tbody>
        <tr><td>#1042</td><td>Gol 1.6 — ABC1D23</td><td>Maria Silva</td><td><aet-badge variant="info">Em execução</aet-badge></td><td>R$ 640,00</td></tr>
        <tr><td>#1041</td><td>Onix LT — XYZ9K87</td><td>João Pereira</td><td><aet-badge variant="warning">Aguardando peça</aet-badge></td><td>R$ 1.280,00</td></tr>
        <tr><td>#1040</td><td>HB20 — DEF4G56</td><td>Ana Costa</td><td><aet-badge variant="success">Concluída</aet-badge></td><td>R$ 390,00</td></tr>
        <tr><td>#1039</td><td>Corolla — GHI7J89</td><td>Carlos Lima</td><td><aet-badge variant="danger">Atrasada</aet-badge></td><td>R$ 2.150,00</td></tr>
      </tbody>
    </table>
  </aet-table>

  <aet-pagination total="12" current="1"></aet-pagination>

  <aet-card>
    <h3>Agendar retorno</h3>
    <div style="display:flex;flex-direction:column;gap:var(--aet-space-3,0.75rem)">
      <aet-input label="Cliente" name="cliente" value="Maria Silva"></aet-input>
      <aet-select label="Serviço" name="servico" value="revisao">
        <option value="revisao">Revisão programada</option>
        <option value="freios">Freios</option>
        <option value="suspensao">Suspensão</option>
      </aet-select>
      <aet-checkbox label="Avisar por WhatsApp" name="avisar" checked></aet-checkbox>
      <div style="display:flex;gap:var(--aet-space-3,0.75rem);flex-wrap:wrap">
        <aet-button variant="primary">Agendar</aet-button>
        <aet-button variant="ghost">Cancelar</aet-button>
      </div>
    </div>
  </aet-card>
`;

const bloco = (titulo, descricao, attrs) => `
  <section ${attrs}
    style="display:flex;flex-direction:column;gap:var(--aet-space-4,1rem);
           padding:var(--aet-space-6,1.5rem);border-radius:var(--aet-radius-lg,14px);
           background:var(--aet-color-bg,var(--aether-color-bg));
           color:var(--aet-color-text,var(--aether-color-text));
           border:1px solid var(--aet-color-border,var(--aether-color-border))">
    <header>
      <h2 style="margin:0">${titulo}</h2>
      <p style="margin:0;color:var(--aet-color-text-muted,var(--aether-color-text-muted))">${descricao}</p>
    </header>
    <aet-divider></aet-divider>
    ${dashboard()}
  </section>`;

export default {
  title: 'Experimento/Mesma tela, 4 linguagens',
  parameters: {
    docs: {
      description: {
        component:
          'O mesmo dashboard, o mesmo HTML, os mesmos componentes — só muda data-aether-language. ' +
          'É a prova do Core único desenhada na origem do AETHER (26/11/2026). ' +
          'Tema e densidade da toolbar continuam valendo para os cinco blocos.',
      },
    },
  },
};

export const CincoVersoes = {
  name: 'Glass · Fun · MDL · Minimal · Fun+Cartoon',
  render: (args, { globals }) => {
    const { theme, density } = globals;
    const base = `data-aether-theme="${theme}" data-aether-density="${density}"`;
    return `
      <div style="display:flex;flex-direction:column;gap:var(--aet-space-8,2rem)">
        ${bloco('1 · Glass', 'Material, transparência e profundidade. Premium e contido — conquista pelo impacto.',
          `data-aether-language="glass" ${base}`)}
        ${bloco('2 · Fun', 'Personalidade e expressão, sem ser infantil — conquista pela emoção.',
          `data-aether-language="fun" ${base}`)}
        ${bloco('3 · MDL', 'Familiaridade e produtividade, inspirado no Material vigente sem copiar — conquista pelo costume.',
          `data-aether-language="mdl" ${base}`)}
        ${bloco('4 · Minimal', 'Essencialidade, precisão e atemporalidade monocromática — conquista pela maturidade.',
          `data-aether-language="minimal" ${base}`)}
        ${bloco('5 · Fun + Cartoon', 'O mesmo Fun em modo expressivo cartoon: direção de arte, não outro design system.',
          `data-aether-language="fun" data-aether-mode="cartoon" ${base}`)}
      </div>`;
  },
};
