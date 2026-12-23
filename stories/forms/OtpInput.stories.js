import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Verification code',
    hint: 'We sent a 6-digit code to your phone.',
    digit: 'Digit {index} of {length}',
    incomplete: 'Please enter the complete code.',
    four: 'Four digits',
    alphanumeric: 'Alphanumeric',
    states: 'Error and disabled',
    error: 'That code is incorrect.',
    note: 'Typing advances automatically; paste a full code or use the SMS autofill to fill every box at once.',
  },
  'pt-BR': {
    label: 'Código de verificação',
    hint: 'Enviamos um código de 6 dígitos para o seu celular.',
    digit: 'Dígito {index} de {length}',
    incomplete: 'Digite o código completo.',
    four: 'Quatro dígitos',
    alphanumeric: 'Alfanumérico',
    states: 'Erro e desabilitado',
    error: 'Esse código está incorreto.',
    note: 'Digitar avança sozinho; cole o código inteiro ou use o preenchimento do SMS para completar todas as caixas.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/OtpInput',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'One-time code in individual boxes: auto-advance, backspace goes back, paste distributes, one-time-code autofill, form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      <aet-otp-input label="${c.label}" name="code" length="6" required
        hint="${c.hint}" digit-label="${c.digit}"
        incomplete-label="${c.incomplete}"></aet-otp-input>
      ${note(c.note)}`);
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.four, `<aet-otp-input label="${c.label}" name="pin" length="4"
        value="42" digit-label="${c.digit}"></aet-otp-input>`) +
      section(c.alphanumeric, `<aet-otp-input label="${c.label}" name="code"
        length="6" type="alphanumeric" value="A7K2"
        digit-label="${c.digit}"></aet-otp-input>`) +
      section(c.states, stack(`
        <aet-otp-input label="${c.label}" name="code" length="6" value="123456"
          error="${c.error}" digit-label="${c.digit}"></aet-otp-input>
        <aet-otp-input label="${c.label}" name="code" length="6" value="123"
          disabled digit-label="${c.digit}"></aet-otp-input>`)),
    );
  },
};
