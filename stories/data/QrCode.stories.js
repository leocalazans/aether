import { stack, row, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    caption: 'Scan to open AutoControl',
    label: 'QR code linking to autocontrol-nu.vercel.app',
    levels: 'Error-correction levels',
    sizes: 'Sizes',
    note: 'Built-in QR encoder (byte mode UTF-8, versions 1–10, Reed–Solomon, mask chosen by penalty scoring) — no external library. Modules use the text token on the surface token; prefer a light theme for print.',
  },
  'pt-BR': {
    caption: 'Aponte a câmera para abrir o AutoControl',
    label: 'QR code para autocontrol-nu.vercel.app',
    levels: 'Níveis de correção de erro',
    sizes: 'Tamanhos',
    note: 'Encoder QR próprio (modo byte UTF-8, versões 1–10, Reed–Solomon, máscara escolhida por penalidade) — sem biblioteca externa. Módulos usam o token de texto sobre o token de superfície; para impressão, prefira tema claro.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;
const URL_VALUE = 'https://autocontrol-nu.vercel.app';

export default {
  title: 'Components/Data/QrCode',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'QR code rendered as accessible SVG by a built-in encoder (no dependency).',
      },
    },
  },
  argTypes: {
    value: { control: 'text', description: 'Content to encode (UTF-8, max 213 bytes at level M).' },
    level: { control: 'select', options: ['L', 'M', 'Q', 'H'], description: 'Error-correction level.' },
    size: { control: 'number', description: 'Rendered size in px (quiet zone included).' },
  },
  args: { value: URL_VALUE, level: 'M', size: 192 },
  render: ({ value, level, size }, { globals }) => {
    const c = t(globals);
    return `<aet-qr-code value="${value}" level="${level}" size="${size}"
      label="${c.label}" caption="${c.caption}"></aet-qr-code>`;
  },
};

export const Playground = {};

export const LevelsAndSizes = {
  name: 'Levels and sizes',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.levels, row(`
        <aet-qr-code value="${URL_VALUE}" level="L" size="128" caption="L"></aet-qr-code>
        <aet-qr-code value="${URL_VALUE}" level="M" size="128" caption="M"></aet-qr-code>
        <aet-qr-code value="${URL_VALUE}" level="Q" size="128" caption="Q"></aet-qr-code>
        <aet-qr-code value="${URL_VALUE}" level="H" size="128" caption="H"></aet-qr-code>`)) +
      section(c.sizes, row(`
        <aet-qr-code value="HELLO WORLD" size="96"></aet-qr-code>
        <aet-qr-code value="HELLO WORLD" size="192"></aet-qr-code>
        <aet-qr-code value="HELLO WORLD" size="256"></aet-qr-code>`)) +
      note(c.note),
    );
  },
};
