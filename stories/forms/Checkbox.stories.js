import { stack, section } from '../_helpers.js';

export default {
  title: 'Forms/Checkbox',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Enviar orçamento por WhatsApp', checked: true, disabled: false },
  render: ({ label, checked, disabled }) =>
    `<aet-checkbox label="${label}" name="whatsapp"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}></aet-checkbox>`,
};

export const Playground = {};

export const Grupo = {
  render: () => stack(
    section('Notificações ao cliente', stack(`
      <aet-checkbox label="Enviar orçamento por WhatsApp" name="notif-whatsapp" checked></aet-checkbox>
      <aet-checkbox label="Enviar lembrete de revisão" name="notif-revisao"></aet-checkbox>
      <aet-checkbox label="Pesquisa de satisfação (indisponível no plano)" name="notif-pesquisa" disabled></aet-checkbox>`)),
  ),
};
