import { stack, row, section, note } from '../_helpers.js';

export default {
  title: 'Actions/Button',
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { variant: 'primary', size: 'md', disabled: false, loading: false, label: 'Salvar alterações' },
  render: ({ variant, size, disabled, loading, label }) => `
    <aet-button variant="${variant}" size="${size}"${disabled ? ' disabled' : ''}${loading ? ' loading' : ''}>${label}</aet-button>`,
};

export const Playground = {};

export const Variantes = {
  render: () => stack(
    section('Variantes', row(`
      <aet-button variant="primary">Primário</aet-button>
      <aet-button variant="secondary">Secundário</aet-button>
      <aet-button variant="ghost">Ghost</aet-button>
      <aet-button variant="danger">Excluir</aet-button>`)) +
    note('Um contrato, quatro identidades: troque a linguagem na toolbar e o botão muda de forma, superfície e feedback — sem mudar a API.'),
  ),
};

export const Tamanhos = {
  render: () => row(`
    <aet-button size="sm">Pequeno</aet-button>
    <aet-button size="md">Médio</aet-button>
    <aet-button size="lg">Grande</aet-button>`),
};

export const Estados = {
  render: () => stack(
    section('Disabled', row(`
      <aet-button variant="primary" disabled>Primário</aet-button>
      <aet-button variant="secondary" disabled>Secundário</aet-button>
      <aet-button variant="danger" disabled>Excluir</aet-button>`)) +
    section('Loading', row(`
      <aet-button variant="primary" loading>Salvando</aet-button>
      <aet-button variant="secondary" loading>Carregando</aet-button>`)),
  ),
};

export const EmFluxoCritico = {
  name: 'Em fluxo crítico (tom direto)',
  render: () => stack(
    note('Dinheiro, segurança e erro pedem tom direto em qualquer linguagem — inclusive no Fun. Nada de diversão no botão de pagar.') +
    row(`
      <aet-button variant="primary">Confirmar pagamento</aet-button>
      <aet-button variant="ghost">Cancelar</aet-button>`),
  ),
};
