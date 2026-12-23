import { stack, row, section, note, el } from '../_helpers.js';

export default {
  title: 'Layout/Dialog',
  tags: ['autodocs'],
};

export const Confirmacao = {
  name: 'Confirmação (show/close)',
  render: () =>
    el(
      stack(
        section('Abrir diálogo', row(`
          <aet-button variant="primary" data-open>Concluir ordem de serviço</aet-button>`)) +
        note('API: <code>dialog.show()</code> e <code>dialog.close()</code>. Foco preso no diálogo, Esc fecha, foco volta ao gatilho.') +
        `<aet-dialog>
           <h2>Concluir a OS #1042?</h2>
           <p>O cliente será avisado por WhatsApp e a OS sai da fila de execução.</p>
           <aet-button variant="ghost" data-close>Voltar</aet-button>
           <aet-button variant="primary" data-close>Concluir OS</aet-button>
         </aet-dialog>`,
      ),
      (root) => {
        const dialog = root.querySelector('aet-dialog');
        root.querySelector('[data-open]').addEventListener('click', () => dialog.show());
        root.querySelectorAll('[data-close]').forEach((btn) =>
          btn.addEventListener('click', () => dialog.close()),
        );
      },
    ),
};

export const Destrutivo = {
  name: 'Destrutivo (tom direto)',
  render: () =>
    el(
      stack(
        section('Excluir exige confirmação explícita', row(`
          <aet-button variant="danger" data-open>Excluir cliente</aet-button>`)) +
        `<aet-dialog>
           <h2>Excluir Maria Silva?</h2>
           <p>Histórico de 7 ordens de serviço será removido. Esta ação não pode ser desfeita.</p>
           <aet-button variant="ghost" data-close>Cancelar</aet-button>
           <aet-button variant="danger" data-close>Excluir definitivamente</aet-button>
         </aet-dialog>`,
      ),
      (root) => {
        const dialog = root.querySelector('aet-dialog');
        root.querySelector('[data-open]').addEventListener('click', () => dialog.show());
        root.querySelectorAll('[data-close]').forEach((btn) =>
          btn.addEventListener('click', () => dialog.close()),
        );
      },
    ),
};
