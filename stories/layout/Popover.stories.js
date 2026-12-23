import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    trigger: 'Order details',
    label: 'Order details',
    body: 'Order #42 — brake service, due Friday.',
    placements: 'Placements',
    top: 'Top',
    right: 'Right',
  },
  'pt-BR': {
    trigger: 'Detalhes da ordem',
    label: 'Detalhes da ordem',
    body: 'Ordem nº 42 — serviço de freio, entrega sexta.',
    placements: 'Posições',
    top: 'Acima',
    right: 'À direita',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Popover',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Non-modal floating panel: aria-haspopup/expanded on the trigger, Esc and outside click close it.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<div style="padding:var(--aet-space-8)">
      <aet-popover label="${c.label}">
        <aet-button slot="trigger" variant="secondary">${c.trigger}</aet-button>
        <p style="margin:0">${c.body}</p>
      </aet-popover>
    </div>`;
  },
};

export const Playground = {};

export const Placements = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.placements, `
      <div style="padding:var(--aet-space-12);display:flex;gap:var(--aet-space-8)">
        <aet-popover label="${c.label}" placement="top">
          <aet-button slot="trigger" variant="secondary">${c.top}</aet-button>
          <p style="margin:0">${c.body}</p>
        </aet-popover>
        <aet-popover label="${c.label}" placement="right">
          <aet-button slot="trigger" variant="secondary">${c.right}</aet-button>
          <p style="margin:0">${c.body}</p>
        </aet-popover>
      </div>`));
  },
};
