import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Vehicle photos',
    slide: '{index} of {count}',
    prev: 'Previous photo',
    next: 'Next photo',
    loop: 'Looping',
  },
  'pt-BR': {
    label: 'Fotos do veículo',
    slide: '{index} de {count}',
    prev: 'Foto anterior',
    next: 'Próxima foto',
    loop: 'Em loop',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Carousel',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'APG carousel with previous/next buttons, dots and arrow-key support. No autoplay by default.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-carousel label="${c.label}" slide-label="${c.slide}"
        previous-label="${c.prev}" next-label="${c.next}" style="max-width:32rem">
      <figure style="padding:var(--aet-space-8);text-align:center;background:var(--aet-color-accent-soft)">1</figure>
      <figure style="padding:var(--aet-space-8);text-align:center;background:var(--aet-color-surface-raised)">2</figure>
      <figure style="padding:var(--aet-space-8);text-align:center;background:var(--aet-color-success-soft)">3</figure>
    </aet-carousel>`;
  },
};

export const Playground = {};

export const Loop = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.loop, `
      <aet-carousel label="${c.label}" slide-label="${c.slide}" loop style="max-width:32rem">
        <figure style="padding:var(--aet-space-8);text-align:center;background:var(--aet-color-accent-soft)">1</figure>
        <figure style="padding:var(--aet-space-8);text-align:center;background:var(--aet-color-warning-soft)">2</figure>
      </aet-carousel>`));
  },
};
