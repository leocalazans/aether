import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    discount: 'Discount',
    hint: 'Applied to labor only.',
    volume: 'Volume',
    states: 'States',
  },
  'pt-BR': {
    discount: 'Desconto',
    hint: 'Aplicado só à mão de obra.',
    volume: 'Volume',
    states: 'Estados',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Slider',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Form-associated slider on the native range input: full keyboard support, output and aria-valuetext with unit.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-slider label="${c.discount}" name="discount" value="10" min="0" max="50"
        step="5" unit="%" show-value hint="${c.hint}" style="max-width:24rem"></aet-slider>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.states, stack(`
      <aet-slider label="${c.volume}" value="70" show-value style="max-width:24rem"></aet-slider>
      <aet-slider label="${c.discount}" value="20" unit="%" show-value disabled style="max-width:24rem"></aet-slider>`)));
  },
};
