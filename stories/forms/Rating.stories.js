import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Service rating',
    of: '{value} of {max} stars',
    readonly: 'Read-only',
    sizes: 'Sizes',
  },
  'pt-BR': {
    label: 'Avaliação do serviço',
    of: '{value} de {max} estrelas',
    readonly: 'Somente leitura',
    sizes: 'Tamanhos',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Rating',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Star rating as a radiogroup: roving tabindex, arrows/Home/End, form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-rating label="${c.label}" name="rating" value="4" value-label="${c.of}"></aet-rating>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.readonly, `<aet-rating label="${c.label}" value="3" readonly value-label="${c.of}"></aet-rating>`) +
      section(c.sizes, stack(`
        <aet-rating label="${c.label}" value="5" size="sm" value-label="${c.of}"></aet-rating>
        <aet-rating label="${c.label}" value="2" size="lg" value-label="${c.of}"></aet-rating>`)),
    );
  },
};
