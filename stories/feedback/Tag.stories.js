import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    brakes: 'Brakes',
    engine: 'Engine',
    urgent: 'Urgent',
    remove: 'Remove',
    variants: 'Variants',
  },
  'pt-BR': {
    brakes: 'Freios',
    engine: 'Motor',
    urgent: 'Urgente',
    remove: 'Remover',
    variants: 'Variantes',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Tag',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Classification label (category, applied filter). Removable tags emit a cancelable aet-remove.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-tag variant="accent" removable value="brakes" remove-label="${c.remove}">${c.brakes}</aet-tag>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.variants, row(`
      <aet-tag>${c.engine}</aet-tag>
      <aet-tag variant="accent">${c.brakes}</aet-tag>
      <aet-tag variant="success">${c.engine}</aet-tag>
      <aet-tag variant="warning">${c.urgent}</aet-tag>
      <aet-tag variant="danger" removable remove-label="${c.remove}">${c.urgent}</aet-tag>
      <aet-tag variant="info">${c.brakes}</aet-tag>`)));
  },
};
