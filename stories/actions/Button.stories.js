import { stack, row, section, note } from '../_helpers.js';

/**
 * i18n: English is the default locale; pt-BR is available from the
 * Storybook toolbar (global `locale`). Each story file is self-contained:
 * copy lives in a local { en, 'pt-BR' } object and render() picks the
 * active locale from context.globals, falling back to English.
 */
const copy = {
  en: {
    saveChanges: 'Save changes',
    variants: 'Variants',
    primary: 'Primary',
    secondary: 'Secondary',
    ghost: 'Ghost',
    delete: 'Delete',
    variantsNote:
      'One contract, four identities: switch the language in the toolbar and the button changes shape, surface and feedback — without changing the API.',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    disabled: 'Disabled',
    loading: 'Loading',
    saving: 'Saving',
    criticalNote:
      'Money, security and errors call for a direct tone in every language — Fun included. No jokes on the pay button.',
    confirmPayment: 'Confirm payment',
    cancel: 'Cancel',
  },
  'pt-BR': {
    saveChanges: 'Salvar alterações',
    variants: 'Variantes',
    primary: 'Primário',
    secondary: 'Secundário',
    ghost: 'Ghost',
    delete: 'Excluir',
    variantsNote:
      'Um contrato, quatro identidades: troque a linguagem na toolbar e o botão muda de forma, superfície e feedback — sem mudar a API.',
    small: 'Pequeno',
    medium: 'Médio',
    large: 'Grande',
    disabled: 'Desabilitado',
    loading: 'Carregando',
    saving: 'Salvando',
    criticalNote:
      'Dinheiro, segurança e erro pedem tom direto em qualquer linguagem — inclusive no Fun. Nada de diversão no botão de pagar.',
    confirmPayment: 'Confirmar pagamento',
    cancel: 'Cancelar',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Actions/Button',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Primary action trigger. One contract across all four design languages — only shape, surface and feedback change.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger'],
      description: 'Visual emphasis and intent of the action.',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Button size (small, medium, large).',
    },
    disabled: { control: 'boolean', description: 'Disables interaction and dims the button.' },
    loading: { control: 'boolean', description: 'Shows a loading state and blocks repeated clicks.' },
    label: { control: 'text', description: 'Button label. Defaults to the active locale.' },
  },
  args: { variant: 'primary', size: 'md', disabled: false, loading: false, label: copy.en.saveChanges },
  render: ({ variant, size, disabled, loading, label }, { globals }) => {
    const c = t(globals);
    const text = label === copy.en.saveChanges ? c.saveChanges : label;
    return `<aet-button variant="${variant}" size="${size}"${disabled ? ' disabled' : ''}${loading ? ' loading' : ''}>${text}</aet-button>`;
  },
};

export const Playground = {};

export const Variants = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.variants, row(`
        <aet-button variant="primary">${c.primary}</aet-button>
        <aet-button variant="secondary">${c.secondary}</aet-button>
        <aet-button variant="ghost">${c.ghost}</aet-button>
        <aet-button variant="danger">${c.delete}</aet-button>`)) +
      note(c.variantsNote),
    );
  },
};

export const Sizes = {
  render: (args, { globals }) => {
    const c = t(globals);
    return row(`
      <aet-button size="sm">${c.small}</aet-button>
      <aet-button size="md">${c.medium}</aet-button>
      <aet-button size="lg">${c.large}</aet-button>`);
  },
};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.disabled, row(`
        <aet-button variant="primary" disabled>${c.primary}</aet-button>
        <aet-button variant="secondary" disabled>${c.secondary}</aet-button>
        <aet-button variant="danger" disabled>${c.delete}</aet-button>`)) +
      section(c.loading, row(`
        <aet-button variant="primary" loading>${c.saving}</aet-button>
        <aet-button variant="secondary" loading>${c.loading}</aet-button>`)),
    );
  },
};

export const CriticalFlow = {
  name: 'Critical flow (direct tone)',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      note(c.criticalNote) +
      row(`
        <aet-button variant="primary">${c.confirmPayment}</aet-button>
        <aet-button variant="ghost">${c.cancel}</aet-button>`),
    );
  },
};
