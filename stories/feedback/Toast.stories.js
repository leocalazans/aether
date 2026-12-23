import { stack, row, section, note, el } from '../_helpers.js';
import { toast } from '../../src/toast.js';

export default {
  title: 'Feedback/Toast',
  tags: ['autodocs'],
};

export const ViaFuncao = {
  name: 'Via função toast()',
  render: () =>
    el(
      stack(
        section('Disparar', row(`
          <aet-button variant="primary" data-toast="success">Salvar e avisar</aet-button>
          <aet-button variant="secondary" data-toast="info">Info</aet-button>
          <aet-button variant="danger" data-toast="danger">Erro</aet-button>`)) +
        note('Uso programático: <code>import { toast } from \'@aether/design-system/toast\'</code> — ou o elemento <code>&lt;aet-toast&gt;</code> declarativo.'),
      ),
      (root) => {
        root.querySelectorAll('[data-toast]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const variant = btn.getAttribute('data-toast');
            const messages = {
              success: 'Ordem de serviço salva.',
              info: 'Sincronização em andamento.',
              danger: 'Não foi possível salvar. Tente de novo.',
            };
            toast(messages[variant], { variant });
          });
        });
      },
    ),
};

export const Declarativo = {
  render: () => stack(
    section('Elemento aet-toast', `
      <aet-toast variant="success">Orçamento enviado ao cliente.</aet-toast>`),
  ),
};
