import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Part',
    placeholder: 'Type to search',
    pads: 'Brake pads',
    disc: 'Brake disc',
    plugs: 'Spark plugs',
    filter: 'Oil filter',
    empty: 'No parts found',
    hint: 'Start typing the part name.',
  },
  'pt-BR': {
    label: 'Peça',
    placeholder: 'Digite para buscar',
    pads: 'Pastilha de freio',
    disc: 'Disco de freio',
    plugs: 'Vela de ignição',
    filter: 'Filtro de óleo',
    empty: 'Nenhuma peça encontrada',
    hint: 'Comece a digitar o nome da peça.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Combobox',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Autocomplete with listbox (APG): type to filter, arrows navigate, Enter selects, Esc closes.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-combobox label="${c.label}" name="part" placeholder="${c.placeholder}"
        hint="${c.hint}" empty-label="${c.empty}" style="max-width:24rem">
      <option value="pads">${c.pads}</option>
      <option value="disc">${c.disc}</option>
      <option value="plugs">${c.plugs}</option>
      <option value="filter">${c.filter}</option>
    </aet-combobox>`;
  },
};

export const Playground = {};

export const Preselected = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      <aet-combobox label="${c.label}" name="part" value="disc"
        empty-label="${c.empty}" style="max-width:24rem">
        <option value="pads">${c.pads}</option>
        <option value="disc">${c.disc}</option>
        <option value="plugs">${c.plugs}</option>
      </aet-combobox>`);
  },
};
