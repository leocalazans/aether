import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    loading: 'Loading orders',
    sizes: 'Sizes',
    variants: 'Variants',
  },
  'pt-BR': {
    loading: 'Carregando ordens',
    sizes: 'Tamanhos',
    variants: 'Variantes',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Spinner',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Indeterminate loading indicator: role=status with a label screen readers announce.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-spinner label="${c.loading}"></aet-spinner>`;
  },
};

export const Playground = {};

export const SizesAndVariants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.sizes, row(`
        <aet-spinner size="sm" label="${c.loading}"></aet-spinner>
        <aet-spinner label="${c.loading}"></aet-spinner>
        <aet-spinner size="lg" label="${c.loading}"></aet-spinner>`)) +
      section(c.variants, row(`
        <aet-spinner variant="neutral" label="${c.loading}"></aet-spinner>
        <aet-spinner variant="success" label="${c.loading}"></aet-spinner>
        <aet-spinner variant="warning" label="${c.loading}"></aet-spinner>
        <aet-spinner variant="danger" label="${c.loading}"></aet-spinner>`)),
    );
  },
};
