import { stack, section } from '../_helpers.js';

export default {
  title: 'Navigation/Breadcrumb',
  tags: ['autodocs'],
};

export const TrilhaDeNavegacao = {
  name: 'Trilha de navegação',
  render: () => stack(
    section('Três níveis', `
      <aet-breadcrumb>
        <a href="#">Oficina</a>
        <a href="#">Ordens de serviço</a>
        <a href="#" aria-current="page">OS #1042 — Gol 1.6</a>
      </aet-breadcrumb>`) +
    section('Dois níveis', `
      <aet-breadcrumb>
        <a href="#">Clientes</a>
        <a href="#" aria-current="page">Maria Silva</a>
      </aet-breadcrumb>`),
  ),
};
