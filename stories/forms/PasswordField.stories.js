import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Password',
    hint: 'At least 8 characters.',
    show: 'Show password',
    hide: 'Hide password',
    strength: 'Password strength',
    levels: 'Very weak,Weak,Fair,Strong,Very strong',
    current: 'Current password (sign in)',
    strengths: 'Strength levels',
    states: 'Error and disabled',
    error: 'Password is too short.',
    note: 'The toggle reveals the password; the meter scores length, character classes and estimated entropy.',
  },
  'pt-BR': {
    label: 'Senha',
    hint: 'Pelo menos 8 caracteres.',
    show: 'Mostrar senha',
    hide: 'Ocultar senha',
    strength: 'Força da senha',
    levels: 'Muito fraca,Fraca,Razoável,Forte,Muito forte',
    current: 'Senha atual (entrar)',
    strengths: 'Níveis de força',
    states: 'Erro e desabilitado',
    error: 'A senha é curta demais.',
    note: 'O botão revela a senha; o medidor pontua comprimento, classes de caracteres e entropia estimada.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const field = (c, extra = '') => `
  <aet-password-field label="${c.label}" name="password" style="max-width:24rem"
    show-label="${c.show}" hide-label="${c.hide}"
    strength-label="${c.strength}" strength-labels="${c.levels}"
    ${extra}></aet-password-field>`;

export default {
  title: 'Components/Forms/PasswordField',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Password with show/hide toggle (aria-pressed) and a 0–4 strength meter (role=meter with text), form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      field(c, `autocomplete="new-password" minlength="8" required hint="${c.hint}"`) +
      note(c.note),
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.current, field(c, 'autocomplete="current-password" no-strength')) +
      section(c.strengths, stack(
        field(c, 'autocomplete="new-password" value="abc"') +
        field(c, 'autocomplete="new-password" value="senha123"') +
        field(c, 'autocomplete="new-password" value="Tr0pical!Segredo#2026"'),
      )) +
      section(c.states, stack(
        field(c, `autocomplete="new-password" minlength="8" value="abc" error="${c.error}"`) +
        field(c, 'autocomplete="current-password" value="segredo" disabled'),
      )),
    );
  },
};
