import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Formatting',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    align: 'Alignment',
    left: 'Left',
    center: 'Center',
    right: 'Right',
  },
  'pt-BR': {
    label: 'Formatação',
    bold: 'Negrito',
    italic: 'Itálico',
    underline: 'Sublinhado',
    align: 'Alinhamento',
    left: 'Esquerda',
    center: 'Centro',
    right: 'Direita',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/ToggleGroup',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Group of toggle buttons (aria-pressed). Multiple selection or single; roving tabindex with arrow keys.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-toggle-group label="${c.label}" name="format" multiple value="bold">
      <button value="bold" aria-label="${c.bold}"><strong>B</strong></button>
      <button value="italic" aria-label="${c.italic}"><em>I</em></button>
      <button value="underline" aria-label="${c.underline}"><u>U</u></button>
    </aet-toggle-group>`;
  },
};

export const Playground = {};

export const SingleSelection = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.align, `
      <aet-toggle-group label="${c.align}" name="align" value="left">
        <button value="left" aria-label="${c.left}">⇤</button>
        <button value="center" aria-label="${c.center}">⇔</button>
        <button value="right" aria-label="${c.right}">⇥</button>
      </aet-toggle-group>`));
  },
};
