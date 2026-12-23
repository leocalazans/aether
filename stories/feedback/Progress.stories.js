import { stack, section } from '../_helpers.js';

export default {
  title: 'Feedback/Progress',
  tags: ['autodocs'],
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number' },
  },
  args: { value: 62, max: 100 },
  render: ({ value, max }) => `<aet-progress value="${value}" max="${max}"></aet-progress>`,
};

export const Playground = {};

export const Etapas = {
  render: () => stack(
    section('Início, meio e fim', stack(`
      <aet-progress value="0" max="100"></aet-progress>
      <aet-progress value="38" max="100"></aet-progress>
      <aet-progress value="100" max="100"></aet-progress>`)) +
    section('Max customizado (quota de tokens da GraxaAI)', `
      <aet-progress value="1840" max="5000"></aet-progress>`),
  ),
};
