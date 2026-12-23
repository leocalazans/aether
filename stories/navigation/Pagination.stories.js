import { stack, section, note, el } from '../_helpers.js';

export default {
  title: 'Navigation/Pagination',
  tags: ['autodocs'],
  argTypes: {
    total: { control: 'number' },
    current: { control: 'number' },
  },
  args: { total: 12, current: 3 },
  render: ({ total, current }) => `<aet-pagination total="${total}" current="${current}"></aet-pagination>`,
};

export const Playground = {};

export const Interativa = {
  name: 'Interativa (emite aet-page-change)',
  render: () =>
    el(
      stack(
        section('Clique nas páginas', `
          <aet-pagination total="12" current="1"></aet-pagination>
          <p data-log style="margin:0;font-size:var(--aet-size-sm,0.875rem);
             color:var(--aet-color-text-muted,var(--aether-color-text-muted))">
            Aguardando <code>aet-page-change</code>…
          </p>`),
      ),
      (root) => {
        const pager = root.querySelector('aet-pagination');
        const log = root.querySelector('[data-log]');
        pager.addEventListener('aet-page-change', (event) => {
          const page = event.detail?.page ?? event.detail?.current ?? pager.getAttribute('current');
          log.textContent = `Evento aet-page-change → página ${page}`;
        });
      },
    ),
};

export const PoucasPaginas = {
  render: () => stack(
    section('Total pequeno', `<aet-pagination total="3" current="2"></aet-pagination>`) +
    note('Atributos: <code>total</code> e <code>current</code>. Mudança emite <code>aet-page-change</code>.'),
  ),
};
