import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    locale: 'en',
    section: 'Work orders — sort, filter, select, paginate',
    single: 'Single selection (click a row)',
    states: 'Loading and empty states',
    job: 'Job', vehicle: 'Vehicle', customer: 'Customer',
    status: 'Status', amount: 'Amount', due: 'Due',
    inProgress: 'In progress', waitingPart: 'Waiting for part',
    completed: 'Completed', overdue: 'Overdue',
    gridLabel: 'Work orders',
    waiting: 'Select rows, sort a column or change page…',
    event: (text) => `Event → ${text}`,
    note: 'Keyboard: arrows move between cells, Home/End jump within the row, PgUp/PgDn change page, Space selects (Shift+Space = range), Enter on a header sorts. Data and columns are JS properties; pagination is built in (see the component header for why not virtualization).',
  },
  'pt-BR': {
    locale: 'pt-BR',
    section: 'Ordens de serviço — ordenar, filtrar, selecionar, paginar',
    single: 'Seleção simples (clique numa linha)',
    states: 'Estados carregando e vazio',
    job: 'OS', vehicle: 'Veículo', customer: 'Cliente',
    status: 'Status', amount: 'Valor', due: 'Prazo',
    inProgress: 'Em execução', waitingPart: 'Aguardando peça',
    completed: 'Concluída', overdue: 'Atrasada',
    gridLabel: 'Ordens de serviço',
    waiting: 'Selecione linhas, ordene uma coluna ou troque de página…',
    event: (text) => `Evento → ${text}`,
    note: 'Teclado: setas movem entre células, Home/End pulam na linha, PgUp/PgDn trocam de página, Space seleciona (Shift+Space = intervalo), Enter no cabeçalho ordena. Dados e colunas são propriedades JS; a paginação é integrada (o porquê de não virtualizar está no cabeçalho do componente).',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const money = (locale) => new Intl.NumberFormat(locale,
  { style: 'currency', currency: 'BRL' });

const columns = (c) => [
  { key: 'id', label: c.job, width: '5rem' },
  { key: 'vehicle', label: c.vehicle },
  { key: 'customer', label: c.customer },
  { key: 'status', label: c.status },
  { key: 'amount', label: c.amount, align: 'end',
    format: (value) => money(c.locale).format(value) },
  { key: 'due', label: c.due, align: 'end' },
];

const rows = (c) => [
  [1042, 'Gol 1.6 — ABC1D23', 'Maria Silva', c.inProgress, 640, '2026-12-23'],
  [1041, 'Onix LT — XYZ9K87', 'João Pereira', c.waitingPart, 1280, '2026-12-24'],
  [1040, 'HB20 — DEF4G56', 'Ana Costa', c.completed, 390, '2026-12-22'],
  [1039, 'Corolla — GHI7J89', 'Carlos Lima', c.overdue, 2150, '2026-12-20'],
  [1038, 'Strada — JKL2M34', 'Oficina Parceira', c.inProgress, 890, '2026-12-23'],
  [1037, 'Kwid — MNO5P67', 'Beatriz Ramos', c.completed, 275, '2026-12-21'],
  [1036, 'T-Cross — PQR8S90', 'Felipe Duarte', c.waitingPart, 3420, '2026-12-28'],
  [1035, 'Uno Mille — STU1V23', 'Roberto Alves', c.completed, 180, '2026-12-19'],
  [1034, 'Hilux — VWX4Y56', 'Agro Vale', c.inProgress, 4980, '2026-12-26'],
  [1033, 'Argo — YZA7B89', 'Camila Freitas', c.completed, 520, '2026-12-18'],
  [1032, 'Sandero — BCD0E12', 'Paulo Mendes', c.overdue, 760, '2026-12-17'],
  [1031, 'Compass — FGH3I45', 'Juliana Prado', c.inProgress, 1890, '2026-12-27'],
].map(([id, vehicle, customer, status, amount, due]) =>
  ({ id, vehicle, customer, status, amount, due }));

export default {
  title: 'Components/Data/DataGrid',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Full ARIA grid over JS data: sorting, text filter, single/multiple selection with shift-range, built-in pagination. For a static document table, use Table instead.',
      },
    },
  },
};

export const WorkOrders = {
  name: 'Work orders (multiple selection)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.section, `
          <aet-data-grid label="${c.gridLabel}" selection="multiple"
                         filterable page-size="5" locale="${c.locale}"></aet-data-grid>
          <p data-log style="margin:0;font-size:var(--aet-size-sm,0.875rem);
             color:var(--aet-color-text-muted,var(--aether-color-text-muted))">
            ${c.waiting}
          </p>`) +
        note(c.note),
      ),
      (root) => {
        const grid = root.querySelector('aet-data-grid');
        const log = root.querySelector('[data-log]');
        grid.columns = columns(c);
        grid.data = rows(c);
        grid.addEventListener('aet-selection-change', (event) => {
          log.textContent = c.event(
            `aet-selection-change [${event.detail.selectedKeys.join(', ')}]`);
        });
        grid.addEventListener('aet-sort', (event) => {
          log.textContent = c.event(
            `aet-sort ${event.detail.key} ${event.detail.direction ?? '—'}`);
        });
        grid.addEventListener('aet-page-change', (event) => {
          log.textContent = c.event(`aet-page-change ${event.detail.page}`);
        });
      },
    );
  },
};

export const SingleSelection = {
  name: 'Single selection',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(section(c.single, `
        <aet-data-grid label="${c.gridLabel}" selection="single"
                       page-size="4" locale="${c.locale}"></aet-data-grid>`)),
      (root) => {
        const grid = root.querySelector('aet-data-grid');
        grid.columns = columns(c);
        grid.data = rows(c);
      },
    );
  },
};

export const States = {
  name: 'Loading / empty',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(section(c.states, `
        <aet-data-grid label="${c.gridLabel}" loading locale="${c.locale}"></aet-data-grid>
        <aet-data-grid label="${c.gridLabel}" filterable locale="${c.locale}"></aet-data-grid>`)),
      (root) => {
        const [loading, empty] = root.querySelectorAll('aet-data-grid');
        loading.columns = columns(c);
        empty.columns = columns(c);
        empty.data = [];
      },
    );
  },
};
