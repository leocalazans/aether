import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    title: 'Scheduled maintenance',
    body: 'The system will be offline Sunday, 2am–4am.',
    action: 'See details',
    dismiss: 'Dismiss',
    variants: 'Variants',
    saved: 'Backup completed',
    savedBody: 'All orders were backed up.',
    overdue: 'Payment overdue',
    overdueBody: 'Invoice #42 is 3 days overdue.',
  },
  'pt-BR': {
    title: 'Manutenção programada',
    body: 'O sistema ficará fora do ar domingo, das 2h às 4h.',
    action: 'Ver detalhes',
    dismiss: 'Fechar',
    variants: 'Variantes',
    saved: 'Backup concluído',
    savedBody: 'Todas as ordens foram salvas.',
    overdue: 'Pagamento vencido',
    overdueBody: 'A fatura nº 42 venceu há 3 dias.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Banner',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Page-level notice, wider and more persistent than an alert. Danger uses role=alert; dismissing emits a cancelable aet-close.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-banner variant="warning" title="${c.title}" dismissible close-label="${c.dismiss}">
      ${c.body}
      <aet-button slot="action" variant="secondary" size="sm">${c.action}</aet-button>
    </aet-banner>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.variants, stack(`
      <aet-banner variant="info" title="${c.title}">${c.body}</aet-banner>
      <aet-banner variant="success" title="${c.saved}">${c.savedBody}</aet-banner>
      <aet-banner variant="danger" title="${c.overdue}" dismissible close-label="${c.dismiss}">${c.overdueBody}</aet-banner>
      <aet-banner variant="neutral" title="${c.title}">${c.body}</aet-banner>`)));
  },
};
