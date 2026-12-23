import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    message: 'Offline sync finishes in a few seconds.',
    section: 'The four variants',
    info: 'A new version of the POS is available to install.',
    success: 'Estimate approved by the customer.',
    warning: 'Front brake pad stock is below the minimum.',
    danger: 'Invoice could not be issued: expired certificate.',
    note: 'State is never color alone: variant = color + icon + text, in every language.',
  },
  'pt-BR': {
    message: 'A sincronização offline termina em alguns segundos.',
    section: 'As quatro variantes',
    info: 'Nova versão do PDV disponível para atualização.',
    success: 'Orçamento aprovado pelo cliente.',
    warning: 'Estoque da pastilha dianteira abaixo do mínimo.',
    danger: 'Falha ao emitir a nota: certificado vencido.',
    note: 'Estado nunca só por cor: variante = cor + ícone + texto, em qualquer linguagem.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Alert',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Inline status message. State is always color + icon + text — never color alone.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'danger'],
      description: 'Severity of the message.',
    },
    message: { control: 'text', description: 'Alert message. Defaults to the active locale.' },
  },
  args: { variant: 'info', message: copy.en.message },
  render: ({ variant, message }, { globals }) => {
    const c = t(globals);
    const text = message === copy.en.message ? c.message : message;
    return `<aet-alert variant="${variant}">${text}</aet-alert>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-alert variant="info">${c.info}</aet-alert>
        <aet-alert variant="success">${c.success}</aet-alert>
        <aet-alert variant="warning">${c.warning}</aet-alert>
        <aet-alert variant="danger">${c.danger}</aet-alert>`)) +
      note(c.note),
    );
  },
};
