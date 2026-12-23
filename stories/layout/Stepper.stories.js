import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Order progress',
    received: 'Received',
    diagnosis: 'Diagnosis',
    repair: 'Repair',
    delivery: 'Delivery',
    vertical: 'Vertical',
    error: 'Waiting for part',
  },
  'pt-BR': {
    label: 'Progresso da ordem',
    received: 'Recebido',
    diagnosis: 'Diagnóstico',
    repair: 'Reparo',
    delivery: 'Entrega',
    vertical: 'Vertical',
    error: 'Aguardando peça',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Stepper',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Step indicator with aria-current on the active step. State is icon + text, never color alone.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-stepper label="${c.label}" style="max-width:40rem">
      <aet-step label="${c.received}" state="complete" description="09:12"></aet-step>
      <aet-step label="${c.diagnosis}" state="complete" description="10:05"></aet-step>
      <aet-step label="${c.repair}" state="current"></aet-step>
      <aet-step label="${c.delivery}" state="upcoming"></aet-step>
    </aet-stepper>`;
  },
};

export const Playground = {};

export const Vertical = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.vertical, `
      <aet-stepper label="${c.label}" orientation="vertical" style="max-width:20rem">
        <aet-step label="${c.received}" state="complete"></aet-step>
        <aet-step label="${c.repair}" state="error" description="${c.error}"></aet-step>
        <aet-step label="${c.delivery}" state="upcoming"></aet-step>
      </aet-stepper>`));
  },
};
