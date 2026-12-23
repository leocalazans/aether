import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    openSection: 'Open dialog',
    completeJob: 'Complete work order',
    apiNote:
      'API: <code>dialog.show()</code> and <code>dialog.close()</code>. Focus is trapped in the dialog, Esc closes it, and focus returns to the trigger.',
    completeTitle: 'Complete work order #1042?',
    completeBody:
      'The customer will be notified via WhatsApp and the job leaves the execution queue.',
    back: 'Back',
    complete: 'Complete job',
    deleteSection: 'Deleting requires explicit confirmation',
    deleteCustomer: 'Delete customer',
    deleteTitle: 'Delete Maria Silva?',
    deleteBody:
      'A history of 7 work orders will be removed. This action cannot be undone.',
    cancel: 'Cancel',
    deleteForever: 'Delete permanently',
  },
  'pt-BR': {
    openSection: 'Abrir diálogo',
    completeJob: 'Concluir ordem de serviço',
    apiNote:
      'API: <code>dialog.show()</code> e <code>dialog.close()</code>. Foco preso no diálogo, Esc fecha, foco volta ao gatilho.',
    completeTitle: 'Concluir a OS #1042?',
    completeBody:
      'O cliente será avisado por WhatsApp e a OS sai da fila de execução.',
    back: 'Voltar',
    complete: 'Concluir OS',
    deleteSection: 'Excluir exige confirmação explícita',
    deleteCustomer: 'Excluir cliente',
    deleteTitle: 'Excluir Maria Silva?',
    deleteBody:
      'Histórico de 7 ordens de serviço será removido. Esta ação não pode ser desfeita.',
    cancel: 'Cancelar',
    deleteForever: 'Excluir definitivamente',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const wireDialog = (root) => {
  const dialog = root.querySelector('aet-dialog');
  root.querySelector('[data-open]').addEventListener('click', () => dialog.show());
  root.querySelectorAll('[data-close]').forEach((btn) =>
    btn.addEventListener('click', () => dialog.close()),
  );
};

export default {
  title: 'Components/Layout/Dialog',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Modal dialog with trapped focus, Esc to close, and focus restored to the trigger.',
      },
    },
  },
};

export const Confirmation = {
  name: 'Confirmation (show/close)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.openSection, row(`
          <aet-button variant="primary" data-open>${c.completeJob}</aet-button>`)) +
        note(c.apiNote) +
        `<aet-dialog>
           <h2>${c.completeTitle}</h2>
           <p>${c.completeBody}</p>
           <aet-button variant="ghost" data-close>${c.back}</aet-button>
           <aet-button variant="primary" data-close>${c.complete}</aet-button>
         </aet-dialog>`,
      ),
      wireDialog,
    );
  },
};

export const Destructive = {
  name: 'Destructive (direct tone)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.deleteSection, row(`
          <aet-button variant="danger" data-open>${c.deleteCustomer}</aet-button>`)) +
        `<aet-dialog>
           <h2>${c.deleteTitle}</h2>
           <p>${c.deleteBody}</p>
           <aet-button variant="ghost" data-close>${c.cancel}</aet-button>
           <aet-button variant="danger" data-close>${c.deleteForever}</aet-button>
         </aet-dialog>`,
      ),
      wireDialog,
    );
  },
};
