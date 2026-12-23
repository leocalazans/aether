import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    headings: 'Headings (level 1–6)',
    variants: 'Text variants',
    tones: 'Tones and truncation',
    h1: 'Work orders',
    h2: 'Open today',
    h3: 'Bay 2',
    h4: 'Inspection',
    h5: 'Checklist',
    h6: 'Notes',
    lead: 'Everything the shop needs to close the day without surprises.',
    body: 'Body text follows the language typography: family, weight and rhythm come from tokens, never from local styles.',
    caption: 'Updated 5 minutes ago',
    label: 'Status',
    overline: 'This week',
    muted: 'Muted tone',
    danger: 'Danger tone',
    success: 'Success tone',
    long: 'A long line that truncates with an ellipsis instead of breaking the layout of the card it lives in.',
    note: 'Heading level is document hierarchy; size only changes the visual. Variants, weights and tones are token roles, identical in every language.',
  },
  'pt-BR': {
    headings: 'Títulos (nível 1–6)',
    variants: 'Variantes de texto',
    tones: 'Tons e truncamento',
    h1: 'Ordens de serviço',
    h2: 'Abertas hoje',
    h3: 'Box 2',
    h4: 'Inspeção',
    h5: 'Checklist',
    h6: 'Observações',
    lead: 'Tudo que a oficina precisa para fechar o dia sem surpresas.',
    body: 'O texto corrido segue a tipografia da linguagem: família, peso e ritmo vêm de tokens, nunca de estilo local.',
    caption: 'Atualizado há 5 minutos',
    label: 'Status',
    overline: 'Esta semana',
    muted: 'Tom muted',
    danger: 'Tom danger',
    success: 'Tom success',
    long: 'Uma linha longa que trunca com reticências em vez de quebrar o layout do card onde ela vive.',
    note: 'O nível do título é hierarquia do documento; size só muda o visual. Variantes, pesos e tons são papéis de token, iguais em toda linguagem.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Text',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tokenized typography primitives: aet-text (variant/size/weight/tone) and aet-heading (semantic level 1–6).',
      },
    },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      <aet-heading level="1">${c.h1}</aet-heading>
      <aet-text variant="lead">${c.lead}</aet-text>
      <aet-text>${c.body}</aet-text>`);
  },
};

export const Playground = {};

export const Scale = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.headings, stack(`
        <aet-heading level="1">${c.h1}</aet-heading>
        <aet-heading level="2">${c.h2}</aet-heading>
        <aet-heading level="3">${c.h3}</aet-heading>
        <aet-heading level="4">${c.h4}</aet-heading>
        <aet-heading level="5">${c.h5}</aet-heading>
        <aet-heading level="6">${c.h6}</aet-heading>`)) +
      section(c.variants, stack(`
        <aet-text variant="overline">${c.overline}</aet-text>
        <aet-text variant="lead">${c.lead}</aet-text>
        <aet-text>${c.body}</aet-text>
        <aet-text variant="label">${c.label}</aet-text>
        <aet-text variant="caption">${c.caption}</aet-text>`)) +
      section(c.tones, stack(`
        <aet-text tone="muted">${c.muted}</aet-text>
        <aet-text tone="danger" weight="semibold">${c.danger}</aet-text>
        <aet-text tone="success">${c.success}</aet-text>
        <div style="max-width:20rem"><aet-text truncate>${c.long}</aet-text></div>
        <div style="max-width:20rem"><aet-text lines="2">${c.long} ${c.long}</aet-text></div>`)) +
      note(c.note),
    );
  },
};
