import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    close: 'Close',
    favorite: 'Favorite',
    edit: 'Edit',
    remove: 'Delete',
    variants: 'Variants',
    toggle: 'Toggle (pressed)',
  },
  'pt-BR': {
    close: 'Fechar',
    favorite: 'Favoritar',
    edit: 'Editar',
    remove: 'Excluir',
    variants: 'Variantes',
    toggle: 'Toggle (pressed)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Actions/IconButton',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Icon-only button. The label attribute is required and becomes the aria-label; pressed turns it into a toggle.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-icon-button label="${c.close}" variant="secondary">×</aet-icon-button>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.variants, row(`
        <aet-icon-button label="${c.favorite}">★</aet-icon-button>
        <aet-icon-button label="${c.edit}" variant="secondary">✎</aet-icon-button>
        <aet-icon-button label="${c.close}" variant="ghost">×</aet-icon-button>
        <aet-icon-button label="${c.remove}" variant="danger">🗑</aet-icon-button>
        <aet-icon-button label="${c.edit}" size="sm" variant="secondary">✎</aet-icon-button>
        <aet-icon-button label="${c.edit}" size="lg" variant="secondary">✎</aet-icon-button>
        <aet-icon-button label="${c.close}" disabled>×</aet-icon-button>
        <aet-icon-button label="${c.close}" loading>×</aet-icon-button>`)) +
      section(c.toggle, row(`
        <aet-icon-button label="${c.favorite}" variant="ghost" pressed>★</aet-icon-button>`)),
    );
  },
};
