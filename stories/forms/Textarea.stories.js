import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Service notes',
    withContent: 'With content',
    diagnosis: 'Diagnosis',
    diagnosisValue:
      'Customer reported noise when braking. Front pads at the limit; disc with light scoring.',
    disabled: 'Disabled',
    history: 'History (archived)',
    historyValue: 'Work order closed on 12/12/2026.',
  },
  'pt-BR': {
    label: 'Observações do serviço',
    withContent: 'Com conteúdo',
    diagnosis: 'Diagnóstico',
    diagnosisValue:
      'Cliente relatou ruído ao frear. Pastilhas dianteiras no limite; disco com sulco leve.',
    disabled: 'Desabilitado',
    history: 'Histórico (arquivado)',
    historyValue: 'Ordem de serviço encerrada em 12/12/2026.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/Textarea',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Multi-line text field with a persistent, associated label.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Visible field label. Defaults to the active locale.' },
    value: { control: 'text', description: 'Current field value.' },
    disabled: { control: 'boolean', description: 'Disables editing and interaction.' },
  },
  args: { label: copy.en.label, value: '', disabled: false },
  render: ({ label, value, disabled }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.label ? c.label : label;
    return `<aet-textarea label="${text}" name="notes" value="${value}"${disabled ? ' disabled' : ''}></aet-textarea>`;
  },
};

export const Playground = {};

export const FilledAndDisabled = {
  name: 'Filled and disabled',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.withContent, `
        <aet-textarea label="${c.diagnosis}" name="diagnosis"
          value="${c.diagnosisValue}"></aet-textarea>`) +
      section(c.disabled, `
        <aet-textarea label="${c.history}" name="history"
          value="${c.historyValue}" disabled></aet-textarea>`),
    );
  },
};
