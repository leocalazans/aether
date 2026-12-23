import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    qty: 'Quantity',
    hint: 'Between 0 and 99.',
    dec: 'Decrease',
    inc: 'Increase',
    states: 'States',
    discount: 'Discount (%)',
  },
  'pt-BR': {
    qty: 'Quantidade',
    hint: 'Entre 0 e 99.',
    dec: 'Diminuir',
    inc: 'Aumentar',
    states: 'Estados',
    discount: 'Desconto (%)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/NumberInput',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Form-associated numeric field with steppers. Keyboard uses native arrow keys; values clamp to min/max.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-number-input label="${c.qty}" name="qty" value="2" min="0" max="99"
        hint="${c.hint}" decrement-label="${c.dec}" increment-label="${c.inc}"
        style="max-width:16rem"></aet-number-input>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.states, stack(`
      <aet-number-input label="${c.discount}" value="10" min="0" max="50" step="5"
        decrement-label="${c.dec}" increment-label="${c.inc}" style="max-width:16rem"></aet-number-input>
      <aet-number-input label="${c.qty}" value="1" disabled
        decrement-label="${c.dec}" increment-label="${c.inc}" style="max-width:16rem"></aet-number-input>`)));
  },
};
