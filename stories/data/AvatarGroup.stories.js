import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    team: 'Workshop team',
    more: '{count} more people',
    capped: 'Capped at 3',
    sizes: 'Sizes',
  },
  'pt-BR': {
    team: 'Equipe da oficina',
    more: 'mais {count} pessoas',
    capped: 'Limite de 3',
    sizes: 'Tamanhos',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/AvatarGroup',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Overlapping avatar stack. Beyond max, the rest collapse into a +N overflow with an accessible label.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-avatar-group max="3" label="${c.team}" overflow-label="${c.more}">
      <aet-avatar name="Ana Souza"></aet-avatar>
      <aet-avatar name="Beto Lima"></aet-avatar>
      <aet-avatar name="Cida Reis"></aet-avatar>
      <aet-avatar name="Duda Melo"></aet-avatar>
      <aet-avatar name="Enzo Prado"></aet-avatar>
    </aet-avatar-group>`;
  },
};

export const Playground = {};

export const Overflow = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.capped, `
        <aet-avatar-group max="3" label="${c.team}" overflow-label="${c.more}">
          <aet-avatar name="Ana Souza"></aet-avatar>
          <aet-avatar name="Beto Lima"></aet-avatar>
          <aet-avatar name="Cida Reis"></aet-avatar>
          <aet-avatar name="Duda Melo"></aet-avatar>
        </aet-avatar-group>`) +
      section(c.sizes, row(`
        <aet-avatar-group size="sm" label="${c.team}">
          <aet-avatar name="Ana Souza"></aet-avatar><aet-avatar name="Beto Lima"></aet-avatar>
        </aet-avatar-group>
        <aet-avatar-group size="lg" label="${c.team}">
          <aet-avatar name="Ana Souza"></aet-avatar><aet-avatar name="Beto Lima"></aet-avatar>
        </aet-avatar-group>`)),
    );
  },
};
