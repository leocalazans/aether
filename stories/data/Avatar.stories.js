import { stack, row, section } from '../_helpers.js';

export default {
  title: 'Data/Avatar',
  tags: ['autodocs'],
  argTypes: {
    initials: { control: 'text' },
  },
  args: { initials: 'LC' },
  render: ({ initials }) => `<aet-avatar initials="${initials}"></aet-avatar>`,
};

export const Playground = {};

export const Equipe = {
  render: () => stack(
    section('Iniciais (sem foto)', row(`
      <aet-avatar initials="LC"></aet-avatar>
      <aet-avatar initials="MS"></aet-avatar>
      <aet-avatar initials="JP"></aet-avatar>
      <aet-avatar initials="AC"></aet-avatar>`)) +
    section('Com imagem (src)', row(`
      <aet-avatar initials="LC" src="https://github.com/leocalazans.png"></aet-avatar>`)),
  ),
};
