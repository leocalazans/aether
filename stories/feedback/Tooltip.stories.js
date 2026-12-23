import { stack, row, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    text: 'Monthly GraxaAI token quota on the current plan',
    hoverHere: 'Hover / focus here',
    section: 'Short explanation, without hiding the essentials',
    byok: 'BYOK: bring your own API key',
    lastSync: 'Last synced 2 minutes ago',
    synced: 'Synced',
    note: 'A tooltip complements — it never holds indispensable information. Reachable by keyboard (focus) and touch, not hover alone.',
  },
  'pt-BR': {
    text: 'Quota mensal de tokens da GraxaAI no plano atual',
    hoverHere: 'Passe o mouse / foque aqui',
    section: 'Explicação curta, sem esconder o essencial',
    byok: 'BYOK: use a sua própria chave de API',
    lastSync: 'Última sincronização há 2 minutos',
    synced: 'Sincronizado',
    note: 'Tooltip complementa — nunca guarda informação indispensável. Acessível por teclado (foco) e toque, não só hover.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Tooltip',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Short contextual explanation on hover, focus and touch. Never the only home of essential information.',
      },
    },
  },
  argTypes: {
    text: { control: 'text', description: 'Tooltip text. Defaults to the active locale.' },
  },
  args: { text: copy.en.text },
  render: ({ text }, { globals }) => {
    const c = t(globals);
    const tooltip = text === copy.en.text ? c.text : text;
    return `
      <aet-tooltip text="${tooltip}">
        <aet-button variant="secondary">${c.hoverHere}</aet-button>
      </aet-tooltip>`;
  },
};

export const Playground = {};

export const InContext = {
  name: 'In context',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, row(`
        <aet-tooltip text="${c.byok}">
          <aet-badge variant="info">BYOK</aet-badge>
        </aet-tooltip>
        <aet-tooltip text="${c.lastSync}">
          <aet-button variant="ghost">${c.synced}</aet-button>
        </aet-tooltip>`)) +
      note(c.note),
    );
  },
};
