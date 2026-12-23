import { stack, section } from '../_helpers.js';

export default {
  title: 'Navigation/Nav',
  tags: ['autodocs'],
};

export const NavegacaoPrincipal = {
  name: 'Navegação principal',
  render: () => stack(
    section('Produto (oficina)', `
      <aet-nav>
        <a href="#" aria-current="page">Ordens de serviço</a>
        <a href="#">Orçamentos</a>
        <a href="#">Clientes</a>
        <a href="#">Estoque</a>
        <a href="#">GraxaAI</a>
        <a href="#">Configurações</a>
      </aet-nav>`),
  ),
};

export const ComAcoes = {
  name: 'Com ação primária',
  render: () => `
    <aet-nav>
      <a href="#" aria-current="page">Dashboard</a>
      <a href="#">Relatórios</a>
      <aet-button variant="primary" size="sm">Nova OS</aet-button>
    </aet-nav>`,
};
