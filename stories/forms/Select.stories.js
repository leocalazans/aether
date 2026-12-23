import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Work order status',
    status: 'Status',
    statusLocked: 'Status (locked)',
    selected: 'Selected',
    disabled: 'Disabled',
    open: 'Open',
    inProgress: 'In progress',
    waitingPart: 'Waiting for part',
    completed: 'Completed',
  },
  'pt-BR': {
    label: 'Status da ordem de serviço',
    status: 'Status',
    statusLocked: 'Status (bloqueado)',
    selected: 'Selecionado',
    disabled: 'Desabilitado',
    open: 'Aberta',
    inProgress: 'Em execução',
    waitingPart: 'Aguardando peça',
    completed: 'Concluída',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const options = (c) => `
  <option value="open">${c.open}</option>
  <option value="in-progress">${c.inProgress}</option>
  <option value="waiting-part">${c.waitingPart}</option>
  <option value="completed">${c.completed}</option>`;

export default {
  title: 'Components/Forms/Select',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Native select with AETHER styling — platform behavior, system identity.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible field label. Defaults to the active locale.' },
    disabled: { control: 'boolean', description: 'Disables the field.' },
  },
  args: { label: copy.en.label, disabled: false },
  render: ({ label, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-select label="${text}" name="status" value="in-progress"${disabled ? ' disabled' : ''}>${options(c)}</aet-select>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.selected, `<aet-select label="${c.status}" name="status" value="waiting-part">${options(c)}</aet-select>`) +
      section(c.disabled, `<aet-select label="${c.statusLocked}" name="status-locked" value="completed" disabled>${options(c)}</aet-select>`),
    );
  },
};
