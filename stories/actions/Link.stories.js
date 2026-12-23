import { stack, section, note, row } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    variants: 'Variants',
    inline: 'Inline in text',
    external: 'External (new tab)',
    states: 'Current page and disabled',
    default: 'Work orders',
    subtle: 'View details',
    standalone: 'See all reports',
    before: 'Check the',
    middle: 'open work orders',
    after: 'before closing the day.',
    docs: 'Documentation',
    current: 'Dashboard',
    disabled: 'Billing (soon)',
    newTab: '(opens in new tab)',
    note: 'target="_blank" gets rel="noopener noreferrer" automatically, and dangerous schemes (javascript:, data:) are refused. Actions are buttons; links navigate.',
  },
  'pt-BR': {
    variants: 'Variantes',
    inline: 'Inline no texto',
    external: 'Externo (nova aba)',
    states: 'Página atual e desabilitado',
    default: 'Ordens de serviço',
    subtle: 'Ver detalhes',
    standalone: 'Ver todos os relatórios',
    before: 'Confira as',
    middle: 'ordens de serviço abertas',
    after: 'antes de fechar o dia.',
    docs: 'Documentação',
    current: 'Painel',
    disabled: 'Cobrança (em breve)',
    newTab: '(abre em nova aba)',
    note: 'target="_blank" ganha rel="noopener noreferrer" automático, e esquemas perigosos (javascript:, data:) são recusados. Ação é botão; link navega.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Actions/Link',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Navigation link with safe rel/target handling, visited state and optional external icon.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select', options: ['default', 'subtle', 'standalone'],
      description: 'Visual variant.',
    },
    external: { control: 'boolean', description: 'Shows the external-link icon.' },
  },
  args: { variant: 'default', external: false },
  render: ({ variant, external }, { globals }) => {
    const c = t(globals);
    return `<aet-link href="#work-orders" variant="${variant}"${external ? ' external' : ''}>${c.default}</aet-link>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.variants, row(`
        <aet-link href="#work-orders">${c.default}</aet-link>
        <aet-link href="#details" variant="subtle">${c.subtle}</aet-link>
        <aet-link href="#reports" variant="standalone">${c.standalone}</aet-link>`)) +
      section(c.inline, `
        <p style="margin:0;max-width:42rem">${c.before}
          <aet-link href="#open">${c.middle}</aet-link> ${c.after}</p>`) +
      section(c.external, `
        <aet-link href="https://example.com/docs" target="_blank" external
          variant="standalone" new-tab-label="${c.newTab}">${c.docs}</aet-link>`) +
      section(c.states, row(`
        <aet-link href="#dashboard" current>${c.current}</aet-link>
        <aet-link href="#billing" disabled>${c.disabled}</aet-link>`)) +
      note(c.note),
    );
  },
};
