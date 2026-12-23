import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    engine: 'Engine',
    engineBody: 'Belts, plugs and filters checked.',
    brakes: 'Brakes',
    brakesBody: 'Pads and discs measured.',
    suspension: 'Suspension',
    multiple: 'Multiple open',
  },
  'pt-BR': {
    engine: 'Motor',
    engineBody: 'Correias, velas e filtros verificados.',
    brakes: 'Freios',
    brakesBody: 'Pastilhas e discos medidos.',
    suspension: 'Suspensão',
    multiple: 'Vários abertos',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Layout/Accordion',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'APG accordion: header buttons with aria-expanded, region panels, arrow-key navigation between headers.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-accordion style="max-width:36rem">
      <aet-accordion-item label="${c.engine}" expanded>${c.engineBody}</aet-accordion-item>
      <aet-accordion-item label="${c.brakes}">${c.brakesBody}</aet-accordion-item>
      <aet-accordion-item label="${c.suspension}" disabled>${c.brakesBody}</aet-accordion-item>
    </aet-accordion>`;
  },
};

export const Playground = {};

export const Multiple = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.multiple, `
      <aet-accordion multiple style="max-width:36rem">
        <aet-accordion-item label="${c.engine}" expanded>${c.engineBody}</aet-accordion-item>
        <aet-accordion-item label="${c.brakes}" expanded>${c.brakesBody}</aet-accordion-item>
      </aet-accordion>`));
  },
};
