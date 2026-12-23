import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Brand color',
    hint: 'Used on buttons and highlights.',
    swatches: 'Brand palette',
    customPalette: 'Custom palette (consumer colors)',
    states: 'Required with error, read-only and disabled',
    error: 'Choose a color to continue.',
    invalid: 'Enter a valid color (hex or HSL).',
    hex: 'Hex',
    onLight: 'On light',
    onDark: 'On dark',
    note: 'Swatches are a radiogroup (arrows move in the grid, Home/End jump). Without a palette attribute, swatches paint with semantic tokens and resolve to the current language/theme; contrast is measured against pure white and black (WCAG).',
  },
  'pt-BR': {
    label: 'Cor da marca',
    hint: 'Usada em botões e destaques.',
    swatches: 'Paleta da marca',
    customPalette: 'Paleta personalizada (cores do consumidor)',
    states: 'Obrigatório com erro, somente leitura e desabilitado',
    error: 'Escolha uma cor para continuar.',
    invalid: 'Informe uma cor válida (hex ou HSL).',
    hex: 'Hex',
    onLight: 'Fundo claro',
    onDark: 'Fundo escuro',
    note: 'Os swatches são um radiogroup (setas movem na grade, Home/End saltam). Sem o atributo palette, os swatches pintam com tokens semânticos e resolvem na linguagem/tema atuais; o contraste é medido contra branco e preto puros (WCAG).',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const labels = (c) => `hex-label="${c.hex}" contrast-light-label="${c.onLight}"
  contrast-dark-label="${c.onDark}" invalid-label="${c.invalid}"`;

export default {
  title: 'Components/Forms/ColorPicker',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Form-associated color picker: tokenized swatches (radiogroup), validated hex/HSL entry and WCAG contrast against light/dark backgrounds.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible field label. Defaults to the active locale.' },
    value: { control: 'text', description: 'Current color as hex (#rrggbb).' },
    disabled: { control: 'boolean', description: 'Disables editing and interaction.' },
  },
  args: { label: copy.en.label, value: '#2563eb', disabled: false },
  render: ({ label, value, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-color-picker label="${text}" name="brand" value="${value}"
      hint="${c.hint}" ${labels(c)}${disabled ? ' disabled' : ''}></aet-color-picker>`;
  },
};

export const Playground = {};

export const CustomPalette = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.customPalette, `
        <aet-color-picker label="${c.label}" name="brand-custom" value="#16a34a"
          palette="Blue:#2563eb,Green:#16a34a,Amber:#d97706,Red:#dc2626,Violet:#7c3aed,Ink:#111827"
          ${labels(c)}></aet-color-picker>`) +
      note(c.note),
    );
  },
};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.states, stack(`
        <aet-color-picker label="${c.label}" name="brand-required" required
          error="${c.error}" ${labels(c)}></aet-color-picker>
        <aet-color-picker label="${c.label}" name="brand-readonly" value="#7c3aed"
          readonly ${labels(c)}></aet-color-picker>
        <aet-color-picker label="${c.label}" name="brand-disabled" value="#dc2626"
          disabled ${labels(c)}></aet-color-picker>`)),
    );
  },
};
