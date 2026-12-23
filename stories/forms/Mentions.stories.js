import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Comment',
    placeholder: 'Write something… type @ to mention a teammate',
    hint: 'Type @ and pick a person with the arrow keys and Enter.',
    empty: 'No people found',
    prefilled: 'With an existing mention',
    value: 'Thanks @Ana Souza, can you review this?',
    states: 'Error and disabled',
    error: 'Please write a comment.',
    note: 'Users come from the `users` JSON attribute here; the `.users` property accepts the same [{ id, label }] list.',
  },
  'pt-BR': {
    label: 'Comentário',
    placeholder: 'Escreva algo… digite @ para mencionar alguém',
    hint: 'Digite @ e escolha a pessoa com as setas e Enter.',
    empty: 'Nenhuma pessoa encontrada',
    prefilled: 'Com uma menção existente',
    value: 'Valeu @Ana Souza, consegue revisar isso?',
    states: 'Erro e desabilitado',
    error: 'Escreva um comentário.',
    note: 'Aqui os usuários vêm do atributo JSON `users`; a propriedade `.users` aceita a mesma lista [{ id, label }].',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const users = JSON.stringify([
  { id: 'ana', label: 'Ana Souza' },
  { id: 'bruno', label: 'Bruno Lima' },
  { id: 'carla', label: 'Carla Mendes' },
  { id: 'diego', label: 'Diego Prado' },
]);

const field = (c, extra = '') => `
  <aet-mentions label="${c.label}" name="comment" rows="3"
    style="max-width:32rem" placeholder="${c.placeholder}"
    empty-label="${c.empty}" users='${users}' ${extra}></aet-mentions>`;

export default {
  title: 'Components/Forms/Mentions',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Textarea with @mentions: typing @ opens an accessible listbox (arrows/Enter/Esc) and inserts @label, form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(stack(field(c, `hint="${c.hint}"`) + note(c.note)));
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.prefilled, field(c, `value="${c.value}"`)) +
      section(c.states, stack(
        field(c, `required error="${c.error}"`) +
        field(c, `value="${c.value}" disabled`),
      )),
    );
  },
};
