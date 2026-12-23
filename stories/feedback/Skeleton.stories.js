import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Placeholder while data loads',
    note: 'A skeleton reserves the space of the real content: no layout shift, no generic spinner. With prefers-reduced-motion, the animation stops.',
  },
  'pt-BR': {
    section: 'Placeholder enquanto os dados chegam',
    note: 'Skeleton reserva o espaço do conteúdo real: sem salto de layout, sem spinner genérico. Com prefers-reduced-motion, a animação para.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Feedback/Skeleton',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Loading placeholder that reserves the layout of the content to come.',
      },
    },
  },
};

export const LoadingList = {
  name: 'Loading work order list',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, stack(`
        <aet-skeleton></aet-skeleton>
        <aet-skeleton></aet-skeleton>
        <aet-skeleton></aet-skeleton>`)) +
      note(c.note),
    );
  },
};
