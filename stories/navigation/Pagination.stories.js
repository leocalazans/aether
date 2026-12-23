import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Click through the pages',
    waiting: 'Waiting for <code>aet-page-change</code>…',
    event: (page) => `aet-page-change event → page ${page}`,
    smallTotal: 'Small total',
    note: 'Attributes: <code>total</code> and <code>current</code>. Changing page emits <code>aet-page-change</code>.',
  },
  'pt-BR': {
    section: 'Clique nas páginas',
    waiting: 'Aguardando <code>aet-page-change</code>…',
    event: (page) => `Evento aet-page-change → página ${page}`,
    smallTotal: 'Total pequeno',
    note: 'Atributos: <code>total</code> e <code>current</code>. Mudança emite <code>aet-page-change</code>.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Pagination',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Page navigation that emits aet-page-change whenever the current page changes.',
      },
    },
  },
  argTypes: {
    total: { control: 'number', description: 'Total number of pages.' },
    current: { control: 'number', description: 'Currently selected page (1-based).' },
  },
  args: { total: 12, current: 3 },
  render: ({ total, current }) => `<aet-pagination total="${total}" current="${current}"></aet-pagination>`,
};

export const Playground = {};

export const Interactive = {
  name: 'Interactive (emits aet-page-change)',
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.section, `
          <aet-pagination total="12" current="1"></aet-pagination>
          <p data-log style="margin:0;font-size:var(--aet-size-sm,0.875rem);
             color:var(--aet-color-text-muted,var(--aether-color-text-muted))">
            ${c.waiting}
          </p>`),
      ),
      (root) => {
        const pager = root.querySelector('aet-pagination');
        const log = root.querySelector('[data-log]');
        pager.addEventListener('aet-page-change', (event) => {
          const page = event.detail?.page ?? event.detail?.current ?? pager.getAttribute('current');
          log.textContent = c.event(page);
        });
      },
    );
  },
};

export const FewPages = {
  name: 'Few pages',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.smallTotal, `<aet-pagination total="3" current="2"></aet-pagination>`) +
      note(c.note),
    );
  },
};
