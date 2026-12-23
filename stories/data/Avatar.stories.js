import { stack, row, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    initialsSection: 'Initials (no photo)',
    imageSection: 'With image (src)',
  },
  'pt-BR': {
    initialsSection: 'Iniciais (sem foto)',
    imageSection: 'Com imagem (src)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Avatar',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Person or account identity, as initials or a photo, with initials as the fallback.',
      },
    },
  },
  argTypes: {
    initials: { control: 'text', description: 'Initials shown when there is no photo (or it fails to load).' },
  },
  args: { initials: 'LC' },
  render: ({ initials }) => `<aet-avatar initials="${initials}"></aet-avatar>`,
};

export const Playground = {};

export const Team = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.initialsSection, row(`
        <aet-avatar initials="LC"></aet-avatar>
        <aet-avatar initials="MS"></aet-avatar>
        <aet-avatar initials="JP"></aet-avatar>
        <aet-avatar initials="AC"></aet-avatar>`)) +
      section(c.imageSection, row(`
        <aet-avatar initials="LC" src="https://github.com/leocalazans.png"></aet-avatar>`)),
    );
  },
};
