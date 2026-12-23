import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    locale: 'en',
    label: 'Workshop rollout',
    playground: 'Tasks with progress and dependencies (today marked)',
    table: 'Data table open',
    empty: 'Empty / invalid JSON',
    tasks: [
      { id: 'plan', label: 'Planning', start: '2026-01-05', end: '2026-01-16', progress: 100 },
      { id: 'setup', label: 'Setup', start: '2026-01-19', end: '2026-02-06', progress: 65, dependsOn: ['plan'] },
      { id: 'training', label: 'Training', start: '2026-02-09', end: '2026-02-20', progress: 20, dependsOn: ['setup'] },
      { id: 'launch', label: 'Launch', start: '2026-02-23', end: '2026-02-27', dependsOn: ['training'] },
    ],
    note: 'Every bar is a focusable button with a full label (task, dates, progress, dependencies) and emits aet-select; the data-table button exposes the same information as a real table.',
  },
  'pt-BR': {
    locale: 'pt-BR',
    label: 'Implantação da oficina',
    playground: 'Tarefas com progresso e dependências (hoje marcado)',
    table: 'Tabela de dados aberta',
    empty: 'Vazio / JSON inválido',
    tasks: [
      { id: 'plan', label: 'Planejamento', start: '2026-01-05', end: '2026-01-16', progress: 100 },
      { id: 'setup', label: 'Configuração', start: '2026-01-19', end: '2026-02-06', progress: 65, dependsOn: ['plan'] },
      { id: 'training', label: 'Treinamento', start: '2026-02-09', end: '2026-02-20', progress: 20, dependsOn: ['setup'] },
      { id: 'launch', label: 'Lançamento', start: '2026-02-23', end: '2026-02-27', dependsOn: ['training'] },
    ],
    note: 'Cada barra é um botão focável com rótulo completo (tarefa, datas, progresso, dependências) e emite aet-select; o botão de tabela expõe a mesma informação como tabela real.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Gantt',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Gantt timeline with automatic day/week/month scale, progress bars, dependency lines, a today marker, focusable bars emitting aet-select, and a toggleable data table as the accessible alternative.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.playground, `
          <aet-gantt label="${c.label}" locale="${c.locale}" today="2026-01-28"></aet-gantt>`) +
        note(c.note),
      ),
      (root) => { root.querySelector('aet-gantt').tasks = c.tasks; },
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.table, `
          <aet-gantt class="with-table" label="${c.label}" locale="${c.locale}" show-table no-today></aet-gantt>`) +
        section(c.empty, `
          <aet-gantt label="${c.label}" locale="${c.locale}" tasks="not-json"></aet-gantt>`),
      ),
      (root) => { root.querySelector('.with-table').tasks = c.tasks; },
    );
  },
};
