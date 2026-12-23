import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Categories',
    engine: 'Engine',
    belts: 'Belts',
    plugs: 'Spark plugs',
    brakes: 'Brakes',
    pads: 'Pads',
    discs: 'Discs',
    suspension: 'Suspension',
  },
  'pt-BR': {
    label: 'Categorias',
    engine: 'Motor',
    belts: 'Correias',
    plugs: 'Velas',
    brakes: 'Freios',
    pads: 'Pastilhas',
    discs: 'Discos',
    suspension: 'Suspensão',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Tree',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'APG tree view: arrows navigate/expand/collapse, typeahead jumps, Enter selects.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-tree label="${c.label}" style="max-width:24rem">
      <aet-tree-item label="${c.engine}" expanded>
        <aet-tree-item label="${c.belts}"></aet-tree-item>
        <aet-tree-item label="${c.plugs}" selected></aet-tree-item>
      </aet-tree-item>
      <aet-tree-item label="${c.brakes}">
        <aet-tree-item label="${c.pads}"></aet-tree-item>
        <aet-tree-item label="${c.discs}"></aet-tree-item>
      </aet-tree-item>
      <aet-tree-item label="${c.suspension}" disabled></aet-tree-item>
    </aet-tree>`;
  },
};

export const Playground = {};

export const Categories = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(note(c.label));
  },
};
