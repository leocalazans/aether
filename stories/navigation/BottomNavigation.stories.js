import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Main',
    home: 'Home',
    orders: 'Orders',
    stock: 'Stock',
    profile: 'Profile',
  },
  'pt-BR': {
    label: 'Principal',
    home: 'Início',
    orders: 'Ordens',
    stock: 'Estoque',
    profile: 'Perfil',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/BottomNavigation',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Mobile bottom bar with real links; current item via aria-current=page.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-bottom-navigation label="${c.label}" style="max-width:28rem">
      <a href="#" aria-current="page"><span aria-hidden="true">⌂</span>${c.home}</a>
      <a href="#"><span aria-hidden="true">▤</span>${c.orders}</a>
      <a href="#"><span aria-hidden="true">▣</span>${c.stock}</a>
      <a href="#"><span aria-hidden="true">●</span>${c.profile}</a>
    </aet-bottom-navigation>`;
  },
};

export const Playground = {};

export const CurrentItem = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(note(c.label));
  },
};
