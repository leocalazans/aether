import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    open: 'Open filters',
    title: 'Filters',
    body: 'Filter orders by status, mechanic or date.',
    close: 'Close',
    apply: 'Apply',
    sides: 'Sides',
    left: 'Left',
    bottom: 'Bottom',
  },
  'pt-BR': {
    open: 'Abrir filtros',
    title: 'Filtros',
    body: 'Filtre ordens por status, mecânico ou data.',
    close: 'Fechar',
    apply: 'Aplicar',
    sides: 'Lados',
    left: 'Esquerda',
    bottom: 'Embaixo',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Drawer',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Modal sliding panel on the native dialog: focus trap, Esc, backdrop click, focus return. Same contract as aet-dialog.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(`
      <aet-button id="open-drawer">${c.open}</aet-button>
      <aet-drawer id="drawer" label="${c.title}">
        <h2 slot="header">${c.title}</h2>
        <p>${c.body}</p>
        <div slot="footer">
          <aet-button variant="ghost" data-close>${c.close}</aet-button>
          <aet-button data-close="apply">${c.apply}</aet-button>
        </div>
      </aet-drawer>`, (root) => {
      root.querySelector('#open-drawer')
        .addEventListener('click', () => root.querySelector('#drawer').show());
    });
  },
};

export const Playground = {};

export const Sides = {
  render: (args, { globals }) => {
    const c = t(globals);
    return el(stack(section(c.sides, row(`
        <aet-button id="open-left" variant="secondary">${c.left}</aet-button>
        <aet-button id="open-bottom" variant="secondary">${c.bottom}</aet-button>`)) + `
      <aet-drawer id="drawer-left" label="${c.title}" side="left">
        <h2 slot="header">${c.title}</h2><p>${c.body}</p>
        <div slot="footer"><aet-button data-close>${c.close}</aet-button></div>
      </aet-drawer>
      <aet-drawer id="drawer-bottom" label="${c.title}" side="bottom">
        <h2 slot="header">${c.title}</h2><p>${c.body}</p>
        <div slot="footer"><aet-button data-close>${c.close}</aet-button></div>
      </aet-drawer>`), (root) => {
      root.querySelector('#open-left')
        .addEventListener('click', () => root.querySelector('#drawer-left').show());
      root.querySelector('#open-bottom')
        .addEventListener('click', () => root.querySelector('#drawer-bottom').show());
    });
  },
};
