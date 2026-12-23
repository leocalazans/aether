import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    open: 'Press',
    toOpen: 'to open the command palette.',
    sizes: 'Sizes',
  },
  'pt-BR': {
    open: 'Pressione',
    toOpen: 'para abrir a paleta de comandos.',
    sizes: 'Tamanhos',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Kbd',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Keyboard key in running text. Combine several with + outside the component.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<p>${c.open} <aet-kbd>Ctrl</aet-kbd> + <aet-kbd>K</aet-kbd> ${c.toOpen}</p>`;
  },
};

export const Playground = {};

export const Sizes = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.sizes, row(`
      <aet-kbd size="sm">Esc</aet-kbd>
      <aet-kbd>Enter</aet-kbd>
      <aet-kbd size="lg">Space</aet-kbd>`)));
  },
};
