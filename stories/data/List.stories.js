import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Parts',
    pads: 'Brake pads',
    padsDesc: 'Front set',
    inStock: 'In stock',
    disc: 'Brake disc',
    discDesc: 'Ventilated, 280mm',
    low: 'Low stock',
    variants: 'Inset variant',
  },
  'pt-BR': {
    label: 'Peças',
    pads: 'Pastilha de freio',
    padsDesc: 'Jogo dianteiro',
    inStock: 'Em estoque',
    disc: 'Disco de freio',
    discDesc: 'Ventilado, 280mm',
    low: 'Estoque baixo',
    variants: 'Variante inset',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/List',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Semantic list. Items can be plain, links (href) or interactive buttons emitting aet-select.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-list label="${c.label}" style="max-width:32rem">
      <aet-list-item label="${c.pads}" description="${c.padsDesc}" interactive value="pads">
        <aet-badge slot="trailing" variant="success">${c.inStock}</aet-badge>
      </aet-list-item>
      <aet-list-item label="${c.disc}" description="${c.discDesc}" href="#">
        <aet-badge slot="trailing" variant="warning">${c.low}</aet-badge>
      </aet-list-item>
    </aet-list>`;
  },
};

export const Playground = {};

export const Inset = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.variants, `
      <aet-list variant="inset" label="${c.label}" style="max-width:32rem">
        <aet-list-item label="${c.pads}" description="${c.padsDesc}"></aet-list-item>
        <aet-list-item label="${c.disc}" description="${c.discDesc}"></aet-list-item>
      </aet-list>`));
  },
};
