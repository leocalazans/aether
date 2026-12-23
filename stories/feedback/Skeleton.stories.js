import { stack, section, note } from '../_helpers.js';

export default {
  title: 'Feedback/Skeleton',
  tags: ['autodocs'],
};

export const CarregandoLista = {
  name: 'Carregando lista de OS',
  render: () => stack(
    section('Placeholder enquanto os dados chegam', stack(`
      <aet-skeleton></aet-skeleton>
      <aet-skeleton></aet-skeleton>
      <aet-skeleton></aet-skeleton>`)) +
    note('Skeleton reserva o espaço do conteúdo real: sem salto de layout, sem spinner genérico. Com prefers-reduced-motion, a animação para.'),
  ),
};
