import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Service description',
    placeholder: 'Describe the service performed…',
    hint: 'Formatting is kept; pasted content is sanitized.',
    withContent: 'With content and counter',
    diagnosis: 'Diagnosis',
    value: '<p>Front pads at the <strong>limit</strong>; disc with light scoring.</p><ul><li>Replace pads</li><li>Resurface discs</li></ul>',
    disabled: 'Disabled',
    history: 'History (archived)',
    historyValue: '<p>Work order closed on 12/12/2026.</p>',
    note: 'Value sent to the form is sanitized HTML: allowlisted tags only, no scripts, handlers or javascript: links — including on paste.',
  },
  'pt-BR': {
    label: 'Descrição do serviço',
    placeholder: 'Descreva o serviço realizado…',
    hint: 'A formatação é mantida; conteúdo colado é sanitizado.',
    withContent: 'Com conteúdo e contador',
    diagnosis: 'Diagnóstico',
    value: '<p>Pastilhas dianteiras no <strong>limite</strong>; disco com sulco leve.</p><ul><li>Trocar pastilhas</li><li>Retificar discos</li></ul>',
    disabled: 'Desabilitado',
    history: 'Histórico (arquivado)',
    historyValue: '<p>Ordem de serviço encerrada em 12/12/2026.</p>',
    note: 'O valor enviado ao form é HTML sanitizado: só tags da allowlist, sem scripts, handlers ou links javascript: — inclusive ao colar.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/RichText',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Rich text editor with an accessible toolbar. Form-associated; value is sanitized HTML.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible field label. Defaults to the active locale.' },
    placeholder: { control: 'text', description: 'Placeholder shown while empty.' },
    required: { control: 'boolean', description: 'Requires non-empty content.' },
    disabled: { control: 'boolean', description: 'Disables editing and the toolbar.' },
  },
  args: { label: copy.en.label, placeholder: copy.en.placeholder, required: false, disabled: false },
  render: ({ label, placeholder, required, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    const ph = placeholder === copy.en.placeholder ? c.placeholder : placeholder;
    return `<aet-rich-text label="${text}" name="description" placeholder="${ph}"
      hint="${c.hint}"${required ? ' required' : ''}${disabled ? ' disabled' : ''}></aet-rich-text>`;
  },
};

export const Playground = {};

export const WithContentAndCounter = {
  name: 'With content and counter',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.withContent, `
        <aet-rich-text label="${c.diagnosis}" name="diagnosis" show-counter
          maxlength="500" value="${c.value}"></aet-rich-text>`) +
      section(c.disabled, `
        <aet-rich-text label="${c.history}" name="history"
          value="${c.historyValue}" disabled></aet-rich-text>`) +
      note(c.note),
    );
  },
};
