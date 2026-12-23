import { stack, section } from '../_helpers.js';

export default {
  title: 'Layout/Divider',
  tags: ['autodocs'],
};

export const SeparandoSecoes = {
  name: 'Separando seções',
  render: () => stack(
    section('Resumo financeiro', `
      <p>Peças: R$ 420,00</p>
      <aet-divider></aet-divider>
      <p>Mão de obra: R$ 220,00</p>
      <aet-divider></aet-divider>
      <p><strong>Total: R$ 640,00</strong></p>`),
  ),
};
