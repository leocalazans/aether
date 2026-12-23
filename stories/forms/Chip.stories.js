import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    abs: 'ABS',
    airbag: 'Airbag',
    automatic: 'Automatic',
    remove: 'Remove',
    filters: 'Filters',
  },
  'pt-BR': {
    abs: 'ABS',
    airbag: 'Airbag',
    automatic: 'Automático',
    remove: 'Remover',
    filters: 'Filtros',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Chip',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Interactive filter chip: a toggle button (aria-pressed) emitting aet-change. Removable adds a separate remove button.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-chip value="abs" selected>${c.abs}</aet-chip>`;
  },
};

export const Playground = {};

export const Filters = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.filters, row(`
      <aet-chip value="abs" selected>${c.abs}</aet-chip>
      <aet-chip value="airbag">${c.airbag}</aet-chip>
      <aet-chip value="automatic" removable remove-label="${c.remove}">${c.automatic}</aet-chip>
      <aet-chip value="abs" disabled>${c.abs}</aet-chip>`)));
  },
};
