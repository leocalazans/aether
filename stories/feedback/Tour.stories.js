import { stack, row, section, note, el } from '../_helpers.js';
import '../../src/components/aet-tour.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    start: 'Take the tour',
    label: 'Product tour',
    next: 'Next',
    back: 'Back',
    done: 'Done',
    skip: 'Skip tour',
    progress: '{current} of {total}',
    newOrder: 'New work order',
    search: 'Search parts',
    steps: [
      { target: '#tour-new-order', title: 'Start here', body: 'Create a work order in one click.' },
      { target: '#tour-search', title: 'Find any part', body: 'Search by name, code or vehicle.' },
      { title: 'You are ready', body: 'That is the whole tour — Esc closes it at any time.' },
    ],
    centered: 'Centered step (missing target)',
    startCentered: 'Start centered tour',
    centeredSteps: [
      { target: '#tour-does-not-exist', title: 'No target found', body: 'When the selector matches nothing, the step is centered.' },
    ],
    note: 'Spotlight over the target, focus trapped in the card, Esc closes, arrow keys navigate.',
  },
  'pt-BR': {
    start: 'Fazer o tour',
    label: 'Tour do produto',
    next: 'Avançar',
    back: 'Voltar',
    done: 'Concluir',
    skip: 'Pular tour',
    progress: '{current} de {total}',
    newOrder: 'Nova ordem de serviço',
    search: 'Buscar peças',
    steps: [
      { target: '#tour-new-order', title: 'Comece aqui', body: 'Crie uma ordem de serviço em um clique.' },
      { target: '#tour-search', title: 'Encontre qualquer peça', body: 'Busque por nome, código ou veículo.' },
      { title: 'Tudo pronto', body: 'Esse é o tour inteiro — Esc fecha a qualquer momento.' },
    ],
    centered: 'Passo centralizado (alvo ausente)',
    startCentered: 'Iniciar tour centralizado',
    centeredSteps: [
      { target: '#tour-does-not-exist', title: 'Alvo não encontrado', body: 'Quando o seletor não casa com nada, o passo fica centralizado.' },
    ],
    note: 'Spotlight sobre o alvo, foco preso no card, Esc fecha, setas navegam.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const tourAttrs = (c) => `label="${c.label}" next-label="${c.next}"
  back-label="${c.back}" done-label="${c.done}" skip-label="${c.skip}"
  progress-label="${c.progress}"`;

const wire = (root, c) => {
  root.querySelectorAll('aet-tour').forEach((tour) => {
    tour.steps = tour.hasAttribute('data-centered') ? c.centeredSteps : c.steps;
  });
  root.querySelectorAll('[data-start]').forEach((button) => {
    button.addEventListener('click', () => {
      root.querySelector(button.dataset.start)?.start();
    });
  });
};

export default {
  title: 'Components/Feedback/Tour',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Guided tour: spotlight over each target with a positioned card, progress and keyboard navigation. Call start() to open.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        row(`
          <aet-button variant="primary" id="tour-new-order">${c.newOrder}</aet-button>
          <aet-button variant="secondary" id="tour-search">${c.search}</aet-button>
          <aet-button variant="ghost" data-start="aet-tour">${c.start}</aet-button>`) +
        note(c.note) +
        `<aet-tour ${tourAttrs(c)}></aet-tour>`,
      ),
      (root) => wire(root, c),
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.centered, row(`
          <aet-button variant="secondary" data-start="aet-tour[data-centered]">${c.startCentered}</aet-button>`)) +
        `<aet-tour ${tourAttrs(c)} data-centered></aet-tour>`,
      ),
      (root) => wire(root, c),
    );
  },
};
