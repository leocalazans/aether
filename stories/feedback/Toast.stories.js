import { stack, row, section, note, el } from '../_helpers.js';
import { toast } from '../../src/toast.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    trigger: 'Trigger',
    saveAndNotify: 'Save and notify',
    info: 'Info',
    error: 'Error',
    note: "Programmatic use: <code>import { toast } from '@aether/design-system/toast'</code> — or the declarative <code>&lt;aet-toast&gt;</code> element.",
    saved: 'Work order saved.',
    syncing: 'Sync in progress.',
    saveFailed: 'Could not save. Please try again.',
    elementSection: 'aet-toast element',
    estimateSent: 'Estimate sent to the customer.',
  },
  'pt-BR': {
    trigger: 'Disparar',
    saveAndNotify: 'Salvar e avisar',
    info: 'Info',
    error: 'Erro',
    note: "Uso programático: <code>import { toast } from '@aether/design-system/toast'</code> — ou o elemento <code>&lt;aet-toast&gt;</code> declarativo.",
    saved: 'Ordem de serviço salva.',
    syncing: 'Sincronização em andamento.',
    saveFailed: 'Não foi possível salvar. Tente de novo.',
    elementSection: 'Elemento aet-toast',
    estimateSent: 'Orçamento enviado ao cliente.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Toast',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Transient notification, fired programmatically with toast() or declared as an element.',
      },
    },
  },
};

export const ViaFunction = {
  name: 'Via toast() function',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.trigger, row(`
          <aet-button variant="primary" data-toast="success">${c.saveAndNotify}</aet-button>
          <aet-button variant="secondary" data-toast="info">${c.info}</aet-button>
          <aet-button variant="danger" data-toast="danger">${c.error}</aet-button>`)) +
        note(c.note),
      ),
      (root) => {
        root.querySelectorAll('[data-toast]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const variant = btn.getAttribute('data-toast');
            const messages = {
              success: c.saved,
              info: c.syncing,
              danger: c.saveFailed,
            };
            toast(messages[variant], { variant });
          });
        });
      },
    );
  },
};

export const Declarative = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.elementSection, `
        <aet-toast variant="success">${c.estimateSent}</aet-toast>`),
    );
  },
};
